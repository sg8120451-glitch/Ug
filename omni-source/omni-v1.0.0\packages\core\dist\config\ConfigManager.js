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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigManager = void 0;
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
class ConfigManager {
    config = null;
    load(rootDir = process.cwd()) {
        dotenv.config({ path: path.resolve(rootDir, '.env') });
        const token = process.env.OMNI_TOKEN ?? process.env.DISCORD_TOKEN;
        const clientId = process.env.OMNI_CLIENT_ID ?? process.env.DISCORD_CLIENT_ID;
        const devGuildId = process.env.OMNI_DEV_GUILD_ID;
        const logLevel = this.parseLogLevel(process.env.OMNI_LOG_LEVEL);
        const missing = [];
        if (!token)
            missing.push('OMNI_TOKEN (or DISCORD_TOKEN)');
        if (!clientId)
            missing.push('OMNI_CLIENT_ID (or DISCORD_CLIENT_ID)');
        if (missing.length > 0) {
            throw new Error(`Missing required environment variables:\n${missing.map((v) => `  - ${v}`).join('\n')}\n\n` +
                'Create a .env file in the project root or set them in your shell.');
        }
        this.config = {
            token: token,
            clientId: clientId,
            devGuildId,
            logLevel,
            db: this.parseDatabaseConfig(rootDir),
        };
        return this.config;
    }
    getConfig() {
        if (!this.config) {
            throw new Error('ConfigManager.load() must be called before getConfig().');
        }
        return this.config;
    }
    parseDatabaseConfig(rootDir) {
        const raw = process.env.OMNI_DB_DRIVER?.toLowerCase().trim();
        const driver = raw === 'mysql' ? 'mysql' : 'sqlite';
        return {
            driver,
            rootDir,
            host: process.env.OMNI_DB_HOST || 'localhost',
            port: parseInt(process.env.OMNI_DB_PORT || '3306', 10),
            user: process.env.OMNI_DB_USER || 'omni',
            password: process.env.OMNI_DB_PASSWORD || '',
            name: process.env.OMNI_DB_NAME || 'omni',
        };
    }
    parseLogLevel(raw) {
        const valid = ['debug', 'info', 'warn', 'error'];
        const normalised = raw?.toLowerCase().trim();
        if (normalised && valid.includes(normalised)) {
            return normalised;
        }
        return 'info';
    }
}
exports.ConfigManager = ConfigManager;
//# sourceMappingURL=ConfigManager.js.map