const express = require('express');
const router = express.Router();
const {
  createDigitalPrescription,
  uploadPrescription,
  getMyPrescriptions,
  getPrescriptionById,
  verifyPrescriptionQR,
} = require('../controllers/prescriptionController');
const { protect, authorize, requireVerified } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/digital', protect, authorize('doctor'), requireVerified, createDigitalPrescription);
router.post('/upload', protect, authorize('patient'), upload.single('prescription'), uploadPrescription);
router.get('/my', protect, getMyPrescriptions);
router.get('/:id', protect, getPrescriptionById);
router.post('/verify-qr', protect, authorize('pharmacy', 'admin'), verifyPrescriptionQR);

module.exports = router;
