# Day 10 — Connect Express to PostgreSQL

Express REST API connected to PostgreSQL via `pg` connection pooling, parameterized SQL queries, schema migration runner, and automated integration tests using `pg-mem` and Supertest.

## Key Features

- **Connection Pool (`src/db/pool.ts`)**: Configures `pg.Pool` from `DATABASE_URL` environment variable with clean lifecycle management.
- **Schema Migrations (`src/db/migrate.ts`)**: Idempotent `CREATE TABLE IF NOT EXISTS` statements for `users`, `projects`, and `tasks` plus indexes and seed helper.
- **Repository Layer (`src/repositories/taskRepository.ts`)**: Parameterized SQL (`$1`, `$2`, ...) queries for listing, creating, updating, and deleting tasks safely without SQL injection risk.
- **Automated Tests (`tests/tasks.db.test.ts`)**: Runs end-to-end HTTP + SQL tests against an in-memory PostgreSQL engine (`pg-mem`).

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=4010
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/taskhub_training
```

## Commands

```bash
npm install
npm test
npm run build
npm run dev
```
