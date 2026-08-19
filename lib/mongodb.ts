import { MongoClient, type Db } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient> | undefined;

function connect(): Promise<MongoClient> {
  const uri = process.env.MONGO_URL;
  if (!uri) throw new Error("MONGO_URL não configurada");
  return new MongoClient(uri).connect();
}

export async function getDb(): Promise<Db> {
  const dbName = process.env.MONGO_DATABASE;
  if (!dbName) throw new Error("MONGO_DATABASE não configurada");

  if (process.env.NODE_ENV === "development") {
    // Reuse the connection across Next.js Hot Module Reloads.
    globalThis._mongoClientPromise ??= connect();
    clientPromise = globalThis._mongoClientPromise;
  } else {
    clientPromise ??= connect();
  }

  const client = await clientPromise;
  return client.db(dbName);
}

// Only needed to let short-lived processes (test runs) exit cleanly.
export async function closeDb(): Promise<void> {
  if (!clientPromise) return;
  const client = await clientPromise;
  await client.close();
  clientPromise = undefined;
  globalThis._mongoClientPromise = undefined;
}
