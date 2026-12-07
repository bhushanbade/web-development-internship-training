import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { parse as parseYaml } from 'yaml';
import type { Queryable } from './db/pool.js';
import { TaskRepository } from './repositories/taskRepository.js';
import { createTaskRouter } from './routes/taskRoutes.js';
import { HttpError } from './utils/httpError.js';

function loadOpenApiSpec(): Record<string, unknown> {
  const specPath = fileURLToPath(new URL('../openapi.yaml', import.meta.url));
  const raw = readFileSync(specPath, 'utf8');
  return parseYaml(raw) as Record<string, unknown>;
}

export function createApp(db: Queryable) {
  const app = express();
  const taskRepo = new TaskRepository(db);
  const openApiSpec = loadOpenApiSpec();

  app.use(express.json());

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', database: 'connected' });
    } catch (err) {
      next(err);
    }
  });

  app.get('/openapi.json', (_req, res) => {
    res.json(openApiSpec);
  });

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.use('/api/tasks', createTaskRouter(taskRepo));

  app.use((_req, _res, next) => {
    next(new HttpError('Endpoint not found.', 404, 'ROUTE_NOT_FOUND'));
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON request body.',
          statusCode: 400
        }
      });
      return;
    }

    const statusCode = err instanceof HttpError ? err.statusCode : 500;
    const code = err instanceof HttpError ? err.code : 'INTERNAL_ERROR';
    const message = statusCode === 500 ? 'Internal server error.' : err.message;
    const details = err instanceof HttpError ? err.details : undefined;

    res.status(statusCode).json({
      error: {
        code,
        message,
        statusCode,
        ...(details ? { details } : {})
      }
    });
  });

  return app;
}
