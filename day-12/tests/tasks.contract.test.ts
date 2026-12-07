import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { runMigrations } from '../src/db/migrate.js';
import type { Queryable } from '../src/db/pool.js';

describe('Day 12 OpenAPI Documentation, Validation, Pagination & Error Contracts', () => {
  let db: Queryable;
  let app: ReturnType<typeof createApp>;

  async function seedTasks(count: number) {
    for (let i = 1; i <= count; i++) {
      await request(app)
        .post('/api/tasks')
        .send({
          title: `Task item number ${i}`,
          priority: i % 2 === 0 ? 'High' : 'Low',
          status: i % 3 === 0 ? 'Completed' : 'Pending',
          assignee: i % 2 === 0 ? 'Bhushan Bade' : 'Alex Rivera'
        });
    }
  }

  beforeEach(async () => {
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as Queryable;
    await runMigrations(db);
    app = createApp(db);
  });

  it('serves OpenAPI JSON specification and Swagger UI docs', async () => {
    const jsonRes = await request(app).get('/openapi.json');
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body.openapi).toBe('3.0.3');
    expect(jsonRes.body.paths['/api/tasks']).toBeDefined();
    expect(jsonRes.body.paths['/api/tasks/{id}']).toBeDefined();

    const docsRes = await request(app).get('/api-docs/');
    expect(docsRes.status).toBe(200);
    expect(docsRes.text).toContain('Swagger UI');
  });

  it('paginates, filters, and sorts tasks accurately with metadata', async () => {
    await seedTasks(5);

    const page1 = await request(app).get('/api/tasks?page=1&limit=2&sortBy=id&sortOrder=asc');
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.data[0].id).toBe(1);
    expect(page1.body.meta).toEqual({
      page: 1,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: false
    });

    const page3 = await request(app).get('/api/tasks?page=3&limit=2&sortBy=id&sortOrder=asc');
    expect(page3.status).toBe(200);
    expect(page3.body.data).toHaveLength(1);
    expect(page3.body.data[0].id).toBe(5);
    expect(page3.body.meta.hasNextPage).toBe(false);
    expect(page3.body.meta.hasPrevPage).toBe(true);

    const filtered = await request(app).get('/api/tasks?priority=High&search=item');
    expect(filtered.status).toBe(200);
    expect(filtered.body.meta.total).toBe(2);
  });

  it('returns consistent 400 validation contracts for invalid inputs and queries', async () => {
    const shortTitle = await request(app).post('/api/tasks').send({ title: 'ab' });
    expect(shortTitle.status).toBe(400);
    expect(shortTitle.body.error.code).toBe('VALIDATION_ERROR');
    expect(shortTitle.body.error.details[0].field).toBe('body.title');

    const badPriority = await request(app)
      .post('/api/tasks')
      .send({ title: 'Valid Task', priority: 'Urgent' });
    expect(badPriority.status).toBe(400);
    expect(badPriority.body.error.details[0].field).toBe('body.priority');

    const badPagination = await request(app).get('/api/tasks?page=0&limit=999');
    expect(badPagination.status).toBe(400);
    expect(badPagination.body.error.code).toBe('VALIDATION_ERROR');
    expect(badPagination.body.error.details.length).toBeGreaterThanOrEqual(2);

    const badId = await request(app).get('/api/tasks/not-a-number');
    expect(badId.status).toBe(400);
    expect(badId.body.error.details[0].field).toBe('params.id');

    const emptyPatch = await request(app).patch('/api/tasks/1').send({});
    expect(emptyPatch.status).toBe(400);

    const badJson = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title": broken');
    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe('INVALID_JSON');
  });

  it('returns 404 error contracts for missing task resources and unknown routes', async () => {
    const missingGet = await request(app).get('/api/tasks/9999');
    expect(missingGet.status).toBe(404);
    expect(missingGet.body.error.code).toBe('TASK_NOT_FOUND');

    const missingPatch = await request(app).patch('/api/tasks/9999').send({ status: 'Completed' });
    expect(missingPatch.status).toBe(404);

    const missingDelete = await request(app).delete('/api/tasks/9999');
    expect(missingDelete.status).toBe(404);

    const unknownRoute = await request(app).get('/api/does-not-exist');
    expect(unknownRoute.status).toBe(404);
    expect(unknownRoute.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
