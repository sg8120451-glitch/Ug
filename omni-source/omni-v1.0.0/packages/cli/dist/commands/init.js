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
exports.registerInitCommand = registerInitCommand;
const chalk_1 = __importDefault(require("chalk"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function ensureDir(dir, label) {
    if (fs.existsSync(dir)) {
        console.log(chalk_1.default.yellow('  exists  ') + chalk_1.default.gray(label + '/'));
    }
    else {
        fs.mkdirSync(dir, { recursive: true });
        console.log(chalk_1.default.green('  created ') + chalk_1.default.gray(label + '/'));
    }
}
function ensureFile(filePath, content, label) {
    if (fs.existsSync(filePath)) {
        console.log(chalk_1.default.yellow('  exists  ') + chalk_1.default.gray(label));
    }
    else {
        fs.writeFileSync(filePath, content, 'utf-8');
        console.log(chalk_1.default.green('  created ') + chalk_1.default.gray(label));
    }
}
function registerInitCommand(program) {
    program
        .command('init')
        .description('Scaffold a new Omni bot project')
        .action(() => {
        const root = process.cwd();
        console.log(chalk_1.default.blue.bold('\n  Omni - Initializing project...\n'));
        const dirs = [
            'addons',
            'config',
            path.join('config', 'addons'),
            'data',
        ];
        for (const dir of dirs) {
            ensureDir(path.resolve(root, dir), dir);
        }
        const envPath = path.resolve(root, '.env');
        const envExamplePath = path.resolve(root, '.env.example');
        if (!fs.existsSync(envPath)) {
            if (fs.existsSync(envExamplePath)) {
                fs.copyFileSync(envExamplePath, envPath);
                console.log(chalk_1.default.green('  created ') + chalk_1.default.gray('.env (from .env.example)'));
            }
            else {
                const envContent = [
                    '# Discord Bot Token (required)',
                    'DISCORD_TOKEN=your-bot-token-here',
                    '',
                    '# Discord Application ID (required)',
                    'DISCORD_CLIENT_ID=your-client-id-here',
                    '',
                    '# Guild ID for development (optional - deploys commands instantly to this guild)',
                    'DISCORD_DEV_GUILD_ID=',
                    '',
                    '# Log level: debug | info | warn | error',
                    'LOG_LEVEL=info',
                    '',
                ].join('\n');
                ensureFile(envPath, envContent, '.env');
            }
        }
        else {
            console.log(chalk_1.default.yellow('  exists  ') + chalk_1.default.gray('.env'));
        }
        const configContent = `export default {
  token: process.env.DISCORD_TOKEN!,
  clientId: process.env.DISCORD_CLIENT_ID!,
  devGuildId: process.env.DISCORD_DEV_GUILD_ID,
  logLevel: (process.env.LOG_LEVEL as 'debug' | 'info' | 'warn' | 'error') || 'info',
};
`;
        ensureFile(path.resolve(root, 'omni.config.ts'), configContent, 'omni.config.ts');
        console.log(chalk_1.default.blue.bold('\n  Project initialized!\n'));
        console.log(chalk_1.default.white('  Next steps:'));
        console.log(chalk_1.default.gray('  1. Edit .env and add your bot token and client ID'));
        console.log(chalk_1.default.gray('  2. Run ') + chalk_1.default.cyan('omni start') + chalk_1.default.gray(' to start the bot'));
        console.log(chalk_1.default.gray('  3. Run ') + chalk_1.default.cyan('omni addon create <name>') + chalk_1.default.gray(' to create an addon'));
        console.log();
    });
}
//# sourceMappingURL=init.js.map