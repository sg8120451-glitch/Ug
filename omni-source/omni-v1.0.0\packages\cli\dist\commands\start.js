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
exports.registerStartCommand = registerStartCommand;
const chalk_1 = __importDefault(require("chalk"));
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
function registerStartCommand(program) {
    program
        .command('start')
        .description('Start the Omni bot')
        .option('--dev', 'Run in development mode using tsx')
        .action((options) => {
        const root = process.cwd();
        let command;
        let args;
        if (options.dev) {
            command = 'tsx';
            args = [path.resolve(root, 'packages', 'core', 'src', 'index.ts')];
            console.log(chalk_1.default.blue.bold('\n  Omni - Starting in development mode...\n'));
        }
        else {
            command = 'node';
            args = [path.resolve(root, 'packages', 'core', 'dist', 'index.js')];
            console.log(chalk_1.default.blue.bold('\n  Omni - Starting bot...\n'));
        }
        const child = (0, child_process_1.spawn)(command, args, {
            cwd: root,
            stdio: 'inherit',
            shell: process.platform === 'win32',
        });
        child.on('error', (err) => {
            if (options.dev && err.message.includes('ENOENT')) {
                console.error(chalk_1.default.red('\n  Error: tsx is not installed. Install it with: npm install -g tsx\n'));
            }
            else {
                console.error(chalk_1.default.red(`\n  Error starting bot: ${err.message}\n`));
            }
            process.exit(1);
        });
        child.on('exit', (code) => {
            if (code !== null && code !== 0) {
                console.error(chalk_1.default.red(`\n  Bot exited with code ${code}\n`));
                process.exit(code);
            }
        });
        const shutdown = () => {
            console.log(chalk_1.default.yellow('\n  Shutting down Omni...'));
            if (child.pid) {
                child.kill('SIGINT');
            }
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
    });
}
//# sourceMappingURL=start.js.map