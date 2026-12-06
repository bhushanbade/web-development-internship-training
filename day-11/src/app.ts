import express, { type NextFunction, type Request, type Response } from 'express';
import { loadAuthConfig, type AuthConfig } from './config/auth.js';
import type { Queryable } from './db/pool.js';
import { createAuthenticateMiddleware } from './middleware/authMiddleware.js';
import { TaskRepository } from './repositories/taskRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createTaskRouter } from './routes/taskRoutes.js';
import { HttpError } from './utils/httpError.js';

export function createApp(db: Queryable, customConfig?: AuthConfig) {
  const app = express();
  const config = customConfig ?? loadAuthConfig();
  const authenticate = createAuthenticateMiddleware(config.jwtSecret);

  const userRepo = new UserRepository(db);
  const taskRepo = new TaskRepository(db);

  app.use(express.json());

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', service: 'day-11-auth-rbac', database: 'connected' });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/auth', createAuthRouter(userRepo, config, authenticate));
  app.use('/api/tasks', createTaskRouter(taskRepo, authenticate));

  app.use((_req, _res, next) => {
    next(new HttpError('Route not found.', 404));
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode = err instanceof HttpError ? err.statusCode : 500;
    const message = statusCode === 500 ? 'Internal server error.' : err.message;
    res.status(statusCode).json({ error: { message, statusCode } });
  });

  return app;
}
