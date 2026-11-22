import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const routes = sqliteTable('routes', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull(),
  name: text('name').notNull(),
  emoji: text('emoji').notNull(),
  coordinates: text('coordinates').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const licenseKeys = sqliteTable('license_keys', {
  key: text('key').primaryKey(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const credits = sqliteTable('credits', {
  licenseKey: text('license_key')
    .primaryKey()
    .references(() => licenseKeys.key),
  remaining: integer('remaining').notNull().default(0),
});
