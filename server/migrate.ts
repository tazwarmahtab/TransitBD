import { drizzle } from 'drizzle-orm/better-sqlite3';
import { sql } from 'drizzle-orm';
import Database from 'better-sqlite3';
import * as schema from '../shared/schema';

async function main() {
  console.log('Starting database migration...');
  try {
    console.log('Creating SQLite database...');
    const sqlite = new Database('./dev.db', { verbose: console.log });
    const db = drizzle(sqlite, { schema });

    // Create tables in order of dependencies
    console.log('Creating users table...');
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        language TEXT NOT NULL DEFAULT 'en',
        role TEXT NOT NULL DEFAULT 'USER',
        reset_token TEXT,
        reset_token_expiry TIMESTAMP,
        last_login TIMESTAMP,
        profile_picture TEXT,
        stripe_customer_id TEXT,
        stripe_subscription_id TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP
      )
    `);

    console.log('Creating transport_types table...');
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS transport_types (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        base_rate DECIMAL(10,2) NOT NULL,
        rate_per_km DECIMAL(10,2) NOT NULL,
        icon TEXT NOT NULL
      )
    `);

    console.log('Creating routes table...');
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS routes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transport_type_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        start_location JSON NOT NULL,
        end_location JSON NOT NULL,
        waypoints JSON,
        schedule JSON NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (transport_type_id) REFERENCES transport_types (id)
      )
    `);

    console.log('Creating vehicles table...');
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS vehicles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transport_type_id INTEGER NOT NULL,
        route_id INTEGER NOT NULL,
        registration_number TEXT NOT NULL UNIQUE,
        current_location JSON NOT NULL,
        heading INTEGER NOT NULL,
        speed DECIMAL(5,2),
        last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        is_active INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'ONLINE',
        FOREIGN KEY (transport_type_id) REFERENCES transport_types (id),
        FOREIGN KEY (route_id) REFERENCES routes (id)
      )
    `);

    console.log('Creating transit_cards table...');
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS transit_cards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        balance DECIMAL(10,2) NOT NULL DEFAULT 0,
        card_number TEXT NOT NULL UNIQUE,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )
    `);

    // Insert default transport types
    console.log('Inserting default transport types...');
    await db.run(sql`
      INSERT OR IGNORE INTO transport_types (name, base_rate, rate_per_km, icon)
      VALUES 
        ('BUS', 20, 2.5, 'bus'),
        ('TRAIN', 50, 1.5, 'train'),
        ('CNG', 40, 4, 'car')
    `);

    console.log('Database initialization completed successfully');
    sqlite.close();
  } catch (error: any) {
    console.error('Error during migration:', error?.message ?? error);
    process.exit(1);
  }
}

// Run migrations and handle any uncaught errors
main().catch(error => {
  console.error('Unhandled error during migration:', error);
  process.exit(1);
});