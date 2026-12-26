import * as sqliteSchema from './schema.sqlite';

export { ADDON_STATES } from './schema.sqlite';

export function getCoreSchema() {
  return {
    addonRegistry: sqliteSchema.addonRegistry,
    permissions: sqliteSchema.permissions,
    disabledModules: sqliteSchema.disabledModules,
  };
}
