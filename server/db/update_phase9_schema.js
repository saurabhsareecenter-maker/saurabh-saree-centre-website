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

async function updateSchema() {
  await client.connect();

  // 1. Add password_hash to customers table
  await client.query('ALTER TABLE customers ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255)');

  // 2. Customer Addresses Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS customer_addresses (
      id VARCHAR(100) PRIMARY KEY,
      customer_id VARCHAR(100) REFERENCES customers(id) ON DELETE CASCADE,
      full_name VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      house VARCHAR(255) NOT NULL,
      street VARCHAR(255) NOT NULL,
      landmark VARCHAR(255),
      city VARCHAR(100) NOT NULL,
      state VARCHAR(100) NOT NULL,
      pincode VARCHAR(20) NOT NULL,
      is_default BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_customer_addresses_customer_id ON customer_addresses(customer_id);
  `);

  // 3. Wishlists Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS wishlists (
      id VARCHAR(100) PRIMARY KEY,
      customer_id VARCHAR(100) REFERENCES customers(id) ON DELETE CASCADE,
      product_id VARCHAR(100) REFERENCES products(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT unique_customer_product_wishlist UNIQUE (customer_id, product_id)
    );
    CREATE INDEX IF NOT EXISTS idx_wishlists_customer_id ON wishlists(customer_id);
  `);

  // 4. Stock Notifications Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS stock_notifications (
      id VARCHAR(100) PRIMARY KEY,
      product_id VARCHAR(100) REFERENCES products(id) ON DELETE CASCADE,
      product_name VARCHAR(255) NOT NULL,
      variant_size VARCHAR(50) NOT NULL,
      contact_info VARCHAR(255) NOT NULL,
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT unique_active_notification UNIQUE (product_id, variant_size, contact_info)
    );
  `);

  console.log('✓ PostgreSQL Phase 9 Schema Extension Completed Successfully!');
  await client.end();
}

updateSchema().catch(err => {
  console.error('Schema update error:', err);
  process.exit(1);
});
