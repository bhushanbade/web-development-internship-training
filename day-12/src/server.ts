import { createApp } from './app.js';
import { runMigrations } from './db/migrate.js';
import { createPool } from './db/pool.js';

const PORT = Number(process.env.PORT || 4012);

async function bootstrap() {
  const pool = createPool();
  await runMigrations(pool);
  const app = createApp(pool);
  app.listen(PORT, () => {
    console.log(`Day 12 API running on http://localhost:${PORT}`);
    console.log(`Swagger UI available at http://localhost:${PORT}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start Day 12 server:', err);
  process.exit(1);
});
