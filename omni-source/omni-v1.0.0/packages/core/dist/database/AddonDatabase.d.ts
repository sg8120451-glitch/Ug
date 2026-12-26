import type { AnyDrizzleDb, AddonDatabaseAccess } from '../types/database';
import type { DatabaseDriver } from '../types/config';
import type { AddonLogger } from '../types/addon';
/**
 * Namespaces addon table names to prevent cross-addon collisions. A
 * `warnings` table registered by the `moderation` addon becomes
 * `moderation_warnings` in the database.
 */
export declare class AddonDatabase {
    private readonly logger;
    constructor(logger: AddonLogger);
    createAccess(addonId: string, db: AnyDrizzleDb, driver: DatabaseDriver): AddonDatabaseAccess;
    /**
     * Drizzle stores table names behind Symbol-keyed properties. We try the
     * `_` metadata helper first, then fall back to searching symbol keys.
     */
    private getTableName;
}
//# sourceMappingURL=AddonDatabase.d.ts.map