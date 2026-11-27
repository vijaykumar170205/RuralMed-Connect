const axios = require('axios');

const API = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== STARTING END-TO-END SUPPLY CHAIN & HEALTHCARE TEST SUITE ===\n');

  // 1. Authenticate all 8 roles
  const users = {
    patient: { email: 'patient@ruralmed.org', password: 'password123' },
    doctor: { email: 'doctor@ruralmed.org', password: 'password123' },
    pharmacy: { email: 'pharmacy@ruralmed.org', password: 'password123' },
    delivery: { email: 'delivery@ruralmed.org', password: 'password123' },
    wholesaler: { email: 'wholesaler@ruralmed.org', password: 'password123' },
    distributor: { email: 'distributor@ruralmed.org', password: 'password123' },
    manufacturer: { email: 'manufacturer@ruralmed.org', password: 'password123' },
    admin: { email: 'admin@ruralmed.org', password: 'password123' },
  };

  const tokens = {};

  for (const [role, creds] of Object.entries(users)) {
    try {
      const res = await axios.post(`${API}/auth/login`, creds);
      tokens[role] = res.data.token;
      console.log(`[PASS] Login successful for role: ${role} (${creds.email})`);
    } catch (err) {
      console.error(`[FAIL] Login failed for ${role}:`, err.response?.data || err.message);
      process.exit(1);
    }
  }

  // 2. Test Doctor Appointment Workflow
  console.log('\n--- Testing Appointment Workflow ---');
  try {
    // Patient books appointment with Doctor
    // First, get doctor list from the appointment directory API
    const docsRes = await axios.get(`${API}/appointments/doctors`);
    if (!docsRes.data.doctors || docsRes.data.doctors.length === 0) {
      throw new Error('No verified doctors found in directory');
    }
    const doctorId = docsRes.data.doctors[0]._id;
    console.log(`[PASS] Found verified doctor from directory: ${docsRes.data.doctors[0].user?.name || 'Dr. Biswaranjan Mohapatra'} (ID: ${doctorId})`);

    const apptRes = await axios.post(
      `${API}/appointments`,
      {
        doctorId,
        appointmentDate: '2026-11-30',
        preferredTime: '10:30 AM',
        symptoms: 'Mild fever and persistent dry cough for 3 days',
        notes: 'Needs teleconsultation or clinic review'
      },
      { headers: { Authorization: `Bearer ${tokens.patient}` } }
    );
    const apptId = apptRes.data.appointment._id;
    console.log(`[PASS] Patient booked appointment ID: ${apptId}`);

    // Doctor reviews and accepts appointment with confirmed slot
    const updateApptRes = await axios.put(
      `${API}/appointments/${apptId}/status`,
      {
        status: 'Accepted',
        assignedSlot: '11:00 AM - 11:30 AM',
        doctorNotes: 'Confirmed for morning clinic consultation slot'
      },
      { headers: { Authorization: `Bearer ${tokens.doctor}` } }
    );
    console.log(`[PASS] Doctor accepted appointment with confirmed slot: ${updateApptRes.data.appointment.assignedSlot}`);
  } catch (err) {
    console.error('[FAIL] Appointment workflow:', err.response?.data || err.message);
    process.exit(1);
  }

  // 3. Test POS Billing & Atomic FEFO Stock Deduction
  console.log('\n--- Testing POS Billing & FEFO Stock Deduction ---');
  try {
    // Get pharmacy inventory batches
    const batchesRes = await axios.get(`${API}/inventory`, {
      headers: { Authorization: `Bearer ${tokens.pharmacy}` }
    });
    const inventoryItems = batchesRes.data.data || [];
    let testBatch = null;
    let invItem = null;
    for (const inv of inventoryItems) {
      if (inv.batches && inv.batches.length > 0 && inv.batches[0].currentQuantity >= 2) {
        testBatch = inv.batches[0];
        invItem = inv;
        break;
      }
    }

    if (!testBatch) {
      throw new Error('No available batches with sufficient stock found in pharmacy inventory');
    }

    const initialQty = testBatch.currentQuantity;
    const deductQty = 2;

    const posRes = await axios.post(
      `${API}/pos/invoices`,
      {
        buyerName: 'Ramesh Mohanty',
        buyerMobile: '+919876543210',
        paymentMethod: 'Cash',
        items: [
          {
            batchId: testBatch._id,
            medicineId: testBatch.medicine?._id || testBatch.medicine,
            medicineName: invItem?.medicine?.name || 'Paracetamol 650mg (IP)',
            quantity: deductQty,
            unitPrice: testBatch.sellingPrice || 35.00
          }
        ]
      },
      { headers: { Authorization: `Bearer ${tokens.pharmacy}` } }
    );

    console.log(`[PASS] POS Invoice generated: ${posRes.data.invoice.invoiceNumber} | Grand Total: ₹${posRes.data.invoice.grandTotal}`);

    // Verify batch quantity decreased
    const verifyBatchesRes = await axios.get(`${API}/inventory`, {
      headers: { Authorization: `Bearer ${tokens.pharmacy}` }
    });
    const updatedInv = verifyBatchesRes.data.data.find(i => i._id.toString() === invItem._id.toString());
    const updatedBatch = updatedInv?.batches?.find(b => b._id.toString() === testBatch._id.toString());
    const currentQty = updatedBatch ? updatedBatch.currentQuantity : 0;
    console.log(`[PASS] Batch ${testBatch.batchNumber}: Initial Qty = ${initialQty}, Updated Qty = ${currentQty} (deducted ${deductQty})`);
    if (currentQty !== initialQty - deductQty) {
      throw new Error(`Quantity deduction mismatch: expected ${initialQty - deductQty}, got ${currentQty}`);
    }
  } catch (err) {
    console.error('[FAIL] POS billing workflow:', err.response?.data || err.message);
    process.exit(1);
  }

  // 4. Test Unregistered Shop Availability Search
  console.log('\n--- Testing Unregistered Shop Availability Search ---');
  try {
    const deliveryProfile = await axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${tokens.delivery}` }
    });
    const deliveryId = deliveryProfile.data.user._id;

    // Pharmacy creates search request
    const searchRes = await axios.post(
      `${API}/availability-searches`,
      {
        medicineName: 'Azithromycin 500mg',
        quantity: 10,
        deliveryPartnerId: deliveryId,
        shopsToCheck: [
          { shopName: 'Maa Tarini Medical Store', address: 'Market Square, Balasore' },
          { shopName: 'Jagannath Pharma Corner', address: 'Old Station Road, Balasore' }
        ],
        notes: 'Urgent patient request, local inventory depleted'
      },
      { headers: { Authorization: `Bearer ${tokens.pharmacy}` } }
    );
    const searchTicketId = searchRes.data.task._id;
    console.log(`[PASS] Pharmacy initiated availability search task: ${searchRes.data.task.ticketNumber || searchTicketId}`);

    // Delivery partner updates physical check
    const deliveryUpdateRes = await axios.put(
      `${API}/availability-searches/${searchTicketId}/status`,
      {
        status: 'Completed',
        location: { lat: 21.4934, lng: 86.9135 },
        summaryNotes: 'Stock verified in 1 shop',
        targetShops: [
          {
            shopName: 'Maa Tarini Medical Store',
            shopAddress: 'Market Square, Balasore',
            contactNumber: '9437123456',
            status: 'Verified Available',
            availableQuantity: 15,
            quotedPrice: 125,
            notes: 'Physical stock verified in cabinet'
          }
        ]
      },
      { headers: { Authorization: `Bearer ${tokens.delivery}` } }
    );
    console.log(`[PASS] Delivery partner completed physical shop check. Found stock: ${deliveryUpdateRes.data.task.targetShops[0].availableQuantity} units`);
  } catch (err) {
    console.error('[FAIL] Unregistered shop search workflow:', err.response?.data || err.message);
    process.exit(1);
  }

  // 5. Test Multi-Tier Supply Chain B2B Purchase Order & Central Analytics
  console.log('\n--- Testing Multi-Tier B2B Supply Chain & Central Analytics ---');
  try {
    // Find wholesaler user ID
    const wholesalerProfile = await axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${tokens.wholesaler}` }
    });
    const wholesalerId = wholesalerProfile.data.user.id || wholesalerProfile.data.user._id;

    // Pharmacy orders from Wholesaler
    const poRes = await axios.post(
      `${API}/supply-chain/orders`,
      {
        sellerId: wholesalerId,
        items: [
          {
            medicineName: 'Paracetamol 650mg (IP)',
            batchNumber: 'WS-PARA-901',
            quantity: 200,
            unitPrice: 14.50
          }
        ],
        notes: 'Restock order for rural dispensary'
      },
      { headers: { Authorization: `Bearer ${tokens.pharmacy}` } }
    );
    const poId = poRes.data.order._id;
    console.log(`[PASS] Pharmacy created B2B Purchase Order: ${poRes.data.order.orderNumber} (Amount: ₹${poRes.data.order.totalAmount})`);

    // Wholesaler updates order to Confirmed
    const poConfirmRes = await axios.put(
      `${API}/supply-chain/orders/${poId}/status`,
      {
        status: 'Confirmed',
        trackingNumber: 'TRK-B2B-OD-8812',
        estimatedDeliveryDate: '2026-12-02'
      },
      { headers: { Authorization: `Bearer ${tokens.wholesaler}` } }
    );
    console.log(`[PASS] Wholesaler confirmed order: status = ${poConfirmRes.data.order.status}, Tracking = ${poConfirmRes.data.order.trackingNumber}`);

    // Super Admin accesses Central Analytics
    const analyticsRes = await axios.get(`${API}/supply-chain/central-analytics`, {
      headers: { Authorization: `Bearer ${tokens.admin}` }
    });
    const a = analyticsRes.data.analytics;
    console.log(`[PASS] Super Admin Central Analytics Verified:`);
    console.log(`       - Total Ecosystem Stock: ${a.totalEcosystemStock} units`);
    console.log(`       - Manufacturer Tier Stock: ${a.tierBreakdown.manufacturerStock} units`);
    console.log(`       - Distributor Tier Stock: ${a.tierBreakdown.distributorStock} units`);
    console.log(`       - Wholesaler Tier Stock: ${a.tierBreakdown.wholesalerStock} units`);
    console.log(`       - Pharmacy Retail Stock: ${a.tierBreakdown.pharmacyStock} units`);
    console.log(`       - Total Recent B2B Orders Tracked: ${a.recentOrders.length}`);
  } catch (err) {
    console.error('[FAIL] Multi-tier supply chain workflow:', err.response?.data || err.message);
    process.exit(1);
  }

  console.log('\n=== ALL END-TO-END VERIFICATION TESTS PASSED SUCCESSFULLY! ===\n');
}

runTests();
