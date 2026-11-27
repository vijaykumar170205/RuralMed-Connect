const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getMyInventory,
  addTierBatch,
  createOrder,
  getMyOrders,
  updateOrderStatus,
  getPartners,
  getCentralAnalytics,
} = require('../controllers/supplyChainController');

router.use(protect);

router.route('/inventory')
  .get(getMyInventory);

router.route('/inventory/batches')
  .post(addTierBatch);

router.route('/orders')
  .post(createOrder)
  .get(getMyOrders);

router.route('/orders/:id/status')
  .put(updateOrderStatus);

router.route('/partners')
  .get(getPartners);

router.route('/central-analytics')
  .get(getCentralAnalytics);

module.exports = router;
