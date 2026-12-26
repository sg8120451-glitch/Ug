"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModuleManager = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../database/schema");
class ModuleManager {
    db;
    logger;
    constructor(db, logger) {
        this.db = db;
        this.logger = logger;
    }
    get table() {
        return (0, schema_1.getCoreSchema)(this.db.driver).disabledModules;
    }
    get drizzle() {
        return this.db.getDb();
    }
    async isEnabled(guildId, addonId) {
        const t = this.table;
        const rows = await this.drizzle
            .select()
            .from(t)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(t.guildId, guildId), (0, drizzle_orm_1.eq)(t.addonId, addonId)));
        return rows.length === 0;
    }
    async disable(guildId, addonId) {
        if (!(await this.isEnabled(guildId, addonId)))
            return;
        await this.drizzle.insert(this.table).values({ guildId, addonId });
        this.logger.info(`Disabled module "${addonId}" in guild ${guildId}`);
    }
    async enable(guildId, addonId) {
        const t = this.table;
        await this.drizzle
            .delete(t)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(t.guildId, guildId), (0, drizzle_orm_1.eq)(t.addonId, addonId)));
        this.logger.info(`Enabled module "${addonId}" in guild ${guildId}`);
    }
    async getDisabledModules(guildId) {
        const t = this.table;
        const rows = await this.drizzle
            .select({ addonId: t.addonId })
            .from(t)
            .where((0, drizzle_orm_1.eq)(t.guildId, guildId));
        return rows.map((r) => r.addonId);
    }
}
exports.ModuleManager = ModuleManager;
//# sourceMappingURL=ModuleManager.js.map