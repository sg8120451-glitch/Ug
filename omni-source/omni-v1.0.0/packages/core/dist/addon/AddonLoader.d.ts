import type { AddonManifest } from '../types/addon';
import type { AddonLogger } from '../types/addon';
/**
 * Discovers addons from the `addons/` directory and returns them in
 * dependency-sorted order.
 */
export declare class AddonLoader {
    private readonly addonsDir;
    private readonly logger;
    constructor(addonsDir: string, logger: AddonLogger);
    discover(): Array<{
        manifest: AddonManifest;
        sourceDir: string;
    }>;
    /** @throws on circular dependencies. */
    private topologicalSort;
}
//# sourceMappingURL=AddonLoader.d.ts.map