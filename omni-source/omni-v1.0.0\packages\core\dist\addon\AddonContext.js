"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAddonContext = createAddonContext;
function createAddonContext(deps) {
    const interAddonAPI = {
        expose: (api) => {
            deps.registry.exposeAPI(deps.addonId, api);
        },
        getAPI: (addonId) => {
            return deps.registry.getAPI(addonId);
        },
        isEnabled: (addonId) => {
            return deps.registry.isEnabled(addonId);
        },
    };
    const moduleAccessor = {
        isEnabled: (guildId) => {
            return deps.moduleManager.isEnabled(guildId, deps.addonId);
        },
    };
    return {
        logger: deps.logger,
        db: deps.db,
        config: deps.config,
        configs: deps.configs,
        commands: deps.commands,
        events: deps.events,
        permissions: deps.permissions,
        addons: interAddonAPI,
        modules: moduleAccessor,
        client: deps.client,
        embeds: deps.embeds,
    };
}
//# sourceMappingURL=AddonContext.js.map