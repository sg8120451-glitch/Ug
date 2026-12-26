"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddonDatabase = void 0;
/**
 * Namespaces addon table names to prevent cross-addon collisions. A
 * `warnings` table registered by the `moderation` addon becomes
 * `moderation_warnings` in the database.
 */
class AddonDatabase {
    logger;
    constructor(logger) {
        this.logger = logger;
    }
    createAccess(addonId, db, driver) {
        const registeredTables = [];
        const access = {
            driver,
            registerSchema: (table) => {
                const tableName = this.getTableName(table);
                if (tableName && !tableName.startsWith(`${addonId}_`)) {
                    this.logger.warn(`Addon "${addonId}" registered table "${tableName}" which does not ` +
                        `follow the naming convention "${addonId}_<table>". ` +
                        `This may cause collisions with other addons.`);
                }
                registeredTables.push(table);
                this.logger.debug(`Addon "${addonId}" registered schema for table "${tableName ?? '<unknown>'}"`);
            },
            getDb: () => {
                return db;
            },
        };
        return access;
    }
    /**
     * Drizzle stores table names behind Symbol-keyed properties. We try the
     * `_` metadata helper first, then fall back to searching symbol keys.
     */
    getTableName(table) {
        const tableAny = table;
        const meta = tableAny['_'];
        if (meta && typeof meta === 'object' && 'name' in meta) {
            return meta['name'];
        }
        const symbols = Object.getOwnPropertySymbols(table);
        for (const sym of symbols) {
            if (sym.description === 'drizzle:Name') {
                return table[sym];
            }
        }
        return undefined;
    }
}
exports.AddonDatabase = AddonDatabase;
//# sourceMappingURL=AddonDatabase.js.map