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
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'vanya_store'
};

const jsonPath = path.join(__dirname, 'vanya_store_db.json');

async function migrateData() {
  console.log('1. Reading original JSON database (`server/db/vanya_store_db.json`)...');

  if (!fs.existsSync(jsonPath)) {
    throw new Error(`JSON database file not found at ${jsonPath}`);
  }

  const rawJson = fs.readFileSync(jsonPath, 'utf8');
  const jsonData = JSON.parse(rawJson);

  console.log('✓ Read JSON Database successfully. Summary of records to migrate:');
  console.log(`  - Admin Users: ${(jsonData.admin_users || []).length}`);
  console.log(`  - Categories: ${(jsonData.categories || []).length}`);
  console.log(`  - Products: ${(jsonData.products || []).length}`);
  console.log(`  - Product Images: ${(jsonData.product_images || []).length}`);
  console.log(`  - Product Variants: ${(jsonData.product_variants || []).length}`);
  console.log(`  - Inventory Logs: ${(jsonData.inventory_logs || []).length}`);
  console.log(`  - Customers: ${(jsonData.customers || []).length}`);
  console.log(`  - Orders: ${(jsonData.orders || []).length}`);
  console.log(`  - Order Items: ${(jsonData.order_items || []).length}`);
  console.log(`  - Coupons: ${(jsonData.coupons || []).length}`);
  console.log(`  - Offers: ${(jsonData.offers || []).length}`);
  console.log(`  - Homepage Banners: ${(jsonData.homepage_banners || []).length}`);
  console.log(`  - Reviews: ${(jsonData.reviews || []).length}`);
  console.log(`  - Store Settings: ${jsonData.store_settings ? 1 : 0}`);

  console.log('\n2. Connecting to PostgreSQL database (`vanya_store`)...');
  const client = new Client(config);
  await client.connect();

  console.log('3. Starting PostgreSQL Transaction (BEGIN)...');
  await client.query('BEGIN');

  try {
    // A. Migrate Admin Users
    for (const u of jsonData.admin_users || []) {
      await client.query(`
        INSERT INTO admin_users (id, email, password_hash, name, role, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id) DO UPDATE SET
          email = EXCLUDED.email, password_hash = EXCLUDED.password_hash, name = EXCLUDED.name;
      `, [u.id, u.email, u.password_hash, u.name, u.role || 'superadmin', u.created_at || new Date().toISOString()]);
    }

    // B. Migrate Categories
    for (const c of jsonData.categories || []) {
      await client.query(`
        INSERT INTO categories (id, name, slug, image, description, display_order, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name, slug = EXCLUDED.slug, image = EXCLUDED.image,
          description = EXCLUDED.description, display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;
      `, [c.id, c.name, c.slug, c.image, c.description, c.display_order || 1, Boolean(c.is_active)]);
    }

    // Track assigned slugs to ensure unique constraints
    const usedSlugs = new Set();

    // C. Migrate Products
    for (const p of jsonData.products || []) {
      const catExists = (jsonData.categories || []).some(cat => cat.id === p.category_id || cat.slug === p.category_id);
      const catId = catExists ? p.category_id : null;

      let uniqueSlug = p.slug;
      if (usedSlugs.has(uniqueSlug)) {
        uniqueSlug = `${p.slug}-${p.id}`;
      }
      usedSlugs.add(uniqueSlug);

      await client.query(`
        INSERT INTO products (
          id, slug, name, category_id, category_name, price, mrp, discount, rating, reviews_count,
          is_new, is_bestseller, is_featured, in_stock, fabric, color, color_hex, occasion,
          short_description, description, details_json, seo_title, seo_description, status, created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18,
          $19, $20, $21, $22, $23, $24, $25
        ) ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name, price = EXCLUDED.price, mrp = EXCLUDED.mrp, status = EXCLUDED.status;
      `, [
        p.id, uniqueSlug, p.name, catId, p.category_name, p.price, p.mrp, p.discount || 0,
        p.rating || 5.0, p.reviews_count || 0, Boolean(p.is_new), Boolean(p.is_bestseller),
        Boolean(p.is_featured), Boolean(p.in_stock), p.fabric, p.color, p.color_hex, p.occasion,
        p.short_description, p.description, p.details_json ? JSON.parse(p.details_json) : {},
        p.seo_title, p.seo_description, p.status || 'active', p.created_at || new Date().toISOString()
      ]);
    }

    // D. Migrate Product Images
    for (const img of jsonData.product_images || []) {
      const prodExists = (jsonData.products || []).some(p => p.id === img.product_id);
      if (!prodExists) continue;

      await client.query(`
        INSERT INTO product_images (id, product_id, image_url, display_order)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) DO UPDATE SET image_url = EXCLUDED.image_url;
      `, [img.id, img.product_id, img.image_url, img.display_order || 1]);
    }

    // E. Migrate Product Variants
    for (const v of jsonData.product_variants || []) {
      const prodExists = (jsonData.products || []).some(p => p.id === v.product_id);
      if (!prodExists) continue;

      await client.query(`
        INSERT INTO product_variants (id, product_id, sku, size, color, stock, price)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO UPDATE SET stock = EXCLUDED.stock, price = EXCLUDED.price;
      `, [v.id, v.product_id, v.sku, v.size, v.color, v.stock || 0, v.price]);
    }

    // F. Migrate Inventory Logs
    for (const log of jsonData.inventory_logs || []) {
      const prodExists = (jsonData.products || []).some(p => p.id === log.product_id);
      const varExists = (jsonData.product_variants || []).some(v => v.id === log.variant_id);

      await client.query(`
        INSERT INTO inventory_logs (id, product_id, variant_id, change_qty, reason, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id) DO NOTHING;
      `, [log.id, prodExists ? log.product_id : null, varExists ? log.variant_id : null, log.change_qty, log.reason, log.created_at || new Date().toISOString()]);
    }

    // G. Migrate Customers
    for (const cust of jsonData.customers || []) {
      await client.query(`
        INSERT INTO customers (id, name, email, phone, total_orders, total_spent, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO UPDATE SET total_orders = EXCLUDED.total_orders, total_spent = EXCLUDED.total_spent;
      `, [cust.id, cust.name, cust.email, cust.phone, cust.total_orders || 0, cust.total_spent || 0, cust.created_at || new Date().toISOString()]);
    }

    // H. Migrate Orders
    for (const ord of jsonData.orders || []) {
      const custExists = (jsonData.customers || []).some(c => c.id === ord.customer_id);

      let addrObj = {};
      try {
        addrObj = typeof ord.shipping_address_json === 'string' ? JSON.parse(ord.shipping_address_json) : (ord.shipping_address_json || {});
      } catch (e) {
        addrObj = { raw: ord.shipping_address_json };
      }

      await client.query(`
        INSERT INTO orders (
          id, order_number, customer_id, customer_name, customer_email, customer_phone,
          shipping_address_json, shipping_method, payment_method, payment_status, order_status,
          subtotal, discount_amount, shipping_fee, total_amount, tracking_number, created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
        ) ON CONFLICT (id) DO UPDATE SET order_status = EXCLUDED.order_status;
      `, [
        ord.id, ord.order_number, custExists ? ord.customer_id : null, ord.customer_name,
        ord.customer_email, ord.customer_phone, addrObj, ord.shipping_method,
        ord.payment_method, ord.payment_status, ord.order_status, ord.subtotal,
        ord.discount_amount || 0, ord.shipping_fee || 0, ord.total_amount, ord.tracking_number,
        ord.created_at || new Date().toISOString()
      ]);
    }

    // I. Migrate Order Items
    for (const item of jsonData.order_items || []) {
      const ordExists = (jsonData.orders || []).some(o => o.id === item.order_id);
      if (!ordExists) continue;

      const prodExists = (jsonData.products || []).some(p => p.id === item.product_id);

      await client.query(`
        INSERT INTO order_items (id, order_id, product_id, product_name, variant_size, variant_color, unit_price, quantity, total_price)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO NOTHING;
      `, [
        item.id, item.order_id, prodExists ? item.product_id : null, item.product_name,
        item.variant_size, item.variant_color, item.unit_price, item.quantity, item.total_price
      ]);
    }

    // J. Migrate Coupons
    for (const cpn of jsonData.coupons || []) {
      await client.query(`
        INSERT INTO coupons (id, code, discount_type, discount_value, min_order_value, max_discount, times_used, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO UPDATE SET times_used = EXCLUDED.times_used, is_active = EXCLUDED.is_active;
      `, [cpn.id, cpn.code, cpn.discount_type, cpn.discount_value, cpn.min_order_value, cpn.max_discount, cpn.times_used || 0, Boolean(cpn.is_active)]);
    }

    // K. Migrate Offers
    for (const off of jsonData.offers || []) {
      await client.query(`
        INSERT INTO offers (id, title, discount_type, discount_value, applicable_type, applicable_id, min_order_value, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title;
      `, [off.id, off.title, off.discount_type, off.discount_value, off.applicable_type, off.applicable_id, off.min_order_value || 0, Boolean(off.is_active)]);
    }

    // L. Migrate Homepage Banners
    for (const b of jsonData.homepage_banners || []) {
      await client.query(`
        INSERT INTO homepage_banners (id, title, subtitle, button_text, button_url, image_url, banner_type, display_order, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, image_url = EXCLUDED.image_url, is_active = EXCLUDED.is_active;
      `, [b.id, b.title, b.subtitle, b.button_text, b.button_url, b.image_url, b.banner_type || 'hero', b.display_order || 1, Boolean(b.is_active)]);
    }

    // M. Migrate Reviews
    for (const rev of jsonData.reviews || []) {
      const prodExists = (jsonData.products || []).some(p => p.id === rev.product_id);

      await client.query(`
        INSERT INTO reviews (id, product_id, customer_name, city, rating, review_text, is_approved, is_featured, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO NOTHING;
      `, [
        rev.id, prodExists ? rev.product_id : null, rev.customer_name, rev.city,
        rev.rating, rev.review_text, Boolean(rev.is_approved), Boolean(rev.is_featured),
        rev.created_at || new Date().toISOString()
      ]);
    }

    // N. Migrate Store Settings
    if (jsonData.store_settings) {
      await client.query(`
        INSERT INTO store_settings (key_name, settings_json)
        VALUES ($1, $2)
        ON CONFLICT (key_name) DO UPDATE SET settings_json = EXCLUDED.settings_json;
      `, ['general', jsonData.store_settings]);
    }

    console.log('4. Committing PostgreSQL Transaction (COMMIT)...');
    await client.query('COMMIT');
    console.log('✓ PostgreSQL Transaction COMMITTED Successfully!');

    // Post-migration count check
    console.log('\n5. Verifying Migrated PostgreSQL Table Row Counts:');
    const tables = ['admin_users', 'categories', 'products', 'product_images', 'product_variants', 'inventory_logs', 'customers', 'orders', 'order_items', 'coupons', 'offers', 'homepage_banners', 'reviews', 'store_settings'];

    for (const tbl of tables) {
      const cntRes = await client.query(`SELECT COUNT(*) FROM ${tbl}`);
      console.log(`  - Table "${tbl}": ${cntRes.rows[0].count} rows`);
    }

  } catch (err) {
    console.error('❌ Error during transaction migration, issuing ROLLBACK:', err);
    await client.query('ROLLBACK');
    console.log('✓ Transaction ROLLBACK complete. Database returned to previous state.');
    throw err;
  } finally {
    await client.end();
  }
}

migrateData().catch(err => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
