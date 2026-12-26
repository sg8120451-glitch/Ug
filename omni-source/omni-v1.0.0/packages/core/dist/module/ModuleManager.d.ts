import { DatabaseManager } from '../database/DatabaseManager';
import type { AddonLogger } from '../types/addon';
export declare class ModuleManager {
    private readonly db;
    private readonly logger;
    constructor(db: DatabaseManager, logger: AddonLogger);
    private get table();
    private get drizzle();
    isEnabled(guildId: string, addonId: string): Promise<boolean>;
    disable(guildId: string, addonId: string): Promise<void>;
    enable(guildId: string, addonId: string): Promise<void>;
    getDisabledModules(guildId: string): Promise<string[]>;
}
//# sourceMappingURL=ModuleManager.d.ts.map