const mongoose = require('mongoose');

const distributorSchema = new mongoose.Schema({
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
  distributorLicence: {
    type: String,
    required: true,
  },
  gstNumber: {
    type: String,
    default: '21DISBB4829K1Z1',
  },
  regionalCoverage: [{
    type: String, // e.g. "Coastal Odisha", "Puri", "Khordha", "Cuttack"
  }],
  warehouseAddress: {
    type: String,
    required: true,
  },
  coldChainCapable: {
    type: Boolean,
    default: true,
  },
  minimumOrderValue: {
    type: Number,
    default: 10000,
  },
  dispatchLeadTimeDays: {
    type: Number,
    default: 1,
  },
}, { timestamps: true });

module.exports = mongoose.model('Distributor', distributorSchema);
