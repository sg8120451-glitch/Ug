"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventBus = void 0;
/**
 * Unifies Discord.js client events and custom Omni events into a single
 * subscription surface. Every listener is tracked per-addon so that an
 * addon's listeners can be bulk-removed on disable or reload.
 */
class EventBus {
    client;
    logger;
    addonListeners = new Map();
    /**
     * Custom Omni event listeners, managed directly rather than via Node
     * EventEmitter so we can enforce typed events and track ownership.
     */
    omniListeners = new Map();
    constructor(client, logger) {
        this.client = client;
        this.logger = logger;
    }
    on(addonId, event, listener) {
        this.addListener(addonId, event, listener, false);
    }
    once(addonId, event, listener) {
        this.addListener(addonId, event, listener, true);
    }
    emit(event, ...args) {
        const listeners = this.omniListeners.get(event);
        if (!listeners || listeners.length === 0)
            return;
        for (const fn of [...listeners]) {
            this.safeCall(fn, event, args);
        }
    }
    removeAllForAddon(addonId) {
        const listeners = this.addonListeners.get(addonId);
        if (!listeners)
            return;
        for (const reg of listeners) {
            if (this.isDiscordEvent(reg.event)) {
                this.client.removeListener(reg.event, reg.listener);
            }
            else {
                this.removeOmniListener(reg.event, reg.listener);
            }
        }
        this.addonListeners.delete(addonId);
        this.logger.debug(`Removed all event listeners for addon "${addonId}"`);
    }
    createSubscriber(addonId) {
        return {
            on: (event, listener) => {
                this.on(addonId, event, listener);
            },
            once: (event, listener) => {
                this.once(addonId, event, listener);
            },
            emit: (event, ...args) => {
                this.emit(event, ...args);
            },
        };
    }
    safeCall(fn, event, args) {
        try {
            const result = fn(...args);
            if (result && typeof result.catch === 'function') {
                result.catch((err) => {
                    this.logger.error(`Unhandled error in event listener for "${event}"`, err);
                });
            }
        }
        catch (err) {
            this.logger.error(`Unhandled error in event listener for "${event}"`, err);
        }
    }
    getOrCreateList(map, key) {
        let list = map.get(key);
        if (!list) {
            list = [];
            map.set(key, list);
        }
        return list;
    }
    addListener(addonId, event, listener, once) {
        const wrapped = (...args) => {
            this.safeCall(listener, event, args);
            if (once && !this.isDiscordEvent(event)) {
                this.removeOmniListener(event, wrapped);
            }
        };
        if (this.isDiscordEvent(event)) {
            if (once) {
                this.client.once(event, wrapped);
            }
            else {
                this.client.on(event, wrapped);
            }
        }
        else {
            this.getOrCreateList(this.omniListeners, event).push(wrapped);
        }
        this.getOrCreateList(this.addonListeners, addonId).push({ event, listener: wrapped, once });
    }
    removeOmniListener(event, listener) {
        const listeners = this.omniListeners.get(event);
        if (!listeners)
            return;
        const idx = listeners.indexOf(listener);
        if (idx !== -1) {
            listeners.splice(idx, 1);
        }
    }
    /**
     * Discord.js event names are camelCase without colons; Omni events always
     * contain a colon separator (e.g. "addon:loaded", "economy:balanceChanged").
     */
    isDiscordEvent(event) {
        return !event.includes(':');
    }
}
exports.EventBus = EventBus;
//# sourceMappingURL=EventBus.js.map