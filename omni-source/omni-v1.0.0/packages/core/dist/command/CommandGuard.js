"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandGuard = void 0;
/**
 * Pre-execution checks that run before every command handler.
 *
 * Checks are evaluated in order: module enabled, guildOnly, cooldown, then permissions.
 */
class CommandGuard {
    /** Outer key: command name, inner key: user ID, value: expiry timestamp (ms). */
    cooldowns = new Map();
    permissions;
    commandManager;
    moduleManager;
    logger;
    constructor(permissions, commandManager, moduleManager, logger) {
        this.permissions = permissions;
        this.commandManager = commandManager;
        this.moduleManager = moduleManager;
        this.logger = logger;
    }
    async check(interaction, command) {
        if (interaction.guild) {
            const owner = this.commandManager.findOwner(command.data.name);
            if (owner && owner !== 'core') {
                const enabled = await this.moduleManager.isEnabled(interaction.guild.id, owner);
                if (!enabled) {
                    return {
                        allowed: false,
                        reason: `The **${owner}** module is disabled in this server.`,
                    };
                }
            }
        }
        const guildOnly = command.guildOnly ?? true;
        if (guildOnly && !interaction.guild) {
            return {
                allowed: false,
                reason: 'This command can only be used in a server.',
            };
        }
        const cooldownSeconds = command.cooldown ?? 0;
        if (cooldownSeconds > 0) {
            const cooldownResult = this.checkCooldown(command.data.name, interaction.user.id);
            if (!cooldownResult.allowed) {
                return cooldownResult;
            }
        }
        if (command.permission && interaction.guild) {
            const hasPermission = await this.permissions.check(interaction.guild.id, interaction.user.id, command.permission);
            if (!hasPermission) {
                this.logger.debug(`User ${interaction.user.id} denied permission "${command.permission}" ` +
                    `for command "/${command.data.name}" in guild ${interaction.guild.id}`);
                return {
                    allowed: false,
                    reason: `You do not have the required permission: \`${command.permission}\`.`,
                };
            }
        }
        if (cooldownSeconds > 0) {
            this.applyCooldown(command.data.name, interaction.user.id, cooldownSeconds);
        }
        return { allowed: true };
    }
    clearCooldowns(commandName) {
        this.cooldowns.delete(commandName);
    }
    clearAllCooldowns() {
        this.cooldowns.clear();
    }
    checkCooldown(commandName, userId) {
        const userMap = this.cooldowns.get(commandName);
        if (!userMap) {
            return { allowed: true };
        }
        const expiresAt = userMap.get(userId);
        if (expiresAt === undefined) {
            return { allowed: true };
        }
        const now = Date.now();
        if (now < expiresAt) {
            const remainingSeconds = Math.ceil((expiresAt - now) / 1000);
            return {
                allowed: false,
                reason: `This command is on cooldown. Please wait **${remainingSeconds}** ` +
                    `second${remainingSeconds === 1 ? '' : 's'} before using it again.`,
            };
        }
        userMap.delete(userId);
        if (userMap.size === 0) {
            this.cooldowns.delete(commandName);
        }
        return { allowed: true };
    }
    applyCooldown(commandName, userId, cooldownSeconds) {
        let userMap = this.cooldowns.get(commandName);
        if (!userMap) {
            userMap = new Map();
            this.cooldowns.set(commandName, userMap);
        }
        userMap.set(userId, Date.now() + cooldownSeconds * 1000);
    }
}
exports.CommandGuard = CommandGuard;
//# sourceMappingURL=CommandGuard.js.map