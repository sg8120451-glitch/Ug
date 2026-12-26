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
exports.registerAddonListCommand = registerAddonListCommand;
const chalk_1 = __importDefault(require("chalk"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function registerAddonListCommand(parent) {
    parent
        .command('list')
        .description('List all installed addons')
        .action(() => {
        const root = process.cwd();
        const addonsDir = path.resolve(root, 'addons');
        console.log(chalk_1.default.blue.bold('\n  Omni - Installed addons\n'));
        if (!fs.existsSync(addonsDir)) {
            console.log(chalk_1.default.yellow('  No addons directory found. Run ') + chalk_1.default.cyan('omni init') + chalk_1.default.yellow(' first.\n'));
            return;
        }
        const entries = fs.readdirSync(addonsDir, { withFileTypes: true });
        const addonDirs = entries.filter((entry) => entry.isDirectory());
        if (addonDirs.length === 0) {
            console.log(chalk_1.default.gray('  No addons installed.\n'));
            console.log(chalk_1.default.white('  Create one with: ') + chalk_1.default.cyan('omni addon create <name>\n'));
            return;
        }
        const addons = [];
        for (const dir of addonDirs) {
            const manifestPath = path.resolve(addonsDir, dir.name, 'addon.manifest.json');
            if (!fs.existsSync(manifestPath)) {
                console.log(chalk_1.default.yellow(`  Warning: ${dir.name}/ has no addon.manifest.json - skipping`));
                continue;
            }
            try {
                const raw = fs.readFileSync(manifestPath, 'utf-8');
                const manifest = JSON.parse(raw);
                addons.push({
                    id: manifest.id || dir.name,
                    name: manifest.name || dir.name,
                    version: manifest.version || '?.?.?',
                    description: manifest.description || '',
                });
            }
            catch {
                console.log(chalk_1.default.red(`  Error: Failed to parse ${dir.name}/addon.manifest.json - skipping`));
            }
        }
        if (addons.length === 0) {
            console.log(chalk_1.default.gray('  No valid addons found.\n'));
            return;
        }
        const colId = Math.max('ID'.length, ...addons.map((a) => a.id.length));
        const colName = Math.max('NAME'.length, ...addons.map((a) => a.name.length));
        const colVersion = Math.max('VERSION'.length, ...addons.map((a) => a.version.length));
        const colDesc = 'DESCRIPTION'.length;
        const pad = (str, len) => str + ' '.repeat(Math.max(0, len - str.length));
        const header = '  ' +
            chalk_1.default.bold(pad('ID', colId)) + '  ' +
            chalk_1.default.bold(pad('NAME', colName)) + '  ' +
            chalk_1.default.bold(pad('VERSION', colVersion)) + '  ' +
            chalk_1.default.bold('DESCRIPTION');
        console.log(header);
        const separator = '  ' +
            chalk_1.default.gray('-'.repeat(colId)) + '  ' +
            chalk_1.default.gray('-'.repeat(colName)) + '  ' +
            chalk_1.default.gray('-'.repeat(colVersion)) + '  ' +
            chalk_1.default.gray('-'.repeat(colDesc));
        console.log(separator);
        for (const addon of addons) {
            const row = '  ' +
                chalk_1.default.cyan(pad(addon.id, colId)) + '  ' +
                pad(addon.name, colName) + '  ' +
                chalk_1.default.green(pad(addon.version, colVersion)) + '  ' +
                chalk_1.default.gray(addon.description);
            console.log(row);
        }
        console.log(chalk_1.default.gray(`\n  ${addons.length} addon(s) found.\n`));
    });
}
//# sourceMappingURL=addon-list.js.map