import type { OmniCommand, CommandRegistrar } from '../types/command';
import type { AddonLogger } from '../types/addon';
export declare class CommandManager {
    private readonly commands;
    private readonly ownership;
    private readonly logger;
    constructor(logger: AddonLogger);
    /**
     * Register a slash command on behalf of an addon.
     *
     * @throws if a command with the same name is already registered by a
     *         *different* addon.  Re-registering the same name from the same
     *         addon silently overwrites (useful during hot-reload).
     */
    register(addonId: string, command: OmniCommand): void;
    unregister(name: string): void;
    unregisterAll(addonId: string): void;
    get(name: string): OmniCommand | undefined;
    getAll(): OmniCommand[];
    getAllNames(): string[];
    /**
     * Create a scoped {@link CommandRegistrar} for a specific addon.
     *
     * The registrar is the interface addons receive via their context; it
     * delegates to this manager while automatically tagging each registration
     * with the owning addon ID.
     */
    createRegistrar(addonId: string): CommandRegistrar;
    findOwner(name: string): string | undefined;
}
//# sourceMappingURL=CommandManager.d.ts.map