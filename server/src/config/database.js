import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  const connectionString = uri
    ?? process.env.MONGODB_URI
    ?? (process.env.NODE_ENV === 'production' ? undefined : 'mongodb://localhost:27017/campus_lost_found');
  if (!connectionString) throw new Error('MONGODB_URI is required in production.');
  await mongoose.connect(connectionString, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
