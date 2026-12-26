import type { ChatInputCommandInteraction } from 'discord.js';
import type { OmniCommand } from '../types/command';
import type { PermissionAccessor } from '../types/permission';
import type { AddonLogger } from '../types/addon';
import type { CommandManager } from './CommandManager';
import type { ModuleManager } from '../module/ModuleManager';
/** Result of a pre-execution guard check. */
export interface GuardResult {
    allowed: boolean;
    reason?: string;
}
/**
 * Pre-execution checks that run before every command handler.
 *
 * Checks are evaluated in order: module enabled, guildOnly, cooldown, then permissions.
 */
export declare class CommandGuard {
    /** Outer key: command name, inner key: user ID, value: expiry timestamp (ms). */
    private readonly cooldowns;
    private readonly permissions;
    private readonly commandManager;
    private readonly moduleManager;
    private readonly logger;
    constructor(permissions: PermissionAccessor, commandManager: CommandManager, moduleManager: ModuleManager, logger: AddonLogger);
    check(interaction: ChatInputCommandInteraction, command: OmniCommand): Promise<GuardResult>;
    clearCooldowns(commandName: string): void;
    clearAllCooldowns(): void;
    private checkCooldown;
    private applyCooldown;
}
//# sourceMappingURL=CommandGuard.d.ts.map