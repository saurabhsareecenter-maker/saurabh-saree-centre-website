import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const { Pool } = pg;

// Initialize PostgreSQL Connection Pool (Supports DATABASE_URL for Hosted PostgreSQL + Local Fallbacks)
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
      max: Number(process.env.DATABASE_POOL_MAX) || 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    }
  : {
      host: process.env.DATABASE_HOST || 'localhost',
      port: Number(process.env.DATABASE_PORT) || 5432,
      database: process.env.DATABASE_NAME || 'vanya_store',
      user: process.env.DATABASE_USER || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'postgres',
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      max: Number(process.env.DATABASE_POOL_MAX) || 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    };

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client pool:', err);
});

// Reusable Query Runner
export async function query(text, params = []) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  // Uncomment for query debugging if needed:
  // console.log('executed query', { text, duration, rows: res.rowCount });
  return res;
}

// Get Client for Explicit Transactions
export async function getClient() {
  const client = await pool.connect();
  return client;
}

// Health Check / Connection Verification
export async function testConnection() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('✓ PostgreSQL Connection Pool Ready. Database time:', res.rows[0].now);
    return true;
  } catch (err) {
    console.error('❌ PostgreSQL Connection Error:', err.message);
    throw err;
  }
}

// Helper: Format raw PostgreSQL Product row into complete Product object
export async function formatPgProduct(p, client = pool) {
  if (!p) return null;

  // Product Images
  const imgRes = await client.query(
    'SELECT image_url FROM product_images WHERE product_id = $1 ORDER BY display_order ASC',
    [p.id]
  );
  const images = imgRes.rows.map(img => img.image_url);

  // Product Variants
  const varRes = await client.query(
    'SELECT * FROM product_variants WHERE product_id = $1 ORDER BY id ASC',
    [p.id]
  );
  const variants = varRes.rows;
  const sizes = Array.from(new Set(variants.map(v => v.size)));

  // Details JSON parsing
  let parsedDetails = {};
  if (p.details_json) {
    parsedDetails = typeof p.details_json === 'string' ? JSON.parse(p.details_json) : p.details_json;
  }

  // Category Name Resolution
  let catName = p.category_name;
  if (!catName && p.category_id) {
    const catRes = await client.query('SELECT name FROM categories WHERE id = $1 OR slug = $1', [p.category_id]);
    if (catRes.rows.length > 0) catName = catRes.rows[0].name;
  }

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category_id,
    categoryName: catName || p.category_id || 'General',
    price: Number(p.price),
    mrp: Number(p.mrp),
    discount: p.discount || 0,
    rating: Number(p.rating) || 5.0,
    reviews: p.reviews_count || 0,
    isNew: Boolean(p.is_new),
    isBestseller: Boolean(p.is_bestseller),
    isFeatured: Boolean(p.is_featured),
    inStock: Boolean(p.in_stock) && (variants.length === 0 || variants.some(v => Number(v.stock) > 0)),
    fabric: p.fabric || 'Pure Silk',
    color: p.color || 'Royal Gold',
    colorHex: p.color_hex || '#C5A059',
    occasion: p.occasion || 'wedding',
    shortDescription: p.short_description || p.name,
    description: p.description || p.name,
    details: parsedDetails,
    seoTitle: p.seo_title,
    seoDescription: p.seo_description,
    status: p.status || 'active',
    images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop'],
    sizes: sizes.length > 0 ? sizes : ['Free Size'],
    variants: variants
  };
}

// Helper: Batch format raw PostgreSQL Product rows into complete Product objects in 2 SQL queries
export async function formatPgProductsBatch(products, client = pool) {
  if (!products || products.length === 0) return [];

  const productIds = products.map(p => p.id);

  // Batch query 1: Fetch all images for these products
  const imgRes = await client.query(
    'SELECT product_id, image_url FROM product_images WHERE product_id = ANY($1) ORDER BY display_order ASC',
    [productIds]
  );

  // Batch query 2: Fetch all variants for these products
  const varRes = await client.query(
    'SELECT * FROM product_variants WHERE product_id = ANY($1) ORDER BY id ASC',
    [productIds]
  );

  // Group by product_id
  const imageMap = {};
  imgRes.rows.forEach(img => {
    if (!imageMap[img.product_id]) imageMap[img.product_id] = [];
    imageMap[img.product_id].push(img.image_url);
  });

  const variantMap = {};
  varRes.rows.forEach(v => {
    if (!variantMap[v.product_id]) variantMap[v.product_id] = [];
    variantMap[v.product_id].push(v);
  });

  return products.map(p => {
    const images = imageMap[p.id] || [];
    const variants = variantMap[p.id] || [];
    const sizes = Array.from(new Set(variants.map(v => v.size)));

    let parsedDetails = {};
    if (p.details_json) {
      parsedDetails = typeof p.details_json === 'string' ? JSON.parse(p.details_json) : p.details_json;
    }

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category_id,
      categoryName: p.category_name || p.category_id || 'General',
      price: Number(p.price),
      mrp: Number(p.mrp),
      discount: p.discount || 0,
      rating: Number(p.rating) || 5.0,
      reviews: p.reviews_count || 0,
      isNew: Boolean(p.is_new),
      isBestseller: Boolean(p.is_bestseller),
      isFeatured: Boolean(p.is_featured),
      inStock: Boolean(p.in_stock) && (variants.length === 0 || variants.some(v => Number(v.stock) > 0)),
      fabric: p.fabric || 'Pure Silk',
      color: p.color || 'Royal Gold',
      colorHex: p.color_hex || '#C5A059',
      occasion: p.occasion || 'wedding',
      shortDescription: p.short_description || p.name,
      description: p.description || p.name,
      details: parsedDetails,
      seoTitle: p.seo_title,
      seoDescription: p.seo_description,
      status: p.status || 'active',
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop'],
      sizes: sizes.length > 0 ? sizes : ['Free Size'],
      variants: variants
    };
  });
}

export default {
  pool,
  query,
  getClient,
  testConnection,
  formatPgProduct,
  formatPgProductsBatch
};
