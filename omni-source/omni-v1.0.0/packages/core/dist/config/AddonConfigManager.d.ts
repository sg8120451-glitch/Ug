import type { AddonConfigAccess, NamedConfigAccess } from '../types/config';
import type { AddonLogger } from '../types/addon';
export declare class AddonConfigManager {
    private readonly configDir;
    private readonly logger;
    constructor(configDir: string, logger: AddonLogger);
    createAccess<T extends Record<string, unknown>>(addonId: string, defaults: T): AddonConfigAccess<T>;
    createNamedAccess(addonId: string): NamedConfigAccess;
    private buildAccess;
    private load;
    private getAddonDir;
    private getConfigPath;
    private persist;
    /**
     * Primitive values in `source` overwrite `target`. Nested objects are
     * recursively merged. Arrays in `source` fully replace arrays in `target`.
     * Modifies and returns `target`.
     */
    private deepMerge;
    private deepClone;
    private isPlainObject;
}
//# sourceMappingURL=AddonConfigManager.d.ts.map