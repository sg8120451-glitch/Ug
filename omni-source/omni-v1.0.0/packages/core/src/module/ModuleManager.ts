import { eq, and } from 'drizzle-orm';
import { DatabaseManager } from '../database/DatabaseManager';
import { getCoreSchema } from '../database/schema';
import type { AddonLogger } from '../types/addon';

export class ModuleManager {
  private readonly db: DatabaseManager;
  private readonly logger: AddonLogger;
  constructor(db: DatabaseManager, logger: AddonLogger) { this.db = db; this.logger = logger; }
  private get table() { return getCoreSchema().disabledModules; }
  private get drizzle() { return this.db.getDb(); }

  async isEnabled(guildId: string, addonId: string): Promise<boolean> {
    const table = this.table;
    const rows: any[] = await this.drizzle.select().from(table).where(and(eq(table.guildId, guildId), eq(table.addonId, addonId)));
    return rows.length === 0;
  }
  async disable(guildId: string, addonId: string): Promise<void> {
    if (!(await this.isEnabled(guildId, addonId))) return;
    await this.drizzle.insert(this.table).values({ guildId, addonId });
    this.logger.info(`Disabled module "${addonId}" in guild ${guildId}`);
  }
  async enable(guildId: string, addonId: string): Promise<void> {
    const table = this.table;
    await this.drizzle.delete(table).where(and(eq(table.guildId, guildId), eq(table.addonId, addonId)));
    this.logger.info(`Enabled module "${addonId}" in guild ${guildId}`);
  }
  async getDisabledModules(guildId: string): Promise<string[]> {
    const table = this.table;
    const rows: any[] = await this.drizzle.select({ addonId: table.addonId }).from(table).where(eq(table.guildId, guildId));
    return rows.map((row: any) => row.addonId);
  }
}
