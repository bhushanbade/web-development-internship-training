import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { runMigrationsAndSeed, type Queryable } from '../src/db/database.js';

describe('Day 18 Full-Stack Backend API (CORS, Pagination, CRUD, Error Contracts)', () => {
  let db: Queryable;
  let app: ReturnType<typeof createApp>;

  beforeEach(async () => {
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as Queryable;
    await runMigrationsAndSeed(db);
    app = createApp(db, 'http://localhost:5173');
  });

  it('sets CORS headers for configured frontend origin and paginates seeded tasks', async () => {
    const res = await request(app)
      .get('/api/tasks?page=1&limit=3')
      .set('Origin', 'http://localhost:5173');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.body.data).toHaveLength(3);
    expect(res.body.meta).toEqual({
      page: 1,
      limit: 3,
      total: 4,
      totalPages: 2,
      hasNextPage: true,
      hasPrevPage: false
    });
  });

  it('completes CRUD lifecycle and rejects invalid payloads consistently', async () => {
    const badRes = await request(app).post('/api/tasks').send({ title: 'x' });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe('VALIDATION_ERROR');

    const createRes = await request(app).post('/api/tasks').send({
      title: 'Integrate frontend with backend',
      priority: 'High',
      assignee: 'Bhushan Bade'
    });
    expect(createRes.status).toBe(201);
    const id = createRes.body.data.id as number;

    const patchRes = await request(app).patch(`/api/tasks/${id}`).send({ status: 'Completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Completed');

    const delRes = await request(app).delete(`/api/tasks/${id}`);
    expect(delRes.status).toBe(204);

    const missingPatch = await request(app).patch(`/api/tasks/${id}`).send({ status: 'Pending' });
    expect(missingPatch.status).toBe(404);
    expect(missingPatch.body.error.code).toBe('TASK_NOT_FOUND');
  });
});
