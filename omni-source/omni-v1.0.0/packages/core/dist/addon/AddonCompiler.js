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
exports.AddonCompiler = void 0;
const ts = __importStar(require("typescript"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
/**
 * Compiles addon TypeScript source to JavaScript.
 *
 * Output is placed in `.omni-cache/{addonId}/`. Recompilation is skipped
 * when no source file has been modified since the last successful build.
 */
class AddonCompiler {
    projectRoot;
    cacheRoot;
    logger;
    constructor(projectRoot, logger) {
        this.projectRoot = projectRoot;
        this.cacheRoot = path.join(projectRoot, '.omni-cache');
        this.logger = logger;
    }
    async compile(addonId, addonDir) {
        const outDir = path.join(this.cacheRoot, addonId);
        const srcDir = path.join(addonDir, 'src');
        if (!fs.existsSync(srcDir)) {
            throw new Error(`Addon "${addonId}" has no src/ directory at ${srcDir}`);
        }
        if (this.isCacheValid(addonId, srcDir, outDir)) {
            this.logger.debug(`Addon "${addonId}" cache is up-to-date, skipping compilation`);
            return outDir;
        }
        this.logger.debug(`Compiling addon "${addonId}"...`);
        const sourceFiles = this.collectTypeScriptFiles(srcDir);
        if (sourceFiles.length === 0) {
            throw new Error(`Addon "${addonId}" has no TypeScript files in ${srcDir}`);
        }
        const compilerOptions = this.loadCompilerOptions(outDir, srcDir);
        const program = ts.createProgram(sourceFiles, compilerOptions);
        const emitResult = program.emit();
        const diagnostics = ts
            .getPreEmitDiagnostics(program)
            .concat(emitResult.diagnostics);
        if (diagnostics.length > 0) {
            this.reportDiagnostics(addonId, diagnostics);
        }
        if (emitResult.emitSkipped) {
            throw new Error(`Compilation failed for addon "${addonId}". See log output above for details.`);
        }
        this.writeCacheTimestamp(addonId);
        this.logger.debug(`Addon "${addonId}" compiled successfully (${sourceFiles.length} file(s))`);
        return outDir;
    }
    /**
     * Read `tsconfig.addon.json` from the project root and override `outDir`
     * and `rootDir` to match the specific addon.
     */
    loadCompilerOptions(outDir, rootDir) {
        const tsconfigPath = path.join(this.projectRoot, 'tsconfig.addon.json');
        if (!fs.existsSync(tsconfigPath)) {
            this.logger.warn(`tsconfig.addon.json not found at ${tsconfigPath}. Using sensible defaults.`);
            return {
                target: ts.ScriptTarget.ES2022,
                module: ts.ModuleKind.CommonJS,
                moduleResolution: ts.ModuleResolutionKind.Node10,
                strict: true,
                esModuleInterop: true,
                skipLibCheck: true,
                forceConsistentCasingInFileNames: true,
                resolveJsonModule: true,
                declaration: false,
                sourceMap: true,
                outDir,
                rootDir,
            };
        }
        const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
        if (configFile.error) {
            this.logger.warn(`Error reading tsconfig.addon.json: ${ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n')}`);
        }
        const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, this.projectRoot);
        parsed.options.outDir = outDir;
        parsed.options.rootDir = rootDir;
        return parsed.options;
    }
    collectTypeScriptFiles(dir) {
        const results = [];
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                results.push(...this.collectTypeScriptFiles(fullPath));
            }
            else if (entry.isFile() &&
                entry.name.endsWith('.ts') &&
                !entry.name.endsWith('.d.ts')) {
                results.push(fullPath);
            }
        }
        return results;
    }
    /**
     * The cache is valid when the output directory exists, a `.buildstamp`
     * file is present, and every source file's mtime predates the stamp.
     */
    isCacheValid(addonId, srcDir, outDir) {
        const stampFile = path.join(this.cacheRoot, addonId, '.buildstamp');
        if (!fs.existsSync(outDir) || !fs.existsSync(stampFile)) {
            return false;
        }
        let stampTime;
        try {
            const content = fs.readFileSync(stampFile, 'utf-8').trim();
            stampTime = parseInt(content, 10);
            if (isNaN(stampTime)) {
                return false;
            }
        }
        catch {
            return false;
        }
        const sourceFiles = this.collectTypeScriptFiles(srcDir);
        for (const file of sourceFiles) {
            const stat = fs.statSync(file);
            if (stat.mtimeMs > stampTime) {
                return false;
            }
        }
        return true;
    }
    writeCacheTimestamp(addonId) {
        const stampDir = path.join(this.cacheRoot, addonId);
        fs.mkdirSync(stampDir, { recursive: true });
        fs.writeFileSync(path.join(stampDir, '.buildstamp'), Date.now().toString(), 'utf-8');
    }
    reportDiagnostics(addonId, diagnostics) {
        for (const diag of diagnostics) {
            const message = ts.flattenDiagnosticMessageText(diag.messageText, '\n');
            let location = '';
            if (diag.file && diag.start !== undefined) {
                const { line, character } = diag.file.getLineAndCharacterOfPosition(diag.start);
                location = `${diag.file.fileName}(${line + 1},${character + 1}): `;
            }
            const severity = diag.category === ts.DiagnosticCategory.Error
                ? 'error'
                : diag.category === ts.DiagnosticCategory.Warning
                    ? 'warn'
                    : 'info';
            if (severity === 'error') {
                this.logger.error(`[${addonId}] ${location}${message}`);
            }
            else if (severity === 'warn') {
                this.logger.warn(`[${addonId}] ${location}${message}`);
            }
            else {
                this.logger.info(`[${addonId}] ${location}${message}`);
            }
        }
    }
}
exports.AddonCompiler = AddonCompiler;
//# sourceMappingURL=AddonCompiler.js.map