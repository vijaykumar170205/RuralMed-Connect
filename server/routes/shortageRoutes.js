const express = require('express');
const router = express.Router();
const {
  reportShortage,
  getShortageReports,
  getShortageHeatmap,
  updateShortageStatus,
} = require('../controllers/shortageController');
const { protect, authorize } = require('../middleware/auth');

router.get('/heatmap', getShortageHeatmap);
router.post('/', protect, reportShortage);
router.get('/', protect, getShortageReports);
router.put('/:id/status', protect, authorize('admin'), updateShortageStatus);

module.exports = router;
