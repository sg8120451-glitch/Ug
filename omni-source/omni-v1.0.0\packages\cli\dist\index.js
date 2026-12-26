#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const init_1 = require("./commands/init");
const start_1 = require("./commands/start");
const addon_create_1 = require("./commands/addon-create");
const addon_list_1 = require("./commands/addon-list");
const program = new commander_1.Command();
program
    .name('omni')
    .description('Omni Discord Bot CLI')
    .version('0.1.0');
(0, init_1.registerInitCommand)(program);
(0, start_1.registerStartCommand)(program);
const addon = program
    .command('addon')
    .description('Manage Omni addons');
(0, addon_create_1.registerAddonCreateCommand)(addon);
(0, addon_list_1.registerAddonListCommand)(addon);
program.parse(process.argv);
//# sourceMappingURL=index.js.map