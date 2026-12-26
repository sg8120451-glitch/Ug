import type { AddonLogger } from '../types/addon';
/**
 * Compiles addon TypeScript source to JavaScript.
 *
 * Output is placed in `.omni-cache/{addonId}/`. Recompilation is skipped
 * when no source file has been modified since the last successful build.
 */
export declare class AddonCompiler {
    private readonly projectRoot;
    private readonly cacheRoot;
    private readonly logger;
    constructor(projectRoot: string, logger: AddonLogger);
    compile(addonId: string, addonDir: string): Promise<string>;
    /**
     * Read `tsconfig.addon.json` from the project root and override `outDir`
     * and `rootDir` to match the specific addon.
     */
    private loadCompilerOptions;
    private collectTypeScriptFiles;
    /**
     * The cache is valid when the output directory exists, a `.buildstamp`
     * file is present, and every source file's mtime predates the stamp.
     */
    private isCacheValid;
    private writeCacheTimestamp;
    private reportDiagnostics;
}
//# sourceMappingURL=AddonCompiler.d.ts.map