import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDatabase = async (uri: string = env.mongodbUri): Promise<typeof mongoose> => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(
      `[MongoDB] Connected locally: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`
    );
    return conn;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[MongoDB] Connection failed: ${message}`);
    console.error(
      '[MongoDB] Ensure local MongoDB Community Server is running at mongodb://127.0.0.1:27017'
    );
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[MongoDB] Disconnected gracefully.');
  }
};

export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};
