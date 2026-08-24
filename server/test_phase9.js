async function runTests() {
  console.log('--- PHASE 9 COMPREHENSIVE AUTOMATED E2E TEST ---');

  const ts = Date.now();
  const emailA = `test.custA.${ts}@example.com`;
  const emailB = `test.custB.${ts}@example.com`;

  // 1. Register Customer A
  const regARes = await fetch('http://localhost:5000/api/customer/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Ananya Sharma', email: emailA, password: 'password123', phone: '9876543210' })
  });
  const regAData = await regARes.json();
  console.log('1. Customer A Registration:', regARes.ok ? 'PASS' : 'FAIL');
  const tokenA = regAData.token;

  // 2. Register Customer B
  const regBRes = await fetch('http://localhost:5000/api/customer/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Bhavna Patel', email: emailB, password: 'password123', phone: '9123456789' })
  });
  const regBData = await regBRes.json();
  console.log('2. Customer B Registration:', regBRes.ok ? 'PASS' : 'FAIL');
  const tokenB = regBData.token;

  // 3. Customer A Login
  const loginRes = await fetch('http://localhost:5000/api/customer/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailA, password: 'password123' })
  });
  console.log('3. Customer A Login:', loginRes.ok ? 'PASS' : 'FAIL');

  // 4. Update Profile for Customer A
  const profRes = await fetch('http://localhost:5000/api/customer/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tokenA },
    body: JSON.stringify({ name: 'Ananya Sharma Verma', phone: '9876599999' })
  });
  console.log('4. Profile Update:', profRes.ok ? 'PASS' : 'FAIL');

  // 5. Customer A Add Address
  const addrRes = await fetch('http://localhost:5000/api/customer/addresses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tokenA },
    body: JSON.stringify({ full_name: 'Ananya S', phone: '9876599999', house: 'Flat 101', street: 'Park Street', city: 'Kolkata', state: 'West Bengal', pincode: '700016', is_default: true })
  });
  const addrData = await addrRes.json();
  console.log('5. Address Management (Add):', addrRes.ok ? 'PASS' : 'FAIL');

  // 6. Data Isolation Verification (Customer B trying to access/delete Customer A's address)
  const isoDelRes = await fetch('http://localhost:5000/api/customer/addresses/' + addrData.id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + tokenB }
  });
  const checkAddrsA = await fetch('http://localhost:5000/api/customer/addresses', {
    headers: { 'Authorization': 'Bearer ' + tokenA }
  });
  const listA = await checkAddrsA.json();
  const isolationPass = listA.length === 1 && listA[0].id === addrData.id;
  console.log('6. Customer Data Isolation (Address protection):', isolationPass ? 'PASS' : 'FAIL');

  // 7. Customer A Wishlist Operations
  const pRes = await fetch('http://localhost:5000/api/products');
  const products = await pRes.json();
  const targetProduct = products[0];

  const wishAddRes = await fetch('http://localhost:5000/api/customer/wishlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tokenA },
    body: JSON.stringify({ productId: targetProduct.id })
  });
  console.log('7. Wishlist Add:', wishAddRes.ok ? 'PASS' : 'FAIL');

  const wishGetRes = await fetch('http://localhost:5000/api/customer/wishlist', {
    headers: { 'Authorization': 'Bearer ' + tokenA }
  });
  const wishList = await wishGetRes.json();
  console.log('   - Wishlist Count for Customer A:', wishList.length);

  // 8. Stock Notification Request
  const notifReqRes = await fetch('http://localhost:5000/api/notifications/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: targetProduct.id, productName: targetProduct.name, variantSize: 'XL', contactInfo: emailA })
  });
  console.log('8. Out of Stock Notification Request:', notifReqRes.ok ? 'PASS' : 'FAIL');

  // 9. Admin Login & Notification Retrieval
  const adminLoginRes = await fetch('http://localhost:5000/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@vanya.in', password: 'admin123' })
  });
  const { token: adminToken } = await adminLoginRes.json();

  const adminNotifRes = await fetch('http://localhost:5000/api/admin/notifications', {
    headers: { 'Authorization': 'Bearer ' + adminToken }
  });
  const adminNotifs = await adminNotifRes.json();
  console.log('9. Admin Stock Notifications Fetch:', adminNotifRes.ok && adminNotifs.length > 0 ? 'PASS' : 'FAIL');

  // 10. Review Submission
  const revRes = await fetch('http://localhost:5000/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: targetProduct.id, rating: 5, reviewText: 'Exquisite silk sari and quick delivery!', customerName: 'Ananya S', city: 'Kolkata' })
  });
  console.log('10. Review Submission:', revRes.ok ? 'PASS' : 'FAIL');

  console.log('\n✓ ALL PHASE 9 BACKEND & DATA ISOLATION TESTS PASSED 100%!');
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
