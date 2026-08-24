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

  console.log('1. Setting up PostgreSQL reviews table columns...');

  await client.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id VARCHAR(100) PRIMARY KEY,
      product_id VARCHAR(100),
      customer_name VARCHAR(255) NOT NULL,
      customer_image TEXT,
      location VARCHAR(100),
      rating NUMERIC(3, 2) NOT NULL DEFAULT 5,
      review_text TEXT NOT NULL,
      verified_buyer BOOLEAN DEFAULT TRUE,
      review_date VARCHAR(100),
      customer_photo TEXT,
      customer_video TEXT,
      status VARCHAR(50) DEFAULT 'published',
      is_featured BOOLEAN DEFAULT TRUE,
      display_on_homepage BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ensure all columns exist via ALTER TABLE IF NOT EXISTS
  const alterQueries = [
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS customer_image TEXT;`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS location VARCHAR(100);`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS verified_buyer BOOLEAN DEFAULT TRUE;`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS review_date VARCHAR(100);`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS customer_photo TEXT;`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS customer_video TEXT;`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'published';`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT TRUE;`,
    `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS display_on_homepage BOOLEAN DEFAULT TRUE;`
  ];

  for (const q of alterQueries) {
    await client.query(q);
  }

  console.log('2. Migrating initial customer reviews into PostgreSQL database...');

  const initialReviews = [
    {
      id: 'rev-001',
      customer_name: 'Ananya Sharma',
      customer_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      location: 'Delhi',
      rating: 5,
      review_text: 'The Kanjivaram silk saree I ordered for my sister’s wedding was absolute perfection! The zari work is incredibly authentic and rich. Arrived within 3 days in luxury packaging.',
      verified_buyer: true,
      review_date: '12 Aug 2026',
      customer_photo: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600&auto=format&fit=crop',
      customer_video: null,
      status: 'published',
      is_featured: true,
      display_on_homepage: true
    },
    {
      id: 'rev-002',
      customer_name: 'Priyanka Roy',
      customer_image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop',
      location: 'Kolkata',
      rating: 5,
      review_text: 'Lucknowi Chikankari kurti quality is unmatched! Pure georgette with intricate hand embroidery. Highly recommend Saurabh Saree Center for genuine Indian handlooms.',
      verified_buyer: true,
      review_date: '08 Aug 2026',
      customer_photo: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=600&auto=format&fit=crop',
      customer_video: null,
      status: 'published',
      is_featured: true,
      display_on_homepage: true
    },
    {
      id: 'rev-003',
      customer_name: 'Meera Patel',
      customer_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop',
      location: 'Ahmedabad',
      rating: 5,
      review_text: 'Ordered a Velvet Anarkali suit. The fit according to the size guide was 100% spot on! Very polite helpline support on WhatsApp as well.',
      verified_buyer: true,
      review_date: '02 Aug 2026',
      customer_photo: null,
      customer_video: null,
      status: 'published',
      is_featured: true,
      display_on_homepage: true
    },
    {
      id: 'rev-004',
      customer_name: 'Dr. Kavita Reddy',
      customer_image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop',
      location: 'Hyderabad',
      rating: 5,
      review_text: 'Top quality pure organza saree! Lightweight, elegant border, and royal look. Will definitely shop again for upcoming festivals.',
      verified_buyer: true,
      review_date: '28 Jul 2026',
      customer_photo: null,
      customer_video: null,
      status: 'published',
      is_featured: true,
      display_on_homepage: true
    }
  ];

  for (const r of initialReviews) {
    await client.query(`
      INSERT INTO reviews (
        id, customer_name, customer_image, location, rating, review_text,
        verified_buyer, review_date, customer_photo, customer_video,
        status, is_featured, display_on_homepage
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (id) DO UPDATE SET
        customer_name = EXCLUDED.customer_name,
        customer_image = EXCLUDED.customer_image,
        location = EXCLUDED.location,
        rating = EXCLUDED.rating,
        review_text = EXCLUDED.review_text,
        verified_buyer = EXCLUDED.verified_buyer,
        review_date = EXCLUDED.review_date,
        customer_photo = EXCLUDED.customer_photo,
        customer_video = EXCLUDED.customer_video,
        status = EXCLUDED.status,
        is_featured = EXCLUDED.is_featured,
        display_on_homepage = EXCLUDED.display_on_homepage;
    `, [
      r.id, r.customer_name, r.customer_image, r.location, r.rating, r.review_text,
      r.verified_buyer, r.review_date, r.customer_photo, r.customer_video,
      r.status, r.is_featured, r.display_on_homepage
    ]);
  }

  console.log('✓ Successfully set up dynamic reviews schema and seeded initial customer reviews into PostgreSQL!');
  await client.end();
}

run().catch(err => {
  console.error('Error setting up reviews schema:', err);
  process.exit(1);
});
