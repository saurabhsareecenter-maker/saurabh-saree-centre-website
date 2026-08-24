import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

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

  const updatedSettings = {
    storeName: 'Saurabh Saree Center',
    contactEmail: 'saurabhsareecenter@gmail.com',
    contactPhone: '+91 9044653880',
    whatsappPhone: '+91 9044653880',
    address: 'Saurabh Saree Center, India',
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    expressShippingFee: 199,
    codEnabled: true,
    taxPercent: 5
  };

  await client.query(
    'UPDATE store_settings SET settings_json = $1 WHERE key_name = $2',
    [updatedSettings, 'general']
  );

  console.log('✓ Successfully updated store_settings in PostgreSQL with Saurabh Saree Center branding!');
  await client.end();
}

run().catch(err => {
  console.error('Error updating store settings:', err);
  process.exit(1);
});
