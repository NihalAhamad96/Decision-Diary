import mongoose from "mongoose";

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Please define MONGODB_URI in .env");
  return uri;
}

interface GlobalWithMongoose {
  mongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
}

const globalForDb = global as GlobalWithMongoose;

export async function connectDb(): Promise<typeof mongoose> {
  if (globalForDb.mongoose?.conn) return globalForDb.mongoose.conn;
  if (!globalForDb.mongoose) globalForDb.mongoose = { conn: null, promise: null };
  if (!globalForDb.mongoose.promise) {
    globalForDb.mongoose.promise = mongoose.connect(getMongoUri());
  }
  globalForDb.mongoose.conn = await globalForDb.mongoose.promise;
  return globalForDb.mongoose.conn;
}
