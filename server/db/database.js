import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { products as initialProducts, categories as initialCategories, reviewsData } from '../../src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbFilePath = path.join(__dirname, 'vanya_store_db.json');

class DatabaseEngine {
  constructor() {
    this.data = {
      admin_users: [],
      categories: [],
      products: [],
      product_images: [],
      product_variants: [],
      inventory_logs: [],
      customers: [],
      orders: [],
      order_items: [],
      coupons: [],
      offers: [],
      homepage_banners: [],
      reviews: [],
      store_settings: {}
    };
    this.init();
  }

  init() {
    if (fs.existsSync(dbFilePath)) {
      try {
        const raw = fs.readFileSync(dbFilePath, 'utf8');
        this.data = JSON.parse(raw);
      } catch (e) {
        console.error("Error reading database file, reinitializing:", e);
        this.seedDefaultData();
      }
    } else {
      this.seedDefaultData();
    }
  }

  save() {
    try {
      fs.writeFileSync(dbFilePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error("Error saving database file:", e);
    }
  }

  seedDefaultData() {
    // 1. Admin Users
    const passwordHash = bcrypt.hashSync('admin123', 10);
    this.data.admin_users = [
      {
        id: 'admin-01',
        email: 'admin@vanya.in',
        password_hash: passwordHash,
        name: 'Super Admin',
        role: 'superadmin',
        created_at: new Date().toISOString()
      }
    ];

    // 2. Store Settings
    this.data.store_settings = {
      storeName: 'VANYA Couture India',
      contactEmail: 'support@vanya.in',
      contactPhone: '+91 98765 43210',
      address: '104 Silk Weavers Lane, Indiranagar, Bengaluru 560038',
      freeShippingThreshold: 999,
      standardShippingFee: 99,
      expressShippingFee: 199,
      codEnabled: true,
      codMinAmount: 0,
      codMaxAmount: 25000,
      taxPercent: 5
    };

    // 3. Homepage Banners
    this.data.homepage_banners = [
      {
        id: 'banner-01',
        title: 'TIMELESS STYLE, MODERN YOU',
        subtitle: 'Discover elegant Kanjivaram silk sarees, Lucknowi kurtis & royal sets crafted for every occasion.',
        button_text: 'SHOP NEW ARRIVALS',
        button_url: '/shop?sort=newest',
        image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1600&auto=format&fit=crop',
        banner_type: 'hero',
        display_order: 1,
        is_active: 1
      },
      {
        id: 'banner-02',
        title: 'YOUR STYLE. YOUR STATEMENT.',
        subtitle: 'Handcrafted with pure silk, zari brocades, and intricate hand embroidery.',
        button_text: 'SHOP THE COLLECTION',
        button_url: '/shop?sale=true',
        image_url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=1400&auto=format&fit=crop',
        banner_type: 'promo',
        display_order: 2,
        is_active: 1
      }
    ];

    // 4. Coupons
    this.data.coupons = [
      { id: 'cpn-01', code: 'VANYA10', discount_type: 'percent', discount_value: 10, min_order_value: 999, max_discount: 1500, times_used: 14, is_active: 1 },
      { id: 'cpn-02', code: 'FESTIVE15', discount_type: 'percent', discount_value: 15, min_order_value: 1999, max_discount: 3000, times_used: 8, is_active: 1 },
      { id: 'cpn-03', code: 'FIRST500', discount_type: 'fixed', discount_value: 500, min_order_value: 2499, max_discount: 500, times_used: 22, is_active: 1 }
    ];

    // 5. Offers
    this.data.offers = [
      { id: 'off-01', title: 'Festive Saree Discount', discount_type: 'percent', discount_value: 20, applicable_type: 'category', applicable_id: 'sarees', min_order_value: 1499, is_active: 1 },
      { id: 'off-02', title: 'Flat ₹300 OFF Kurtis', discount_type: 'fixed', discount_value: 300, applicable_type: 'category', applicable_id: 'kurtis', min_order_value: 1299, is_active: 1 }
    ];

    // 6. Categories
    this.data.categories = initialCategories.map((cat, idx) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      description: cat.description,
      display_order: idx + 1,
      is_active: 1
    }));

    // 7. Products & Variants & Images
    this.data.products = [];
    this.data.product_images = [];
    this.data.product_variants = [];

    initialProducts.forEach(p => {
      this.data.products.push({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category_id: p.category,
        category_name: p.categoryName,
        price: p.price,
        mrp: p.mrp,
        discount: p.discount || 0,
        rating: p.rating || 4.7,
        reviews_count: p.reviews || 45,
        is_new: p.isNew ? 1 : 0,
        is_bestseller: p.isBestseller ? 1 : 0,
        is_featured: 1,
        in_stock: p.inStock ? 1 : 0,
        fabric: p.fabric,
        color: p.color,
        color_hex: p.colorHex,
        occasion: p.occasion,
        short_description: p.shortDescription,
        description: p.description,
        details_json: JSON.stringify(p.details || {}),
        seo_title: `${p.name} — VANYA`,
        seo_description: p.shortDescription,
        status: 'active',
        created_at: new Date().toISOString()
      });

      // Images
      if (p.images) {
        p.images.forEach((imgUrl, i) => {
          this.data.product_images.push({
            id: `${p.id}-img-${i}`,
            product_id: p.id,
            image_url: imgUrl,
            display_order: i + 1
          });
        });
      }

      // Variants per size
      const sizes = p.sizes && p.sizes.length > 0 ? p.sizes : ['Free Size'];
      sizes.forEach((sz, i) => {
        this.data.product_variants.push({
          id: `${p.id}-var-${i}`,
          product_id: p.id,
          sku: `${p.id}-${sz.replace(/\s+/g, '')}`,
          size: sz,
          color: p.color,
          stock: p.id === 'sar-01' && sz === 'Unstitched Blouse' ? 18 : 12,
          price: p.price
        });
      });
    });

    // 8. Customers & Initial Seed Orders
    this.data.customers = [
      { id: 'cust-01', name: 'Ananya Sharma', email: 'ananya.s@example.com', phone: '9876543210', total_orders: 2, total_spent: 11498, created_at: '2026-06-10T10:00:00.000Z' },
      { id: 'cust-02', name: 'Priyanka Roy', email: 'priyanka.r@example.com', phone: '9811122233', total_orders: 1, total_spent: 1899, created_at: '2026-07-02T14:30:00.000Z' },
      { id: 'cust-03', name: 'Meera Patel', email: 'meera.p@example.com', phone: '9722233344', total_orders: 1, total_spent: 4999, created_at: '2026-07-28T09:15:00.000Z' }
    ];

    this.data.orders = [
      {
        id: 'ord-01',
        order_number: 'VAN-884921',
        customer_id: 'cust-01',
        customer_name: 'Ananya Sharma',
        customer_email: 'ananya.s@example.com',
        customer_phone: '9876543210',
        shipping_address_json: JSON.stringify({ house: 'Flat 302, Green Glen', street: 'Koramangala', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' }),
        shipping_method: 'standard',
        payment_method: 'upi',
        payment_status: 'Paid',
        order_status: 'Delivered',
        subtotal: 6499,
        discount_amount: 0,
        shipping_fee: 0,
        total_amount: 6499,
        tracking_number: 'BD882194821IN',
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'ord-02',
        order_number: 'VAN-992104',
        customer_id: 'cust-03',
        customer_name: 'Meera Patel',
        customer_email: 'meera.p@example.com',
        customer_phone: '9722233344',
        shipping_address_json: JSON.stringify({ house: 'B-12, Heritage Villa', street: 'CG Road', city: 'Ahmedabad', state: 'Gujarat', pincode: '380009' }),
        shipping_method: 'express',
        payment_method: 'card',
        payment_status: 'Paid',
        order_status: 'Shipped',
        subtotal: 4999,
        discount_amount: 500,
        shipping_fee: 99,
        total_amount: 4598,
        tracking_number: 'BD992104882IN',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    this.data.order_items = [
      { id: 'item-01', order_id: 'ord-01', product_id: 'sar-01', product_name: 'Royal Kanjivaram Pure Silk Saree with Zari Border', variant_size: 'Unstitched Blouse', variant_color: 'Maroon & Gold', unit_price: 6499, quantity: 1, total_price: 6499 },
      { id: 'item-02', order_id: 'ord-02', product_id: 'set-01', product_name: 'Royal Maroon Velvet Anarkali Kurta Set', variant_size: 'M', variant_color: 'Deep Maroon', unit_price: 4999, quantity: 1, total_price: 4999 }
    ];

    // 9. Reviews
    this.data.reviews = reviewsData.map(r => ({
      id: `rev-${r.id}`,
      product_id: 'sar-01',
      customer_name: r.name,
      city: r.city,
      rating: r.rating,
      review_text: r.review,
      is_approved: 1,
      is_featured: 1,
      created_at: new Date().toISOString()
    }));

    this.save();
  }

  // Generic DB Methods
  findAll(table, filterFn = null) {
    const list = this.data[table] || [];
    if (!filterFn) return list;
    return list.filter(filterFn);
  }

  findOne(table, filterFn) {
    const list = this.data[table] || [];
    return list.find(filterFn) || null;
  }

  insert(table, item) {
    if (!this.data[table]) this.data[table] = [];
    this.data[table].push(item);
    this.save();
    return item;
  }

  update(table, filterFn, updateData) {
    if (!this.data[table]) return false;
    let updated = false;
    this.data[table] = this.data[table].map(item => {
      if (filterFn(item)) {
        updated = true;
        return { ...item, ...updateData };
      }
      return item;
    });
    if (updated) this.save();
    return updated;
  }

  delete(table, filterFn) {
    if (!this.data[table]) return false;
    const initialLen = this.data[table].length;
    this.data[table] = this.data[table].filter(item => !filterFn(item));
    const deleted = this.data[table].length < initialLen;
    if (deleted) this.save();
    return deleted;
  }

  getSetting(key) {
    return this.data.store_settings[key] || this.data.store_settings['general'];
  }

  updateSetting(key, valueObj) {
    this.data.store_settings[key] = valueObj;
    this.save();
    return valueObj;
  }
}

const db = new DatabaseEngine();
export default db;
