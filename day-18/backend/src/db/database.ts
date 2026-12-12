import 'dotenv/config';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { newDb } from 'pg-mem';

export interface Queryable {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
}

export async function createDatabase(): Promise<{ db: Queryable; mode: 'postgres' | 'pg-mem' }> {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (connectionString) {
    const pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000
    });
    return { db: pool, mode: 'postgres' };
  }

  const mem = newDb();
  const { Pool: MemPool } = mem.adapters.createPg();
  return { db: new MemPool() as unknown as Queryable, mode: 'pg-mem' };
}

export async function runMigrationsAndSeed(db: Queryable): Promise<void> {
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
  `);

  const countRes = await db.query<{ count: string | number }>('SELECT COUNT(*)::int AS count FROM tasks');
  if (Number(countRes.rows[0]?.count ?? 0) === 0) {
    await db.query(`
      INSERT INTO tasks (title, description, status, priority, assignee) VALUES
        ('Configure CORS between Vite frontend and Express API', 'Allow FRONTEND_ORIGIN and expose clean JSON headers.', 'Completed', 'High', 'Bhushan Bade'),
        ('Implement consistent pagination and error contracts', 'Return { data, meta } and { error: { code, message } } payloads.', 'In Progress', 'High', 'Alex Rivera'),
        ('Connect React Task Hub UI to live REST endpoints', 'Replace mock data array with fetch() CRUD workflow.', 'Pending', 'Medium', 'Sarah Chen'),
        ('Verify integration tests across client and backend', 'Run Supertest + React Testing Library suites.', 'Pending', 'Low', 'David Kim');
    `);
  }
}
