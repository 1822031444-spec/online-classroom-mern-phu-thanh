import mongoose from 'mongoose';

let memoryServer;

export async function connectDatabase() {
  let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/OnlineClassroomDB';

  if (process.env.USE_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'OnlineClassroomDB' },
      // MongoDB 7 chạy ổn định trên Windows 10 và vẫn dùng driver mới đã vá bảo mật.
      binary: { version: process.env.MONGOMS_VERSION || '7.0.14' },
    });
    uri = memoryServer.getUri('OnlineClassroomDB');
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
