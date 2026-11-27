const mongoose = require('mongoose');

const prescriptionItemSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  genericName: { type: String },
  strength: { type: String },
  dosage: { type: String }, // e.g. "1 Tablet", "5 ml"
  frequency: { type: String }, // e.g. "Twice daily after meals (1-0-1)"
  duration: { type: String }, // e.g. "5 days"
  quantity: { type: Number, default: 10 },
  instructions: { type: String, default: 'Take with warm water' },
});

const prescriptionSchema = new mongoose.Schema({
  prescriptionId: {
    type: String,
    unique: true,
    required: true,
    default: () => 'RX-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    index: true,
  },
  patientDetails: {
    name: { type: String, required: true },
    age: { type: Number },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    village: { type: String },
    district: { type: String },
    mobile: { type: String },
  },
  diagnosis: {
    type: String,
    default: 'General Consultation',
  },
  items: [prescriptionItemSchema],
  fileUrl: {
    type: String, // Uploaded prescription image or PDF
    default: '',
  },
  generatedPdfUrl: {
    type: String, // Generated prescription PDF
    default: '',
  },
  qrCodeData: {
    type: String, // Internal tamper-evident verification payload
    default: '',
  },
  isDigital: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['active', 'partially_dispensed', 'dispensed', 'cancelled'],
    default: 'active',
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending',
  },
  verifiedByPharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
  },
  sharedWithPharmacies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
  }],
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

prescriptionSchema.index({ 'patientDetails.name': 'text', prescriptionId: 'text' });

module.exports = mongoose.model('Prescription', prescriptionSchema);
