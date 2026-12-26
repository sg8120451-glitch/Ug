import type { Addon, AddonManifest, AddonState } from '../types/addon';
import type { AddonLogger } from '../types/addon';
export interface AddonEntry {
    manifest: AddonManifest;
    instance: Addon;
    state: AddonState;
    outDir: string;
    sourceDir: string;
}
export declare class AddonRegistry {
    private readonly entries;
    private readonly apis;
    private readonly logger;
    constructor(logger: AddonLogger);
    register(entry: AddonEntry): void;
    get(addonId: string): AddonEntry | undefined;
    getAll(): AddonEntry[];
    has(addonId: string): boolean;
    remove(addonId: string): void;
    setState(addonId: string, state: AddonState): void;
    exposeAPI(addonId: string, api: Record<string, unknown>): void;
    getAPI<T>(addonId: string): T | undefined;
    isEnabled(addonId: string): boolean;
}
//# sourceMappingURL=AddonRegistry.d.ts.map