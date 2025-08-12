import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

// For development, use a memory-based storage if DATABASE_URL is not set
// For production, require DATABASE_URL
let db: any;

if (process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle({ client: pool, schema });
} else if (process.env.NODE_ENV === "development") {
  // Development mode - will use memory storage
  db = null;
} else {
  throw new Error(
    "DATABASE_URL must be set for production. Did you forget to provision a database?",
  );
}

export { db };