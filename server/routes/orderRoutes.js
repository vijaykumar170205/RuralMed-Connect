const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAvailableDeliveries,
  acceptDeliveryAssignment,
  updateOrderStatus,
  verifyDeliveryOtp,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), createOrder);
router.get('/', protect, getMyOrders);
router.get('/available-deliveries', protect, authorize('delivery'), getAvailableDeliveries);
router.post('/:id/accept-delivery', protect, authorize('delivery'), acceptDeliveryAssignment);
router.put('/:id/status', protect, authorize('pharmacy', 'delivery', 'admin'), updateOrderStatus);
router.post('/:id/verify-otp', protect, authorize('delivery'), verifyDeliveryOtp);

module.exports = router;
