import mongoose from 'mongoose';

export async function connectDatabase(uri = process.env.MONGODB_URI): Promise<void> {
  if (!uri) throw new Error('MONGODB_URI is required. Configure backend/.env or the root .env file.');
  await mongoose.connect(uri, { dbName: 'skillforge_db' });
  console.info(`MongoDB connected: ${mongoose.connection.name}`);
}
