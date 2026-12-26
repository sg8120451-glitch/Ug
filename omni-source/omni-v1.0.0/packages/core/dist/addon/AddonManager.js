"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddonManager = void 0;
const path = __importStar(require("path"));
const addon_1 = require("../types/addon");
const AddonRegistry_1 = require("./AddonRegistry");
const AddonLoader_1 = require("./AddonLoader");
const AddonCompiler_1 = require("./AddonCompiler");
const AddonContext_1 = require("./AddonContext");
class AddonManager {
    deps;
    registry;
    loader;
    compiler;
    log;
    constructor(deps) {
        this.deps = deps;
        this.log = deps.logger.createLogger('AddonManager');
        this.registry = new AddonRegistry_1.AddonRegistry(this.log);
        this.loader = new AddonLoader_1.AddonLoader(path.join(deps.projectRoot, 'addons'), this.log);
        this.compiler = new AddonCompiler_1.AddonCompiler(deps.projectRoot, this.log);
    }
    getRegistry() {
        return this.registry;
    }
    /**
     * Full startup sequence: discover -> compile -> load -> enable -> deploy commands.
     */
    async startAll() {
        const discovered = this.loader.discover();
        if (discovered.length === 0) {
            this.log.info('No addons found');
            return;
        }
        this.log.info(`Loading ${discovered.length} addon(s)...`);
        for (const { manifest, sourceDir } of discovered) {
            try {
                const outDir = await this.compiler.compile(manifest.id, sourceDir);
                this.registry.register({
                    manifest,
                    instance: null,
                    state: 'COMPILED',
                    outDir,
                    sourceDir,
                });
                this.registry.setState(manifest.id, 'COMPILED');
            }
            catch (error) {
                this.failAddon(manifest.id, error, `Failed to compile addon "${manifest.id}"`);
                this.registry.register({
                    manifest,
                    instance: null,
                    state: 'FAILED',
                    outDir: '',
                    sourceDir,
                });
            }
        }
        for (const entry of this.registry.getAll()) {
            if (entry.state !== 'COMPILED')
                continue;
            await this.loadAddon(entry);
        }
        for (const entry of this.registry.getAll()) {
            if (entry.state !== 'LOADED')
                continue;
            await this.enableAddon(entry.manifest.id);
        }
        const enabled = this.registry.getAll().filter(a => a.state === 'ENABLED');
        const failed = this.registry.getAll().filter(a => a.state === 'FAILED');
        const names = enabled.map(a => a.manifest.name).join(', ');
        if (failed.length > 0) {
            this.log.info(`${enabled.length} addon(s) ready (${names}), ${failed.length} failed`);
        }
        else {
            this.log.info(`${enabled.length} addon(s) ready (${names})`);
        }
        await this.deployCommands();
    }
    async loadAddon(entry) {
        const { manifest } = entry;
        try {
            const mainFile = manifest.main.replace(/\.ts$/, '.js');
            const modulePath = path.resolve(entry.outDir, mainFile);
            delete require.cache[require.resolve(modulePath)];
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const mod = require(modulePath);
            const AddonClass = mod.default || mod;
            if (!AddonClass || typeof AddonClass !== 'function') {
                throw new Error(`Addon "${manifest.id}" does not export a valid class from "${manifest.main}"`);
            }
            const instance = new AddonClass();
            if (!(instance instanceof addon_1.Addon)) {
                throw new Error(`Addon "${manifest.id}" must export a class that extends Addon`);
            }
            const addonLogger = this.deps.logger.createLogger(manifest.name);
            const addonConfig = this.deps.addonConfigManager.createAccess(manifest.id, {});
            const addonConfigs = this.deps.addonConfigManager.createNamedAccess(manifest.id);
            const addonDb = this.deps.addonDatabase.createAccess(manifest.id, this.deps.databaseManager.getDb(), this.deps.databaseManager.driver);
            const context = (0, AddonContext_1.createAddonContext)({
                addonId: manifest.id,
                logger: addonLogger,
                db: addonDb,
                config: addonConfig,
                configs: addonConfigs,
                commands: this.deps.commandManager.createRegistrar(manifest.id),
                events: this.deps.eventBus.createSubscriber(manifest.id),
                permissions: this.deps.permissionManager.createAccessor(manifest.id),
                registry: this.registry,
                moduleManager: this.deps.moduleManager,
                client: this.deps.client,
                embeds: this.deps.embedFactory,
            });
            instance.context = context;
            if (manifest.permissions) {
                for (const perm of manifest.permissions) {
                    this.deps.permissionManager.define(perm);
                }
            }
            await instance.onLoad();
            entry.instance = instance;
            this.registry.setState(manifest.id, 'LOADED');
            this.deps.eventBus.emit('addon:loaded', manifest.id);
            this.log.debug(`Loaded addon: ${manifest.name} v${manifest.version}`);
        }
        catch (error) {
            this.failAddon(manifest.id, error, `Failed to load addon "${manifest.id}"`);
        }
    }
    async enableAddon(addonId) {
        const entry = this.registry.get(addonId);
        if (!entry || entry.state !== 'LOADED')
            return;
        try {
            await entry.instance.onEnable();
            this.registry.setState(addonId, 'ENABLED');
            this.deps.eventBus.emit('addon:enabled', addonId);
            this.log.debug(`Enabled addon: ${entry.manifest.name}`);
        }
        catch (error) {
            this.failAddon(addonId, error, `Failed to enable addon "${addonId}"`);
        }
    }
    async disableAddon(addonId) {
        const entry = this.registry.get(addonId);
        if (!entry || entry.state !== 'ENABLED')
            return;
        try {
            await entry.instance.onDisable();
        }
        catch (error) {
            this.log.error(`Error during onDisable for "${addonId}"`, error);
        }
        this.deps.eventBus.removeAllForAddon(addonId);
        this.deps.commandManager.unregisterAll(addonId);
        this.deps.permissionManager.removeAllForAddon(addonId);
        this.registry.setState(addonId, 'DISABLED');
        this.deps.eventBus.emit('addon:disabled', addonId);
        this.log.info(`Disabled addon: ${entry.manifest.name}`);
    }
    /**
     * Hot reload: disable -> recompile -> load -> enable -> redeploy commands.
     */
    async reloadAddon(addonId) {
        const entry = this.registry.get(addonId);
        if (!entry) {
            this.log.warn(`Cannot reload unknown addon "${addonId}"`);
            return;
        }
        this.log.info(`Reloading addon: ${entry.manifest.name}...`);
        if (entry.state === 'ENABLED') {
            await this.disableAddon(addonId);
        }
        try {
            const outDir = await this.compiler.compile(entry.manifest.id, entry.sourceDir);
            entry.outDir = outDir;
            this.registry.setState(addonId, 'COMPILED');
        }
        catch (error) {
            this.failAddon(addonId, error, `Failed to recompile addon "${addonId}"`);
            return;
        }
        await this.loadAddon(entry);
        if (entry.state !== 'LOADED')
            return;
        await this.enableAddon(addonId);
        await this.deployCommands();
        this.log.info(`Addon "${entry.manifest.name}" reloaded successfully`);
    }
    async disableAll() {
        const addons = this.registry.getAll().filter((a) => a.state === 'ENABLED');
        for (const addon of addons.reverse()) {
            await this.disableAddon(addon.manifest.id);
        }
    }
    failAddon(addonId, error, message) {
        this.log.error(message, error);
        this.registry.setState(addonId, 'FAILED');
        this.deps.eventBus.emit('addon:error', addonId, error);
    }
    async deployCommands() {
        const commands = this.deps.commandManager.getAll();
        if (commands.length === 0) {
            this.log.debug('No commands to deploy');
            return;
        }
        await this.deps.commandDeployer.deploy(commands, this.deps.clientId, this.deps.token, this.deps.devGuildId);
    }
}
exports.AddonManager = AddonManager;
//# sourceMappingURL=AddonManager.js.map