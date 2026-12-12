import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { newDb } from 'pg-mem';

export interface Queryable {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
}

export async function createDatabase(databaseUrl?: string): Promise<{ db: Queryable; mode: 'postgres' | 'pg-mem'; close: () => Promise<void> }> {
  const url = databaseUrl?.trim();
  if (url) {
    const pool = new Pool({
      connectionString: url,
      max: 10,
      idleTimeoutMillis: 30_000
    });
    return {
      db: pool,
      mode: 'postgres',
      close: () => pool.end()
    };
  }

  const mem = newDb();
  const { Pool: MemPool } = mem.adapters.createPg();
  const pool = new MemPool();
  return {
    db: pool as unknown as Queryable,
    mode: 'pg-mem',
    close: async () => undefined
  };
}

export async function runMigrations(db: Queryable): Promise<void> {
  await db.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title VARCHAR(160) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'In Progress', 'Completed')),
      priority VARCHAR(10) NOT NULL DEFAULT 'Medium'
        CHECK (priority IN ('Low', 'Medium', 'High')),
      assignee VARCHAR(100) NOT NULL DEFAULT 'Bhushan Bade',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_status_priority ON tasks(status, priority);
  `);
}
