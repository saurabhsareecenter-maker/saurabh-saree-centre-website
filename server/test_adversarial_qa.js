async function runAdversarialQATests() {
  console.log('====================================================================');
  console.log('--- ADVERSARIAL QA & BREAK-TEST SUITE — SAURABH SAREE CENTER ---');
  console.log('====================================================================\n');

  let bugsFound = [];

  // Helper to log test result
  const logTest = (name, passed, details = '') => {
    console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name}${details ? ` - ${details}` : ''}`);
    if (!passed) {
      bugsFound.push({ name, details });
    }
  };

  // 1. NON-EXISTENT PRODUCT SLUG
  try {
    const res = await fetch('http://localhost:5000/api/products/invalid-slug-xyz-999');
    logTest('1. Non-existent Product Slug Handling', res.status === 404, `Status: ${res.status}`);
  } catch (e) {
    logTest('1. Non-existent Product Slug Handling', false, e.message);
  }

  // 2. EMPTY CART ORDER SUBMISSION ATTACK
  try {
    const res = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer: { fullName: 'Attacker' }, items: [] })
    });
    logTest('2. Empty Cart Order Submission Attack', res.status === 400, `Status: ${res.status}`);
  } catch (e) {
    logTest('2. Empty Cart Order Submission Attack', false, e.message);
  }

  // 3. INVALID / INCOMPLETE CUSTOMER DETAILS ATTACK
  try {
    const res = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: { fullName: '', email: 'bademail', phone: '' },
        items: [{ product_id: 'dup-02', selectedSize: 'Free Size', quantity: 1 }]
      })
    });
    logTest('3. Incomplete Customer Details Attack', res.status === 400 || res.status === 422, `Status: ${res.status}`);
  } catch (e) {
    logTest('3. Incomplete Customer Details Attack', false, e.message);
  }

  // 4. INVALID / ZERO / NEGATIVE ITEM QUANTITY ATTACK
  try {
    const res = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: { fullName: 'Attacker', email: 'att@test.com', phone: '9999999999', house: 'H1', street: 'S1', city: 'C1', state: 'S1', pincode: '110001' },
        items: [{ product_id: 'dup-02', selectedSize: 'Free Size', quantity: -5 }]
      })
    });
    logTest('4. Negative Quantity Order Submission Attack', res.status === 400, `Status: ${res.status}`);
  } catch (e) {
    logTest('4. Negative Quantity Order Submission Attack', false, e.message);
  }

  // 5. UNAUTHORIZED ADMIN ACCESS ATTACK
  try {
    const resNoToken = await fetch('http://localhost:5000/api/admin/orders');
    const resBadToken = await fetch('http://localhost:5000/api/admin/orders', {
      headers: { 'Authorization': 'Bearer invalid_fake_token_123' }
    });
    logTest('5. Unauthorized Admin Access Protection', resNoToken.status === 401 && resBadToken.status === 403, `NoToken: ${resNoToken.status}, BadToken: ${resBadToken.status}`);
  } catch (e) {
    logTest('5. Unauthorized Admin Access Protection', false, e.message);
  }

  // 6. SQL INJECTION IN SEARCH API
  try {
    const resSql = await fetch("http://localhost:5000/api/products?search=' OR '1'='1");
    const dataSql = await resSql.json();
    logTest('6. SQL Injection Sanitization on Search Endpoint', Array.isArray(dataSql), `Returned ${dataSql.length} items without syntax crash`);
  } catch (e) {
    logTest('6. SQL Injection Sanitization on Search Endpoint', false, e.message);
  }

  // 7. DUPLICATE EMAIL REGISTRATION ATTACK
  try {
    const regPayload = { name: 'Dup User', email: 'duplicate_test_account@example.com', phone: '9876543210', password: 'Password123' };
    await fetch('http://localhost:5000/api/customer/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(regPayload) });
    const regRes2 = await fetch('http://localhost:5000/api/customer/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(regPayload) });
    logTest('7. Duplicate Email Registration Rejection', regRes2.status === 400 || regRes2.status === 409, `Second registration status: ${regRes2.status}`);
  } catch (e) {
    logTest('7. Duplicate Email Registration Rejection', false, e.message);
  }

  // 8. MULTI-CONCURRENT CONCURRENCY RACE CONDITION ATTACK
  try {
    const loginRes = await fetch('http://localhost:5000/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@vanya.in', password: 'admin123' })
    });
    const { token } = await loginRes.json();

    const invRes = await fetch('http://localhost:5000/api/admin/inventory', { headers: { 'Authorization': `Bearer ${token}` } });
    const invData = await invRes.json();
    const targetProduct = invData.products[0];
    const targetVariant = invData.variants.find(v => v.product_id === targetProduct.id);

    // Set stock = 1
    await fetch('http://localhost:5000/api/admin/inventory/set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ variantId: targetVariant.id, exactStock: 1, reason: 'Race attack stock 1' })
    });

    // Launch 10 parallel simultaneous orders
    const raceRequests = Array.from({ length: 10 }).map((_, idx) =>
      fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { fullName: `Race Attacker ${idx}`, email: `race${idx}.${Date.now()}@test.com`, phone: '9876543210', house: 'H1', street: 'S1', city: 'C1', state: 'S1', pincode: '110001' },
          items: [{ cartItemId: `race-${idx}`, product_id: targetProduct.id, product_name: targetProduct.name, selectedSize: targetVariant.size, variant_size: targetVariant.size, unit_price: 1999, quantity: 1, total_price: 1999 }],
          paymentMethod: 'upi', shippingMethod: 'standard', totalAmount: 1999
        })
      })
    );

    const raceResponses = await Promise.all(raceRequests);
    const successCount = raceResponses.filter(r => r.ok).length;
    const blockedCount = raceResponses.filter(r => r.status === 409).length;

    // Check final stock
    const invAfter = await (await fetch('http://localhost:5000/api/admin/inventory', { headers: { 'Authorization': `Bearer ${token}` } })).json();
    const varAfter = invAfter.variants.find(v => v.id === targetVariant.id);

    logTest(
      '8. Multi-Concurrent Concurrency & Overselling Attack',
      successCount === 1 && blockedCount === 9 && varAfter.stock === 0,
      `Success: ${successCount}, Blocked (409): ${blockedCount}, Final Stock: ${varAfter.stock}`
    );

    // Restore stock = 10
    await fetch('http://localhost:5000/api/admin/inventory/set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ variantId: targetVariant.id, exactStock: 10, reason: 'Restore stock 10' })
    });

  } catch (e) {
    logTest('8. Multi-Concurrent Concurrency & Overselling Attack', false, e.message);
  }

  console.log('\n====================================================================');
  console.log(`✓ ADVERSARIAL QA FINISHED. Bugs Found: ${bugsFound.length}`);
  console.log('====================================================================');
}

runAdversarialQATests().catch(err => {
  console.error('Adversarial QA error:', err);
  process.exit(1);
});
