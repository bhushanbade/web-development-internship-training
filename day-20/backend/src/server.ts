import { createCapstoneApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createDatabase, runMigrationsAndSeed } from './db/database.js';

async function bootstrap() {
  const env = loadEnv();
  const { db, mode, close } = await createDatabase(env.DATABASE_URL);
  await runMigrationsAndSeed(db);

  const app = createCapstoneApp(db, env);
  const server = app.listen(env.PORT, () => {
    console.log(`Day 20 Capstone API running on http://localhost:${env.PORT} (DB: ${mode})`);
    console.log(`Swagger UI: http://localhost:${env.PORT}/api-docs`);
  });

  const shutdown = (signal: string) => {
    console.log(`Shutting down (${signal})...`);
    server.close(async () => {
      await close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('Failed to start Day 20 Capstone API:', err);
  process.exit(1);
});
