import { createApp } from './app.js';
import { createDatabase, runMigrationsAndSeed } from './db/database.js';

const PORT = Number(process.env.PORT || 4018);

async function bootstrap() {
  const { db, mode } = await createDatabase();
  await runMigrationsAndSeed(db);
  const app = createApp(db);

  app.listen(PORT, () => {
    console.log(`Day 18 backend running on http://localhost:${PORT} (DB mode: ${mode})`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start Day 18 backend:', err);
  process.exit(1);
});
