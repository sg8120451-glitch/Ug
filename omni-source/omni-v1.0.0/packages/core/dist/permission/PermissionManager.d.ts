import type { Client } from 'discord.js';
import type { PermissionDefinition, PermissionAccessor } from '../types/permission';
import type { AddonLogger } from '../types/addon';
import type { DatabaseManager } from '../database/DatabaseManager';
export declare class PermissionManager {
    private readonly client;
    private readonly dbManager;
    private readonly logger;
    private readonly definitions;
    constructor(client: Client, dbManager: DatabaseManager, logger: AddonLogger);
    define(definition: PermissionDefinition): void;
    check(guildId: string, userId: string, permissionId: string): Promise<boolean>;
    getDefinitions(): PermissionDefinition[];
    getDefinition(id: string): PermissionDefinition | undefined;
    createAccessor(addonId: string): PermissionAccessor;
    grant(guildId: string, roleId: string, node: string): Promise<void>;
    deny(guildId: string, roleId: string, node: string): Promise<void>;
    reset(guildId: string, roleId: string, node: string): Promise<void>;
    listOverrides(guildId: string, roleId?: string): Promise<Array<{
        roleId: string;
        permissionNode: string;
        granted: boolean;
    }>>;
    removeAllForAddon(addonId: string): void;
    private upsertOverride;
    private getPermissionsTable;
    private resolveId;
}
//# sourceMappingURL=PermissionManager.d.ts.map