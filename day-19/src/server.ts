import { createHardenedApp } from './app.js';
import { validateEnv } from './config/env.js';
import { createDatabase, runMigrations } from './db/database.js';

async function bootstrap() {
  const env = validateEnv();
  const { db, mode, close } = await createDatabase(env.DATABASE_URL);
  await runMigrations(db);

  const app = createHardenedApp(db, env);
  const server = app.listen(env.PORT, () => {
    console.log(
      JSON.stringify({
        event: 'server_started',
        port: env.PORT,
        nodeEnv: env.NODE_ENV,
        databaseMode: mode
      })
    );
  });

  const shutdown = (signal: string) => {
    console.log(JSON.stringify({ event: 'shutdown_initiated', signal }));
    server.close(async () => {
      await close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error(JSON.stringify({ event: 'startup_failed', message: err instanceof Error ? err.message : String(err) }));
  process.exit(1);
});
