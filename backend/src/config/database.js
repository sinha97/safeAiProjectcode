const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

async function connectDatabase() {
  let memoryServer = null;
  let uri = process.env.MONGODB_URI;
  const databaseName = process.env.MONGODB_DATABASE || 'service_pulse';

  if (!uri) {
    memoryServer = await MongoMemoryServer.create({ instance: { dbName: databaseName } });
    uri = memoryServer.getUri();
  }

  await mongoose.connect(uri, {
    dbName: databaseName,
    serverSelectionTimeoutMS: 10000
  });
  return memoryServer;
}

async function disconnectDatabase(memoryServer) {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

module.exports = { connectDatabase, disconnectDatabase };
