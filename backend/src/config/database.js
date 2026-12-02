const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServerInstance = null;
let connectPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return memoryServerInstance;
  }
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    let uri = process.env.MONGODB_URI;
    const databaseName = process.env.MONGODB_DATABASE || 'service_pulse';

    if (!uri) {
      memoryServerInstance = await MongoMemoryServer.create({ instance: { dbName: databaseName } });
      uri = memoryServerInstance.getUri();
    }

    await mongoose.connect(uri, {
      dbName: databaseName,
      serverSelectionTimeoutMS: 8000
    });
    return memoryServerInstance;
  })();

  try {
    return await connectPromise;
  } catch (error) {
    connectPromise = null;
    throw error;
  }
}

async function disconnectDatabase(memoryServer) {
  connectPromise = null;
  await mongoose.disconnect();
  const target = memoryServer || memoryServerInstance;
  if (target) {
    await target.stop();
    if (target === memoryServerInstance) memoryServerInstance = null;
  }
}

module.exports = { connectDatabase, disconnectDatabase };
