const mongoose = require('mongoose');

const pharmacyResponseSchema = new mongoose.Schema({
  pharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
    required: true,
  },
  responseStatus: {
    type: String,
    enum: ['Available', 'Partially Available', 'Out of Stock', 'Expected Restock Date', 'Unable to Supply'],
    required: true,
  },
  availableQuantity: {
    type: Number,
    default: 0,
  },
  unitPrice: {
    type: Number,
    default: 0,
  },
  expectedRestockDate: {
    type: Date,
  },
  responseNote: {
    type: String,
    default: '',
  },
  respondedAt: {
    type: Date,
    default: Date.now,
  },
});

const medicineRequestSchema = new mongoose.Schema({
  requestNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'REQ-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  requesterRole: {
    type: String,
    enum: ['patient', 'doctor'],
    required: true,
  },
  medicineName: {
    type: String,
    required: true,
    trim: true,
  },
  genericName: {
    type: String,
    trim: true,
  },
  strength: {
    type: String,
    default: '',
  },
  dosageForm: {
    type: String,
    default: 'Tablet',
  },
  requiredQuantity: {
    type: Number,
    required: true,
    min: 1,
  },
  urgency: {
    type: String,
    enum: ['Normal', 'Urgent', 'Critical Emergency'],
    default: 'Normal',
  },
  patientLocation: {
    village: { type: String, default: '' },
    district: { type: String, default: 'Khordha' },
    pincode: { type: String, default: '' },
    coordinates: {
      type: [Number], // [lng, lat]
      default: [85.8245, 20.2961],
    },
  },
  targetPharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
  },
  isBroadcast: {
    type: Boolean,
    default: false, // If true, broadcasts to all rural pharmacies in radius
  },
  broadcastRadiusKm: {
    type: Number,
    default: 30,
  },
  prescription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription',
  },
  status: {
    type: String,
    enum: ['Open', 'Under Review', 'Confirmed Available', 'Partially Available', 'Unfulfillable', 'Closed'],
    default: 'Open',
    index: true,
  },
  responses: [pharmacyResponseSchema],
  selectedPharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
  },
  convertedToOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

medicineRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('MedicineRequest', medicineRequestSchema);
