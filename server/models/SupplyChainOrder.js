const mongoose = require('mongoose');

const supplyChainOrderItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: false,
  },
  medicineName: {
    type: String,
    required: true,
  },
  batchNumber: {
    type: String,
    default: '',
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
});

const supplyChainOrderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'SCO-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  buyerRole: {
    type: String,
    enum: ['pharmacy', 'wholesaler', 'distributor'],
    required: true,
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  buyerName: {
    type: String,
    required: true,
  },
  sellerRole: {
    type: String,
    enum: ['wholesaler', 'distributor', 'manufacturer'],
    required: true,
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  sellerName: {
    type: String,
    required: true,
  },
  items: [supplyChainOrderItemSchema],
  totalAmount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Confirmed', 'Dispatched', 'Shipped', 'Delivered', 'Cancelled', 'Rejected'],
    default: 'Pending',
    index: true,
  },
  trackingNumber: {
    type: String,
    default: '',
  },
  dispatchDate: {
    type: Date,
  },
  deliveryDate: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

supplyChainOrderSchema.index({ buyer: 1, seller: 1, status: 1 });

module.exports = mongoose.model('SupplyChainOrder', supplyChainOrderSchema);
