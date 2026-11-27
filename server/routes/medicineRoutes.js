const express = require('express');
const router = express.Router();
const {
  searchMedicines,
  getMedicineAvailability,
  getCategories,
  getMedicineById,
  createMedicine,
  updateMedicine,
} = require('../controllers/medicineController');
const { protect, authorize } = require('../middleware/auth');

router.get('/search', searchMedicines);
router.get('/categories', getCategories);
router.get('/:id/availability', getMedicineAvailability);
router.get('/:id', getMedicineById);

// Admin operations
router.post('/', protect, authorize('admin'), createMedicine);
router.put('/:id', protect, authorize('admin'), updateMedicine);

module.exports = router;
