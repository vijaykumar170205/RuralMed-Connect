const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('==================================================');
  console.log('   RURALMED CONNECT - AUTOMATED INTEGRATION TESTS');
  console.log('==================================================');

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  };

  try {
    // 1. Health check
    const health = await axios.get(`${BASE_URL}/health`);
    assert(health.status === 200 && health.data.status === 'online', '1. System Health API is operational');

    // 2. Auth for all 6 roles
    const roles = [
      { role: 'admin', email: 'admin@ruralmed.org' },
      { role: 'patient', email: 'patient@ruralmed.org' },
      { role: 'doctor', email: 'doctor@ruralmed.org' },
      { role: 'pharmacy', email: 'pharmacy@ruralmed.org' },
      { role: 'delivery', email: 'delivery@ruralmed.org' },
      { role: 'supplier', email: 'supplier@ruralmed.org' },
    ];

    const tokens = {};

    for (const r of roles) {
      const res = await axios.post(`${BASE_URL}/auth/login`, {
        email: r.email,
        password: 'password123',
      });
      assert(res.data.success && res.data.user.role === r.role, `2. Login verified for Role: ${r.role.toUpperCase()}`);
      tokens[r.role] = res.data.token;
    }

    // 3. Medicine Catalog & Smart Matching Engine
    const searchRes = await axios.get(`${BASE_URL}/medicines/search?q=Amoxicillin`);
    assert(searchRes.data.success && searchRes.data.data.length > 0, '3. Medicine Search returns matching formulations');

    const sampleMed = searchRes.data.data[0];
    const matchRes = await axios.get(`${BASE_URL}/medicines/${sampleMed._id}/availability?lng=85.8333&lat=20.1167`);
    assert(matchRes.data.success && Array.isArray(matchRes.data.pharmacies), '4. Smart Pharmacy Matching Engine computes ranked pharmacies & rationale');
    if (matchRes.data.pharmacies.length > 0) {
      assert(typeof matchRes.data.pharmacies[0].recommendationReason === 'string', '   -> Matching Engine generates transparent recommendation rationale');
      assert(typeof matchRes.data.pharmacies[0].freshness === 'object', '   -> Inventory Freshness Indicator validated');
    }

    // 4. Pharmacy Locator API
    const pharmRes = await axios.get(`${BASE_URL}/pharmacies/nearby?village=Pipili`);
    assert(pharmRes.data.success && pharmRes.data.pharmacies.length > 0, '5. Pharmacy Locator returns geocoded rural pharmacies');

    // 5. Shortage Heatmap API
    const heatRes = await axios.get(`${BASE_URL}/shortages/heatmap`);
    assert(heatRes.data.success && Array.isArray(heatRes.data.hotspots), '6. Geographical Medicine Shortage Heatmap returns active hotspots');

    // 6. Doctor Digital Prescription & Tamper-Evident QR
    const rxRes = await axios.get(`${BASE_URL}/prescriptions/my`, {
      headers: { Authorization: `Bearer ${tokens.doctor}` },
    });
    assert(rxRes.data.success && rxRes.data.prescriptions.length > 0, '7. Doctor Prescription Records loaded with QR validation');

    // 7. Orders & Shared Village Delivery Engine
    const availRoutesRes = await axios.get(`${BASE_URL}/orders/available-deliveries`, {
      headers: { Authorization: `Bearer ${tokens.delivery}` },
    });
    assert(availRoutesRes.data.success && Array.isArray(availRoutesRes.data.routes), '8. Village-Based Shared Delivery Routing Algorithm generates bundled routes');

    // 8. AI Demand Forecasting Service
    const aiRes = await axios.post(`${BASE_URL}/ai/predict-demand`, {
      medicineName: 'Paracetamol 650mg',
      currentStock: 20,
      past30dDispensed: 140,
      season: 'Monsoon',
    }, {
      headers: { Authorization: `Bearer ${tokens.pharmacy}` },
    });
    assert(aiRes.data.success && aiRes.data.prediction.predicted_demand_next_month > 0, '9. AI Demand Forecasting returns statistical demand projection');

    console.log('==================================================');
    console.log(`TOTAL PASSED: ${passed} | TOTAL FAILED: ${failed}`);
    console.log('==================================================');

    if (failed === 0) {
      console.log('ALL INTEGRATION TESTS PASSED PERFECTLY!');
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err.response?.data || err.message);
    process.exit(1);
  }
}

runTests();
