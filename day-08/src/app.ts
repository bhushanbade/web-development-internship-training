import express from 'express';
import taskRoutes from './routes/taskRoutes.js';
import { errorHandler, notFoundHandler, requestLogger } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'day-08-express-api' });
  });

  app.use('/api/tasks', taskRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
