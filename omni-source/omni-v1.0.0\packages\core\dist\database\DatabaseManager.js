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
exports.DatabaseManager = void 0;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const better_sqlite3_2 = require("drizzle-orm/better-sqlite3");
class DatabaseManager {
    sqlite = null;
    mysqlPool = null;
    db = null;
    config;
    logger;
    constructor(config, logger) {
        this.config = config;
        this.logger = logger;
    }
    get driver() {
        return this.config.driver;
    }
    async connect() {
        if (this.config.driver === 'mysql') {
            await this.connectMySQL();
        }
        else {
            this.connectSQLite();
        }
        await this.createCoreTables();
    }
    getDb() {
        if (!this.db) {
            throw new Error('DatabaseManager.connect() must be called before getDb().');
        }
        return this.db;
    }
    getRawSqlite() {
        if (!this.sqlite) {
            throw new Error('Not using SQLite or not connected.');
        }
        return this.sqlite;
    }
    async close() {
        if (this.sqlite) {
            this.logger.info('Closing SQLite connection');
            this.sqlite.close();
            this.sqlite = null;
        }
        if (this.mysqlPool) {
            this.logger.info('Closing MySQL connection pool');
            await this.mysqlPool.end();
            this.mysqlPool = null;
        }
        this.db = null;
    }
    connectSQLite() {
        const dbPath = path.resolve(this.config.rootDir, 'data', 'omni.db');
        const dataDir = path.dirname(dbPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        this.logger.info(`Opening SQLite database at ${dbPath}`);
        this.sqlite = new better_sqlite3_1.default(dbPath);
        this.sqlite.pragma('journal_mode = WAL');
        this.sqlite.pragma('foreign_keys = ON');
        this.db = (0, better_sqlite3_2.drizzle)(this.sqlite);
        this.logger.info('SQLite connected (WAL mode enabled)');
    }
    async connectMySQL() {
        let mysql2;
        try {
            mysql2 = require('mysql2/promise');
        }
        catch {
            throw new Error('MySQL driver selected but "mysql2" package is not installed.\n' +
                'Install it with: pnpm add mysql2\n' +
                'Or switch to SQLite by setting OMNI_DB_DRIVER=sqlite in your .env file.');
        }
        const { host = 'localhost', port = 3306, user = 'omni', password = '', name = 'omni' } = this.config;
        this.logger.info(`Connecting to MySQL at ${host}:${port}/${name}`);
        this.mysqlPool = await mysql2.createPool({
            host,
            port,
            user,
            password,
            database: name,
            waitForConnections: true,
            connectionLimit: 10,
        });
        const conn = await this.mysqlPool.getConnection();
        conn.release();
        const { drizzle: drizzleMysql } = require('drizzle-orm/mysql2');
        this.db = drizzleMysql(this.mysqlPool);
        this.logger.info('MySQL connected');
    }
    async createCoreTables() {
        if (this.config.driver === 'mysql') {
            await this.createCoreTablesMySQL();
        }
        else {
            this.createCoreTablesSQLite();
        }
        this.logger.debug('Core tables ensured');
    }
    createCoreTablesSQLite() {
        if (!this.sqlite)
            return;
        this.sqlite.exec(`
      CREATE TABLE IF NOT EXISTS addon_registry (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        TEXT    NOT NULL UNIQUE,
        version     TEXT    NOT NULL,
        state       TEXT    NOT NULL CHECK(state IN ('DISCOVERED','COMPILED','LOADED','ENABLED','DISABLED','FAILED')),
        loaded_at   TEXT    NOT NULL
      );

      CREATE TABLE IF NOT EXISTS permissions (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        guild_id        TEXT    NOT NULL,
        role_id         TEXT    NOT NULL,
        permission_node TEXT    NOT NULL,
        granted         INTEGER NOT NULL CHECK(granted IN (0, 1))
      );

      CREATE TABLE IF NOT EXISTS disabled_modules (
        guild_id  TEXT NOT NULL,
        addon_id  TEXT NOT NULL,
        PRIMARY KEY(guild_id, addon_id)
      );
    `);
    }
    async createCoreTablesMySQL() {
        if (!this.mysqlPool)
            return;
        await this.mysqlPool.execute(`
      CREATE TABLE IF NOT EXISTS addon_registry (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(255) NOT NULL UNIQUE,
        version     VARCHAR(255) NOT NULL,
        state       VARCHAR(50)  NOT NULL,
        loaded_at   VARCHAR(255) NOT NULL
      )
    `);
        await this.mysqlPool.execute(`
      CREATE TABLE IF NOT EXISTS permissions (
        id              INT AUTO_INCREMENT PRIMARY KEY,
        guild_id        VARCHAR(255) NOT NULL,
        role_id         VARCHAR(255) NOT NULL,
        permission_node VARCHAR(255) NOT NULL,
        granted         BOOLEAN      NOT NULL
      )
    `);
        await this.mysqlPool.execute(`
      CREATE TABLE IF NOT EXISTS disabled_modules (
        guild_id  VARCHAR(255) NOT NULL,
        addon_id  VARCHAR(255) NOT NULL,
        PRIMARY KEY(guild_id, addon_id)
      )
    `);
    }
}
exports.DatabaseManager = DatabaseManager;
//# sourceMappingURL=DatabaseManager.js.map