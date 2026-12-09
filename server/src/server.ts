import http from 'http';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase(env.mongodbUri);
  } catch {
    console.error('[Server] Startup aborted because local MongoDB could not be reached.');
    process.exit(1);
  }

  const app = createApp();
  const server = http.createServer(app);

  server.listen(env.port, () => {
    console.log(`[Server] Running locally at http://localhost:${env.port}`);
    console.log(`[Server] Accepting client requests from ${env.clientUrl}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
