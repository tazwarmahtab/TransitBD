import { drizzle } from 'drizzle-orm/better-sqlite3';
import { sql } from 'drizzle-orm';
import Database from 'better-sqlite3';
import * as schema from '../shared/schema';

const globalForDb = globalThis as unknown as {
  db: ReturnType<typeof makeDb> | undefined;
};

export function makeDb() {
  const connectionString = process.env.DATABASE_URL ?? 'file:./dev.db';
  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL not set, using default SQLite database');
    process.env.DATABASE_URL = connectionString;
  }

  const dbPath = connectionString.replace('file:', '');
  const sqlite = new Database(dbPath);
  
  // Enable foreign keys
  sqlite.pragma('foreign_keys = ON');
  
  return drizzle(sqlite, { schema });
}

export const db = globalForDb.db ?? makeDb();

// Add this for compatibility with existing session management code
export const pool = {
  query: async (text: string, params?: any[]) => {
    // This is a compatibility layer that allows code expecting
    // a PostgreSQL-style pool to work with SQLite/Drizzle
    console.log('Executing query through compatibility layer:', text, params);
    try {
      // For SQLite compatibility, we'll use prepared statements
      const stmt = db.$client.prepare(text);
      if (text.toLowerCase().includes('select')) {
        const result = params ? stmt.all(...params) : stmt.all();
        return { rows: result, rowCount: result.length };
      } else {
        const result = params ? stmt.run(...params) : stmt.run();
        return { rows: [], rowCount: result.changes };
      }
    } catch (error) {
      console.error('Error executing query:', error);
      throw error;
    }
  }
};

// Add connection error handling
process.on('uncaughtException', (err) => {
  console.error('Uncaught DB Exception:', err);
  if (globalForDb.db) {
    delete globalForDb.db;
  }
});
