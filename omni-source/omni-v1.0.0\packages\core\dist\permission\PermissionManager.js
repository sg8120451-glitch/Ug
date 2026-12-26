"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionManager = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../database/schema");
class PermissionManager {
    client;
    dbManager;
    logger;
    definitions = new Map();
    constructor(client, dbManager, logger) {
        this.client = client;
        this.dbManager = dbManager;
        this.logger = logger;
    }
    define(definition) {
        if (this.definitions.has(definition.id)) {
            this.logger.warn(`Permission node "${definition.id}" is already defined - overwriting.`);
        }
        this.definitions.set(definition.id, definition);
        this.logger.debug(`Registered permission node: ${definition.id}`);
    }
    async check(guildId, userId, permissionId) {
        const guild = this.client.guilds.cache.get(guildId);
        if (!guild)
            return false;
        let member;
        try {
            member = await guild.members.fetch(userId);
        }
        catch {
            return false;
        }
        if (guild.ownerId === userId)
            return true;
        const { db, table } = this.getPermissionsTable();
        const memberRoleIds = member.roles.cache.map((r) => r.id);
        const overrides = await db
            .select()
            .from(table)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(table.guildId, guildId), (0, drizzle_orm_1.eq)(table.permissionNode, permissionId)));
        const applicable = overrides.filter((o) => memberRoleIds.includes(o.roleId));
        if (applicable.length > 0) {
            return applicable.some((o) => o.granted);
        }
        const definition = this.definitions.get(permissionId);
        if (!definition) {
            this.logger.warn(`Permission check for undefined node "${permissionId}" - denying by default.`);
            return false;
        }
        if (!definition.defaultDiscordPermissions ||
            definition.defaultDiscordPermissions.length === 0) {
            return true;
        }
        return definition.defaultDiscordPermissions.every((perm) => member.permissions.has(perm));
    }
    getDefinitions() {
        return Array.from(this.definitions.values());
    }
    getDefinition(id) {
        return this.definitions.get(id);
    }
    createAccessor(addonId) {
        return {
            define: (definition) => {
                const prefixed = {
                    ...definition,
                    id: this.resolveId(addonId, definition.id),
                };
                this.define(prefixed);
            },
            check: (guildId, userId, permissionId) => {
                return this.check(guildId, userId, this.resolveId(addonId, permissionId));
            },
        };
    }
    async grant(guildId, roleId, node) {
        await this.upsertOverride(guildId, roleId, node, true);
    }
    async deny(guildId, roleId, node) {
        await this.upsertOverride(guildId, roleId, node, false);
    }
    async reset(guildId, roleId, node) {
        const { db, table } = this.getPermissionsTable();
        await db
            .delete(table)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(table.guildId, guildId), (0, drizzle_orm_1.eq)(table.roleId, roleId), (0, drizzle_orm_1.eq)(table.permissionNode, node)));
    }
    async listOverrides(guildId, roleId) {
        const { db, table } = this.getPermissionsTable();
        const conditions = [(0, drizzle_orm_1.eq)(table.guildId, guildId)];
        if (roleId)
            conditions.push((0, drizzle_orm_1.eq)(table.roleId, roleId));
        return db
            .select({
            roleId: table.roleId,
            permissionNode: table.permissionNode,
            granted: table.granted,
        })
            .from(table)
            .where((0, drizzle_orm_1.and)(...conditions));
    }
    removeAllForAddon(addonId) {
        for (const [id] of this.definitions) {
            if (id.startsWith(`${addonId}.`)) {
                this.definitions.delete(id);
            }
        }
    }
    async upsertOverride(guildId, roleId, node, granted) {
        await this.reset(guildId, roleId, node);
        const { db, table } = this.getPermissionsTable();
        await db.insert(table).values({ guildId, roleId, permissionNode: node, granted });
    }
    getPermissionsTable() {
        const db = this.dbManager.getDb();
        const { permissions: table } = (0, schema_1.getCoreSchema)(this.dbManager.driver);
        return { db, table };
    }
    resolveId(addonId, rawId) {
        return rawId.includes('.') ? rawId : `${addonId}.${rawId}`;
    }
}
exports.PermissionManager = PermissionManager;
//# sourceMappingURL=PermissionManager.js.map