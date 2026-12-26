import Database from 'better-sqlite3';
import type { AddonLogger } from '../types/addon';
import type { DatabaseConfig, DatabaseDriver } from '../types/config';
import type { AnyDrizzleDb } from '../types/database';
export declare class DatabaseManager {
    private sqlite;
    private mysqlPool;
    private db;
    private readonly config;
    private readonly logger;
    constructor(config: DatabaseConfig, logger: AddonLogger);
    get driver(): DatabaseDriver;
    connect(): Promise<void>;
    getDb(): AnyDrizzleDb;
    getRawSqlite(): Database.Database;
    close(): Promise<void>;
    private connectSQLite;
    private connectMySQL;
    private createCoreTables;
    private createCoreTablesSQLite;
    private createCoreTablesMySQL;
}
//# sourceMappingURL=DatabaseManager.d.ts.map