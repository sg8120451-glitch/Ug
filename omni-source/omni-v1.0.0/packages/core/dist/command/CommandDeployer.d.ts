import type { OmniCommand } from '../types/command';
import type { AddonLogger } from '../types/addon';
/**
 * Deploys registered slash commands to Discord via the REST API.
 *
 * When a `devGuildId` is provided the commands are deployed as guild
 * commands (instant update). Otherwise they are deployed globally,
 * which may take up to an hour to propagate.
 */
export declare class CommandDeployer {
    private readonly logger;
    constructor(logger: AddonLogger);
    deploy(commands: OmniCommand[], clientId: string, token: string, devGuildId?: string): Promise<void>;
}
//# sourceMappingURL=CommandDeployer.d.ts.map