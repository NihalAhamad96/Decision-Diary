import mongoose from "mongoose";

function maskMongoUri(uri: string) {
  // mongodb+srv://user:pass@host -> mongodb+srv://user:***@host
  return uri.replace(
    /(mongodb(?:\+srv)?:\/\/[^:]+:)([^@]+)(@)/,
    "$1***$3"
  );
}

function getMongoUri(): string {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("❌ MONGODB_URI is missing. Add it to your .env file.");
  }

  uri = uri.trim();

  // remove accidental trailing semicolon
  if (uri.endsWith(";")) uri = uri.slice(0, -1);

  if (
    !uri.startsWith("mongodb://") &&
    !uri.startsWith("mongodb+srv://")
  ) {
    throw new Error(
      "❌ MONGODB_URI must start with mongodb:// or mongodb+srv://"
    );
  }

  const hasDbName = /mongodb\.net\/[^?]+/.test(uri);
  if (!hasDbName) {
    console.warn(
      "⚠️ Mongo URI has no database name. Using dbName='decision-diary'."
    );
  }

  console.log("🔌 Mongo URI:", maskMongoUri(uri));
  return uri;
}

// ---- Global cache (prevents multiple connections in Next.js dev) ----
interface GlobalWithMongoose {
  mongoose?: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

const globalForDb = global as GlobalWithMongoose;

export async function connectDb(): Promise<typeof mongoose> {
  try {
    if (globalForDb.mongoose?.conn) {
      return globalForDb.mongoose.conn;
    }

    if (!globalForDb.mongoose) {
      globalForDb.mongoose = { conn: null, promise: null };
    }

    if (!globalForDb.mongoose.promise) {
      globalForDb.mongoose.promise = mongoose.connect(getMongoUri(), {
        dbName: "decision-diary",          // ✅ always enforce DB name
        serverSelectionTimeoutMS: 15000,
      });
    }

    globalForDb.mongoose.conn =
      await globalForDb.mongoose.promise;

    console.log(
      "✅ Mongo connected. DB:",
      mongoose.connection.name
    );

    return globalForDb.mongoose.conn;
  } catch (err: any) {
    const msg = String(err?.message || err);

    if (msg.toLowerCase().includes("authentication failed") || err?.code === 8000) {
      console.error("❌ MongoDB Atlas AUTH failed.");
      console.error(
        "Fix: Check username/password, reset DB user, URL-encode password, ensure correct Atlas project."
      );
    } else if (
      msg.toLowerCase().includes("ip") ||
      msg.toLowerCase().includes("not authorized")
    ) {
      console.error("❌ Your IP is not allowed by Atlas.");
      console.error(
        "Fix: Atlas → Network Access → Add IP (or 0.0.0.0/0 for dev)."
      );
    } else if (msg.toLowerCase().includes("enotfound")) {
      console.error("❌ MongoDB host not found.");
      console.error(
        "Fix: Check cluster hostname in MONGODB_URI."
      );
    } else {
      console.error("❌ Mongo connect error:", msg);
    }

    throw err;
  }
}
