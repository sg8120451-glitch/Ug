import type { Client } from 'discord.js';
import type { AddonContext as IAddonContext } from '../types/addon';
import type { AddonLogger } from '../types/addon';
import type { CommandRegistrar } from '../types/command';
import type { AddonConfigAccess, NamedConfigAccess } from '../types/config';
import type { AddonDatabaseAccess } from '../types/database';
import type { EventSubscriber } from '../types/event';
import type { PermissionAccessor } from '../types/permission';
import type { EmbedFactoryAccess } from '../types/addon';
import type { AddonRegistry } from './AddonRegistry';
import type { ModuleManager } from '../module/ModuleManager';
interface AddonContextDeps {
    addonId: string;
    logger: AddonLogger;
    db: AddonDatabaseAccess;
    config: AddonConfigAccess;
    configs: NamedConfigAccess;
    commands: CommandRegistrar;
    events: EventSubscriber;
    permissions: PermissionAccessor;
    registry: AddonRegistry;
    moduleManager: ModuleManager;
    client: Client;
    embeds: EmbedFactoryAccess;
}
export declare function createAddonContext(deps: AddonContextDeps): IAddonContext;
export {};
//# sourceMappingURL=AddonContext.d.ts.map