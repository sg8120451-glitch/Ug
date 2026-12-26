import type { Client } from 'discord.js';
import { AddonRegistry } from './AddonRegistry';
import { Logger } from '../logger/Logger';
import { EventBus } from '../event/EventBus';
import { CommandManager } from '../command/CommandManager';
import { CommandDeployer } from '../command/CommandDeployer';
import { PermissionManager } from '../permission/PermissionManager';
import { AddonConfigManager } from '../config/AddonConfigManager';
import { AddonDatabase } from '../database/AddonDatabase';
import { DatabaseManager } from '../database/DatabaseManager';
import { EmbedFactory } from '../embed/EmbedFactory';
import { ModuleManager } from '../module/ModuleManager';
interface AddonManagerDeps {
    client: Client;
    logger: Logger;
    eventBus: EventBus;
    commandManager: CommandManager;
    commandDeployer: CommandDeployer;
    permissionManager: PermissionManager;
    addonConfigManager: AddonConfigManager;
    addonDatabase: AddonDatabase;
    databaseManager: DatabaseManager;
    embedFactory: EmbedFactory;
    moduleManager: ModuleManager;
    projectRoot: string;
    token: string;
    clientId: string;
    devGuildId?: string;
}
export declare class AddonManager {
    private readonly deps;
    private readonly registry;
    private readonly loader;
    private readonly compiler;
    private readonly log;
    constructor(deps: AddonManagerDeps);
    getRegistry(): AddonRegistry;
    /**
     * Full startup sequence: discover -> compile -> load -> enable -> deploy commands.
     */
    startAll(): Promise<void>;
    private loadAddon;
    enableAddon(addonId: string): Promise<void>;
    disableAddon(addonId: string): Promise<void>;
    /**
     * Hot reload: disable -> recompile -> load -> enable -> redeploy commands.
     */
    reloadAddon(addonId: string): Promise<void>;
    disableAll(): Promise<void>;
    private failAddon;
    private deployCommands;
}
export {};
//# sourceMappingURL=AddonManager.d.ts.map