import type { Client } from 'discord.js';
import type { OmniEvents, AllEvents, EventListener, EventSubscriber } from '../types/event';
import type { AddonLogger } from '../types/addon';
/**
 * Unifies Discord.js client events and custom Omni events into a single
 * subscription surface. Every listener is tracked per-addon so that an
 * addon's listeners can be bulk-removed on disable or reload.
 */
export declare class EventBus {
    private readonly client;
    private readonly logger;
    private readonly addonListeners;
    /**
     * Custom Omni event listeners, managed directly rather than via Node
     * EventEmitter so we can enforce typed events and track ownership.
     */
    private readonly omniListeners;
    constructor(client: Client, logger: AddonLogger);
    on<K extends keyof AllEvents>(addonId: string, event: K, listener: EventListener<K>): void;
    once<K extends keyof AllEvents>(addonId: string, event: K, listener: EventListener<K>): void;
    emit<K extends keyof OmniEvents>(event: K, ...args: OmniEvents[K]): void;
    removeAllForAddon(addonId: string): void;
    createSubscriber(addonId: string): EventSubscriber;
    private safeCall;
    private getOrCreateList;
    private addListener;
    private removeOmniListener;
    /**
     * Discord.js event names are camelCase without colons; Omni events always
     * contain a colon separator (e.g. "addon:loaded", "economy:balanceChanged").
     */
    private isDiscordEvent;
}
//# sourceMappingURL=EventBus.d.ts.map