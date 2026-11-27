const mongoose = require('mongoose');

const targetShopSchema = new mongoose.Schema({
  shopName: {
    type: String,
    required: true,
  },
  shopAddress: {
    type: String,
    required: true,
  },
  contactPhone: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['Pending Check', 'Verified Available', 'Not Available', 'Shop Closed'],
    default: 'Pending Check',
  },
  availableQuantity: {
    type: Number,
    default: 0,
  },
  priceReported: {
    type: Number,
    default: 0,
  },
  verifiedAt: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
  },
});

const availabilitySearchSchema = new mongoose.Schema({
  searchNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'SRC-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  pharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
    required: true,
    index: true,
  },
  pharmacyUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  medicineName: {
    type: String,
    required: true,
  },
  requiredQuantity: {
    type: Number,
    default: 1,
  },
  deliveryPartner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryPartner',
    required: true,
    index: true,
  },
  deliveryPartnerUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  targetShops: [targetShopSchema],
  status: {
    type: String,
    enum: ['Assigned', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Assigned',
    index: true,
  },
  deliveryPartnerLocation: {
    lat: { type: Number, default: 20.1608 },
    lng: { type: Number, default: 85.7067 },
    lastUpdated: { type: Date, default: Date.now },
  },
  summaryNotes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('AvailabilitySearch', availabilitySearchSchema);
