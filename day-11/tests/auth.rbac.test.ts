import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createApp } from '../src/app.js';
import type { AuthConfig } from '../src/config/auth.js';
import { runMigrations } from '../src/db/migrate.js';
import type { Queryable } from '../src/db/pool.js';
import { UserRepository } from '../src/repositories/userRepository.js';

const TEST_CONFIG: AuthConfig = {
  jwtSecret: 'test-only-super-secret-key-at-least-32-chars',
  jwtExpiresIn: '1h',
  bcryptRounds: 4
};

describe('Day 11 Authentication & Role-Based Access Control (RBAC)', () => {
  let db: Queryable;
  let app: ReturnType<typeof createApp>;

  async function seedUser(name: string, email: string, password: string, role: 'admin' | 'manager' | 'intern') {
    const repo = new UserRepository(db);
    const passwordHash = await bcrypt.hash(password, TEST_CONFIG.bcryptRounds);
    return repo.createUser({ name, email, passwordHash, role });
  }

  async function loginAs(email: string, password: string): Promise<string> {
    const res = await request(app).post('/api/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    return res.body.data.token as string;
  }

  beforeEach(async () => {
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as Queryable;
    await runMigrations(db);
    app = createApp(db, TEST_CONFIG);
  });

  it('registers user with hashed password, ignores role escalation, and rejects duplicate emails', async () => {
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Bhushan Bade',
      email: 'Bhushan@PugArch.dev',
      password: 'Password123!',
      role: 'admin' // Client attempt to self-escalate must be ignored
    });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.data.user.role).toBe('intern');
    expect(registerRes.body.data.user.email).toBe('bhushan@pugarch.dev');
    expect(registerRes.body.data.user.password_hash).toBeUndefined();
    expect(typeof registerRes.body.data.token).toBe('string');

    const stored = await new UserRepository(db).findByEmail('bhushan@pugarch.dev');
    expect(stored).not.toBeNull();
    expect(stored!.password_hash).not.toBe('Password123!');
    expect(await bcrypt.compare('Password123!', stored!.password_hash)).toBe(true);

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Duplicate',
      email: 'bhushan@pugarch.dev',
      password: 'Password123!'
    });
    expect(dupRes.status).toBe(409);
  });

  it('validates login credentials and rejects missing, invalid, or expired tokens on /api/auth/me', async () => {
    await seedUser('Alex Rivera', 'alex@pugarch.dev', 'ManagerPass1!', 'manager');

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'alex@pugarch.dev',
      password: 'WrongPassword'
    });
    expect(wrongPass.status).toBe(401);

    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-real-jwt');
    expect(badToken.status).toBe(401);

    const expiredToken = jwt.sign(
      { sub: 1, email: 'alex@pugarch.dev', name: 'Alex Rivera', role: 'manager' },
      TEST_CONFIG.jwtSecret,
      { expiresIn: -10 }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);

    const validToken = await loginAs('alex@pugarch.dev', 'ManagerPass1!');
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${validToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.role).toBe('manager');
  });

  it('enforces RBAC across intern, manager, and admin roles on /api/tasks', async () => {
    await seedUser('Intern User', 'intern@pugarch.dev', 'InternPass1!', 'intern');
    await seedUser('Manager User', 'manager@pugarch.dev', 'ManagerPass1!', 'manager');
    await seedUser('Admin User', 'admin@pugarch.dev', 'AdminPass1!', 'admin');

    const internToken = await loginAs('intern@pugarch.dev', 'InternPass1!');
    const managerToken = await loginAs('manager@pugarch.dev', 'ManagerPass1!');
    const adminToken = await loginAs('admin@pugarch.dev', 'AdminPass1!');

    // Unauthenticated access blocked with 401
    expect((await request(app).get('/api/tasks')).status).toBe(401);

    // Intern can read tasks (200) but cannot create new tasks (403)
    expect((await request(app).get('/api/tasks').set('Authorization', `Bearer ${internToken}`)).status).toBe(200);
    const internPost = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${internToken}`)
      .send({ title: 'Unauthorized task', priority: 'High' });
    expect(internPost.status).toBe(403);

    // Manager can create tasks (201), intern can update status (200), manager cannot delete (403)
    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ title: 'Implement JWT RBAC middleware', priority: 'High' });
    expect(createRes.status).toBe(201);
    const taskId = createRes.body.data.id as number;

    const patchRes = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${internToken}`)
      .send({ status: 'Completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Completed');

    const managerDelete = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(managerDelete.status).toBe(403);

    // Admin can delete (204)
    const adminDelete = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDelete.status).toBe(204);
  });
});
