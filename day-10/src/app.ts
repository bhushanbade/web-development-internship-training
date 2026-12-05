import express, { type NextFunction, type Request, type Response } from 'express';
import type { Queryable } from './db/pool.js';
import { TaskRepository, type TaskPriority, type TaskStatus } from './repositories/taskRepository.js';

const VALID_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
const VALID_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];

export class HttpError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
  }
}

export function createApp(db: Queryable) {
  const app = express();
  const repo = new TaskRepository(db);

  app.use(express.json());

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', database: 'connected' });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tasks', async (req, res, next) => {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      if (status !== undefined && !VALID_STATUSES.includes(status as TaskStatus)) {
        throw new HttpError('Invalid status filter', 400);
      }
      const rows = await repo.findAll(status);
      res.json({ data: rows, total: rows.length });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tasks/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) throw new HttpError('Invalid task id', 400);
      const task = await repo.findById(id);
      if (!task) throw new HttpError(`Task ${id} not found`, 404);
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const { title, description, priority, assignee } = req.body ?? {};
      if (typeof title !== 'string' || title.trim().length < 3) {
        throw new HttpError('Title must be at least 3 characters', 400);
      }
      if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
        throw new HttpError('Priority must be Low, Medium, or High', 400);
      }
      const created = await repo.create({ title, description, priority, assignee });
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/tasks/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) throw new HttpError('Invalid task id', 400);
      const { title, description, status, priority } = req.body ?? {};
      if (title !== undefined && (typeof title !== 'string' || title.trim().length < 3)) {
        throw new HttpError('Title must be at least 3 characters', 400);
      }
      if (status !== undefined && !VALID_STATUSES.includes(status)) {
        throw new HttpError('Invalid status value', 400);
      }
      if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
        throw new HttpError('Invalid priority value', 400);
      }
      const updated = await repo.update(id, { title, description, status, priority });
      if (!updated) throw new HttpError(`Task ${id} not found`, 404);
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) throw new HttpError('Invalid task id', 400);
      const deleted = await repo.delete(id);
      if (!deleted) throw new HttpError(`Task ${id} not found`, 404);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode = err instanceof HttpError ? err.statusCode : 500;
    res.status(statusCode).json({ error: { message: err.message, statusCode } });
  });

  return app;
}
