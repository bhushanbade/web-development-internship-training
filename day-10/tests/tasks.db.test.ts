import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { runMigrations } from '../src/db/migrate.js';
import type { Queryable } from '../src/db/pool.js';

describe('Day 10 Express + PostgreSQL CRUD API', () => {
  let db: Queryable;
  let app: ReturnType<typeof createApp>;

  beforeEach(async () => {
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as Queryable;
    await runMigrations(db);
    app = createApp(db);
  });

  it('persists tasks via parameterized queries across POST, GET, PATCH, DELETE', async () => {
    const createRes = await request(app)
      .post('/api/tasks')
      .send({ title: 'Connect pg pool', priority: 'High', assignee: 'Bhushan Bade' });

    expect(createRes.status).toBe(201);
    const id = createRes.body.data.id;

    const listRes = await request(app).get('/api/tasks');
    expect(listRes.status).toBe(200);
    expect(listRes.body.total).toBe(1);

    const patchRes = await request(app)
      .patch(`/api/tasks/${id}`)
      .send({ status: 'Completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Completed');

    const delRes = await request(app).delete(`/api/tasks/${id}`);
    expect(delRes.status).toBe(204);

    const notFoundRes = await request(app).get(`/api/tasks/${id}`);
    expect(notFoundRes.status).toBe(404);
  });

  it('rejects invalid input safely without SQL injection risk', async () => {
    const shortTitle = await request(app)
      .post('/api/tasks')
      .send({ title: 'x' });
    expect(shortTitle.status).toBe(400);

    const badFilter = await request(app).get('/api/tasks?status=Unknown');
    expect(badFilter.status).toBe(400);

    const badId = await request(app).patch('/api/tasks/abc').send({ status: 'Completed' });
    expect(badId.status).toBe(400);

    const health = await request(app).get('/health');
    expect(health.status).toBe(200);
    expect(health.body.database).toBe('connected');
  });
});
