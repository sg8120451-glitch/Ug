"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAddonCreateCommand = registerAddonCreateCommand;
const chalk_1 = __importDefault(require("chalk"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const readline = __importStar(require("readline"));
function prompt(rl, question, fallback) {
    const label = fallback ? `${question} ${chalk_1.default.gray(`(${fallback})`)}: ` : `${question}: `;
    return new Promise((resolve) => {
        rl.question(label, (answer) => resolve(answer.trim() || fallback));
    });
}
function confirm(rl, question) {
    return new Promise((resolve) => {
        rl.question(`${question} ${chalk_1.default.gray('(Y/n)')}: `, (answer) => {
            resolve(answer.trim().toLowerCase() !== 'n');
        });
    });
}
async function promptForOptions(rl) {
    console.log(chalk_1.default.blue.bold('\n  Omni - Create a new addon\n'));
    const id = await prompt(rl, '  Addon ID (kebab-case)', '');
    if (!id) {
        console.error(chalk_1.default.red('\n  Error: Addon ID is required.\n'));
        process.exit(1);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
        console.error(chalk_1.default.red('\n  Error: Addon ID must be kebab-case (e.g. "my-addon").\n'));
        process.exit(1);
    }
    const displayName = await prompt(rl, '  Display name', toPascalCase(id));
    const description = await prompt(rl, '  Description', `The ${id} addon for Omni`);
    const author = await prompt(rl, '  Author', 'Your Name');
    const includeExamples = await confirm(rl, '  Include example command and event?');
    return { id, displayName, description, author, includeExamples };
}
function registerAddonCreateCommand(parent) {
    parent
        .command('create')
        .description('Scaffold a new addon')
        .action(async () => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        let opts;
        try {
            opts = await promptForOptions(rl);
        }
        finally {
            rl.close();
        }
        console.log();
        scaffoldAddon(opts);
    });
}
function scaffoldAddon(opts) {
    const root = process.cwd();
    const addonDir = path.resolve(root, 'addons', opts.id);
    if (fs.existsSync(addonDir)) {
        console.error(chalk_1.default.red(`  Error: Addon directory already exists at addons/${opts.id}/\n`));
        process.exit(1);
    }
    const srcDir = path.resolve(addonDir, 'src');
    fs.mkdirSync(srcDir, { recursive: true });
    console.log(chalk_1.default.green('  created ') + chalk_1.default.gray(`addons/${opts.id}/src/`));
    const manifest = {
        id: opts.id,
        name: opts.displayName,
        version: '1.0.0',
        description: opts.description,
        author: opts.author,
        main: 'src/index.ts',
        dependencies: [],
        permissions: [],
    };
    writeFile(path.resolve(addonDir, 'addon.manifest.json'), JSON.stringify(manifest, null, 2) + '\n', `addons/${opts.id}/addon.manifest.json`);
    const className = toPascalCase(opts.id);
    const indexContent = opts.includeExamples
        ? generateExampleIndex(className, opts.id)
        : generateMinimalIndex(className);
    writeFile(path.resolve(srcDir, 'index.ts'), indexContent, `addons/${opts.id}/src/index.ts`);
    writeFile(path.resolve(addonDir, 'tsconfig.json'), JSON.stringify({
        extends: '../../tsconfig.addon.json',
        compilerOptions: { outDir: '.omni-cache', rootDir: 'src' },
        include: ['src/**/*'],
    }, null, 2) + '\n', `addons/${opts.id}/tsconfig.json`);
    console.log(chalk_1.default.blue.bold('\n  Addon created!\n'));
    console.log(chalk_1.default.white('  Next steps:'));
    console.log(chalk_1.default.gray('  1. Edit ') + chalk_1.default.cyan(`addons/${opts.id}/addon.manifest.json`) + chalk_1.default.gray(' with your details'));
    console.log(chalk_1.default.gray('  2. Build your addon in ') + chalk_1.default.cyan(`addons/${opts.id}/src/index.ts`));
    console.log(chalk_1.default.gray('  3. Restart the bot to load your addon'));
    console.log();
}
function writeFile(filePath, content, label) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(chalk_1.default.green('  created ') + chalk_1.default.gray(label));
}
function generateMinimalIndex(className) {
    return `import { Addon } from '@omni/core';

export default class ${className}Addon extends Addon {
  async onLoad(): Promise<void> {
    this.context.logger.info('${className} addon loaded!');
  }

  async onEnable(): Promise<void> {
    this.context.logger.info('${className} addon enabled!');
  }

  async onDisable(): Promise<void> {
    this.context.logger.info('${className} addon disabled.');
  }
}
`;
}
function generateExampleIndex(className, id) {
    return `import { Addon } from '@omni/core';
import { SlashCommandBuilder } from 'discord.js';

export default class ${className}Addon extends Addon {
  async onLoad(): Promise<void> {
    this.context.commands.register({
      data: new SlashCommandBuilder()
        .setName('${id}')
        .setDescription('An example command from ${className}'),
      execute: async (interaction) => {
        const embed = this.context.embeds.success('${className}', 'Hello from ${className}!');
        await interaction.reply({ embeds: [embed] });
      },
    });

    this.context.logger.info('${className} addon loaded!');
  }

  async onEnable(): Promise<void> {
    this.context.events.on('messageCreate', async (message) => {
      if (message.author.bot) return;
      if (!message.guild) return;
      if (!(await this.context.modules.isEnabled(message.guild.id))) return;

      if (message.content === '!${id}') {
        await message.reply('${className} is running!');
      }
    });

    this.context.logger.info('${className} addon enabled!');
  }

  async onDisable(): Promise<void> {
    this.context.logger.info('${className} addon disabled.');
  }
}
`;
}
function toPascalCase(str) {
    return str
        .split(/[-_]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}
//# sourceMappingURL=addon-create.js.map