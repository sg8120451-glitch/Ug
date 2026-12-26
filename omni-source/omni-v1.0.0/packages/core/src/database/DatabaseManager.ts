import * as path from 'path';
import * as fs from 'fs';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import type { AddonLogger } from '../types/addon';
import type { DatabaseConfig } from '../types/config';
import type { AnyDrizzleDb } from '../types/database';

export class DatabaseManager {
  private sqlite: Database.Database | null = null;
  private db: AnyDrizzleDb | null = null;
  private readonly config: DatabaseConfig;
  private readonly logger: AddonLogger;

  constructor(config: DatabaseConfig, logger: AddonLogger) {
    this.config = config;
    this.logger = logger;
  }

  get driver(): 'sqlite' {
    return 'sqlite';
  }

  async connect(): Promise<void> {
    this.connectSQLite();
    this.createCoreTables();
  }

  getDb(): AnyDrizzleDb {
    if (!this.db) {
      throw new Error('DatabaseManager.connect() must be called before getDb().');
    }
    return this.db;
  }

  getRawSqlite(): Database.Database {
    if (!this.sqlite) throw new Error('SQLite is not connected.');
    return this.sqlite;
  }

  async close(): Promise<void> {
    if (this.sqlite) {
      this.logger.info('Closing SQLite connection');
      this.sqlite.close();
      this.sqlite = null;
    }
    this.db = null;
  }

  private connectSQLite(): void {
    const dbPath = path.resolve(this.config.rootDir, 'data', 'omni.db');
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.logger.info(`Opening SQLite database at ${dbPath}`);
    this.sqlite = new Database(dbPath);
    this.sqlite.pragma('journal_mode = WAL');
    this.sqlite.pragma('foreign_keys = ON');
    this.db = drizzle(this.sqlite);
    this.logger.info('SQLite connected (WAL mode enabled)');
  }

  private createCoreTables(): void {
    if (!this.sqlite) return;
    this.sqlite.exec(`
      CREATE TABLE IF NOT EXISTS addon_registry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        version TEXT NOT NULL,
        state TEXT NOT NULL CHECK(state IN ('DISCOVERED','COMPILED','LOADED','ENABLED','DISABLED','FAILED')),
        loaded_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        guild_id TEXT NOT NULL,
        role_id TEXT NOT NULL,
        permission_node TEXT NOT NULL,
        granted INTEGER NOT NULL CHECK(granted IN (0, 1))
      );
      CREATE TABLE IF NOT EXISTS disabled_modules (
        guild_id TEXT NOT NULL,
        addon_id TEXT NOT NULL,
        PRIMARY KEY(guild_id, addon_id)
      );
    `);
    this.logger.debug('Core SQLite tables ensured');
  }
}
