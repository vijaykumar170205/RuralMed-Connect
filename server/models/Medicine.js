const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Medicine name is required'],
    trim: true,
    index: true,
  },
  genericName: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  brandName: {
    type: String,
    trim: true,
    index: true,
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Antibiotics',
      'Analgesic / Antipyretic',
      'Antidiabetic',
      'Cardiovascular',
      'Respiratory',
      'Gastrointestinal',
      'Vitamins & Supplements',
      'Dermatological',
      'Pediatric',
      'Emergency & Critical Care',
      'Maternal & Child Health'
    ],
    default: 'Analgesic / Antipyretic',
    index: true,
  },
  dosageForm: {
    type: String,
    required: true,
    enum: ['Tablet', 'Capsule', 'Syrup', 'Suspension', 'Injection', 'Ointment', 'Eye Drops', 'Inhaler', 'Powder', 'Drops', 'Liquid'],
    default: 'Tablet',
  },
  strength: {
    type: String,
    required: true, // e.g. "500 mg", "650 mg", "250 mg / 5 ml"
  },
  prescriptionRequired: {
    type: Boolean,
    default: false,
  },
  isEssential: {
    type: Boolean,
    default: true, // Essential medicine as per rural health guidelines / NLEM
  },
  standardPriceMRP: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  storageConditions: {
    type: String,
    default: 'Store in a cool and dry place below 25°C',
  },
  imageUrl: {
    type: String,
    default: '',
  },
  imageSearchUrl: {
    type: String,
    default: '',
  },
  isRecalled: {
    type: Boolean,
    default: false,
  },
  recallReason: {
    type: String,
    default: '',
  },
}, { timestamps: true });

medicineSchema.index({ name: 'text', genericName: 'text', brandName: 'text' });

module.exports = mongoose.model('Medicine', medicineSchema);
