const mongoose = require('mongoose');

const manufacturerSchema = new mongoose.Schema({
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
  mfgLicenceNumber: {
    type: String,
    required: true,
  },
  gstNumber: {
    type: String,
    default: '21MFGCC1928L1Z9',
  },
  plantAddress: {
    type: String,
    required: true,
  },
  gmpCertified: {
    type: Boolean,
    default: true,
  },
  majorCategories: [{
    type: String,
  }],
  monthlyProductionCapacity: {
    type: String,
    default: '5,000,000 units',
  },
}, { timestamps: true });

module.exports = mongoose.model('Manufacturer', manufacturerSchema);
