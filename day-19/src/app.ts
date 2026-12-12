import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import type { ZodTypeAny } from 'zod';
import type { AppEnv } from './config/env.js';
import type { Queryable } from './db/database.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { createRequestLogger, type LogEntry } from './middleware/requestLogger.js';
import {
  TaskRepository,
  createTaskSchema,
  idParamSchema,
  listQuerySchema,
  updateTaskSchema
} from './taskStore.js';

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: Array<{ field: string; message: string }>
  ) {
    super(message);
  }
}

function parseOrThrow<T>(schema: ZodTypeAny, input: unknown, prefix: string): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(
      'Request validation failed.',
      400,
      'VALIDATION_ERROR',
      result.error.issues.map((issue) => ({
        field: issue.path.length ? `${prefix}.${issue.path.join('.')}` : prefix,
        message: issue.message
      }))
    );
  }
  return result.data as T;
}

export function createHardenedApp(
  db: Queryable,
  env: AppEnv,
  logSink?: (entry: LogEntry) => void
) {
  const app = express();
  const repo = new TaskRepository(db);

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id']
    })
  );
  app.use(express.json({ limit: '64kb' }));
  app.use(createRequestLogger(env.LOG_LEVEL, logSink));
  app.use('/api', createRateLimiter(env.RATE_LIMIT_WINDOW_MS, env.RATE_LIMIT_MAX));

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({
        status: 'ok',
        environment: env.NODE_ENV,
        uptimeSeconds: Math.round(process.uptime())
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tasks', async (req, res, next) => {
    try {
      const query = parseOrThrow<ReturnType<typeof listQuerySchema.parse>>(
        listQuerySchema,
        req.query,
        'query'
      );
      res.json(await repo.listPaginated(query));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const body = parseOrThrow<ReturnType<typeof createTaskSchema.parse>>(
        createTaskSchema,
        req.body ?? {},
        'body'
      );
      res.status(201).json({ data: await repo.create(body) });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/tasks/:id', async (req, res, next) => {
    try {
      const { id } = parseOrThrow<{ id: number }>(idParamSchema, req.params, 'params');
      const body = parseOrThrow<ReturnType<typeof updateTaskSchema.parse>>(
        updateTaskSchema,
        req.body ?? {},
        'body'
      );
      const updated = await repo.update(id, body);
      if (!updated) throw new HttpError(`Task ${id} not found.`, 404, 'TASK_NOT_FOUND');
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      const { id } = parseOrThrow<{ id: number }>(idParamSchema, req.params, 'params');
      const deleted = await repo.delete(id);
      if (!deleted) throw new HttpError(`Task ${id} not found.`, 404, 'TASK_NOT_FOUND');
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  app.use((_req, _res, next) => {
    next(new HttpError('Endpoint not found.', 404, 'ROUTE_NOT_FOUND'));
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        error: { code: 'INVALID_JSON', message: 'Malformed JSON body.', statusCode: 400 }
      });
      return;
    }

    const statusCode = err instanceof HttpError ? err.statusCode : 500;
    const code = err instanceof HttpError ? err.code : 'INTERNAL_ERROR';
    const message = statusCode === 500 ? 'Internal server error.' : err.message;
    const details = err instanceof HttpError ? err.details : undefined;
    res.status(statusCode).json({ error: { code, message, statusCode, ...(details ? { details } : {}) } });
  });

  return app;
}
