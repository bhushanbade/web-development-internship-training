import { createApp } from './app.js';
import { runMigrations } from './db/migrate.js';
import { createPool } from './db/pool.js';

const PORT = Number(process.env.PORT || 4000);

async function bootstrap() {
  const pool = createPool();
  await runMigrations(pool);
  const app = createApp(pool);
  app.listen(PORT, () => {
    console.log(`Day 10 Express + PostgreSQL API running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
