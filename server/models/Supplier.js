const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  companyName: {
    type: String,
    required: [true, 'Supplier / Distributor company name is required'],
    trim: true,
  },
  businessRegNumber: {
    type: String,
    required: true,
  },
  supplierLicence: {
    type: String,
    default: '',
  },
  categoriesSupplied: [{
    type: String, // e.g. "Antibiotics", "Cardiovascular", "Pediatric", "Diabetes", "Emergency"
  }],
  warehouseAddress: {
    type: String,
    required: true,
  },
  minimumOrderValue: {
    type: Number,
    default: 1000,
  },
  deliveryTimeDays: {
    type: Number,
    default: 2,
  },
  activeContracts: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
