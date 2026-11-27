const express = require('express');
const router = express.Router();
const {
  getMyInventory,
  addBatch,
  updateBatch,
  getPharmacyMetrics,
} = require('../controllers/inventoryController');
const { protect, authorize, requireVerified } = require('../middleware/auth');

router.get('/', protect, authorize('pharmacy'), getMyInventory);
router.get('/dashboard-metrics', protect, authorize('pharmacy'), getPharmacyMetrics);
router.post('/batches', protect, authorize('pharmacy'), requireVerified, addBatch);
router.put('/batches/:id', protect, authorize('pharmacy'), requireVerified, updateBatch);

module.exports = router;
