const mongoose = require('mongoose');

const medicineBatchSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true,
  },
  pharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
    required: true,
    index: true,
  },
  batchNumber: {
    type: String,
    required: [true, 'Batch number is required'],
    trim: true,
  },
  manufacturer: {
    type: String,
    required: true,
    trim: true,
  },
  manufacturingDate: {
    type: Date,
  },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required'],
    index: true,
  },
  purchasePrice: {
    type: Number,
    required: true,
  },
  sellingPrice: {
    type: Number,
    required: true,
  },
  initialQuantity: {
    type: Number,
    required: true,
    min: 0,
  },
  currentQuantity: {
    type: Number,
    required: true,
    min: 0,
  },
  reservedQuantity: {
    type: Number,
    default: 0,
    min: 0,
  },
  isRecalled: {
    type: Boolean,
    default: false,
    index: true,
  },
  recallReason: {
    type: String,
    default: '',
  },
}, { timestamps: true });

medicineBatchSchema.index({ pharmacy: 1, medicine: 1, expiryDate: 1 });

module.exports = mongoose.model('MedicineBatch', medicineBatchSchema);
