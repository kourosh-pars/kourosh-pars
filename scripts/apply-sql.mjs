import { Pool } from 'pg';
import fs from 'fs';

const pool = new Pool({
  host: process.env.PG_HOST || '127.0.0.1',
  port: parseInt(process.env.PG_PORT || '54322'),
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || '',
  database: process.env.PG_DATABASE || 'postgres',
});

async function runMigration(path) {
  const sql = fs.readFileSync(path, 'utf8');
  console.log(`\n--- Applying migration: ${path} ---`);
  await pool.query(sql);
}

(async () => {
  const files = [
    'supabase/migrations/20261221000000_admin_panel.sql',
  ];
  for (const file of files) {
    await runMigration(file);
  }
  console.log('All migrations applied.');
})().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});