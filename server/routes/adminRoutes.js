const express = require('express');
const router = express.Router();
const {
  getPlatformOverview,
  getVerifications,
  updateVerificationStatus,
  getAuditLogs,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.get('/overview', protect, authorize('admin'), getPlatformOverview);
router.get('/verifications', protect, authorize('admin'), getVerifications);
router.put('/verifications/:id', protect, authorize('admin'), updateVerificationStatus);
router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);

module.exports = router;
