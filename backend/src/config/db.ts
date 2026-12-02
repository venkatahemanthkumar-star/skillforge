import mongoose from 'mongoose';

let connectionPromise: Promise<void> | null = null;

export async function connectDatabase(uri = process.env.MONGODB_URI): Promise<void> {
  if (!uri) throw new Error('MONGODB_URI is required. Configure backend/.env or the root .env file.');
  if (mongoose.connection.readyState === 1) return;
  if (connectionPromise) return connectionPromise;

  connectionPromise = mongoose.connect(uri, { dbName: 'skillforge_db' })
    .then(() => undefined)
    .finally(() => { connectionPromise = null; });
  await connectionPromise;
  console.info(`MongoDB connected: ${mongoose.connection.name}`);
}
