const mongoose = require('mongoose');

const pharmacySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  pharmacyName: {
    type: String,
    required: [true, 'Pharmacy trade name is required'],
    trim: true,
  },
  drugLicenceNumber: {
    type: String,
    required: [true, 'Drug Licence Number (Form 20/21) is required'],
    trim: true,
  },
  pharmacistName: {
    type: String,
    required: true,
  },
  operatingHours: {
    type: String,
    default: '08:00 - 21:00',
  },
  isOpen: {
    type: Boolean,
    default: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    default: 4.7,
  },
  totalOrdersCompleted: {
    type: Number,
    default: 0,
  },
  lastInventoryUpdate: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Pharmacy', pharmacySchema);
