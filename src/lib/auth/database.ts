import 'server-only';

import { Pool } from 'pg';

import { getAuthEnv } from '@/config/auth-env';

const databaseGlobal = globalThis as typeof globalThis & { hwinkAuthPool?: Pool };

export function getAuthPool() {
  if (!databaseGlobal.hwinkAuthPool) {
    const pool = new Pool({
      connectionString: getAuthEnv().DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 30_000,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined,
    });
    pool.on('error', () => console.error('auth.database.idle_connection_failed'));
    databaseGlobal.hwinkAuthPool = pool;
  }
  return databaseGlobal.hwinkAuthPool;
}
