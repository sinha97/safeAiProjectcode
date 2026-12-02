const fs = require('node:fs');
const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./src/app');
const Usage = require('./src/models/Usage');
const { connectDatabase, disconnectDatabase } = require('./src/config/database');
const { seedUsage } = require('./src/services/usageService');

const PORT = Number(process.env.PORT || 3000);

async function start() {
  const memoryServer = await connectDatabase();
  const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/service-usage.json'), 'utf8'));
  const result = await seedUsage(source);
  if (result.seeded) console.log(`Seeded MongoDB with ${result.count} cleaned usage records.`);
  await Usage.init();

  const server = app.listen(PORT, '0.0.0.0', () => console.log(`Service Pulse API is ready at http://localhost:${PORT}`));
  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase(memoryServer);
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch(() => {
  console.error('Could not start the app. Check the MongoDB connection and database access.');
  process.exit(1);
});
