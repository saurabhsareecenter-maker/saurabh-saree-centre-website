import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;

const client = new Client({
  host: process.env.DATABASE_HOST || 'localhost',
  port: Number(process.env.DATABASE_PORT) || 5432,
  database: process.env.DATABASE_NAME || 'vanya_store',
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres'
});

async function run() {
  await client.connect();

  console.log('1. Auditing and fixing PostgreSQL homepage_banners table schema...');

  await client.query(`
    CREATE TABLE IF NOT EXISTS homepage_banners (
      id VARCHAR(100) PRIMARY KEY,
      title TEXT,
      subtitle TEXT,
      button_text VARCHAR(100),
      button_url VARCHAR(255),
      image_url TEXT NOT NULL,
      banner_type VARCHAR(50) DEFAULT 'hero',
      display_order INT DEFAULT 1,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ensure title constraint is NULLABLE (drop NOT NULL if present)
  await client.query(`ALTER TABLE homepage_banners ALTER COLUMN title DROP NOT NULL;`).catch(() => {});
  await client.query(`ALTER TABLE homepage_banners ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;`);
  await client.query(`ALTER TABLE homepage_banners ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;`);

  console.log('2. Normalizing display_order and banner_type values in PostgreSQL...');

  const bannersRes = await client.query('SELECT * FROM homepage_banners ORDER BY display_order ASC, id ASC');
  console.log(`Found ${bannersRes.rows.length} existing banner records in database.`);

  let orderCounter = 1;
  for (const b of bannersRes.rows) {
    const normType = (b.banner_type || 'hero').toLowerCase().includes('promo') ? 'promo' : 'hero';
    await client.query(
      'UPDATE homepage_banners SET banner_type = $1, display_order = $2 WHERE id = $3',
      [normType, orderCounter++, b.id]
    );
  }

  console.log('✓ Successfully repaired PostgreSQL homepage_banners schema and normalized display orders!');
  await client.end();
}

run().catch(err => {
  console.error('Error repairing banners schema:', err);
  process.exit(1);
});
