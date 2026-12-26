import Database from 'better-sqlite3';
import type { AddonLogger } from '../types/addon';
import type { DatabaseConfig } from '../types/config';
import type { AnyDrizzleDb } from '../types/database';
export declare class DatabaseManager {
    private sqlite;
    private db;
    private readonly config;
    private readonly logger;
    constructor(config: DatabaseConfig, logger: AddonLogger);
    get driver(): 'sqlite';
    connect(): Promise<void>;
    getDb(): AnyDrizzleDb;
    getRawSqlite(): Database.Database;
    close(): Promise<void>;
    private connectSQLite;
    private createCoreTables;
}
//# sourceMappingURL=DatabaseManager.d.ts.map