const express = require('express');
const router = express.Router();
const {
  createMedicineRequest,
  getMyRequests,
  respondToRequest,
  convertRequestToOrder,
} = require('../controllers/requestController');
const { protect, authorize, requireVerified } = require('../middleware/auth');

router.post('/', protect, authorize('patient', 'doctor'), createMedicineRequest);
router.get('/', protect, getMyRequests);
router.post('/:id/respond', protect, authorize('pharmacy'), requireVerified, respondToRequest);
router.post('/:id/convert-to-order', protect, authorize('patient'), convertRequestToOrder);

module.exports = router;
