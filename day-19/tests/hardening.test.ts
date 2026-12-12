import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createHardenedApp } from '../src/app.js';
import { validateEnv, type AppEnv } from '../src/config/env.js';
import { runMigrations, type Queryable } from '../src/db/database.js';
import type { LogEntry } from '../src/middleware/requestLogger.js';

const BASE_TEST_ENV: AppEnv = {
  NODE_ENV: 'test',
  PORT: 4019,
  CORS_ORIGIN: 'http://localhost:5173',
  JWT_SECRET: 'test-only-valid-secret-key-at-least-24',
  DATABASE_URL: '',
  RATE_LIMIT_WINDOW_MS: 60_000,
  RATE_LIMIT_MAX: 5,
  LOG_LEVEL: 'info'
};

describe('Day 19 Hardening: Env Validation, Security Headers, Logging & Rate Limiting', () => {
  let db: Queryable;

  beforeEach(async () => {
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as Queryable;
    await runMigrations(db);
  });

  it('fails fast in production when strong JWT_SECRET or DATABASE_URL is missing', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        JWT_SECRET: 'dev-secret-change-in-production-min24chars',
        DATABASE_URL: ''
      })
    ).toThrow(/Invalid environment configuration/);

    const prodValid = validateEnv({
      NODE_ENV: 'production',
      PORT: '8080',
      CORS_ORIGIN: 'https://taskhub.example.com',
      JWT_SECRET: 'a-very-strong-random-production-secret-key-2026',
      DATABASE_URL: 'postgresql://user:pass@db.example.com:5432/taskhub'
    });
    expect(prodValid.PORT).toBe(8080);
  });

  it('adds Helmet security headers, X-Request-Id, and structured request logs', async () => {
    const logs: LogEntry[] = [];
    const app = createHardenedApp(db, BASE_TEST_ENV, (entry) => logs.push(entry));

    const res = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:5173');

    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(typeof res.headers['x-request-id']).toBe('string');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ method: 'GET', path: '/health', statusCode: 200 });
  });

  it('enforces API rate limit (429) and validates task pagination & input contracts', async () => {
    const app = createHardenedApp(db, { ...BASE_TEST_ENV, RATE_LIMIT_MAX: 3, LOG_LEVEL: 'silent' });

    const invalidCreate = await request(app).post('/api/tasks').send({ title: 'x' });
    expect(invalidCreate.status).toBe(400);
    expect(invalidCreate.body.error.code).toBe('VALIDATION_ERROR');

    const validCreate = await request(app).post('/api/tasks').send({ title: 'Harden production headers' });
    expect(validCreate.status).toBe(201);

    const listRes = await request(app).get('/api/tasks?page=1&limit=5');
    expect(listRes.status).toBe(200);
    expect(listRes.body.meta.total).toBe(1);

    // 4th request to /api/* hits the configured RATE_LIMIT_MAX=3
    const blocked = await request(app).get('/api/tasks');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    expect(blocked.headers['retry-after']).toBeDefined();
  });
});
