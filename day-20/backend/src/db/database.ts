import bcrypt from 'bcryptjs';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { newDb } from 'pg-mem';

export interface Queryable {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
}

export async function createDatabase(databaseUrl?: string): Promise<{
  db: Queryable;
  mode: 'postgres' | 'pg-mem';
  close: () => Promise<void>;
}> {
  const url = databaseUrl?.trim();
  if (url) {
    const pool = new Pool({
      connectionString: url,
      max: 10,
      idleTimeoutMillis: 30_000
    });
    return { db: pool, mode: 'postgres', close: () => pool.end() };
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

export async function runMigrationsAndSeed(db: Queryable, bcryptRounds = 8): Promise<void> {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'intern'
        CHECK (role IN ('admin', 'manager', 'intern')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'archived')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      assignee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(160) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'In Progress', 'Completed')),
      priority VARCHAR(10) NOT NULL DEFAULT 'Medium'
        CHECK (priority IN ('Low', 'Medium', 'High')),
      due_date VARCHAR(20) NOT NULL DEFAULT '2026-12-20',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action VARCHAR(50) NOT NULL,
      entity_type VARCHAR(40) NOT NULL,
      entity_id INTEGER NOT NULL,
      summary TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_project_status ON tasks(project_id, status);
    CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee_id);
  `);

  const existingUsers = await db.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM users');
  if (Number(existingUsers.rows[0]?.count ?? 0) === 0) {
    const adminHash = await bcrypt.hash('AdminPass1!', bcryptRounds);
    const managerHash = await bcrypt.hash('ManagerPass1!', bcryptRounds);
    const internHash = await bcrypt.hash('InternPass1!', bcryptRounds);

    await db.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES
        ('Sarah Chen', 'admin@pugarch.dev', $1, 'admin'),
        ('Alex Rivera', 'manager@pugarch.dev', $2, 'manager'),
        ('Bhushan Bade', 'intern@pugarch.dev', $3, 'intern')`,
      [adminHash, managerHash, internHash]
    );

    await db.query(`
      INSERT INTO projects (name, description, status) VALUES
        ('PugArch Task Hub', 'Role-based capstone workflow tracking sprint deliverables', 'active'),
        ('API Hardening', 'Security, validation, logging, and PostgreSQL persistence', 'active')
    `);

    await db.query(`
      INSERT INTO tasks (project_id, assignee_id, title, description, status, priority, due_date) VALUES
        (1, 3, 'Finalize role-based UI dashboard', 'Connect React client to Express RBAC endpoints.', 'In Progress', 'High', '2026-12-12'),
        (1, 2, 'Review sprint pull requests', 'Ensure test coverage and OpenAPI contract accuracy.', 'Completed', 'High', '2026-12-11'),
        (2, 1, 'Verify production PostgreSQL indexes', 'Check composite (project_id, status) index plans.', 'Pending', 'Medium', '2026-12-14'),
        (2, 3, 'Document deployment runbook', 'Add environment validation and rollback guide.', 'Pending', 'Low', '2026-12-15')
    `);

    await db.query(`
      INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, summary) VALUES
        (1, 'SEED_WORKSPACE', 'project', 1, 'Initialized capstone workspace with demo RBAC roles and tasks')
    `);
  }
}
