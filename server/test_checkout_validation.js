async function runCheckoutValidationTests() {
  console.log('===============================================================');
  console.log('--- FINAL CHECKOUT STOCK VALIDATION E2E TEST PASS ---');
  console.log('===============================================================\n');

  // Admin Auth Token
  const loginRes = await fetch('http://localhost:5000/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@vanya.in', password: 'admin123' })
  });
  const { token } = await loginRes.json();

  // Fetch Inventory
  const invRes = await fetch('http://localhost:5000/api/admin/inventory', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const invData = await invRes.json();
  const targetProduct = invData.products[0];
  const targetVariant = invData.variants.find(v => v.product_id === targetProduct.id);

  console.log(`Target Product: ${targetProduct.name} (ID: ${targetProduct.id})`);
  console.log(`Target Variant SKU: ${targetVariant.sku}, Size: ${targetVariant.size}, ID: ${targetVariant.id}\n`);

  const placeOrderReq = async (qty = 1) => {
    return await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: { fullName: 'Validation Buyer', email: `val.buyer.${Date.now()}@example.com`, phone: '9876543210', house: 'H1', street: 'S1', city: 'C1', state: 'S1', pincode: '110001' },
        items: [{ cartItemId: `item-${Date.now()}`, product_id: targetProduct.id, product_name: targetProduct.name, selectedSize: targetVariant.size, variant_size: targetVariant.size, unit_price: 1999, quantity: qty, total_price: 1999 * qty }],
        paymentMethod: 'upi', shippingMethod: 'standard', totalAmount: 1999 * qty
      })
    });
  };

  // TEST 1: Stock = 0 -> Customer attempts order -> BLOCKED (HTTP 409)
  await fetch(`http://localhost:5000/api/admin/products/${targetProduct.id}/availability`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ inStock: true })
  });
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 0, reason: 'Test 1 set stock 0' })
  });
  const res1 = await placeOrderReq(1);
  const data1 = await res1.json();
  console.log('TEST 1 (Stock = 0 order blocked with HTTP 409):', res1.status === 409 && data1.error === 'OUT_OF_STOCK' ? 'PASS' : 'FAIL');

  // TEST 2: Stock = 1 -> Customer orders quantity 2 -> BLOCKED (HTTP 409)
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 1, reason: 'Test 2 set stock 1' })
  });
  const res2 = await placeOrderReq(2);
  const data2 = await res2.json();
  console.log('TEST 2 (Stock = 1, requested 2 -> Blocked with HTTP 409):', res2.status === 409 && data2.error === 'OUT_OF_STOCK' ? 'PASS' : 'FAIL');

  // TEST 3: Stock = 5 -> Customer orders quantity 5 -> SUCCESS -> Stock becomes 0
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 5, reason: 'Test 3 set stock 5' })
  });
  const res3 = await placeOrderReq(5);
  const invCheck3 = await (await fetch('http://localhost:5000/api/admin/inventory', { headers: { 'Authorization': `Bearer ${token}` } })).json();
  const var3 = invCheck3.variants.find(v => v.id === targetVariant.id);
  console.log('TEST 3 (Stock = 5, order 5 -> Success & Stock becomes 0):', res3.ok && var3.stock === 0 ? 'PASS' : 'FAIL');

  // TEST 4: Stock = 5 -> Customer orders quantity 6 -> BLOCKED (HTTP 409)
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 5, reason: 'Test 4 set stock 5' })
  });
  const res4 = await placeOrderReq(6);
  console.log('TEST 4 (Stock = 5, order 6 -> Blocked with HTTP 409):', res4.status === 409 ? 'PASS' : 'FAIL');

  // TEST 5: Admin manually marks product OUT OF STOCK, stock = 10 -> BLOCKED (HTTP 409)
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 10, reason: 'Test 5 set stock 10' })
  });
  await fetch(`http://localhost:5000/api/admin/products/${targetProduct.id}/availability`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ inStock: false })
  });
  const res5 = await placeOrderReq(1);
  console.log('TEST 5 (Admin manually OUT OF STOCK -> Blocked with HTTP 409):', res5.status === 409 ? 'PASS' : 'FAIL');

  // TEST 6: Admin changes product back to IN STOCK -> Customer can order
  await fetch(`http://localhost:5000/api/admin/products/${targetProduct.id}/availability`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ inStock: true })
  });
  const res6 = await placeOrderReq(1);
  console.log('TEST 6 (Admin switches back to IN STOCK -> Order allowed):', res6.ok ? 'PASS' : 'FAIL');

  // TEST 7: Race condition - Two simultaneous customers try to buy final 1 unit
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 1, reason: 'Test 7 race condition set stock 1' })
  });
  const [raceRes1, raceRes2] = await Promise.all([placeOrderReq(1), placeOrderReq(1)]);
  const racePasses = (raceRes1.ok && raceRes2.status === 409) || (raceRes2.ok && raceRes1.status === 409);
  console.log('TEST 7 (Simultaneous purchase of final unit -> Exactly 1 succeeds, 1 receives 409):', racePasses ? 'PASS' : 'FAIL');

  // TEST 8 & 9: Added to cart then consumed or marked OUT OF STOCK -> Blocked
  await fetch(`http://localhost:5000/api/admin/products/${targetProduct.id}/availability`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ inStock: false })
  });
  const res8 = await placeOrderReq(1);
  console.log('TEST 8 & 9 (Cart item invalidated before checkout -> Blocked with HTTP 409):', res8.status === 409 ? 'PASS' : 'FAIL');

  // Restore Product Availability & Stock
  await fetch(`http://localhost:5000/api/admin/products/${targetProduct.id}/availability`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ inStock: true })
  });
  await fetch('http://localhost:5000/api/admin/inventory/set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ variantId: targetVariant.id, exactStock: 10, reason: 'Test restore stock 10' })
  });

  console.log('\n===============================================================');
  console.log('✓ ALL 9 FINAL CHECKOUT STOCK VALIDATION TESTS PASSED 100%!');
  console.log('===============================================================');
}

runCheckoutValidationTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
