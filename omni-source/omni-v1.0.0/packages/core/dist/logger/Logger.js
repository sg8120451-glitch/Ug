"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = void 0;
const chalk_1 = __importDefault(require("chalk"));
const LOG_LEVEL_PRIORITY = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};
class Logger {
    level;
    constructor(level = 'info') {
        this.level = level;
    }
    createLogger(namespace) {
        return {
            debug: (message, ...args) => this.log('debug', namespace, message, args),
            info: (message, ...args) => this.log('info', namespace, message, args),
            warn: (message, ...args) => this.log('warn', namespace, message, args),
            error: (message, ...args) => this.log('error', namespace, message, args),
        };
    }
    log(level, namespace, message, args) {
        if (LOG_LEVEL_PRIORITY[level] < LOG_LEVEL_PRIORITY[this.level]) {
            return;
        }
        const timestamp = new Date().toISOString();
        const prefix = this.formatPrefix(level, namespace, timestamp);
        const formattedMessage = this.colorize(level, message);
        const stream = level === 'error' || level === 'warn' ? process.stderr : process.stdout;
        if (args.length > 0) {
            stream.write(`${prefix} ${formattedMessage} ${this.formatArgs(args)}\n`);
        }
        else {
            stream.write(`${prefix} ${formattedMessage}\n`);
        }
    }
    formatPrefix(level, namespace, timestamp) {
        const ts = chalk_1.default.gray(timestamp);
        const lvl = this.colorize(level, level.toUpperCase().padEnd(5));
        const core = chalk_1.default.magentaBright('Omni');
        const ns = chalk_1.default.cyan(namespace);
        return `${ts} ${lvl} ${chalk_1.default.gray('[')}${core}${chalk_1.default.gray(']')} ${chalk_1.default.gray('[')}${ns}${chalk_1.default.gray(']')}`;
    }
    colorize(level, text) {
        switch (level) {
            case 'debug':
                return chalk_1.default.gray(text);
            case 'info':
                return chalk_1.default.blue(text);
            case 'warn':
                return chalk_1.default.yellow(text);
            case 'error':
                return chalk_1.default.red(text);
        }
    }
    formatArgs(args) {
        return args
            .map((arg) => {
            if (arg instanceof Error) {
                return arg.stack ?? arg.message;
            }
            if (typeof arg === 'object') {
                try {
                    return JSON.stringify(arg, null, 2);
                }
                catch {
                    return String(arg);
                }
            }
            return String(arg);
        })
            .join(' ');
    }
}
exports.Logger = Logger;
//# sourceMappingURL=Logger.js.map