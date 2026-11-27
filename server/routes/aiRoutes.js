const express = require('express');
const router = express.Router();
const {
  predictMedicineDemand,
  parsePrescriptionAssist,
  getPredictionsHistory,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/predict-demand', protect, predictMedicineDemand);
router.post('/parse-prescription', protect, parsePrescriptionAssist);
router.get('/predictions', protect, getPredictionsHistory);

module.exports = router;
