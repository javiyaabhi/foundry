import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'production';
const [{ default: app }, { connectDatabase, disconnectDatabase }] = await Promise.all([
  import('./app.js'),
  import('./config/database.js'),
]);
const mongo = await MongoMemoryServer.create();
await connectDatabase(mongo.getUri());
const server = app.listen(5050, '127.0.0.1', () => console.log('E2E server listening on port 5050.'));

async function shutdown() {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await disconnectDatabase();
  await mongo.stop();
  process.exit(0);
}

process.once('SIGINT', () => shutdown().catch((error) => { console.error(error); process.exit(1); }));
process.once('SIGTERM', () => shutdown().catch((error) => { console.error(error); process.exit(1); }));
