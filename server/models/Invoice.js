const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
  },
  medicineName: {
    type: String,
    required: true,
  },
  batchNumber: {
    type: String,
    default: 'GEN-01',
  },
  batchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MedicineBatch',
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  taxPercent: {
    type: Number,
    default: 12, // GST 12% standard for pharmaceutical medicines
  },
  taxAmount: {
    type: Number,
    default: 0,
  },
  discountPercent: {
    type: Number,
    default: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
});

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'INV-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  sellerRole: {
    type: String,
    enum: ['pharmacy', 'wholesaler', 'distributor', 'manufacturer'],
    required: true,
    index: true,
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  sellerName: {
    type: String,
    required: true,
  },
  sellerGst: {
    type: String,
    default: '',
  },
  buyerRole: {
    type: String,
    enum: ['patient', 'pharmacy', 'wholesaler', 'distributor', 'walk-in'],
    default: 'walk-in',
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  buyerName: {
    type: String,
    required: true,
    default: 'Walk-in Customer',
  },
  buyerMobile: {
    type: String,
    default: '',
  },
  items: [invoiceItemSchema],
  subtotal: {
    type: Number,
    required: true,
    default: 0,
  },
  totalTax: {
    type: Number,
    default: 0,
  },
  totalDiscount: {
    type: Number,
    default: 0,
  },
  grandTotal: {
    type: Number,
    required: true,
    default: 0,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Card', 'NetBanking', 'Credit'],
    default: 'UPI',
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Pending', 'Partially Paid'],
    default: 'Paid',
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

invoiceSchema.index({ sellerId: 1, createdAt: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
