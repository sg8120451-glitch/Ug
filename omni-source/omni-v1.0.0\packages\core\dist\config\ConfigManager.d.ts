import type { OmniConfig } from '../types/config';
export declare class ConfigManager {
    private config;
    load(rootDir?: string): OmniConfig;
    getConfig(): OmniConfig;
    private parseDatabaseConfig;
    private parseLogLevel;
}
//# sourceMappingURL=ConfigManager.d.ts.map