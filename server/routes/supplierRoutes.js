const express = require('express');
const router = express.Router();
const {
  getSuppliers,
  createStockRequest,
  getStockRequests,
  updateStockRequestStatus,
  confirmStockReceipt,
} = require('../controllers/supplierController');
const { protect, authorize, requireVerified } = require('../middleware/auth');

router.get('/', protect, getSuppliers);
router.post('/stock-requests', protect, authorize('pharmacy'), requireVerified, createStockRequest);
router.get('/stock-requests', protect, authorize('pharmacy', 'supplier', 'admin'), getStockRequests);
router.put('/stock-requests/:id/status', protect, authorize('supplier'), requireVerified, updateStockRequestStatus);
router.post('/stock-requests/:id/confirm-receipt', protect, authorize('pharmacy'), requireVerified, confirmStockReceipt);

module.exports = router;
