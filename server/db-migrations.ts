
import { Pool } from '@neondatabase/serverless';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { pool } from './db';

// Fix for ESM modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function runMigrations() {
  console.log('Running database migrations...');
  
  try {
    // Create a migrations table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "migrations" (
        "id" SERIAL PRIMARY KEY,
        "name" TEXT NOT NULL UNIQUE,
        "applied_at" TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Get all migration files
    const migrationsDir = path.join(__dirname, '..', 'migrations');
    if (!fs.existsSync(migrationsDir)) {
      console.log('No migrations directory found. Skipping migrations.');
      return;
    }
    
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Sort to ensure order
    
    // Get already applied migrations
    const { rows: appliedMigrations } = await pool.query('SELECT name FROM migrations');
    const appliedMigrationNames = appliedMigrations.map(m => m.name);
    
    // Apply new migrations in a transaction
    for (const migrationFile of migrationFiles) {
      if (appliedMigrationNames.includes(migrationFile)) {
        console.log(`Migration ${migrationFile} already applied. Skipping.`);
        continue;
      }
      
      console.log(`Applying migration: ${migrationFile}`);
      const migrationSql = fs.readFileSync(path.join(migrationsDir, migrationFile), 'utf8');
      
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(migrationSql);
        await client.query('INSERT INTO migrations (name) VALUES ($1)', [migrationFile]);
        await client.query('COMMIT');
        console.log(`Successfully applied migration: ${migrationFile}`);
      } catch (error) {
        await client.query('ROLLBACK');
        console.error(`Failed to apply migration ${migrationFile}:`, error);
        throw error;
      } finally {
        client.release();
      }
    }
    
    console.log('All migrations applied successfully.');
  } catch (error) {
    console.error('Error running migrations:', error);
    throw error;
  }
}
