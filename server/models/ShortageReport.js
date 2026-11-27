const mongoose = require('mongoose');

const shortageReportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reporterRole: {
    type: String,
    enum: ['doctor', 'pharmacy', 'patient', 'admin'],
    required: true,
  },
  medicineName: {
    type: String,
    required: [true, 'Medicine name is required'],
    trim: true,
  },
  genericName: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    default: 'Essential Medicines',
  },
  dosageForm: {
    type: String,
    default: 'Tablet',
  },
  estimatedUnmetDemand: {
    type: Number,
    default: 50,
  },
  location: {
    village: { type: String, required: true },
    district: { type: String, default: 'Khordha' },
    pincode: { type: String, default: '751001' },
    coordinates: {
      type: [Number], // [lng, lat]
      default: [85.8245, 20.2961],
    },
  },
  frequency: {
    type: String,
    enum: ['First time', 'Occasional', 'Frequent', 'Severe Chronic'],
    default: 'Frequent',
  },
  severity: {
    type: String,
    enum: ['Moderate', 'High', 'Critical Life-Saving'],
    default: 'High',
  },
  status: {
    type: String,
    enum: ['Reported', 'Under Investigation', 'Supplier Alerted', 'Restock Coordinated', 'Resolved'],
    default: 'Reported',
  },
  actionTakenNotes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

shortageReportSchema.index({ 'location.district': 1, 'location.village': 1, severity: 1 });

module.exports = mongoose.model('ShortageReport', shortageReportSchema);
