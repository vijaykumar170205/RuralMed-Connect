const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createInvoice,
  getMyInvoices,
  getInvoiceById,
} = require('../controllers/posController');

router.use(protect);

router.route('/invoices')
  .post(createInvoice)
  .get(getMyInvoices);

router.route('/invoices/:id')
  .get(getInvoiceById);

module.exports = router;
