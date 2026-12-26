import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type { AnySQLiteTable } from 'drizzle-orm/sqlite-core';
import type { DatabaseDriver } from './config';
export type AnyDrizzleDb = BetterSQLite3Database;
export type AnyDrizzleTable = AnySQLiteTable;
export interface AddonDatabaseAccess {
    driver: DatabaseDriver;
    registerSchema(table: AnyDrizzleTable): void;
    getDb(): AnyDrizzleDb;
}
//# sourceMappingURL=database.d.ts.map