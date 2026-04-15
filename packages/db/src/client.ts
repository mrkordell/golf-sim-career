import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema';

let database:
  | ReturnType<typeof drizzle<typeof schema>>
  | null = null;

export function getDatabase() {
  if (database) {
    return database;
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required. Copy .env.example and set a Postgres connection string.');
  }

  const client = postgres(databaseUrl, {
    max: 10,
    prepare: false,
  });

  database = drizzle(client, { schema });

  return database;
}
