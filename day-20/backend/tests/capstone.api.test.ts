import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createCapstoneApp } from '../src/app.js';
import type { CapstoneEnv } from '../src/config/env.js';
import { runMigrationsAndSeed, type Queryable } from '../src/db/database.js';

const TEST_ENV: CapstoneEnv = {
  NODE_ENV: 'test',
  PORT: 4020,
  CORS_ORIGIN: 'http://localhost:5173',
  JWT_SECRET: 'test-only-capstone-jwt-secret-key-at-least-32',
  JWT_EXPIRES_IN: '1h',
  DATABASE_URL: '',
  LOG_LEVEL: 'silent'
};

describe('Day 20 Capstone API (RBAC, Persistence, Joins, Validation, Audit Trail)', () => {
  let db: Queryable;
  let app: ReturnType<typeof createCapstoneApp>;

  async function login(email: string, password: string): Promise<string> {
    const res = await request(app).post('/api/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    return res.body.data.token as string;
  }

  beforeEach(async () => {
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as Queryable;
    await runMigrationsAndSeed(db, 4);
    app = createCapstoneApp(db, TEST_ENV);
  });

  it('serves OpenAPI specification and prevents unauthenticated access & role escalation', async () => {
    const specRes = await request(app).get('/openapi.json');
    expect(specRes.status).toBe(200);
    expect(specRes.body.openapi).toBe('3.0.3');

    expect((await request(app).get('/api/tasks')).status).toBe(401);

    const regRes = await request(app).post('/api/auth/register').send({
      name: 'New Intern',
      email: 'newintern@pugarch.dev',
      password: 'Password123!',
      role: 'admin' // ignored by backend
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.role).toBe('intern');
  });

  it('enforces role permissions, validates input, records audit logs, and returns joined tasks', async () => {
    const adminToken = await login('admin@pugarch.dev', 'AdminPass1!');
    const managerToken = await login('manager@pugarch.dev', 'ManagerPass1!');
    const internToken = await login('intern@pugarch.dev', 'InternPass1!');

    // Intern can read joined paginated tasks & summary, but cannot create tasks (403)
    const listRes = await request(app)
      .get('/api/tasks?page=1&limit=2')
      .set('Authorization', `Bearer ${internToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data[0].project_name).toBeDefined();
    expect(listRes.body.summary.total).toBe(4);

    const internPost = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${internToken}`)
      .send({ projectId: 1, title: 'Blocked intern create' });
    expect(internPost.status).toBe(403);

    // Manager fails validation (400) then creates valid task (201)
    const badPost = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ projectId: 1, title: 'x' });
    expect(badPost.status).toBe(400);
    expect(badPost.body.error.code).toBe('VALIDATION_ERROR');

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        projectId: 1,
        assigneeId: 3,
        title: 'Present Capstone Architecture Demo',
        priority: 'High'
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.project_name).toBe('PugArch Task Hub');
    const createdId = createRes.body.data.id as number;

    // Intern toggles status (200), Manager cannot delete (403), Admin deletes (204)
    const patchRes = await request(app)
      .patch(`/api/tasks/${createdId}`)
      .set('Authorization', `Bearer ${internToken}`)
      .send({ status: 'Completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Completed');

    const managerDel = await request(app)
      .delete(`/api/tasks/${createdId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(managerDel.status).toBe(403);

    const adminDel = await request(app)
      .delete(`/api/tasks/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDel.status).toBe(204);

    // Audit trail recorded CREATE_TASK, UPDATE_TASK, DELETE_TASK
    const auditRes = await request(app)
      .get('/api/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.data[0].action).toBe('DELETE_TASK');
  });
});
