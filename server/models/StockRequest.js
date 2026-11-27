const mongoose = require('mongoose');

const stockItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true,
  },
  medicineName: { type: String, required: true },
  requestedQuantity: { type: Number, required: true, min: 1 },
  wholesaleUnitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});

const stockRequestSchema = new mongoose.Schema({
  requestNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'STK-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  pharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
    required: true,
    index: true,
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true,
    index: true,
  },
  items: [stockItemSchema],
  totalAmount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Dispatched', 'Delivered', 'Rejected'],
    default: 'Pending',
    index: true,
  },
  rejectionReason: {
    type: String,
    default: '',
  },
  dispatchInfo: {
    trackingNumber: String,
    dispatchedAt: Date,
    estimatedArrival: Date,
    vehicleDetails: String,
  },
  deliveryConfirmedAt: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('StockRequest', stockRequestSchema);
