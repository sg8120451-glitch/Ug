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
exports.AddonConfigManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const YAML = __importStar(require("yaml"));
class AddonConfigManager {
    configDir;
    logger;
    constructor(configDir, logger) {
        this.configDir = configDir;
        this.logger = logger;
    }
    createAccess(addonId, defaults) {
        return this.buildAccess(addonId, 'config', defaults);
    }
    createNamedAccess(addonId) {
        return {
            get: (name, defaults, seedYaml) => {
                return this.buildAccess(addonId, name, defaults, seedYaml);
            },
        };
    }
    buildAccess(addonId, name, defaults, seedYaml) {
        const filePath = this.getConfigPath(addonId, name);
        let config = this.load(addonId, name, filePath, defaults, seedYaml);
        return {
            getAll: () => ({ ...config }),
            get: (key) => config[key],
            set: (key, value) => {
                config[key] = value;
                this.persist(filePath, config);
            },
            reset: () => {
                config = this.deepClone(defaults);
                this.persist(filePath, config);
                this.logger.info(`Config "${name}" for addon "${addonId}" reset to defaults`);
            },
            seed: (yaml) => {
                if (Object.keys(config).length === 0) {
                    fs.mkdirSync(path.dirname(filePath), { recursive: true });
                    fs.writeFileSync(filePath, yaml, 'utf-8');
                    config = YAML.parse(yaml);
                }
            },
        };
    }
    load(addonId, name, filePath, defaults, seedYaml) {
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        if (!fs.existsSync(filePath)) {
            if (seedYaml) {
                fs.writeFileSync(filePath, seedYaml, 'utf-8');
                this.logger.debug(`Created config "${name}" for addon "${addonId}" from seed`);
                const parsed = YAML.parse(seedYaml);
                return this.deepMerge(this.deepClone(defaults), parsed);
            }
            this.persist(filePath, defaults);
            this.logger.debug(`Created default config "${name}" for addon "${addonId}"`);
            return this.deepClone(defaults);
        }
        try {
            const raw = fs.readFileSync(filePath, 'utf-8');
            const saved = YAML.parse(raw);
            const merged = this.deepMerge(this.deepClone(defaults), saved);
            this.persist(filePath, merged);
            return merged;
        }
        catch (error) {
            this.logger.warn(`Failed to parse config "${name}" for addon "${addonId}". Falling back to defaults.`, error);
            this.persist(filePath, defaults);
            return this.deepClone(defaults);
        }
    }
    getAddonDir(addonId) {
        return path.join(this.configDir, addonId);
    }
    getConfigPath(addonId, name) {
        return path.join(this.getAddonDir(addonId), `${name}.yml`);
    }
    persist(filePath, data) {
        try {
            let doc;
            if (fs.existsSync(filePath)) {
                const raw = fs.readFileSync(filePath, 'utf-8');
                doc = YAML.parseDocument(raw);
                for (const [key, value] of Object.entries(data)) {
                    doc.setIn([key], value);
                }
            }
            else {
                doc = new YAML.Document(data);
            }
            if (YAML.isMap(doc.contents)) {
                doc.contents.flow = false;
            }
            fs.writeFileSync(filePath, doc.toString({ indent: 2 }), 'utf-8');
        }
        catch (error) {
            this.logger.error(`Failed to write config to ${filePath}`, error);
        }
    }
    /**
     * Primitive values in `source` overwrite `target`. Nested objects are
     * recursively merged. Arrays in `source` fully replace arrays in `target`.
     * Modifies and returns `target`.
     */
    deepMerge(target, source) {
        for (const key of Object.keys(source)) {
            const srcVal = source[key];
            const tgtVal = target[key];
            if (this.isPlainObject(srcVal) && this.isPlainObject(tgtVal)) {
                target[key] = this.deepMerge(tgtVal, srcVal);
            }
            else {
                target[key] = srcVal;
            }
        }
        return target;
    }
    deepClone(value) {
        return JSON.parse(JSON.stringify(value));
    }
    isPlainObject(value) {
        return typeof value === 'object' && value !== null && !Array.isArray(value);
    }
}
exports.AddonConfigManager = AddonConfigManager;
//# sourceMappingURL=AddonConfigManager.js.map