import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(currentDirectory, '../../.env') });

const [{ default: app }, { connectDatabase, disconnectDatabase }] = await Promise.all([
  import('./app.js'),
  import('./config/database.js'),
]);
const port = Number(process.env.PORT) || 5000;
let server;

async function start() {
  await connectDatabase();
  server = app.listen(port, () => console.log(`Campus Lost & Found API listening on port ${port}.`));
}

async function shutdown(signal) {
  console.log(`${signal} received; closing server.`);
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await disconnectDatabase();
  process.exit(0);
}

process.once('SIGINT', () => shutdown('SIGINT').catch((error) => { console.error(error); process.exit(1); }));
process.once('SIGTERM', () => shutdown('SIGTERM').catch((error) => { console.error(error); process.exit(1); }));
start().catch((error) => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
