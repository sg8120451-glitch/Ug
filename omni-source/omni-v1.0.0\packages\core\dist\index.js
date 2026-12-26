"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Addon = exports.OmniBot = void 0;
var OmniBot_1 = require("./OmniBot");
Object.defineProperty(exports, "OmniBot", { enumerable: true, get: function () { return OmniBot_1.OmniBot; } });
var addon_1 = require("./types/addon");
Object.defineProperty(exports, "Addon", { enumerable: true, get: function () { return addon_1.Addon; } });
if (require.main === module) {
    const bot = new (require('./OmniBot').OmniBot)();
    bot.start().catch((err) => {
        if (!err._omniHandled) {
            console.error('Fatal error during startup:', err);
        }
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map