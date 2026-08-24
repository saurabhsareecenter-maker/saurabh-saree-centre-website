import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import pgDb from './db/pg_database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'vanya_luxury_secret_jwt_key_2026';

// Cloudinary Production Media Configuration
const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_URL ||
  (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
);

if (isCloudinaryConfigured) {
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({
      cloudinary_url: process.env.CLOUDINARY_URL
    });
  } else {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });
  }
}

// Environment-Based CORS Security Configuration
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser clients or tools (Postman, server-to-server, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy error: Origin ${origin} is not allowed.`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));

// Production Rate Limiters for Abuse & Spam Protection
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { error: 'Too many authentication attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 35,
  message: { error: 'Order submission rate limit exceeded. Please wait a few minutes before submitting again.' },
  standardHeaders: true,
  legacyHeaders: false
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5000,
  message: { error: 'Too many requests. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/admin/login', authLimiter);

// Static Media Storage Directory (Local Fallback)
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Dual Storage Engine: Memory Storage for Cloudinary Stream Uploads, Disk Storage for Local Dev
const storage = isCloudinaryConfigured
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadsDir),
      filename: (req, file, cb) => {
        const rawExt = path.extname(file.originalname).toLowerCase();
        const ext = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'].includes(rawExt) ? rawExt : '.jpg';
        cb(null, `img-${Date.now()}-${Math.round(Math.random() * 1e5)}${ext}`);
      }
    });

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max limit
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files (JPG, PNG, WEBP, GIF, AVIF) are allowed.'));
    }
    cb(null, true);
  }
});

// Helper: Upload file to Cloudinary if configured, else fallback to local /uploads/ URL
async function uploadFileToStorage(file) {
  if (!file) return null;

  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'vanya_store', resource_type: 'auto' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      );

      if (file.buffer) {
        uploadStream.end(file.buffer);
      } else if (file.path) {
        fs.createReadStream(file.path).pipe(uploadStream);
      } else {
        reject(new Error('File buffer or path missing for Cloudinary upload'));
      }
    });
  }

  return `/uploads/${file.filename}`;
}

// Admin Authentication Middleware
function authAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. Admin token missing.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Forbidden. Invalid or expired admin token.' });
  }
}

// Customer Authentication Middleware
function authCustomer(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. Customer token missing.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.id || decoded.role === 'superadmin') {
      return res.status(401).json({ error: 'Invalid customer token.' });
    }
    req.customer = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired customer token.' });
  }
}

/* ==========================================================================
   PUBLIC CUSTOMER APIS (POSTGRESQL-BACKED)
   ========================================================================== */

// GET Products catalog with full filters & sorting
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, size, color, fabric, occasion, sort, sale, new: isNew } = req.query;

    let sql = 'SELECT * FROM products WHERE status = $1';
    let params = ['active'];
    let paramIdx = 2;

    // Category Filter
    if (category && category !== 'all') {
      const catRes = await pgDb.query(
        'SELECT id, slug FROM categories WHERE id = $1 OR slug = $1 OR LOWER(name) = LOWER($1)',
        [category]
      );
      const catId = catRes.rows.length > 0 ? catRes.rows[0].id : category;
      sql += ` AND (category_id = $${paramIdx} OR LOWER(category_name) = LOWER($${paramIdx}))`;
      params.push(catId);
      paramIdx++;
    }

    // Search Filter
    if (search) {
      sql += ` AND (LOWER(name) LIKE $${paramIdx} OR LOWER(category_name) LIKE $${paramIdx} OR LOWER(fabric) LIKE $${paramIdx} OR LOWER(short_description) LIKE $${paramIdx})`;
      params.push(`%${search.toLowerCase()}%`);
      paramIdx++;
    }

    if (minPrice) {
      sql += ` AND price >= $${paramIdx}`;
      params.push(Number(minPrice));
      paramIdx++;
    }

    if (maxPrice) {
      sql += ` AND price <= $${paramIdx}`;
      params.push(Number(maxPrice));
      paramIdx++;
    }

    if (fabric) {
      sql += ` AND LOWER(fabric) = LOWER($${paramIdx})`;
      params.push(fabric);
      paramIdx++;
    }

    if (occasion) {
      sql += ` AND occasion = $${paramIdx}`;
      params.push(occasion);
      paramIdx++;
    }

    if (sale === 'true') {
      sql += ` AND discount > 0`;
    }

    if (isNew === 'true') {
      sql += ` AND is_new = TRUE`;
    }

    // Sorting
    if (sort === 'price-low') sql += ' ORDER BY price ASC';
    else if (sort === 'price-high') sql += ' ORDER BY price DESC';
    else if (sort === 'newest') sql += ' ORDER BY is_new DESC, created_at DESC';
    else if (sort === 'bestseller') sql += ' ORDER BY is_bestseller DESC, rating DESC';
    else if (sort === 'rating') sql += ' ORDER BY rating DESC';
    else sql += ' ORDER BY created_at DESC';

    const prodRes = await pgDb.query(sql, params);
    const formatted = await pgDb.formatPgProductsBatch(prodRes.rows);

    let finalData = formatted;
    if (size) {
      finalData = finalData.filter(p => p.sizes.includes(size));
    }

    res.json(finalData);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to fetch products catalog' });
  }
});

// GET Product Detail by Slug or ID
app.get('/api/products/:slug', async (req, res) => {
  try {
    const prodRes = await pgDb.query('SELECT * FROM products WHERE slug = $1 OR id = $1', [req.params.slug]);
    if (prodRes.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const formatted = await pgDb.formatPgProduct(prodRes.rows[0]);
    res.json(formatted);
  } catch (err) {
    console.error('Error fetching product detail:', err);
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
});

// GET Categories list
app.get('/api/categories', async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM categories ORDER BY display_order ASC'
      : 'SELECT * FROM categories WHERE is_active = TRUE ORDER BY display_order ASC';
    const catRes = await pgDb.query(sql);
    res.json(catRes.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET Homepage Content
app.get('/api/homepage', async (req, res) => {
  try {
    const bannerRes = await pgDb.query('SELECT * FROM homepage_banners WHERE is_active = TRUE ORDER BY display_order ASC, created_at DESC, id ASC');
    const heroBanners = bannerRes.rows.filter(b => !b.banner_type || b.banner_type.toLowerCase().includes('hero'));
    const promoBanners = bannerRes.rows.filter(b => b.banner_type && b.banner_type.toLowerCase().includes('promo'));

    const catRes = await pgDb.query('SELECT * FROM categories WHERE is_active = TRUE ORDER BY display_order ASC');

    const prodRes = await pgDb.query('SELECT * FROM products WHERE status = $1 ORDER BY created_at DESC', ['active']);
    const formattedProds = await pgDb.formatPgProductsBatch(prodRes.rows);

    let newArrivals = formattedProds.filter(p => p.isNew).slice(0, 8);
    if (newArrivals.length === 0) {
      newArrivals = formattedProds.slice(0, 8);
    }

    let bestsellers = formattedProds.filter(p => p.isBestseller).slice(0, 8);
    if (bestsellers.length === 0) {
      bestsellers = formattedProds.slice(0, 8);
    }

    res.json({
      heroBanners,
      promoBanners,
      categories: catRes.rows,
      newArrivals,
      bestsellers
    });
  } catch (err) {
    console.error('Error fetching homepage CMS:', err);
    res.status(500).json({ error: 'Failed to load homepage content' });
  }
});

// POST Validate Coupon Code
app.post('/api/coupons/validate', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ valid: false, message: 'Coupon code required' });

    const cpnRes = await pgDb.query(
      'SELECT * FROM coupons WHERE UPPER(code) = UPPER($1) AND is_active = TRUE',
      [code.trim()]
    );

    if (cpnRes.rows.length === 0) {
      return res.json({ valid: false, message: 'Invalid or expired coupon code' });
    }

    const cpn = cpnRes.rows[0];
    res.json({
      valid: true,
      code: cpn.code,
      discountType: cpn.discount_type,
      discountValue: Number(cpn.discount_value),
      discountPercent: cpn.discount_type === 'percent' ? Number(cpn.discount_value) : null,
      fixedDiscount: cpn.discount_type === 'fixed' ? Number(cpn.discount_value) : null,
      minOrderValue: Number(cpn.min_order_value),
      message: `${cpn.code} applied successfully!`
    });
  } catch (err) {
    console.error('Error validating coupon:', err);
    res.status(500).json({ valid: false, message: 'Coupon validation failed' });
  }
});

// POST Customer Place Order (Atomic PostgreSQL Transaction)
app.post('/api/orders', async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const { customer, items, paymentMethod, shippingMethod, couponCode } = req.body;

    if (!customer || !customer.fullName || !customer.phone || !customer.house || !customer.pincode) {
      client.release();
      return res.status(400).json({ error: 'Incomplete customer details. Full name, phone, address, and pincode are required.' });
    }

    if (paymentMethod === 'cod') {
      client.release();
      return res.status(400).json({ error: 'Cash on Delivery (COD) is not available. Please choose an online payment method.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      client.release();
      return res.status(400).json({ error: 'Cart is empty' });
    }

    for (const item of items) {
      const qty = Number(item.quantity);
      if (isNaN(qty) || qty <= 0) {
        client.release();
        return res.status(400).json({ error: 'Invalid item quantity.' });
      }
    }

    await client.query('BEGIN');

    let subtotal = 0;
    const orderItemsList = [];

    for (const item of items) {
      const targetId = (item.product && item.product.id) ? item.product.id : (item.product_id || item.productId);
      const prodRes = await client.query('SELECT * FROM products WHERE id = $1', [targetId]);
      if (prodRes.rows.length === 0) continue;

      const p = prodRes.rows[0];

      if (p.in_stock === false) {
        const err = new Error(`Product "${p.name}" is currently marked Out of Stock by store administrator.`);
        err.isStockError = true;
        throw err;
      }

      const unitPrice = Number(p.price);
      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      const selectedSize = item.selectedSize || item.variant_size || 'Free Size';
      const selectedColor = item.selectedColor || item.variant_color || p.color;

      const itemId = `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      orderItemsList.push({
        id: itemId,
        product_id: p.id,
        product_name: p.name,
        variant_size: selectedSize,
        variant_color: selectedColor,
        unit_price: unitPrice,
        quantity: item.quantity,
        total_price: itemTotal
      });

      // Atomic Stock Deduction in product_variants
      const varRes = await client.query(
        'SELECT * FROM product_variants WHERE product_id = $1 AND size = $2 FOR UPDATE',
        [p.id, selectedSize]
      );

      if (varRes.rows.length === 0) {
        const err = new Error(`Size "${selectedSize}" for product "${p.name}" is out of stock.`);
        err.isStockError = true;
        throw err;
      }

      const variant = varRes.rows[0];
      if (variant.stock < item.quantity) {
        const err = new Error(`Insufficient stock for size ${selectedSize} of "${p.name}". Only ${variant.stock} left.`);
        err.isStockError = true;
        throw err;
      }

      await client.query(
        'UPDATE product_variants SET stock = stock - $1 WHERE id = $2',
        [item.quantity, variant.id]
      );

      // Record Audit Log in inventory_logs
      await client.query(`
        INSERT INTO inventory_logs (id, product_id, variant_id, change_qty, reason, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
      `, [
        `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        p.id,
        variant.id,
        -item.quantity,
        `Customer Order Placement (${item.quantity} units)`
      ]);
    }

    // Coupon Calculation
    let discountAmount = 0;
    if (couponCode) {
      const cpnRes = await client.query(
        'SELECT * FROM coupons WHERE UPPER(code) = UPPER($1) AND is_active = TRUE FOR UPDATE',
        [couponCode.trim()]
      );

      if (cpnRes.rows.length > 0) {
        const cpn = cpnRes.rows[0];
        if (cpn.discount_type === 'percent') {
          discountAmount = Math.round((subtotal * Number(cpn.discount_value)) / 100);
        } else {
          discountAmount = Math.min(Number(cpn.discount_value), subtotal);
        }

        await client.query(
          'UPDATE coupons SET times_used = times_used + 1 WHERE id = $1',
          [cpn.id]
        );
      }
    }

    // Shipping Settings
    const setRes = await client.query('SELECT settings_json FROM store_settings WHERE key_name = $1', ['general']);
    const settings = setRes.rows.length > 0 ? setRes.rows[0].settings_json : {};
    const freeThreshold = settings.freeShippingThreshold || 999;
    const stdFee = settings.standardShippingFee || 99;
    const expFee = settings.expressShippingFee || 199;

    const shippingFee = subtotal >= freeThreshold ? 0 : (shippingMethod === 'express' ? expFee : stdFee);
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

    // Customer Upsert
    const custRes = await client.query('SELECT * FROM customers WHERE LOWER(email) = LOWER($1)', [customer.email]);
    let customerId = '';

    if (custRes.rows.length === 0) {
      customerId = `cust-${Date.now()}`;
      await client.query(`
        INSERT INTO customers (id, name, email, phone, total_orders, total_spent, created_at)
        VALUES ($1, $2, $3, $4, 1, $5, NOW())
      `, [customerId, customer.fullName, customer.email, customer.phone, totalAmount]);
    } else {
      customerId = custRes.rows[0].id;
      await client.query(`
        UPDATE customers SET total_orders = total_orders + 1, total_spent = total_spent + $1 WHERE id = $2
      `, [totalAmount, customerId]);
    }

    // Create Order Record
    const orderId = `ord-${Date.now()}`;
    const orderNumber = `VAN-${Math.floor(100000 + Math.random() * 900000)}`;
    const shippingJson = {
      house: customer.house,
      street: customer.street,
      landmark: customer.landmark,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode
    };

    await client.query(`
      INSERT INTO orders (
        id, order_number, customer_id, customer_name, customer_email, customer_phone,
        shipping_address_json, shipping_method, payment_method, payment_status, order_status,
        subtotal, discount_amount, shipping_fee, total_amount, tracking_number, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW())
    `, [
      orderId, orderNumber, customerId, customer.fullName, customer.email, customer.phone,
      shippingJson, shippingMethod || 'standard', paymentMethod || 'upi', 'Paid', 'Confirmed',
      subtotal, discountAmount, shippingFee, totalAmount, `BD${Math.floor(100000 + Math.random() * 900000)}IN`
    ]);

    // Insert Order Items
    for (const item of orderItemsList) {
      await client.query(`
        INSERT INTO order_items (id, order_id, product_id, product_name, variant_size, variant_color, unit_price, quantity, total_price)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        item.id, orderId, item.product_id, item.product_name,
        item.variant_size, item.variant_color, item.unit_price, item.quantity, item.total_price
      ]);
    }

    await client.query('COMMIT');
    client.release();

    const estimatedDelivery = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

    res.json({
      orderId: orderNumber,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Confirmed',
      estimatedDelivery,
      totalAmount,
      items: orderItemsList
    });

  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('❌ Error processing order transaction:', err);
    if (err.isStockError || err.message.includes('Out of Stock') || err.message.includes('out of stock') || err.message.includes('Insufficient stock')) {
      return res.status(409).json({
        error: 'OUT_OF_STOCK',
        message: err.message || 'Sorry, this product is currently out of stock. Please remove it from your cart to continue.',
        details: err.message
      });
    }
    res.status(500).json({ error: 'Order processing failed due to database transaction error' });
  }
});

// In-Memory YouTube Cache (1 Hour TTL)
let youtubeVideoCache = {
  videoId: null,
  channelUrl: 'https://www.youtube.com/@saurabhsareecenter-11',
  updatedAt: 0
};

// GET Dynamic Latest YouTube Video Endpoint
app.get('/api/youtube/latest-video', async (req, res) => {
  const ONE_HOUR = 60 * 60 * 1000;
  const now = Date.now();

  if (youtubeVideoCache.videoId && (now - youtubeVideoCache.updatedAt < ONE_HOUR)) {
    return res.json({
      success: true,
      videoId: youtubeVideoCache.videoId,
      channelUrl: youtubeVideoCache.channelUrl
    });
  }

  try {
    const channelHandle = '@saurabhsareecenter-11';
    const channelUrl = `https://www.youtube.com/${channelHandle}`;
    
    // Strategy 1: YouTube Data API v3 if API key present
    if (process.env.YOUTUBE_API_KEY) {
      try {
        const apiKey = process.env.YOUTUBE_API_KEY;
        const apiRes = await fetch(`https://www.googleapis.com/youtube/v3/search?key=${apiKey}&part=snippet&channelId=UC_saurabhsaree_placeholder&order=date&maxResults=1&type=video`);
        const apiData = await apiRes.json();
        if (apiData.items && apiData.items.length > 0 && apiData.items[0].id?.videoId) {
          const videoId = apiData.items[0].id.videoId;
          youtubeVideoCache = { videoId, channelUrl, updatedAt: now };
          return res.json({ success: true, videoId, channelUrl });
        }
      } catch (apiErr) {
        console.warn('YouTube API call failed, falling back to channel scraper:', apiErr.message);
      }
    }

    // Strategy 2: Live Channel HTML Parser
    const ytRes = await fetch(channelUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
    });
    if (ytRes.ok) {
      const html = await ytRes.text();
      const videoMatches = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/g);
      if (videoMatches && videoMatches.length > 0) {
        const ids = videoMatches.map(m => m.replace(/"videoId":"|"/g, ''));
        const latestId = ids[0];
        youtubeVideoCache = { videoId: latestId, channelUrl, updatedAt: now };
        return res.json({ success: true, videoId: latestId, channelUrl });
      }
    }

    // Fallback if scraping empty
    if (youtubeVideoCache.videoId) {
      return res.json({ success: true, videoId: youtubeVideoCache.videoId, channelUrl });
    }
    
    res.json({ success: false, fallback: true, channelUrl });
  } catch (err) {
    console.error('Error in /api/youtube/latest-video:', err.message);
    if (youtubeVideoCache.videoId) {
      return res.json({ success: true, videoId: youtubeVideoCache.videoId, channelUrl: youtubeVideoCache.channelUrl });
    }
    res.json({ success: false, fallback: true, channelUrl: 'https://www.youtube.com/@saurabhsareecenter-11' });
  }
});

/* ==========================================================================
   DYNAMIC CUSTOMER REVIEWS REST APIS (POSTGRESQL-BACKED)
   ========================================================================== */

// 1. GET Public Published Reviews (Storefront & Dedicated Reviews Page)
app.get('/api/reviews', async (req, res) => {
  try {
    const { featured, rating, media, sort, limit, offset } = req.query;
    let conditions = ["status = 'published'"];
    let values = [];
    let valIdx = 1;

    if (featured === 'true') {
      conditions.push(`is_featured = true`);
    }

    if (rating && !isNaN(rating)) {
      conditions.push(`rating = $${valIdx++}`);
      values.push(Number(rating));
    }

    if (media === 'photo') {
      conditions.push(`(customer_photo IS NOT NULL AND customer_photo != '')`);
    } else if (media === 'video') {
      conditions.push(`(customer_video IS NOT NULL AND customer_video != '')`);
    } else if (media === 'any') {
      conditions.push(`((customer_photo IS NOT NULL AND customer_photo != '') OR (customer_video IS NOT NULL AND customer_video != ''))`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = sort === 'oldest' ? 'created_at ASC' : sort === 'rating_high' ? 'rating DESC' : sort === 'rating_low' ? 'rating ASC' : 'created_at DESC';
    
    let limitClause = '';
    if (limit && !isNaN(limit)) {
      limitClause = `LIMIT $${valIdx++}`;
      values.push(Number(limit));
    }
    if (offset && !isNaN(offset)) {
      limitClause += ` OFFSET $${valIdx++}`;
      values.push(Number(offset));
    }

    const countRes = await pgDb.query(`SELECT COUNT(*) FROM reviews ${whereClause}`, values.slice(0, valIdx - 1 - (limit ? 1 : 0) - (offset ? 1 : 0)));
    const totalCount = parseInt(countRes.rows[0].count, 10);

    const reviewsRes = await pgDb.query(`SELECT * FROM reviews ${whereClause} ORDER BY ${orderBy} ${limitClause}`, values);
    
    res.json({
      reviews: reviewsRes.rows.map(r => ({
        id: r.id,
        customerName: r.customer_name,
        customerImage: r.customer_image,
        location: r.location,
        rating: Number(r.rating),
        reviewText: r.review_text,
        verifiedBuyer: Boolean(r.verified_buyer),
        reviewDate: r.review_date,
        customerPhoto: r.customer_photo,
        customerVideo: r.customer_video,
        status: r.status,
        featured: Boolean(r.is_featured),
        displayOnHomepage: Boolean(r.display_on_homepage),
        createdAt: r.created_at
      })),
      totalCount
    });
  } catch (err) {
    console.error('Error fetching public reviews:', err);
    res.status(500).json({ error: 'Failed to fetch customer reviews' });
  }
});

// 2. GET Admin All Reviews with Dashboard Metrics (Protected Admin)
app.get('/api/admin/reviews', authAdmin, async (req, res) => {
  try {
    const reviewsRes = await pgDb.query('SELECT * FROM reviews ORDER BY created_at DESC');
    
    const reviews = reviewsRes.rows.map(r => ({
      id: r.id,
      customerName: r.customer_name,
      customerImage: r.customer_image,
      location: r.location,
      rating: Number(r.rating),
      reviewText: r.review_text,
      verifiedBuyer: Boolean(r.verified_buyer),
      reviewDate: r.review_date,
      customerPhoto: r.customer_photo,
      customerVideo: r.customer_video,
      status: r.status || 'published',
      featured: Boolean(r.is_featured),
      displayOnHomepage: Boolean(r.display_on_homepage),
      createdAt: r.created_at
    }));

    const metrics = {
      totalReviews: reviews.length,
      publishedReviews: reviews.filter(r => r.status === 'published').length,
      draftReviews: reviews.filter(r => r.status === 'draft').length,
      featuredReviews: reviews.filter(r => r.featured).length
    };

    res.json({ reviews, metrics });
  } catch (err) {
    console.error('Error fetching admin reviews:', err);
    res.status(500).json({ error: 'Failed to fetch reviews for admin' });
  }
});

// Multer upload config for review media
const reviewMediaUpload = upload.fields([
  { name: 'customerPhotoFile', maxCount: 1 },
  { name: 'customerVideoFile', maxCount: 1 },
  { name: 'customerImageFile', maxCount: 1 }
]);

// 3. POST Admin Create Review (Protected Admin)
app.post('/api/admin/reviews', authAdmin, reviewMediaUpload, async (req, res) => {
  try {
    const {
      customerName,
      location,
      rating,
      reviewText,
      verifiedBuyer,
      reviewDate,
      status,
      featured,
      displayOnHomepage,
      customerImage,
      customerPhoto,
      customerVideo
    } = req.body;

    if (!customerName || !reviewText) {
      return res.status(400).json({ error: 'Customer name and review text are required.' });
    }

    const reviewId = `rev-${Date.now()}`;

    let finalCustomerImage = customerImage || null;
    let finalCustomerPhoto = customerPhoto || null;
    let finalCustomerVideo = customerVideo || null;

    if (req.files?.customerImageFile?.[0]) {
      finalCustomerImage = `/uploads/${req.files.customerImageFile[0].filename}`;
    }
    if (req.files?.customerPhotoFile?.[0]) {
      finalCustomerPhoto = `/uploads/${req.files.customerPhotoFile[0].filename}`;
    }
    if (req.files?.customerVideoFile?.[0]) {
      finalCustomerVideo = `/uploads/${req.files.customerVideoFile[0].filename}`;
    }

    const isVerified = verifiedBuyer === 'true' || verifiedBuyer === true;
    const isFeat = featured === 'true' || featured === true;
    const isDisp = displayOnHomepage === 'true' || displayOnHomepage === true;
    const numRating = Number(rating) || 5;
    const reviewStatus = status || 'published';
    const formattedDate = reviewDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    const insertRes = await pgDb.query(`
      INSERT INTO reviews (
        id, customer_name, customer_image, location, rating, review_text,
        verified_buyer, review_date, customer_photo, customer_video,
        status, is_featured, display_on_homepage
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `, [
      reviewId, customerName.trim(), finalCustomerImage, location ? location.trim() : null,
      numRating, reviewText.trim(), isVerified, formattedDate,
      finalCustomerPhoto, finalCustomerVideo, reviewStatus, isFeat, isDisp
    ]);

    const r = insertRes.rows[0];
    res.status(201).json({
      message: 'Customer review created successfully',
      review: {
        id: r.id,
        customerName: r.customer_name,
        customerImage: r.customer_image,
        location: r.location,
        rating: Number(r.rating),
        reviewText: r.review_text,
        verifiedBuyer: Boolean(r.verified_buyer),
        reviewDate: r.review_date,
        customerPhoto: r.customer_photo,
        customerVideo: r.customer_video,
        status: r.status,
        featured: Boolean(r.is_featured),
        displayOnHomepage: Boolean(r.display_on_homepage),
        createdAt: r.created_at
      }
    });
  } catch (err) {
    console.error('Error creating review:', err);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

// 4. PUT Admin Edit Review (Protected Admin)
app.put('/api/admin/reviews/:id', authAdmin, reviewMediaUpload, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customerName,
      location,
      rating,
      reviewText,
      verifiedBuyer,
      reviewDate,
      status,
      featured,
      displayOnHomepage,
      customerImage,
      customerPhoto,
      customerVideo
    } = req.body;

    const checkRes = await pgDb.query('SELECT * FROM reviews WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }
    const existing = checkRes.rows[0];

    let finalCustomerImage = customerImage !== undefined ? customerImage : existing.customer_image;
    let finalCustomerPhoto = customerPhoto !== undefined ? customerPhoto : existing.customer_photo;
    let finalCustomerVideo = customerVideo !== undefined ? customerVideo : existing.customer_video;

    if (req.files?.customerImageFile?.[0]) {
      finalCustomerImage = `/uploads/${req.files.customerImageFile[0].filename}`;
    }
    if (req.files?.customerPhotoFile?.[0]) {
      finalCustomerPhoto = `/uploads/${req.files.customerPhotoFile[0].filename}`;
    }
    if (req.files?.customerVideoFile?.[0]) {
      finalCustomerVideo = `/uploads/${req.files.customerVideoFile[0].filename}`;
    }

    const isVerified = verifiedBuyer !== undefined ? (verifiedBuyer === 'true' || verifiedBuyer === true) : existing.verified_buyer;
    const isFeat = featured !== undefined ? (featured === 'true' || featured === true) : existing.is_featured;
    const isDisp = displayOnHomepage !== undefined ? (displayOnHomepage === 'true' || displayOnHomepage === true) : existing.display_on_homepage;
    const numRating = rating ? Number(rating) : Number(existing.rating);
    const reviewStatus = status || existing.status;
    const formattedDate = reviewDate || existing.review_date;

    const updateRes = await pgDb.query(`
      UPDATE reviews SET
        customer_name = $1,
        customer_image = $2,
        location = $3,
        rating = $4,
        review_text = $5,
        verified_buyer = $6,
        review_date = $7,
        customer_photo = $8,
        customer_video = $9,
        status = $10,
        is_featured = $11,
        display_on_homepage = $12
      WHERE id = $13
      RETURNING *
    `, [
      customerName ? customerName.trim() : existing.customer_name,
      finalCustomerImage,
      location !== undefined ? (location ? location.trim() : null) : existing.location,
      numRating,
      reviewText ? reviewText.trim() : existing.review_text,
      isVerified,
      formattedDate,
      finalCustomerPhoto,
      finalCustomerVideo,
      reviewStatus,
      isFeat,
      isDisp,
      id
    ]);

    const r = updateRes.rows[0];
    res.json({
      message: 'Customer review updated successfully',
      review: {
        id: r.id,
        customerName: r.customer_name,
        customerImage: r.customer_image,
        location: r.location,
        rating: Number(r.rating),
        reviewText: r.review_text,
        verifiedBuyer: Boolean(r.verified_buyer),
        reviewDate: r.review_date,
        customerPhoto: r.customer_photo,
        customerVideo: r.customer_video,
        status: r.status,
        featured: Boolean(r.is_featured),
        displayOnHomepage: Boolean(r.display_on_homepage),
        createdAt: r.created_at
      }
    });
  } catch (err) {
    console.error('Error updating review:', err);
    res.status(500).json({ error: 'Failed to update review' });
  }
});

// 5. DELETE Admin Review (Protected Admin)
app.delete('/api/admin/reviews/:id', authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const delRes = await pgDb.query('DELETE FROM reviews WHERE id = $1 RETURNING id', [id]);
    if (delRes.rows.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }
    res.json({ message: 'Review deleted successfully', id });
  } catch (err) {
    console.error('Error deleting review:', err);
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

// 6. PUT Admin Toggle Status (Published/Draft)
app.put('/api/admin/reviews/:id/status', authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['published', 'draft'].includes(status)) {
      return res.status(400).json({ error: 'Status must be published or draft' });
    }
    const updateRes = await pgDb.query('UPDATE reviews SET status = $1 WHERE id = $2 RETURNING *', [status, id]);
    if (updateRes.rows.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }
    res.json({ message: `Review status changed to ${status}`, status });
  } catch (err) {
    console.error('Error updating review status:', err);
    res.status(500).json({ error: 'Failed to update review status' });
  }
});

// 7. PUT Admin Toggle Featured (True/False)
app.put('/api/admin/reviews/:id/featured', authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { featured } = req.body;
    const isFeat = Boolean(featured);
    const updateRes = await pgDb.query('UPDATE reviews SET is_featured = $1 WHERE id = $2 RETURNING *', [isFeat, id]);
    if (updateRes.rows.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }
    res.json({ message: `Review featured set to ${isFeat}`, featured: isFeat });
  } catch (err) {
    console.error('Error updating review featured:', err);
    res.status(500).json({ error: 'Failed to update review featured' });
  }
});

// GET Store Shipping Settings
app.get('/api/settings/shipping', async (req, res) => {
  try {
    const setRes = await pgDb.query('SELECT settings_json FROM store_settings WHERE key_name = $1', ['general']);
    res.json(setRes.rows.length > 0 ? setRes.rows[0].settings_json : {});
  } catch (err) {
    console.error('Error fetching settings:', err);
    res.status(500).json({ error: 'Failed to fetch shipping settings' });
  }
});

/* ==========================================================================
   PROTECTED ADMIN APIS (POSTGRESQL-BACKED)
   ========================================================================== */

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const userRes = await pgDb.query('SELECT * FROM admin_users WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const adminUser = userRes.rows[0];
    const validPass = bcrypt.compareSync(password, adminUser.password_hash);
    if (!validPass) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const token = jwt.sign(
      { id: adminUser.id, email: adminUser.email, role: adminUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role
      }
    });
  } catch (err) {
    console.error('Error during admin login:', err);
    res.status(500).json({ error: 'Admin authentication failed' });
  }
});

// Admin Dashboard Analytics
app.get('/api/admin/dashboard', authAdmin, async (req, res) => {
  try {
    const revRes = await pgDb.query('SELECT COALESCE(SUM(total_amount), 0) AS total_revenue, COUNT(*) AS total_orders FROM orders');
    const statusRes = await pgDb.query(`
      SELECT 
        COUNT(CASE WHEN order_status IN ('Pending', 'Confirmed') THEN 1 END) AS pending_orders,
        COUNT(CASE WHEN order_status = 'Delivered' THEN 1 END) AS delivered_orders,
        COUNT(CASE WHEN order_status = 'Cancelled' THEN 1 END) AS cancelled_orders
      FROM orders
    `);

    const prodCountRes = await pgDb.query(`
      SELECT 
        COUNT(*) AS total_products,
        COUNT(CASE WHEN status = 'active' THEN 1 END) AS active_products,
        COUNT(CASE WHEN in_stock = FALSE THEN 1 END) AS out_of_stock
      FROM products
    `);

    const lowStockRes = await pgDb.query(`
      SELECT v.*, p.name AS "productName", p.category_name AS "categoryName"
      FROM product_variants v
      JOIN products p ON p.id = v.product_id
      WHERE v.stock <= 5
      ORDER BY v.stock ASC
      LIMIT 5
    `);

    const custCountRes = await pgDb.query('SELECT COUNT(*) AS total_customers FROM customers');
    const recentOrdersRes = await pgDb.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 6');

    const chartData = [
      { day: 'Mon', sales: 12400, orders: 4 },
      { day: 'Tue', sales: 18900, orders: 7 },
      { day: 'Wed', sales: 14200, orders: 5 },
      { day: 'Thu', sales: 22500, orders: 9 },
      { day: 'Fri', sales: 31000, orders: 12 },
      { day: 'Sat', sales: 42000, orders: 16 },
      { day: 'Sun', sales: 38500, orders: 14 }
    ];

    res.json({
      sales: {
        todaySales: 38500,
        todayOrders: 14,
        totalRevenue: Number(revRes.rows[0].total_revenue),
        totalOrders: Number(revRes.rows[0].total_orders),
        pendingOrders: Number(statusRes.rows[0].pending_orders),
        deliveredOrders: Number(statusRes.rows[0].delivered_orders),
        cancelledOrders: Number(statusRes.rows[0].cancelled_orders)
      },
      products: {
        totalProducts: Number(prodCountRes.rows[0].total_products),
        activeProducts: Number(prodCountRes.rows[0].active_products),
        outOfStock: Number(prodCountRes.rows[0].out_of_stock),
        lowStockCount: lowStockRes.rows.length
      },
      customers: {
        totalCustomers: Number(custCountRes.rows[0].total_customers),
        newCustomers: Math.min(5, Number(custCountRes.rows[0].total_customers))
      },
      recentOrders: recentOrdersRes.rows,
      lowStockVariants: lowStockRes.rows,
      chartData
    });
  } catch (err) {
    console.error('Error fetching admin dashboard analytics:', err);
    res.status(500).json({ error: 'Failed to load dashboard analytics' });
  }
});

// Admin Products CRUD
app.get('/api/admin/products', authAdmin, async (req, res) => {
  try {
    const prodRes = await pgDb.query('SELECT * FROM products ORDER BY created_at DESC');
    const formatted = await pgDb.formatPgProductsBatch(prodRes.rows);
    res.json(formatted);
  } catch (err) {
    console.error('Error fetching admin products:', err);
    res.status(500).json({ error: 'Failed to fetch products list' });
  }
});

app.post('/api/admin/products', authAdmin, async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const p = req.body;
    const id = `prod-${Date.now()}`;
    const slug = p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const catRes = await client.query('SELECT id, name FROM categories WHERE id = $1 OR slug = $1', [p.category]);
    const catId = catRes.rows.length > 0 ? catRes.rows[0].id : (p.category || 'sarees');
    const catName = catRes.rows.length > 0 ? catRes.rows[0].name : (p.categoryName || 'Sarees');

    await client.query('BEGIN');

    await client.query(`
      INSERT INTO products (
        id, slug, name, category_id, category_name, price, mrp, discount, rating, reviews_count,
        is_new, is_bestseller, is_featured, in_stock, fabric, color, color_hex, occasion,
        short_description, description, details_json, seo_title, seo_description, status, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, NOW())
    `, [
      id, slug, p.name, catId, catName, Number(p.price) || 1999, Number(p.mrp) || 2999,
      p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0, 5.0, 0,
      Boolean(p.isNew), Boolean(p.isBestseller), true, true, p.fabric || 'Pure Silk',
      p.color || 'Royal Gold', p.colorHex || '#C5A059', p.occasion || 'wedding',
      p.shortDescription || p.name, p.description || p.name, p.details || {},
      p.seoTitle || `${p.name} — VANYA`, p.seoDescription || p.shortDescription, p.status || 'active'
    ]);

    // Images
    const imgs = p.images && p.images.length > 0 ? p.images : ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop'];
    for (let i = 0; i < imgs.length; i++) {
      await client.query(
        'INSERT INTO product_images (id, product_id, image_url, display_order) VALUES ($1, $2, $3, $4)',
        [`${id}-img-${i}`, id, imgs[i], i + 1]
      );
    }

    // Variants
    const sizes = p.sizes && p.sizes.length > 0 ? p.sizes : ['Free Size'];
    for (let i = 0; i < sizes.length; i++) {
      const sz = sizes[i];
      await client.query(
        'INSERT INTO product_variants (id, product_id, sku, size, color, stock, price) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [`${id}-var-${i}`, id, `${id}-${sz.replace(/\s+/g, '')}`, sz, p.color || 'Royal Gold', 15, Number(p.price)]
      );
    }

    await client.query('COMMIT');
    client.release();

    const createdProdRes = await pgDb.query('SELECT * FROM products WHERE id = $1', [id]);
    const formatted = await pgDb.formatPgProduct(createdProdRes.rows[0]);
    res.json({ message: 'Product created successfully', product: formatted });

  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('Error creating product:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/admin/products/:id', authAdmin, async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const p = req.body;
    const id = req.params.id;

    const catRes = await client.query('SELECT id, name FROM categories WHERE id = $1 OR slug = $1', [p.category]);
    const catId = catRes.rows.length > 0 ? catRes.rows[0].id : p.category;
    const catName = catRes.rows.length > 0 ? catRes.rows[0].name : p.categoryName;

    await client.query('BEGIN');

    const updateRes = await client.query(`
      UPDATE products SET
        name = $1, category_id = $2, category_name = $3, price = $4, mrp = $5,
        discount = $6, fabric = $7, color = $8, occasion = $9, short_description = $10,
        description = $11, status = $12, is_new = $13, is_bestseller = $14, in_stock = $15
      WHERE id = $16
    `, [
      p.name, catId, catName, Number(p.price), Number(p.mrp),
      p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0,
      p.fabric, p.color, p.occasion, p.shortDescription, p.description,
      p.status, Boolean(p.isNew), Boolean(p.isBestseller), Boolean(p.inStock), id
    ]);

    if (updateRes.rowCount === 0) {
      await client.query('ROLLBACK');
      client.release();
      return res.status(404).json({ error: 'Product not found' });
    }

    if (p.images && Array.isArray(p.images) && p.images.length > 0) {
      await client.query('DELETE FROM product_images WHERE product_id = $1', [id]);
      for (let i = 0; i < p.images.length; i++) {
        await client.query(
          'INSERT INTO product_images (id, product_id, image_url, display_order) VALUES ($1, $2, $3, $4)',
          [`${id}-img-${i}-${Date.now()}`, id, p.images[i], i + 1]
        );
      }
    }

    if (p.variants && Array.isArray(p.variants)) {
      for (const v of p.variants) {
        await client.query('UPDATE product_variants SET stock = $1, price = $2 WHERE id = $3', [Number(v.stock), Number(v.price), v.id]);
      }
    }

    await client.query('COMMIT');
    client.release();

    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('Error updating product:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/admin/products/:id', authAdmin, async (req, res) => {
  try {
    const delRes = await pgDb.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    if (delRes.rowCount === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Admin Product Availability Manual Override Toggle
app.put('/api/admin/products/:id/availability', authAdmin, async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const { id } = req.params;
    const { inStock } = req.body;

    if (inStock === undefined || inStock === null) {
      client.release();
      return res.status(400).json({ error: 'inStock boolean field is required.' });
    }

    const prodRes = await client.query('SELECT id, name, in_stock FROM products WHERE id = $1', [id]);
    if (prodRes.rows.length === 0) {
      client.release();
      return res.status(404).json({ error: 'Product not found.' });
    }

    const prod = prodRes.rows[0];
    const newInStock = Boolean(inStock);

    await client.query('BEGIN');

    await client.query('UPDATE products SET in_stock = $1 WHERE id = $2', [newInStock, id]);

    const reason = newInStock
      ? `Admin manually marked product "${prod.name}" IN STOCK`
      : `Admin manually marked product "${prod.name}" OUT OF STOCK`;

    await client.query(`
      INSERT INTO inventory_logs (id, product_id, variant_id, change_qty, reason, created_at)
      VALUES ($1, $2, NULL, 0, $3, NOW())
    `, [`log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`, id, reason]);

    await client.query('COMMIT');
    client.release();

    res.json({ message: `Product availability updated to ${newInStock ? 'IN STOCK' : 'OUT OF STOCK'}`, inStock: newInStock });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('Error updating product availability:', err);
    res.status(500).json({ error: 'Failed to update product availability' });
  }
});

// Admin Categories CRUD
app.get('/api/admin/categories', authAdmin, async (req, res) => {
  try {
    const catRes = await pgDb.query('SELECT * FROM categories ORDER BY display_order ASC');
    res.json(catRes.rows);
  } catch (err) {
    console.error('Error fetching admin categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.post('/api/admin/categories', authAdmin, async (req, res) => {
  try {
    const c = req.body;
    const slug = c.slug ? c.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : c.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const id = slug;

    const existRes = await pgDb.query('SELECT id FROM categories WHERE id = $1 OR slug = $2', [id, slug]);
    if (existRes.rows.length > 0) {
      return res.status(400).json({ error: 'A category with this name or slug already exists.' });
    }

    const insRes = await pgDb.query(`
      INSERT INTO categories (id, name, slug, image, description, display_order, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      id, c.name, slug,
      c.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop',
      c.description || c.name, Number(c.displayOrder) || 1, c.isActive !== undefined ? Boolean(c.isActive) : true
    ]);

    res.json(insRes.rows[0]);
  } catch (err) {
    console.error('Error creating category:', err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

app.put('/api/admin/categories/:id', authAdmin, async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const { name, slug, image, description, displayOrder, isActive } = req.body;
    const catId = req.params.id;

    const catRes = await client.query('SELECT * FROM categories WHERE id = $1 OR slug = $1', [catId]);
    if (catRes.rows.length === 0) {
      client.release();
      return res.status(404).json({ error: 'Category not found' });
    }

    const cat = catRes.rows[0];
    const updatedSlug = slug ? slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : cat.slug;

    await client.query('BEGIN');

    await client.query(`
      UPDATE categories SET
        name = COALESCE($1, name),
        slug = COALESCE($2, slug),
        image = COALESCE($3, image),
        description = COALESCE($4, description),
        display_order = COALESCE($5, display_order),
        is_active = COALESCE($6, is_active)
      WHERE id = $7
    `, [name, updatedSlug, image, description, displayOrder !== undefined ? Number(displayOrder) : null, isActive !== undefined ? Boolean(isActive) : null, cat.id]);

    if (name) {
      await client.query('UPDATE products SET category_name = $1 WHERE category_id = $2', [name, cat.id]);
    }

    await client.query('COMMIT');
    client.release();

    res.json({ message: 'Category updated successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('Error updating category:', err);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

app.delete('/api/admin/categories/:id', authAdmin, async (req, res) => {
  try {
    const catId = req.params.id;
    const { reassignTo, force } = req.query;

    const catRes = await pgDb.query('SELECT * FROM categories WHERE id = $1 OR slug = $1', [catId]);
    if (catRes.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    const cat = catRes.rows[0];
    const prodRes = await pgDb.query('SELECT id, name FROM products WHERE category_id = $1', [cat.id]);

    if (prodRes.rows.length > 0 && !reassignTo && force !== 'true') {
      return res.status(400).json({
        hasProducts: true,
        productCount: prodRes.rows.length,
        products: prodRes.rows,
        message: `Category "${cat.name}" contains ${prodRes.rows.length} product(s). Reassign them or confirm reassignment before deleting.`
      });
    }

    if (reassignTo) {
      const targetCatRes = await pgDb.query('SELECT id, name FROM categories WHERE id = $1 OR slug = $1', [reassignTo]);
      const targetId = targetCatRes.rows.length > 0 ? targetCatRes.rows[0].id : reassignTo;
      const targetName = targetCatRes.rows.length > 0 ? targetCatRes.rows[0].name : reassignTo;

      await pgDb.query('UPDATE products SET category_id = $1, category_name = $2 WHERE category_id = $3', [targetId, targetName, cat.id]);
    } else if (force === 'true') {
      await pgDb.query('UPDATE products SET category_id = NULL, category_name = $1 WHERE category_id = $2', ['Uncategorized', cat.id]);
    }

    await pgDb.query('DELETE FROM categories WHERE id = $1', [cat.id]);
    res.json({ message: `Category "${cat.name}" deleted successfully` });
  } catch (err) {
    console.error('Error deleting category:', err);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// GET Category Products
app.get('/api/admin/categories/:id/products', authAdmin, async (req, res) => {
  try {
    const catRes = await pgDb.query('SELECT * FROM categories WHERE id = $1 OR slug = $1', [req.params.id]);
    if (catRes.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    const cat = catRes.rows[0];

    const assignedRes = await pgDb.query('SELECT * FROM products WHERE category_id = $1', [cat.id]);
    const unassignedRes = await pgDb.query('SELECT * FROM products WHERE category_id IS NULL OR category_id != $1 LIMIT 10', [cat.id]);

    const assignedProducts = await Promise.all(assignedRes.rows.map(p => pgDb.formatPgProduct(p)));
    const otherProducts = await Promise.all(unassignedRes.rows.map(p => pgDb.formatPgProduct(p)));

    res.json({ category: cat, assignedProducts, otherProducts });
  } catch (err) {
    console.error('Error fetching category products:', err);
    res.status(500).json({ error: 'Failed to fetch category products' });
  }
});

app.post('/api/admin/categories/:id/reassign', authAdmin, async (req, res) => {
  try {
    const catRes = await pgDb.query('SELECT * FROM categories WHERE id = $1 OR slug = $1', [req.params.id]);
    if (catRes.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    const cat = catRes.rows[0];
    const { productId, action } = req.body;

    if (action === 'add') {
      await pgDb.query('UPDATE products SET category_id = $1, category_name = $2 WHERE id = $3', [cat.id, cat.name, productId]);
    } else if (action === 'remove') {
      await pgDb.query('UPDATE products SET category_id = NULL, category_name = $1 WHERE id = $2', ['Uncategorized', productId]);
    }

    res.json({ message: 'Category relationship updated successfully' });
  } catch (err) {
    console.error('Error reassigning category product:', err);
    res.status(500).json({ error: 'Failed to update category product assignment' });
  }
});

// Admin Inventory Center
app.get('/api/admin/inventory', authAdmin, async (req, res) => {
  try {
    const prodRes = await pgDb.query('SELECT id, name, category_name AS "categoryName", in_stock AS "inStock" FROM products ORDER BY name ASC');

    const varRes = await pgDb.query(`
      SELECT v.*, p.name AS "productName", p.category_name AS "categoryName", p.in_stock AS "productInStock"
      FROM product_variants v
      LEFT JOIN products p ON p.id = v.product_id
      ORDER BY v.id ASC
    `);

    const logRes = await pgDb.query('SELECT * FROM inventory_logs ORDER BY created_at DESC LIMIT 50');
    res.json({ products: prodRes.rows, variants: varRes.rows, logs: logRes.rows });
  } catch (err) {
    console.error('Error fetching inventory:', err);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

app.post('/api/admin/inventory/adjust', authAdmin, async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const { variantId, changeQty, reason } = req.body;
    const vRes = await client.query('SELECT * FROM product_variants WHERE id = $1 FOR UPDATE', [variantId]);
    if (vRes.rows.length === 0) {
      client.release();
      return res.status(404).json({ error: 'Variant not found' });
    }

    const v = vRes.rows[0];
    const newStock = Math.max(0, v.stock + Number(changeQty));

    await client.query('BEGIN');

    await client.query('UPDATE product_variants SET stock = $1 WHERE id = $2', [newStock, variantId]);

    await client.query(`
      INSERT INTO inventory_logs (id, product_id, variant_id, change_qty, reason, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
    `, [`inv-${Date.now()}`, v.product_id, variantId, Number(changeQty), reason || 'Manual Admin Adjustment']);

    await client.query('COMMIT');
    client.release();

    res.json({ message: 'Stock updated successfully', newStock });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('Error adjusting inventory stock:', err);
    res.status(500).json({ error: 'Failed to adjust stock' });
  }
});

// Admin Set Exact Stock Endpoint
app.post('/api/admin/inventory/set', authAdmin, async (req, res) => {
  const client = await pgDb.getClient();

  try {
    const { variantId, exactStock, reason } = req.body;
    if (exactStock === undefined || exactStock === null) {
      client.release();
      return res.status(400).json({ error: 'exactStock parameter is required.' });
    }

    const vRes = await client.query('SELECT * FROM product_variants WHERE id = $1 FOR UPDATE', [variantId]);
    if (vRes.rows.length === 0) {
      client.release();
      return res.status(404).json({ error: 'Variant not found' });
    }

    const v = vRes.rows[0];
    const prevStock = Number(v.stock);
    const newStock = Math.max(0, Number(exactStock));
    const changeQty = newStock - prevStock;

    await client.query('BEGIN');

    await client.query('UPDATE product_variants SET stock = $1 WHERE id = $2', [newStock, variantId]);

    const logReason = reason || `Admin set stock: ${prevStock} → ${newStock} (Exact Set)`;

    await client.query(`
      INSERT INTO inventory_logs (id, product_id, variant_id, change_qty, reason, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
    `, [`inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`, v.product_id, variantId, changeQty, logReason]);

    await client.query('COMMIT');
    client.release();

    res.json({ message: 'Stock set successfully', previousStock: prevStock, newStock });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    console.error('Error setting exact inventory stock:', err);
    res.status(500).json({ error: 'Failed to set stock' });
  }
});

// Admin Orders
app.get('/api/admin/orders', authAdmin, async (req, res) => {
  try {
    const ordRes = await pgDb.query('SELECT * FROM orders ORDER BY created_at DESC');
    const orders = ordRes.rows;

    const enriched = await Promise.all(orders.map(async o => {
      const itemsRes = await pgDb.query('SELECT * FROM order_items WHERE order_id = $1', [o.id]);
      return { ...o, items: itemsRes.rows };
    }));

    res.json(enriched);
  } catch (err) {
    console.error('Error fetching admin orders:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.put('/api/admin/orders/:id/status', authAdmin, async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const updRes = await pgDb.query(
      'UPDATE orders SET order_status = COALESCE($1, order_status), payment_status = COALESCE($2, payment_status) WHERE id = $3',
      [orderStatus, paymentStatus, req.params.id]
    );

    if (updRes.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order status updated successfully' });
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Admin Customers
app.get('/api/admin/customers', authAdmin, async (req, res) => {
  try {
    const custRes = await pgDb.query('SELECT * FROM customers ORDER BY created_at DESC');
    res.json(custRes.rows);
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// Admin Coupons CRUD
app.get('/api/admin/coupons', authAdmin, async (req, res) => {
  try {
    const cpnRes = await pgDb.query('SELECT * FROM coupons ORDER BY id ASC');
    res.json(cpnRes.rows);
  } catch (err) {
    console.error('Error fetching coupons:', err);
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
});

app.post('/api/admin/coupons', authAdmin, async (req, res) => {
  try {
    const c = req.body;
    const record = {
      id: `cpn-${Date.now()}`,
      code: c.code.toUpperCase(),
      discount_type: c.discountType || 'percent',
      discount_value: Number(c.discountValue) || 10,
      min_order_value: Number(c.minOrderValue) || 0,
      max_discount: Number(c.maxDiscount) || 1000,
      times_used: 0,
      is_active: true
    };

    const insRes = await pgDb.query(`
      INSERT INTO coupons (id, code, discount_type, discount_value, min_order_value, max_discount, times_used, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [record.id, record.code, record.discount_type, record.discount_value, record.min_order_value, record.max_discount, 0, true]);

    res.json(insRes.rows[0]);
  } catch (err) {
    console.error('Error creating coupon:', err);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

// Public Endpoint for Active Hero Banners ONLY (Independent & Fast)
app.get('/api/homepage/hero-banners', async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const result = await pgDb.query(`
      SELECT * FROM homepage_banners 
      WHERE is_active = TRUE AND (banner_type = 'hero' OR banner_type IS NULL)
      ORDER BY display_order ASC, created_at ASC, id ASC
    `);
    res.json({
      success: true,
      heroBanners: result.rows
    });
  } catch (err) {
    console.error('Error fetching public hero banners:', err);
    res.status(500).json({ success: false, heroBanners: [], error: 'Failed to fetch hero banners' });
  }
});

// Admin Homepage Banners CMS CRUD
app.get('/api/admin/homepage', authAdmin, async (req, res) => {
  try {
    const bRes = await pgDb.query('SELECT * FROM homepage_banners ORDER BY display_order ASC, created_at DESC, id ASC');
    res.json(bRes.rows);
  } catch (err) {
    console.error('Error fetching admin homepage banners:', err);
    res.status(500).json({ error: 'Failed to fetch homepage banners' });
  }
});

app.post('/api/admin/homepage', authAdmin, async (req, res) => {
  try {
    const b = req.body;
    if (!b.imageUrl || !b.imageUrl.trim()) {
      return res.status(400).json({ error: 'Banner image is required.' });
    }

    let finalOrder = Number(b.displayOrder);
    if (b.displayOrder === undefined || b.displayOrder === null || b.displayOrder === '' || isNaN(finalOrder)) {
      const maxOrderRes = await pgDb.query('SELECT COALESCE(MAX(display_order), 0) + 1 AS next_order FROM homepage_banners');
      finalOrder = Number(maxOrderRes.rows[0].next_order) || 1;
    }

    const bannerId = `banner-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const insRes = await pgDb.query(`
      INSERT INTO homepage_banners (id, title, subtitle, button_text, button_url, image_url, banner_type, display_order, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING *
    `, [
      bannerId,
      b.title && b.title.trim() ? b.title.trim() : null,
      b.subtitle && b.subtitle.trim() ? b.subtitle.trim() : null,
      b.buttonText && b.buttonText.trim() ? b.buttonText.trim() : null,
      b.buttonUrl && b.buttonUrl.trim() ? b.buttonUrl.trim() : null,
      b.imageUrl.trim(),
      b.bannerType || 'hero',
      finalOrder,
      b.isActive !== undefined ? Boolean(b.isActive) : true
    ]);
    res.json(insRes.rows[0]);
  } catch (err) {
    console.error('Error creating homepage banner:', err);
    res.status(500).json({ error: err.message || 'Failed to create banner' });
  }
});

app.put('/api/admin/homepage/:id', authAdmin, async (req, res) => {
  try {
    const b = req.body;
    const bannerId = req.params.id;

    const updRes = await pgDb.query(`
      UPDATE homepage_banners SET
        title = $1,
        subtitle = $2,
        button_text = $3,
        button_url = $4,
        image_url = COALESCE($5, image_url),
        banner_type = COALESCE($6, banner_type),
        display_order = COALESCE($7, display_order),
        is_active = COALESCE($8, is_active),
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `, [
      b.title !== undefined ? (b.title && b.title.trim() ? b.title.trim() : null) : null,
      b.subtitle !== undefined ? (b.subtitle && b.subtitle.trim() ? b.subtitle.trim() : null) : null,
      b.buttonText !== undefined ? (b.buttonText && b.buttonText.trim() ? b.buttonText.trim() : null) : null,
      b.buttonUrl !== undefined ? (b.buttonUrl && b.buttonUrl.trim() ? b.buttonUrl.trim() : null) : null,
      b.imageUrl || null,
      b.bannerType || null,
      b.displayOrder !== undefined ? Number(b.displayOrder) : null,
      b.isActive !== undefined ? Boolean(b.isActive) : null,
      bannerId
    ]);

    if (updRes.rowCount === 0) {
      return res.status(404).json({ error: 'Banner not found' });
    }

    res.json(updRes.rows[0]);
  } catch (err) {
    console.error('Error updating banner:', err);
    res.status(500).json({ error: err.message || 'Failed to update homepage banner' });
  }
});

app.delete('/api/admin/homepage/:id', authAdmin, async (req, res) => {
  try {
    const delRes = await pgDb.query('DELETE FROM homepage_banners WHERE id = $1', [req.params.id]);
    if (delRes.rowCount === 0) {
      return res.status(404).json({ error: 'Banner not found' });
    }
    res.json({ message: 'Homepage banner deleted successfully' });
  } catch (err) {
    console.error('Error deleting banner:', err);
    res.status(500).json({ error: 'Failed to delete homepage banner' });
  }
});

// Admin Settings
app.get('/api/admin/settings', authAdmin, async (req, res) => {
  try {
    const setRes = await pgDb.query('SELECT settings_json FROM store_settings WHERE key_name = $1', ['general']);
    res.json(setRes.rows.length > 0 ? setRes.rows[0].settings_json : {});
  } catch (err) {
    console.error('Error fetching settings:', err);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.put('/api/admin/settings', authAdmin, async (req, res) => {
  try {
    const settingsObj = req.body;
    await pgDb.query(`
      INSERT INTO store_settings (key_name, settings_json)
      VALUES ($1, $2)
      ON CONFLICT (key_name) DO UPDATE SET settings_json = EXCLUDED.settings_json
    `, ['general', settingsObj]);

    res.json({ message: 'Store settings updated successfully', settings: settingsObj });
  } catch (err) {
    console.error('Error updating settings:', err);
    res.status(500).json({ error: 'Failed to update store settings' });
  }
});

// File Upload Handler with Environment-Aware Storage (Cloudinary in Prod, Local Disk in Dev)
app.post('/api/admin/upload', authAdmin, (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message || 'File upload failed' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded.' });
    }

    try {
      const imageUrl = await uploadFileToStorage(req.file);
      res.json({
        success: true,
        imageUrl,
        url: imageUrl,
        filename: req.file.filename || req.file.originalname,
        message: 'Image uploaded successfully'
      });
    } catch (uploadErr) {
      console.error('Image upload error:', uploadErr);
      res.status(500).json({ error: 'Failed to process image upload' });
    }
  });
});

/* ==========================================================================
   CUSTOMER AUTHENTICATION & ACCOUNT APIS (PHASE 9)
   ========================================================================== */

// 1. Customer Register
app.post('/api/customer/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existRes = await pgDb.query('SELECT id FROM customers WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    if (existRes.rows.length > 0) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const customerId = `cust-${Date.now()}`;

    await pgDb.query(`
      INSERT INTO customers (id, name, email, password_hash, phone, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
    `, [customerId, name.trim(), email.trim(), passwordHash, phone || '']);

    const userObj = { id: customerId, name: name.trim(), email: email.trim(), phone: phone || '' };
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: userObj, message: 'Account registered successfully' });
  } catch (err) {
    console.error('Customer register error:', err);
    res.status(500).json({ error: 'Registration failed due to server error' });
  }
});

// 2. Customer Login
app.post('/api/customer/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const custRes = await pgDb.query('SELECT * FROM customers WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    if (custRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const customer = custRes.rows[0];
    if (!customer.password_hash) {
      const newHash = bcrypt.hashSync(password, 10);
      await pgDb.query('UPDATE customers SET password_hash = $1 WHERE id = $2', [newHash, customer.id]);
    } else {
      const match = bcrypt.compareSync(password, customer.password_hash);
      if (!match) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
    }

    const userObj = { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone };
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: userObj, message: 'Logged in successfully' });
  } catch (err) {
    console.error('Customer login error:', err);
    res.status(500).json({ error: 'Login failed due to server error' });
  }
});

// 3. Customer Profile Get & Update
app.get('/api/customer/me', authCustomer, async (req, res) => {
  try {
    const custRes = await pgDb.query('SELECT id, name, email, phone, created_at FROM customers WHERE id = $1', [req.customer.id]);
    if (custRes.rows.length === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json(custRes.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch customer profile' });
  }
});

app.put('/api/customer/profile', authCustomer, async (req, res) => {
  try {
    const { name, phone } = req.body;
    await pgDb.query('UPDATE customers SET name = $1, phone = $2 WHERE id = $3', [name, phone, req.customer.id]);
    res.json({ message: 'Profile updated successfully', user: { id: req.customer.id, name, email: req.customer.email, phone } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// 4. Customer Addresses CRUD
app.get('/api/customer/addresses', authCustomer, async (req, res) => {
  try {
    const addRes = await pgDb.query('SELECT * FROM customer_addresses WHERE customer_id = $1 ORDER BY is_default DESC, created_at DESC', [req.customer.id]);
    res.json(addRes.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

app.post('/api/customer/addresses', authCustomer, async (req, res) => {
  try {
    const a = req.body;
    const addrId = `addr-${Date.now()}`;
    if (a.is_default) {
      await pgDb.query('UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1', [req.customer.id]);
    }
    const insRes = await pgDb.query(`
      INSERT INTO customer_addresses (id, customer_id, full_name, phone, house, street, landmark, city, state, pincode, is_default, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      RETURNING *
    `, [
      addrId, req.customer.id, a.full_name || req.customer.name, a.phone || '',
      a.house || '', a.street || '', a.landmark || '', a.city || '', a.state || '', a.pincode || '', Boolean(a.is_default)
    ]);
    res.json(insRes.rows[0]);
  } catch (err) {
    console.error('Error adding address:', err);
    res.status(500).json({ error: 'Failed to add address' });
  }
});

app.delete('/api/customer/addresses/:id', authCustomer, async (req, res) => {
  try {
    await pgDb.query('DELETE FROM customer_addresses WHERE id = $1 AND customer_id = $2', [req.params.id, req.customer.id]);
    res.json({ message: 'Address deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

app.put('/api/customer/addresses/:id/default', authCustomer, async (req, res) => {
  try {
    await pgDb.query('UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1', [req.customer.id]);
    await pgDb.query('UPDATE customer_addresses SET is_default = TRUE WHERE id = $1 AND customer_id = $2', [req.params.id, req.customer.id]);
    res.json({ message: 'Default address updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to set default address' });
  }
});

// 5. Customer Orders & Order Details
app.get('/api/customer/orders', authCustomer, async (req, res) => {
  try {
    const ordRes = await pgDb.query(
      'SELECT * FROM orders WHERE customer_id = $1 OR LOWER(customer_email) = LOWER($2) ORDER BY created_at DESC',
      [req.customer.id, req.customer.email]
    );
    const orders = ordRes.rows;
    if (orders.length === 0) return res.json([]);

    const orderIds = orders.map(o => o.id);
    const itemsRes = await pgDb.query('SELECT * FROM order_items WHERE order_id = ANY($1)', [orderIds]);

    const itemMap = {};
    itemsRes.rows.forEach(item => {
      if (!itemMap[item.order_id]) itemMap[item.order_id] = [];
      itemMap[item.order_id].push(item);
    });

    const fullOrders = orders.map(o => ({
      ...o,
      items: itemMap[o.id] || []
    }));

    res.json(fullOrders);
  } catch (err) {
    console.error('Error fetching customer orders:', err);
    res.status(500).json({ error: 'Failed to fetch customer orders' });
  }
});

// 6. Customer Wishlist (PostgreSQL Backed & Data Isolated)
app.get('/api/customer/wishlist', authCustomer, async (req, res) => {
  try {
    const wishRes = await pgDb.query(`
      SELECT p.* FROM wishlists w
      JOIN products p ON w.product_id = p.id
      WHERE w.customer_id = $1
      ORDER BY w.created_at DESC
    `, [req.customer.id]);
    const formatted = await pgDb.formatPgProductsBatch(wishRes.rows);
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

app.post('/api/customer/wishlist', authCustomer, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required' });
    const wishId = `wish-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    await pgDb.query(`
      INSERT INTO wishlists (id, customer_id, product_id, created_at)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (customer_id, product_id) DO NOTHING
    `, [wishId, req.customer.id, productId]);
    res.json({ message: 'Added to wishlist' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
});

app.delete('/api/customer/wishlist/:productId', authCustomer, async (req, res) => {
  try {
    await pgDb.query('DELETE FROM wishlists WHERE customer_id = $1 AND product_id = $2', [req.customer.id, req.params.productId]);
    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from wishlist' });
  }
});

// 7. Stock Notifications (Notify Me When Available)
app.post('/api/notifications/request', async (req, res) => {
  try {
    const { productId, productName, variantSize, contactInfo } = req.body;
    if (!productId || !variantSize || !contactInfo) {
      return res.status(400).json({ error: 'productId, variantSize, and contactInfo are required' });
    }

    const notifId = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    await pgDb.query(`
      INSERT INTO stock_notifications (id, product_id, product_name, variant_size, contact_info, status, created_at)
      VALUES ($1, $2, $3, $4, $5, 'active', NOW())
      ON CONFLICT (product_id, variant_size, contact_info) DO NOTHING
    `, [notifId, productId, productName || productId, variantSize, contactInfo.trim()]);

    res.json({ message: 'Stock notification request saved successfully! We will notify you as soon as stock arrives.' });
  } catch (err) {
    console.error('Stock notification error:', err);
    res.status(500).json({ error: 'Failed to record stock notification' });
  }
});

app.get('/api/admin/notifications', authAdmin, async (req, res) => {
  try {
    const notifRes = await pgDb.query('SELECT * FROM stock_notifications ORDER BY created_at DESC');
    res.json(notifRes.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stock notifications' });
  }
});

// 8. Reviews Submission & Admin Moderation
app.post('/api/reviews', async (req, res) => {
  try {
    const { productId, rating, reviewText, customerName, city } = req.body;
    if (!productId || !rating || !reviewText || !customerName) {
      return res.status(400).json({ error: 'Required review fields are missing.' });
    }
    const revId = `rev-${Date.now()}`;
    await pgDb.query(`
      INSERT INTO reviews (id, product_id, customer_name, city, rating, review_text, is_approved, is_featured, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, TRUE, TRUE, NOW())
    `, [revId, productId, customerName.trim(), city || 'India', Number(rating), reviewText.trim()]);

    res.json({ message: 'Review submitted successfully!' });
  } catch (err) {
    console.error('Review submit error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

app.get('/api/admin/reviews', authAdmin, async (req, res) => {
  try {
    const revRes = await pgDb.query('SELECT * FROM reviews ORDER BY created_at DESC');
    res.json(revRes.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

/* ==========================================================================
   STARTUP VALIDATION & SERVER LAUNCH
   ========================================================================== */
async function startServer() {
  try {
    console.log('1. Validating PostgreSQL Database Readiness...');
    await pgDb.testConnection();

    const tableCheck = await pgDb.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    console.log(`✓ PostgreSQL Connected. Live database "${process.env.DATABASE_NAME || 'vanya_store'}" contains ${tableCheck.rows.length} tables.`);

    app.listen(PORT, () => {
      console.log(`✓ VANYA Express REST API Server running on port ${PORT} [POSTGRESQL BACKEND ACTIVE]`);
    });
  } catch (err) {
    console.error('❌ CRITICAL: Failed to connect to PostgreSQL database pool on startup.');
    console.error('   Server initialization halted to prevent invalid fallback state.');
    process.exit(1);
  }
}

if (process.env.VERCEL !== '1') {
  startServer();
}

export default app;
