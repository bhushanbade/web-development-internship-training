import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { parse as parseYaml } from 'yaml';
import type { CapstoneEnv } from './config/env.js';
import type { Queryable } from './db/database.js';
import { ApiError, authorizeRoles, createAuthenticate, signJwt } from './middleware/auth.js';
import { CapstoneRepository } from './repository.js';
import {
  createTaskSchema,
  idParamSchema,
  listTasksQuerySchema,
  loginSchema,
  parseOrThrow,
  registerSchema,
  updateTaskSchema
} from './schemas.js';

function loadSpec() {
  const specPath = fileURLToPath(new URL('../openapi.yaml', import.meta.url));
  return parseYaml(readFileSync(specPath, 'utf8')) as Record<string, unknown>;
}

export function createCapstoneApp(db: Queryable, env: CapstoneEnv) {
  const app = express();
  const repo = new CapstoneRepository(db);
  const authenticate = createAuthenticate(env.JWT_SECRET);
  const spec = loadSpec();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );
  app.use(express.json({ limit: '64kb' }));

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', service: 'day-20-capstone-backend' });
    } catch (err) {
      next(err);
    }
  });

  app.get('/openapi.json', (_req, res) => res.json(spec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));

  // Auth routes
  app.post('/api/auth/register', async (req, res, next) => {
    try {
      const body = parseOrThrow<ReturnType<typeof registerSchema.parse>>(
        registerSchema,
        req.body ?? {},
        'body'
      );
      const existing = await repo.findUserByEmail(body.email);
      if (existing) {
        throw new ApiError('An account with this email already exists.', 409, 'DUPLICATE_EMAIL');
      }
      const passwordHash = await bcrypt.hash(body.password, 8);
      const user = await repo.createUser({
        name: body.name,
        email: body.email,
        passwordHash,
        role: 'intern' // Self-registration always assigns lowest privilege.
      });
      const token = signJwt(
        { sub: user.id, email: user.email, name: user.name, role: user.role },
        env.JWT_SECRET,
        env.JWT_EXPIRES_IN
      );
      res.status(201).json({ data: { user, token } });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/login', async (req, res, next) => {
    try {
      const body = parseOrThrow<ReturnType<typeof loginSchema.parse>>(
        loginSchema,
        req.body ?? {},
        'body'
      );
      const user = await repo.findUserByEmail(body.email);
      if (!user || !(await bcrypt.compare(body.password, user.password_hash))) {
        throw new ApiError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
      }
      const publicUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      };
      const token = signJwt(
        { sub: user.id, email: user.email, name: user.name, role: user.role },
        env.JWT_SECRET,
        env.JWT_EXPIRES_IN
      );
      res.json({ data: { user: publicUser, token } });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/auth/me', authenticate, async (req, res, next) => {
    try {
      const user = await repo.findPublicUserById(req.user!.sub);
      if (!user) throw new ApiError('User not found.', 401, 'UNAUTHORIZED');
      res.json({ data: user });
    } catch (err) {
      next(err);
    }
  });

  // Protected workspace routes
  app.get('/api/projects', authenticate, async (_req, res, next) => {
    try {
      res.json({ data: await repo.listProjects() });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/users', authenticate, async (_req, res, next) => {
    try {
      res.json({ data: await repo.listPublicUsers() });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tasks', authenticate, async (req, res, next) => {
    try {
      const query = parseOrThrow<ReturnType<typeof listTasksQuerySchema.parse>>(
        listTasksQuerySchema,
        req.query,
        'query'
      );
      res.json(await repo.listTasks(query));
    } catch (err) {
      next(err);
    }
  });

  app.post(
    '/api/tasks',
    authenticate,
    authorizeRoles('admin', 'manager'),
    async (req, res, next) => {
      try {
        const body = parseOrThrow<ReturnType<typeof createTaskSchema.parse>>(
          createTaskSchema,
          req.body ?? {},
          'body'
        );
        if (!(await repo.projectExists(body.projectId))) {
          throw new ApiError(`Project ${body.projectId} does not exist.`, 400, 'INVALID_PROJECT');
        }
        const created = await repo.createTask(body, req.user!.sub);
        res.status(201).json({ data: created });
      } catch (err) {
        next(err);
      }
    }
  );

  app.patch(
    '/api/tasks/:id',
    authenticate,
    authorizeRoles('admin', 'manager', 'intern'),
    async (req, res, next) => {
      try {
        const { id } = parseOrThrow<{ id: number }>(idParamSchema, req.params, 'params');
        const body = parseOrThrow<ReturnType<typeof updateTaskSchema.parse>>(
          updateTaskSchema,
          req.body ?? {},
          'body'
        );
        const updated = await repo.updateTask(id, body, req.user!.sub);
        if (!updated) throw new ApiError(`Task ${id} not found.`, 404, 'TASK_NOT_FOUND');
        res.json({ data: updated });
      } catch (err) {
        next(err);
      }
    }
  );

  app.delete(
    '/api/tasks/:id',
    authenticate,
    authorizeRoles('admin'),
    async (req, res, next) => {
      try {
        const { id } = parseOrThrow<{ id: number }>(idParamSchema, req.params, 'params');
        const deleted = await repo.deleteTask(id, req.user!.sub);
        if (!deleted) throw new ApiError(`Task ${id} not found.`, 404, 'TASK_NOT_FOUND');
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    }
  );

  app.get(
    '/api/audit-logs',
    authenticate,
    authorizeRoles('admin', 'manager'),
    async (_req, res, next) => {
      try {
        res.json({ data: await repo.listRecentAuditLogs() });
      } catch (err) {
        next(err);
      }
    }
  );

  app.use((_req, _res, next) => {
    next(new ApiError('Route not found.', 404, 'ROUTE_NOT_FOUND'));
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode = err instanceof ApiError ? err.statusCode : 500;
    const code = err instanceof ApiError ? err.code : 'INTERNAL_ERROR';
    const message = statusCode === 500 ? 'Internal server error.' : err.message;
    const details = err instanceof ApiError ? err.details : undefined;
    res.status(statusCode).json({ error: { code, message, statusCode, ...(details ? { details } : {}) } });
  });

  return app;
}
