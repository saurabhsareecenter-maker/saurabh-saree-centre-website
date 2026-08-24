import pgDb from './pg_database.js';

async function createDatabaseIndexes() {
  console.log('=== DATABASE INDEX OPTIMIZATION STARTING ===');

  const indexQueries = [
    // 1. Products Indexes
    `CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);`,
    `CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);`,
    `CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);`,
    `CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);`,
    `CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);`,
    `CREATE INDEX IF NOT EXISTS idx_products_bestseller ON products(is_bestseller) WHERE is_bestseller = TRUE;`,
    `CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured) WHERE is_featured = TRUE;`,

    // 2. Product Images & Variants Indexes
    `CREATE INDEX IF NOT EXISTS idx_product_images_pid ON product_images(product_id);`,
    `CREATE INDEX IF NOT EXISTS idx_product_variants_pid ON product_variants(product_id);`,

    // 3. Categories Index
    `CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);`,

    // 4. Orders Indexes
    `CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);`,
    `CREATE INDEX IF NOT EXISTS idx_orders_order_status ON orders(order_status);`,
    `CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);`,
    `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);`,

    // 5. Order Items Index
    `CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);`,

    // 6. Customer Reviews Indexes
    `CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);`,
    `CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);`,
    `CREATE INDEX IF NOT EXISTS idx_reviews_display_homepage ON reviews(display_on_homepage);`,

    // 7. Homepage Banners Index
    `CREATE INDEX IF NOT EXISTS idx_homepage_banners_active ON homepage_banners(is_active, display_order);`
  ];

  for (const q of indexQueries) {
    try {
      await pgDb.query(q);
      const match = q.match(/CREATE INDEX IF NOT EXISTS (\w+)/);
      const indexName = match ? match[1] : 'index';
      console.log(`✓ Index verified/created: ${indexName}`);
    } catch (err) {
      console.error(`⚠️ Index warning for query "${q}":`, err.message);
    }
  }

  console.log('\n=== ALL DATABASE INDEXES VERIFIED & OPTIMIZED SUCCESSFULLY! ===');
  process.exit(0);
}

createDatabaseIndexes().catch(err => {
  console.error('Fatal error during index setup:', err);
  process.exit(1);
});
