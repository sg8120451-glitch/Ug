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
exports.AddonLoader = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Discovers addons from the `addons/` directory and returns them in
 * dependency-sorted order.
 */
class AddonLoader {
    addonsDir;
    logger;
    constructor(addonsDir, logger) {
        this.addonsDir = addonsDir;
        this.logger = logger;
    }
    discover() {
        if (!fs.existsSync(this.addonsDir)) {
            this.logger.info('Addons directory does not exist, creating it');
            fs.mkdirSync(this.addonsDir, { recursive: true });
            return [];
        }
        const entries = fs.readdirSync(this.addonsDir, { withFileTypes: true });
        const discovered = [];
        for (const entry of entries) {
            if (!entry.isDirectory())
                continue;
            const addonDir = path.join(this.addonsDir, entry.name);
            const manifestPath = path.join(addonDir, 'addon.manifest.json');
            if (!fs.existsSync(manifestPath)) {
                this.logger.debug(`Skipping ${entry.name}: no addon.manifest.json`);
                continue;
            }
            try {
                const raw = fs.readFileSync(manifestPath, 'utf-8');
                const manifest = JSON.parse(raw);
                if (!manifest.id || !manifest.name || !manifest.main) {
                    this.logger.warn(`Invalid manifest in ${entry.name}: missing required fields (id, name, main)`);
                    continue;
                }
                discovered.push({ manifest, sourceDir: addonDir });
                this.logger.debug(`Discovered addon: ${manifest.name} (${manifest.id} v${manifest.version})`);
            }
            catch (error) {
                this.logger.error(`Failed to read manifest for ${entry.name}`, error);
            }
        }
        return this.topologicalSort(discovered);
    }
    /** @throws on circular dependencies. */
    topologicalSort(addons) {
        const addonMap = new Map(addons.map((a) => [a.manifest.id, a]));
        const sorted = [];
        const visited = new Set();
        const visiting = new Set();
        const visit = (id) => {
            if (visited.has(id))
                return;
            if (visiting.has(id)) {
                throw new Error(`Circular dependency detected involving addon "${id}"`);
            }
            visiting.add(id);
            const addon = addonMap.get(id);
            if (addon) {
                const deps = addon.manifest.dependencies ?? [];
                for (const dep of deps) {
                    if (!addonMap.has(dep)) {
                        this.logger.warn(`Addon "${id}" depends on "${dep}" which is not installed`);
                        continue;
                    }
                    visit(dep);
                }
                sorted.push(addon);
            }
            visiting.delete(id);
            visited.add(id);
        };
        for (const addon of addons) {
            visit(addon.manifest.id);
        }
        return sorted;
    }
}
exports.AddonLoader = AddonLoader;
//# sourceMappingURL=AddonLoader.js.map