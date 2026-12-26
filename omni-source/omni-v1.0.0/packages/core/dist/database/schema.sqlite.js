"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disabledModules = exports.permissions = exports.addonRegistry = exports.ADDON_STATES = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
exports.ADDON_STATES = ['DISCOVERED', 'COMPILED', 'LOADED', 'ENABLED', 'DISABLED', 'FAILED'];
exports.addonRegistry = (0, sqlite_core_1.sqliteTable)('addon_registry', {
    id: (0, sqlite_core_1.integer)('id').primaryKey({ autoIncrement: true }),
    name: (0, sqlite_core_1.text)('name').notNull().unique(),
    version: (0, sqlite_core_1.text)('version').notNull(),
    state: (0, sqlite_core_1.text)('state', { enum: [...exports.ADDON_STATES] }).notNull(),
    loadedAt: (0, sqlite_core_1.text)('loaded_at').notNull(),
});
exports.permissions = (0, sqlite_core_1.sqliteTable)('permissions', {
    id: (0, sqlite_core_1.integer)('id').primaryKey({ autoIncrement: true }),
    guildId: (0, sqlite_core_1.text)('guild_id').notNull(),
    roleId: (0, sqlite_core_1.text)('role_id').notNull(),
    permissionNode: (0, sqlite_core_1.text)('permission_node').notNull(),
    granted: (0, sqlite_core_1.integer)('granted', { mode: 'boolean' }).notNull(),
});
exports.disabledModules = (0, sqlite_core_1.sqliteTable)('disabled_modules', {
    guildId: (0, sqlite_core_1.text)('guild_id').notNull(),
    addonId: (0, sqlite_core_1.text)('addon_id').notNull(),
}, (table) => [(0, sqlite_core_1.primaryKey)({ columns: [table.guildId, table.addonId] })]);
//# sourceMappingURL=schema.sqlite.js.map