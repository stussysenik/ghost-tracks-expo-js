import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';

/** Device-local libSQL file. Default path keeps unit tests hermetic. */
export function createLocalClient(path = 'file:local.db') {
  return drizzle(createClient({ url: path }), { schema });
}

/** Remote Turso replica. Only called when credentials are explicitly present. */
export function createRemoteClient(url: string, token: string) {
  return drizzle(createClient({ url, authToken: token }), { schema });
}

/** Absence of env vars is a tested state, never an implicit network call. */
export function isRemoteConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.TURSO_DATABASE_URL && env.TURSO_AUTH_TOKEN);
}
