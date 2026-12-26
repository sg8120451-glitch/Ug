"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandDeployer = void 0;
const discord_js_1 = require("discord.js");
/**
 * Deploys registered slash commands to Discord via the REST API.
 *
 * When a `devGuildId` is provided the commands are deployed as guild
 * commands (instant update). Otherwise they are deployed globally,
 * which may take up to an hour to propagate.
 */
class CommandDeployer {
    logger;
    constructor(logger) {
        this.logger = logger;
    }
    async deploy(commands, clientId, token, devGuildId) {
        const rest = new discord_js_1.REST({ version: '10' }).setToken(token);
        const body = commands.map((cmd) => cmd.data.toJSON());
        try {
            if (devGuildId) {
                this.logger.info(`Deploying ${body.length} command(s) to dev guild ${devGuildId}...`);
                await rest.put(discord_js_1.Routes.applicationGuildCommands(clientId, devGuildId), { body });
                this.logger.info(`Successfully deployed ${body.length} command(s) to dev guild.`);
            }
            else {
                this.logger.info(`Deploying ${body.length} command(s) globally (may take up to 1 hour to propagate)...`);
                await rest.put(discord_js_1.Routes.applicationCommands(clientId), { body });
                this.logger.info(`Successfully deployed ${body.length} command(s) globally.`);
            }
        }
        catch (error) {
            this.logger.error('Failed to deploy slash commands', error);
            throw error;
        }
    }
}
exports.CommandDeployer = CommandDeployer;
//# sourceMappingURL=CommandDeployer.js.map