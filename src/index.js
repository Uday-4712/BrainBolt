/**
 * BrainBolt - Adaptive Infinite Quiz Platform
 * Main entry point - starts the HTTP server.
 */

const config = require('./config');
const app = require('./app');
const db = require('./db');

async function main() {
  await db.init();
  const redis = require('./redis');
  await redis.init();
  // console.log(`Database: ${config.database.path} (run "npm run seed" if questions are missing)`);
  const server = app.listen(config.port, () => {
    console.log(`BrainBolt quiz service listening on port ${config.port} (${config.env})`);
  });

  process.on('SIGTERM', () => {
    server.close(async () => {
      db.save?.();
      const redis = require('./redis');
      await redis.close();
      console.log('Server closed');
      process.exit(0);
    });
  });
}

main().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
