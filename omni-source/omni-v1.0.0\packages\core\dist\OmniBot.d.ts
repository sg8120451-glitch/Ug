import { AddonManager } from './addon/AddonManager';
export declare class OmniBot {
    private client;
    private config;
    private logger;
    private databaseManager;
    private addonManager;
    private commandManager;
    private commandGuard;
    private embedFactory;
    private moduleManager;
    private permissionManager;
    private commandLog;
    private readonly projectRoot;
    constructor(projectRoot?: string);
    start(): Promise<void>;
    stop(): Promise<void>;
    getAddonManager(): AddonManager;
    private replyError;
    private registerModuleCommand;
    private registerPermissionsCommand;
    private handleInteraction;
    private setupShutdown;
    private startupHint;
    private handleDatabaseError;
    private handleLoginError;
}
//# sourceMappingURL=OmniBot.d.ts.map