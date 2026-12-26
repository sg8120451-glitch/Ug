"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddonRegistry = void 0;
class AddonRegistry {
    entries = new Map();
    apis = new Map();
    logger;
    constructor(logger) {
        this.logger = logger;
    }
    register(entry) {
        this.entries.set(entry.manifest.id, entry);
    }
    get(addonId) {
        return this.entries.get(addonId);
    }
    getAll() {
        return Array.from(this.entries.values());
    }
    has(addonId) {
        return this.entries.has(addonId);
    }
    remove(addonId) {
        this.entries.delete(addonId);
        this.apis.delete(addonId);
    }
    setState(addonId, state) {
        const entry = this.entries.get(addonId);
        if (entry) {
            entry.state = state;
        }
    }
    exposeAPI(addonId, api) {
        this.apis.set(addonId, api);
        this.logger.debug(`Addon "${addonId}" exposed an inter-addon API`);
    }
    getAPI(addonId) {
        return this.apis.get(addonId);
    }
    isEnabled(addonId) {
        const entry = this.entries.get(addonId);
        return entry?.state === 'ENABLED';
    }
}
exports.AddonRegistry = AddonRegistry;
//# sourceMappingURL=AddonRegistry.js.map