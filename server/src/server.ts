import { createApp } from './app.js';
import { closePool } from './config/database.js';
import { env } from './config/environment.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`[PULSE Server] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal: string) {
  console.log(`[PULSE Server] Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
