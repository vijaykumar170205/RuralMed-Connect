const mongoose = require('mongoose');

const wholesalerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  businessRegNumber: {
    type: String,
    required: true,
  },
  wholesaleLicence: {
    type: String,
    default: '',
  },
  gstNumber: {
    type: String,
    default: '21AABCU9012F1Z4',
  },
  categoriesSupplied: [{
    type: String,
  }],
  warehouseAddress: {
    type: String,
    required: true,
  },
  minimumOrderValue: {
    type: Number,
    default: 1500,
  },
  deliveryTimeDays: {
    type: Number,
    default: 2,
  },
  activeContracts: {
    type: Number,
    default: 12,
  },
}, { timestamps: true });

module.exports = mongoose.model('Wholesaler', wholesalerSchema);
