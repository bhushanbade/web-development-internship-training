import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import type { Queryable } from './db/database.js';
import { TaskRepository } from './repositories/taskRepository.js';
import {
  createTaskSchema,
  idParamSchema,
  listQuerySchema,
  updateTaskSchema
} from './schemas/taskSchemas.js';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: Array<{ field: string; message: string }>
  ) {
    super(message);
  }
}

function parseSchema<T>(schema: ZodTypeAny, data: unknown, prefix: string): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const err = parsed.error as ZodError;
    throw new ApiError(
      'Validation failed.',
      400,
      'VALIDATION_ERROR',
      err.issues.map((i) => ({
        field: i.path.length ? `${prefix}.${i.path.join('.')}` : prefix,
        message: i.message
      }))
    );
  }
  return parsed.data as T;
}

export function createApp(
  db: Queryable,
  frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
) {
  const app = express();
  const repo = new TaskRepository(db);

  app.use(
    cors({
      origin: frontendOrigin,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );
  app.use(express.json());

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', service: 'day-18-fullstack-backend' });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tasks', async (req, res, next) => {
    try {
      const query = parseSchema<ReturnType<typeof listQuerySchema.parse>>(
        listQuerySchema,
        req.query,
        'query'
      );
      const result = await repo.list(query);
      res.json({ data: result.items, meta: result.meta });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const body = parseSchema<ReturnType<typeof createTaskSchema.parse>>(
        createTaskSchema,
        req.body ?? {},
        'body'
      );
      const created = await repo.create(body);
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/tasks/:id', async (req, res, next) => {
    try {
      const { id } = parseSchema<{ id: number }>(idParamSchema, req.params, 'params');
      const body = parseSchema<ReturnType<typeof updateTaskSchema.parse>>(
        updateTaskSchema,
        req.body ?? {},
        'body'
      );
      const updated = await repo.update(id, body);
      if (!updated) throw new ApiError(`Task ${id} not found.`, 404, 'TASK_NOT_FOUND');
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      const { id } = parseSchema<{ id: number }>(idParamSchema, req.params, 'params');
      const deleted = await repo.delete(id);
      if (!deleted) throw new ApiError(`Task ${id} not found.`, 404, 'TASK_NOT_FOUND');
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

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
