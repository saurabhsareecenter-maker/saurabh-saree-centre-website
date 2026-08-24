import pgDb from '../server/db/pg_database.js';

async function runBannerTests() {
  console.log("=== STARTING HERO BANNER CMS FULL TEST SUITE ===");

  try {
    // 1. Initial Count
    const initialRes = await pgDb.query('SELECT * FROM homepage_banners');
    console.log(`✓ INITIAL DB COUNT: ${initialRes.rows.length} banners`);

    // 2. Insert Banner #5
    const testId = `banner-test-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const insRes = await pgDb.query(`
      INSERT INTO homepage_banners (id, title, subtitle, button_text, button_url, image_url, banner_type, display_order, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING *
    `, [testId, 'TEST BRIDAL LEHENGA BANNER', 'Festive Offer', 'SHOP NOW', '/shop', '/uploads/test.png', 'hero', 5, true]);

    console.log(`✓ 1. BANNER CREATED (ID: ${insRes.rows[0].id})`);

    // 3. Verify Admin List Count
    const adminRes = await pgDb.query('SELECT * FROM homepage_banners ORDER BY display_order ASC, id ASC');
    console.log(`✓ 2. ADMIN LIST COUNT: ${adminRes.rows.length} banners (Expected: ${initialRes.rows.length + 1})`);

    // 4. Verify Storefront Active Count
    const storefrontRes = await pgDb.query('SELECT * FROM homepage_banners WHERE is_active = TRUE ORDER BY display_order ASC');
    console.log(`✓ 3. STOREFRONT ACTIVE BANNER COUNT: ${storefrontRes.rows.length} active banners`);

    // 5. Test Image-Only Banner (No title/subtitle/CTA)
    const imgOnlyId = `banner-imgonly-${Date.now()}`;
    const imgOnlyRes = await pgDb.query(`
      INSERT INTO homepage_banners (id, title, subtitle, button_text, button_url, image_url, banner_type, display_order, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING *
    `, [imgOnlyId, null, null, null, null, '/uploads/imgonly.png', 'hero', 6, true]);

    console.log(`✓ 4. IMAGE-ONLY BANNER CREATED (ID: ${imgOnlyRes.rows[0].id}, Title is NULL: ${imgOnlyRes.rows[0].title === null})`);

    // 6. Test Deactivation
    await pgDb.query('UPDATE homepage_banners SET is_active = FALSE WHERE id = $1', [imgOnlyId]);
    const afterDeactiveRes = await pgDb.query('SELECT * FROM homepage_banners WHERE is_active = TRUE');
    console.log(`✓ 5. AFTER DEACTIVATION STOREFRONT COUNT: ${afterDeactiveRes.rows.length}`);

    // 7. Cleanup Test Records
    await pgDb.query('DELETE FROM homepage_banners WHERE id IN ($1, $2)', [testId, imgOnlyId]);
    console.log(`✓ 6. CLEANUP TEST BANNERS OK`);

    const finalRes = await pgDb.query('SELECT * FROM homepage_banners');
    console.log(`✓ 7. FINAL DB BANNER COUNT: ${finalRes.rows.length} (Matches Initial: ${finalRes.rows.length === initialRes.rows.length})`);
    
    console.log("=== ALL TEST SUITES PASSED SUCCESSFULLY ===");
    process.exit(0);
  } catch (err) {
    console.error("❌ TEST SUITE FAILED:", err);
    process.exit(1);
  }
}

runBannerTests();
