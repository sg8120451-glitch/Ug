import type { AddonLogger } from '../types/addon';
import type { OmniConfig } from '../types/config';
export declare class Logger {
    private readonly level;
    constructor(level?: OmniConfig['logLevel']);
    createLogger(namespace: string): AddonLogger;
    private log;
    private formatPrefix;
    private colorize;
    private formatArgs;
}
//# sourceMappingURL=Logger.d.ts.map