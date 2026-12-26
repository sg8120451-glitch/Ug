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
exports.OmniBot = void 0;
const discord_js_1 = require("discord.js");
const Logger_1 = require("./logger/Logger");
const ConfigManager_1 = require("./config/ConfigManager");
const DatabaseManager_1 = require("./database/DatabaseManager");
const EventBus_1 = require("./event/EventBus");
const CommandManager_1 = require("./command/CommandManager");
const CommandDeployer_1 = require("./command/CommandDeployer");
const CommandGuard_1 = require("./command/CommandGuard");
const PermissionManager_1 = require("./permission/PermissionManager");
const AddonConfigManager_1 = require("./config/AddonConfigManager");
const BotConfigManager_1 = require("./config/BotConfigManager");
const AddonDatabase_1 = require("./database/AddonDatabase");
const AddonManager_1 = require("./addon/AddonManager");
const EmbedFactory_1 = require("./embed/EmbedFactory");
const ModuleManager_1 = require("./module/ModuleManager");
const path = __importStar(require("path"));
class OmniBot {
    client;
    config;
    logger;
    databaseManager;
    addonManager;
    commandManager;
    commandGuard;
    embedFactory;
    moduleManager;
    permissionManager;
    commandLog;
    projectRoot;
    constructor(projectRoot = process.cwd()) {
        this.projectRoot = projectRoot;
    }
    async start() {
        const configManager = new ConfigManager_1.ConfigManager();
        try {
            this.config = configManager.load(this.projectRoot);
        }
        catch (err) {
            if (/missing required environment/i.test(err?.message ?? '')) {
                console.error(`\n  [Omni] ${err.message}\n`);
                err._omniHandled = true;
            }
            throw err;
        }
        this.logger = new Logger_1.Logger(this.config.logLevel);
        const log = this.logger.createLogger('Core');
        this.commandLog = this.logger.createLogger('CommandHandler');
        log.info('Starting Omni...');
        this.client = new discord_js_1.Client({
            intents: [
                discord_js_1.GatewayIntentBits.Guilds,
                discord_js_1.GatewayIntentBits.GuildMembers,
                discord_js_1.GatewayIntentBits.GuildMessages,
                discord_js_1.GatewayIntentBits.GuildMessageReactions,
                discord_js_1.GatewayIntentBits.GuildVoiceStates,
                discord_js_1.GatewayIntentBits.MessageContent,
            ],
        });
        this.databaseManager = new DatabaseManager_1.DatabaseManager(this.config.db, this.logger.createLogger('Database'));
        try {
            await this.databaseManager.connect();
        }
        catch (err) {
            this.handleDatabaseError(log, err);
        }
        const eventBus = new EventBus_1.EventBus(this.client, this.logger.createLogger('EventBus'));
        this.commandManager = new CommandManager_1.CommandManager(this.logger.createLogger('CommandManager'));
        const commandDeployer = new CommandDeployer_1.CommandDeployer(this.logger.createLogger('CommandDeployer'));
        this.permissionManager = new PermissionManager_1.PermissionManager(this.client, this.databaseManager, this.logger.createLogger('PermissionManager'));
        const botConfigManager = new BotConfigManager_1.BotConfigManager(this.projectRoot);
        const botConfig = botConfigManager.load();
        log.debug(`Loaded bot config (brand color: ${botConfig.branding.color})`);
        this.embedFactory = new EmbedFactory_1.EmbedFactory(botConfig.branding);
        this.moduleManager = new ModuleManager_1.ModuleManager(this.databaseManager, this.logger.createLogger('ModuleManager'));
        this.commandGuard = new CommandGuard_1.CommandGuard(this.permissionManager.createAccessor('core'), this.commandManager, this.moduleManager, this.logger.createLogger('CommandGuard'));
        const addonConfigManager = new AddonConfigManager_1.AddonConfigManager(path.join(this.projectRoot, 'config', 'addons'), this.logger.createLogger('AddonConfig'));
        const addonDatabase = new AddonDatabase_1.AddonDatabase(this.logger.createLogger('AddonDatabase'));
        this.addonManager = new AddonManager_1.AddonManager({
            client: this.client,
            logger: this.logger,
            eventBus,
            commandManager: this.commandManager,
            commandDeployer,
            permissionManager: this.permissionManager,
            addonConfigManager,
            addonDatabase,
            databaseManager: this.databaseManager,
            embedFactory: this.embedFactory,
            moduleManager: this.moduleManager,
            projectRoot: this.projectRoot,
            token: this.config.token,
            clientId: this.config.clientId,
            devGuildId: this.config.devGuildId,
        });
        this.registerModuleCommand();
        this.registerPermissionsCommand();
        this.client.on(discord_js_1.Events.InteractionCreate, (interaction) => {
            this.handleInteraction(interaction).catch((err) => {
                log.error('Unhandled error in interaction handler', err);
            });
        });
        this.client.once(discord_js_1.Events.ClientReady, async (readyClient) => {
            log.info(`Logged in as ${readyClient.user.tag}`);
            const activityTypeMap = {
                Playing: discord_js_1.ActivityType.Playing,
                Listening: discord_js_1.ActivityType.Listening,
                Watching: discord_js_1.ActivityType.Watching,
                Competing: discord_js_1.ActivityType.Competing,
            };
            readyClient.user.setPresence({
                status: botConfig.presence.status,
                activities: [{
                        type: activityTypeMap[botConfig.presence.activityType] ?? discord_js_1.ActivityType.Playing,
                        name: botConfig.presence.activityText,
                    }],
            });
            await this.addonManager.startAll();
            log.info('Omni is ready!');
        });
        this.setupShutdown(log);
        try {
            await this.client.login(this.config.token);
        }
        catch (err) {
            this.handleLoginError(log, err);
        }
    }
    async stop() {
        const log = this.logger.createLogger('Core');
        log.info('Shutting down Omni...');
        await this.addonManager.disableAll();
        this.client.destroy();
        await this.databaseManager.close();
        log.info('Omni has been shut down');
    }
    getAddonManager() {
        return this.addonManager;
    }
    async replyError(interaction, title, message) {
        const embed = this.embedFactory.error(title, message);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ embeds: [embed], ephemeral: true });
        }
        else {
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
    registerModuleCommand() {
        const data = new discord_js_1.SlashCommandBuilder()
            .setName('module')
            .setDescription('Enable or disable modules for this server')
            .setDefaultMemberPermissions(discord_js_1.PermissionFlagsBits.ManageGuild)
            .addSubcommand((sub) => sub
            .setName('list')
            .setDescription('List all modules and their status'))
            .addSubcommand((sub) => sub
            .setName('enable')
            .setDescription('Enable a module in this server')
            .addStringOption((opt) => opt
            .setName('name')
            .setDescription('The module to enable')
            .setRequired(true)
            .setAutocomplete(true)))
            .addSubcommand((sub) => sub
            .setName('disable')
            .setDescription('Disable a module in this server')
            .addStringOption((opt) => opt
            .setName('name')
            .setDescription('The module to disable')
            .setRequired(true)
            .setAutocomplete(true)));
        const getEnabledAddons = () => this.addonManager.getRegistry().getAll().filter((a) => a.state === 'ENABLED');
        this.commandManager.register('core', {
            data,
            guildOnly: true,
            execute: async (interaction) => {
                const sub = interaction.options.getSubcommand();
                const guildId = interaction.guild.id;
                const allAddons = getEnabledAddons();
                if (sub === 'list') {
                    const disabledSet = new Set(await this.moduleManager.getDisabledModules(guildId));
                    const lines = allAddons.map((a) => {
                        const status = disabledSet.has(a.manifest.id) ? '\u274c Disabled' : '\u2705 Enabled';
                        return `**${a.manifest.name}** (\`${a.manifest.id}\`) - ${status}`;
                    });
                    const embed = this.embedFactory.info('Module Status', lines.length > 0 ? lines.join('\n') : 'No modules loaded.');
                    await interaction.reply({ embeds: [embed], ephemeral: true });
                    return;
                }
                const name = interaction.options.getString('name', true);
                const addon = allAddons.find((a) => a.manifest.id === name);
                if (!addon) {
                    await interaction.reply({
                        embeds: [this.embedFactory.error('Not Found', `No module found with ID \`${name}\`.`)],
                        ephemeral: true,
                    });
                    return;
                }
                const enabling = sub === 'enable';
                await (enabling
                    ? this.moduleManager.enable(guildId, name)
                    : this.moduleManager.disable(guildId, name));
                const embed = enabling
                    ? this.embedFactory.success('Module Enabled', `**${addon.manifest.name}** is now enabled in this server.`)
                    : this.embedFactory.warning('Module Disabled', `**${addon.manifest.name}** is now disabled in this server.`);
                await interaction.reply({ embeds: [embed], ephemeral: true });
            },
            autocomplete: async (interaction) => {
                const focused = interaction.options.getFocused().toLowerCase();
                const choices = getEnabledAddons()
                    .filter((a) => a.manifest.id.toLowerCase().includes(focused) ||
                    a.manifest.name.toLowerCase().includes(focused))
                    .slice(0, 25)
                    .map((a) => ({ name: a.manifest.name, value: a.manifest.id }));
                await interaction.respond(choices);
            },
        });
    }
    registerPermissionsCommand() {
        const roleAddonNodeSubcommand = (name, description) => (sub) => sub
            .setName(name)
            .setDescription(description)
            .addRoleOption((opt) => opt.setName('role').setDescription('The target role').setRequired(true))
            .addStringOption((opt) => opt.setName('addon').setDescription('The addon that owns the permission').setRequired(true).setAutocomplete(true))
            .addStringOption((opt) => opt.setName('node').setDescription('The permission node').setRequired(true).setAutocomplete(true));
        const data = new discord_js_1.SlashCommandBuilder()
            .setName('permissions')
            .setDescription('Manage permission overrides for roles')
            .setDefaultMemberPermissions(discord_js_1.PermissionFlagsBits.ManageRoles)
            .addSubcommand(roleAddonNodeSubcommand('grant', 'Grant a permission node to a role'))
            .addSubcommand(roleAddonNodeSubcommand('deny', 'Deny a permission node for a role'))
            .addSubcommand(roleAddonNodeSubcommand('reset', 'Remove a permission override for a role'))
            .addSubcommand((sub) => sub
            .setName('list')
            .setDescription('List all permission overrides')
            .addRoleOption((opt) => opt.setName('role').setDescription('Filter by role (optional)').setRequired(false)));
        this.commandManager.register('core', {
            data,
            guildOnly: true,
            execute: async (interaction) => {
                const sub = interaction.options.getSubcommand();
                const guildId = interaction.guild.id;
                if (sub === 'list') {
                    const role = interaction.options.getRole('role');
                    const overrides = await this.permissionManager.listOverrides(guildId, role?.id);
                    if (overrides.length === 0) {
                        const desc = role
                            ? `No permission overrides found for <@&${role.id}>.`
                            : 'No permission overrides found in this server.';
                        await interaction.reply({ embeds: [this.embedFactory.info('Permission Overrides', desc)], ephemeral: true });
                        return;
                    }
                    const lines = overrides.map((o) => `<@&${o.roleId}> - \`${o.permissionNode}\` - ${o.granted ? '\u2705 Granted' : '\u274c Denied'}`);
                    const embed = this.embedFactory.info('Permission Overrides', lines.join('\n'));
                    await interaction.reply({ embeds: [embed], ephemeral: true });
                    return;
                }
                const role = interaction.options.getRole('role', true);
                const addonId = interaction.options.getString('addon', true);
                const nodeName = interaction.options.getString('node', true);
                const fullNode = `${addonId}.${nodeName}`;
                const definition = this.permissionManager.getDefinition(fullNode);
                if (!definition) {
                    await interaction.reply({
                        embeds: [this.embedFactory.error('Invalid Node', `Permission node \`${fullNode}\` is not registered.`)],
                        ephemeral: true,
                    });
                    return;
                }
                const actions = {
                    grant: {
                        action: () => this.permissionManager.grant(guildId, role.id, fullNode),
                        embed: () => this.embedFactory.success('Permission Granted', `Granted \`${fullNode}\` to <@&${role.id}>.`),
                    },
                    deny: {
                        action: () => this.permissionManager.deny(guildId, role.id, fullNode),
                        embed: () => this.embedFactory.warning('Permission Denied', `Denied \`${fullNode}\` for <@&${role.id}>.`),
                    },
                    reset: {
                        action: () => this.permissionManager.reset(guildId, role.id, fullNode),
                        embed: () => this.embedFactory.info('Permission Reset', `Removed override for \`${fullNode}\` on <@&${role.id}>.`),
                    },
                };
                const { action, embed } = actions[sub];
                await action();
                await interaction.reply({ embeds: [embed()], ephemeral: true });
            },
            autocomplete: async (interaction) => {
                const focused = interaction.options.getFocused(true);
                const allDefs = this.permissionManager.getDefinitions();
                if (focused.name === 'addon') {
                    const addonIds = [...new Set(allDefs.map((d) => d.id.split('.')[0]))];
                    const filtered = addonIds
                        .filter((id) => id.toLowerCase().includes(focused.value.toLowerCase()))
                        .slice(0, 25)
                        .map((id) => ({ name: id, value: id }));
                    await interaction.respond(filtered);
                }
                else if (focused.name === 'node') {
                    const selectedAddon = interaction.options.getString('addon') ?? '';
                    const filtered = allDefs
                        .filter((d) => d.id.startsWith(`${selectedAddon}.`))
                        .filter((d) => {
                        const shortName = d.id.slice(selectedAddon.length + 1);
                        return shortName.toLowerCase().includes(focused.value.toLowerCase());
                    })
                        .slice(0, 25)
                        .map((d) => {
                        const shortName = d.id.slice(selectedAddon.length + 1);
                        return { name: `${shortName} - ${d.description}`, value: shortName };
                    });
                    await interaction.respond(filtered);
                }
            },
        });
    }
    async handleInteraction(interaction) {
        if (interaction.isChatInputCommand()) {
            const command = this.commandManager.get(interaction.commandName);
            if (!command)
                return;
            const guardResult = await this.commandGuard.check(interaction, command);
            if (!guardResult.allowed) {
                await this.replyError(interaction, 'Command Denied', guardResult.reason);
                return;
            }
            try {
                await command.execute(interaction);
            }
            catch (error) {
                this.commandLog.error(`Error executing /${interaction.commandName}`, error);
                await this.replyError(interaction, 'Command Error', 'An unexpected error occurred while running this command.');
            }
        }
        else if (interaction.isAutocomplete()) {
            const command = this.commandManager.get(interaction.commandName);
            if (!command?.autocomplete)
                return;
            try {
                await command.autocomplete(interaction);
            }
            catch (error) {
                this.commandLog.error(`Error in autocomplete for /${interaction.commandName}`, error);
            }
        }
    }
    setupShutdown(log) {
        let shuttingDown = false;
        const shutdown = async () => {
            if (shuttingDown)
                return;
            shuttingDown = true;
            log.info('Received shutdown signal');
            await this.stop();
            process.exit(0);
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
        process.on('uncaughtException', (error) => {
            log.error('Uncaught exception', error);
        });
        process.on('unhandledRejection', (reason) => {
            log.error('Unhandled rejection', reason);
        });
    }
    startupHint(log, err, message, steps) {
        log.error(`${message}\n\n${steps.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}\n`);
        err._omniHandled = true;
        throw err;
    }
    handleDatabaseError(log, err) {
        const msg = err?.message ?? '';
        if (/could not locate the bindings file/i.test(msg) || /native module/i.test(msg)) {
            this.startupHint(log, err, 'The better-sqlite3 native module is not built for your platform.', [
                'Run: pnpm rebuild better-sqlite3',
                'If that fails, ensure you have build tools installed:\n' +
                    '     - Windows: npm install -g windows-build-tools\n' +
                    '     - macOS: xcode-select --install\n' +
                    '     - Linux: sudo apt install build-essential python3',
                'Restart Omni',
            ]);
        }
        if (/ECONNREFUSED/i.test(msg) || /ENOTFOUND/i.test(msg) || /access denied/i.test(msg)) {
            this.startupHint(log, err, 'Could not connect to the MySQL database.', [
                'Verify the database server is running',
                'Check your .env file: OMNI_DB_HOST, OMNI_DB_PORT, OMNI_DB_USER, OMNI_DB_PASSWORD, OMNI_DB_NAME',
                'Ensure the database user has access to the specified database',
                'To switch to SQLite instead, set OMNI_DB_DRIVER=sqlite in .env',
            ]);
        }
        if (/mysql2.*not installed/i.test(msg)) {
            this.startupHint(log, err, 'MySQL driver selected but the mysql2 package is not installed.', [
                'Install it: pnpm add mysql2',
                'Or switch to SQLite: set OMNI_DB_DRIVER=sqlite in .env',
            ]);
        }
        log.error(`Database connection failed: ${msg}`);
        throw err;
    }
    handleLoginError(log, err) {
        const msg = err?.message ?? '';
        const code = err?.code;
        const hint = this.startupHint.bind(this, log, err);
        if (code === 4014 || /disallowed intents/i.test(msg)) {
            hint('Discord rejected the connection due to disallowed intents.', [
                'Go to https://discord.com/developers/applications',
                'Select your bot application',
                'Navigate to Bot → Privileged Gateway Intents',
                'Enable: Message Content Intent, Server Members Intent, Presence Intent',
                'Save and restart Omni',
            ]);
        }
        if (code === 4004 || code === 'TokenInvalid' || /invalid token/i.test(msg) || /authentication failed/i.test(msg)) {
            hint('The bot token is invalid or has been reset.', [
                'Go to https://discord.com/developers/applications',
                'Select your bot → Bot → Reset Token',
                'Copy the new token into your .env file as OMNI_TOKEN=<token>',
                'Restart Omni',
            ]);
        }
        if (code === 4013 || /invalid intents/i.test(msg)) {
            hint('The bot requested invalid gateway intents.', [
                'This is likely a bug in Omni - please report it at https://github.com/your-org/omni/issues',
                'As a workaround, check that your discord.js version is up to date: pnpm update discord.js',
            ]);
        }
        if (code === 4011 || /sharding required/i.test(msg)) {
            hint('Your bot is in too many servers and requires sharding.', [
                'This means your bot has joined over 2,500 servers',
                'Sharding support is not yet available in Omni',
                'See https://discordjs.guide/sharding/ for manual setup',
            ]);
        }
        if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
            hint('Could not reach Discord - DNS resolution failed.', [
                'Check your internet connection',
                'If behind a proxy, set the HTTPS_PROXY environment variable',
                'Try again in a few moments',
            ]);
        }
        if (code === 'ECONNREFUSED' || code === 'ECONNRESET' || code === 'ETIMEDOUT') {
            hint('Could not connect to Discord - the connection was refused or timed out.', [
                'Check your internet connection and firewall settings',
                'Discord may be experiencing an outage - check https://discordstatus.com',
                'If behind a proxy, set the HTTPS_PROXY environment variable',
            ]);
        }
        if (err?.status >= 500 || /50[0-9]/i.test(code?.toString() ?? '')) {
            hint('Discord returned a server error (5xx).', [
                'Discord may be experiencing an outage - check https://discordstatus.com',
                'Wait a few minutes and try again',
            ]);
        }
        log.error(`Failed to connect to Discord: ${msg}`);
        throw err;
    }
}
exports.OmniBot = OmniBot;
//# sourceMappingURL=OmniBot.js.map