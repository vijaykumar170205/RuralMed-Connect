const mongoose = require('mongoose');

const supplyChainInventorySchema = new mongoose.Schema({
  ownerRole: {
    type: String,
    enum: ['wholesaler', 'distributor', 'manufacturer'],
    required: true,
    index: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true,
    index: true,
  },
  batchNumber: {
    type: String,
    required: true,
    trim: true,
  },
  manufacturingDate: {
    type: Date,
    default: () => new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // ~2 months ago
  },
  expiryDate: {
    type: Date,
    required: true,
    index: true,
  },
  purchasePrice: {
    type: Number,
    required: true,
    default: 0,
  },
  sellingPrice: {
    type: Number,
    required: true,
    default: 0,
  },
  availableQuantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  minimumStockThreshold: {
    type: Number,
    default: 50,
  },
  stockStatus: {
    type: String,
    enum: ['In Stock', 'Low Stock', 'Out of Stock'],
    default: 'In Stock',
    index: true,
  },
  locationZone: {
    type: String,
    default: 'Central Warehouse Rack A',
  },
}, { timestamps: true });

supplyChainInventorySchema.index({ owner: 1, medicine: 1, batchNumber: 1 });

module.exports = mongoose.model('SupplyChainInventory', supplyChainInventorySchema);
