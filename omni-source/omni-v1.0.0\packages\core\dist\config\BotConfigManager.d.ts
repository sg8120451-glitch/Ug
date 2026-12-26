import type { BotConfig } from '../types/config';
export declare class BotConfigManager {
    private readonly configPath;
    constructor(projectRoot: string);
    load(): BotConfig;
    private cloneDefaults;
}
//# sourceMappingURL=BotConfigManager.d.ts.map