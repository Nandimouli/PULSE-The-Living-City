import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { env } from './environment.js';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!env.isDatabaseConfigured || !env.DATABASE_URL) {
    throw new Error('DATABASE_UNCONFIGURED: PostgreSQL DATABASE_URL is not configured.');
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function checkDatabaseHealth(): Promise<{ connected: boolean; reason?: string }> {
  if (!env.isDatabaseConfigured) {
    return { connected: false, reason: 'DATABASE_URL not configured' };
  }
  try {
    await query('SELECT 1');
    return { connected: true };
  } catch (err) {
    return {
      connected: false,
      reason: err instanceof Error ? err.message : 'Unknown database error',
    };
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
