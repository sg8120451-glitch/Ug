"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disabledModules = exports.permissions = exports.addonRegistry = void 0;
const mysql_core_1 = require("drizzle-orm/mysql-core");
exports.addonRegistry = (0, mysql_core_1.mysqlTable)('addon_registry', {
    id: (0, mysql_core_1.serial)('id').primaryKey(),
    name: (0, mysql_core_1.varchar)('name', { length: 255 }).notNull().unique(),
    version: (0, mysql_core_1.varchar)('version', { length: 255 }).notNull(),
    state: (0, mysql_core_1.varchar)('state', { length: 50 }).notNull(),
    loadedAt: (0, mysql_core_1.varchar)('loaded_at', { length: 255 }).notNull(),
});
exports.permissions = (0, mysql_core_1.mysqlTable)('permissions', {
    id: (0, mysql_core_1.serial)('id').primaryKey(),
    guildId: (0, mysql_core_1.varchar)('guild_id', { length: 255 }).notNull(),
    roleId: (0, mysql_core_1.varchar)('role_id', { length: 255 }).notNull(),
    permissionNode: (0, mysql_core_1.varchar)('permission_node', { length: 255 }).notNull(),
    granted: (0, mysql_core_1.boolean)('granted').notNull(),
});
exports.disabledModules = (0, mysql_core_1.mysqlTable)('disabled_modules', {
    guildId: (0, mysql_core_1.varchar)('guild_id', { length: 255 }).notNull(),
    addonId: (0, mysql_core_1.varchar)('addon_id', { length: 255 }).notNull(),
});
//# sourceMappingURL=schema.mysql.js.map