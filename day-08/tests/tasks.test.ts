import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { resetTaskStore } from '../src/services/taskService.js';

const app = createApp();

describe('Day 8 Express REST API (In-Memory CRUD)', () => {
  beforeEach(() => {
    resetTaskStore();
  });

  it('GET /api/tasks returns task list with 200', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /api/tasks creates a task (201) and rejects short titles (400)', async () => {
    const badRes = await request(app).post('/api/tasks').send({ title: 'ab' });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.message).toMatch(/at least 3 characters/i);

    const okRes = await request(app)
      .post('/api/tasks')
      .send({ title: 'Write Supertest suite', priority: 'High' });
    expect(okRes.status).toBe(201);
    expect(okRes.body.data.title).toBe('Write Supertest suite');
    expect(okRes.body.data.status).toBe('Pending');
  });

  it('PATCH /api/tasks/:id updates status and DELETE removes it', async () => {
    const patchRes = await request(app)
      .patch('/api/tasks/2')
      .send({ status: 'Completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Completed');

    const delRes = await request(app).delete('/api/tasks/2');
    expect(delRes.status).toBe(204);

    const missingRes = await request(app).get('/api/tasks/2');
    expect(missingRes.status).toBe(404);
  });

  it('returns 404 from centralized error middleware on unknown routes', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body.error.statusCode).toBe(404);
  });
});
