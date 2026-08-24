import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Client } = pg;

const config = {
  host: process.env.DATABASE_HOST || 'localhost',
  port: Number(process.env.DATABASE_PORT) || 5432,
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres'
};

const targetDbName = process.env.DATABASE_NAME || 'vanya_store';

async function initPostgresDatabase() {
  console.log('1. Checking PostgreSQL Server Connection...');

  // Step 1: Connect to default postgres DB
  const defaultClient = new Client({ ...config, database: 'postgres' });
  await defaultClient.connect();

  // Check if target database exists
  const checkDb = await defaultClient.query(
    "SELECT datname FROM pg_database WHERE datname = $1",
    [targetDbName]
  );

  let dbExisted = false;
  if (checkDb.rows.length === 0) {
    console.log(`2. Database "${targetDbName}" does not exist. Creating...`);
    await defaultClient.query(`CREATE DATABASE "${targetDbName}";`);
    console.log(`✓ Created PostgreSQL Database "${targetDbName}".`);
  } else {
    dbExisted = true;
    console.log(`2. Database "${targetDbName}" already exists. Inspecting existing state...`);
  }

  await defaultClient.end();

  // Step 2: Connect to target database
  console.log(`3. Connecting to "${targetDbName}" database...`);
  const appClient = new Client({ ...config, database: targetDbName });
  await appClient.connect();

  if (dbExisted) {
    const tableRes = await appClient.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    console.log(`  Current existing tables in "${targetDbName}":`, tableRes.rows.map(r => r.table_name));
  }

  // Step 3: Run DDL schema.sql
  console.log('4. Executing DDL Schema (`server/db/schema.sql`)...');
  const schemaSqlPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaSqlPath, 'utf8');

  await appClient.query(sql);
  console.log('✓ DDL Schema executed successfully.');

  // Verify created tables
  const finalTables = await appClient.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
  );
  const tableNames = finalTables.rows.map(r => r.table_name);
  console.log(`✓ Total Tables in "${targetDbName}" (${tableNames.length}):`);
  console.log(tableNames);

  // Verify Indexes count
  const indexRes = await appClient.query(
    "SELECT indexname FROM pg_indexes WHERE schemaname = 'public'"
  );
  console.log(`✓ Total Indexes created (${indexRes.rows.length}):`, indexRes.rows.map(r => r.indexname));

  // Verify Foreign Keys
  const fkRes = await appClient.query(`
    SELECT tc.table_name, kcu.column_name, ccu.table_name AS foreign_table_name
    FROM information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema='public';
  `);
  console.log(`✓ Total Foreign Keys created (${fkRes.rows.length}):`);
  fkRes.rows.forEach(r => console.log(`  - ${r.table_name}.${r.column_name} -> ${r.foreign_table_name}`));

  await appClient.end();
  console.log('\n✓ PostgreSQL Schema Creation Complete!');
}

initPostgresDatabase().catch(err => {
  console.error('❌ Schema Creation Failed:', err);
  process.exit(1);
});
