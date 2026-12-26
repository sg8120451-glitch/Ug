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
exports.BotConfigManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const YAML = __importStar(require("yaml"));
const DEFAULTS = {
    branding: {
        color: '#5865F2',
        footerText: 'Powered by Omni',
    },
    presence: {
        status: 'online',
        activityType: 'Playing',
        activityText: 'omnibot.dev',
    },
};
const SEED_YAML = `# Omni Bot Configuration

branding:
  # Primary embed color (hex)
  color: "${DEFAULTS.branding.color}"
  # Footer text shown on all embeds
  footerText: "${DEFAULTS.branding.footerText}"

presence:
  # Bot status: online, idle, dnd, invisible
  status: ${DEFAULTS.presence.status}
  # Activity type: Playing, Listening, Watching, Competing
  activityType: ${DEFAULTS.presence.activityType}
  # Activity text shown after the type (e.g. "Playing omnibot.dev")
  activityText: "${DEFAULTS.presence.activityText}"
`;
class BotConfigManager {
    configPath;
    constructor(projectRoot) {
        this.configPath = path.join(projectRoot, 'config', 'bot.yml');
    }
    load() {
        fs.mkdirSync(path.dirname(this.configPath), { recursive: true });
        if (!fs.existsSync(this.configPath)) {
            fs.writeFileSync(this.configPath, SEED_YAML, 'utf-8');
            return this.cloneDefaults();
        }
        try {
            const raw = fs.readFileSync(this.configPath, 'utf-8');
            const parsed = YAML.parse(raw);
            return {
                branding: {
                    color: parsed?.branding?.color ?? DEFAULTS.branding.color,
                    footerText: parsed?.branding?.footerText ?? DEFAULTS.branding.footerText,
                },
                presence: {
                    status: parsed?.presence?.status ?? DEFAULTS.presence.status,
                    activityType: parsed?.presence?.activityType ?? DEFAULTS.presence.activityType,
                    activityText: parsed?.presence?.activityText ?? DEFAULTS.presence.activityText,
                },
            };
        }
        catch {
            return this.cloneDefaults();
        }
    }
    cloneDefaults() {
        return {
            branding: { ...DEFAULTS.branding },
            presence: { ...DEFAULTS.presence },
        };
    }
}
exports.BotConfigManager = BotConfigManager;
//# sourceMappingURL=BotConfigManager.js.map