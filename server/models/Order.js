const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true,
  },
  medicineName: { type: String, required: true },
  batchNumber: { type: String },
  batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicineBatch' },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});

const milestoneSchema = new mongoose.Schema({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String, default: '' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'RMC-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  pharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
    required: true,
    index: true,
  },
  prescription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription',
  },
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true,
  },
  orderType: {
    type: String,
    enum: ['delivery', 'pickup'],
    default: 'delivery',
  },
  deliveryAddress: {
    village: { type: String, default: '' },
    district: { type: String, default: 'Khordha' },
    pincode: { type: String, default: '' },
    fullAddress: { type: String, default: '' },
    contactMobile: { type: String, default: '' },
    coordinates: {
      type: [Number], // [lng, lat]
      default: [85.8245, 20.2961],
    },
  },
  status: {
    type: String,
    enum: [
      'Submitted',
      'Awaiting Pharmacy Review',
      'Accepted',
      'Partially Available',
      'Preparing',
      'Ready for Pickup',
      'Delivery Assigned',
      'Reached Pharmacy',
      'Medicine Collected',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
      'Rejected',
    ],
    default: 'Submitted',
    index: true,
  },
  rejectionReason: {
    type: String,
    default: '',
  },
  deliveryPartner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryPartner',
    index: true,
  },
  deliveryOtp: {
    type: String,
    default: () => Math.floor(1000 + Math.random() * 9000).toString(),
  },
  isUrgent: {
    type: Boolean,
    default: false,
  },
  urgencyLevel: {
    type: String,
    enum: ['Normal', 'High', 'Critical'],
    default: 'Normal',
  },
  sharedDeliveryGroup: {
    type: String, // Group ID for Village-Based Shared Delivery bundling
    default: '',
  },
  milestones: [milestoneSchema],
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Cash on Delivery', 'Completed'],
    default: 'Cash on Delivery',
  },
}, { timestamps: true });

orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
