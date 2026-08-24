import db from './database.js';

export function seedProductsIfEmpty(initialProducts) {
  const count = db.prepare('SELECT COUNT(*) as count FROM products').get();
  if (count.count > 0) return;

  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, slug, name, category_id, category_name, price, mrp, discount, rating, reviews_count,
      is_new, is_bestseller, is_featured, in_stock, fabric, color, color_hex, occasion,
      short_description, description, details_json, status, created_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, 'active', ?
    )
  `);

  const insertImg = db.prepare(`
    INSERT INTO product_images (id, product_id, image_url, display_order)
    VALUES (?, ?, ?, ?)
  `);

  const insertVariant = db.prepare(`
    INSERT INTO product_variants (id, product_id, sku, size, color, stock, price)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of initialProducts) {
    insertProduct.run(
      p.id,
      p.slug,
      p.name,
      p.category,
      p.categoryName,
      p.price,
      p.mrp,
      p.discount || 0,
      p.rating || 4.7,
      p.reviews || 50,
      p.isNew ? 1 : 0,
      p.isBestseller ? 1 : 0,
      1,
      p.inStock ? 1 : 0,
      p.fabric,
      p.color,
      p.colorHex,
      p.occasion,
      p.shortDescription,
      p.description,
      JSON.stringify(p.details || {}),
      new Date().toISOString()
    );

    // Insert images
    if (p.images && p.images.length > 0) {
      p.images.forEach((imgUrl, idx) => {
        insertImg.run(`${p.id}-img-${idx}`, p.id, imgUrl, idx + 1);
      });
    }

    // Insert variants
    const sizes = p.sizes && p.sizes.length > 0 ? p.sizes : ['Free Size'];
    sizes.forEach((sz, idx) => {
      const sku = `${p.id}-${sz.replace(/\s+/g, '')}`;
      insertVariant.run(
        `${p.id}-var-${idx}`,
        p.id,
        sku,
        sz,
        p.color,
        15, // initial stock
        p.price
      );
    });
  }
}
