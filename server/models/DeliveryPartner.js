const mongoose = require('mongoose');

const deliveryPartnerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  vehicleType: {
    type: String,
    enum: ['Bicycle', 'Motorcycle', 'Scooter', 'Electric Bike', 'Van'],
    default: 'Motorcycle',
  },
  drivingLicence: {
    type: String,
    default: '',
  },
  serviceAreas: [{
    type: String, // e.g. "Pipili", "Jatni", "Khordha Rural", "752104"
  }],
  isAvailable: {
    type: Boolean,
    default: true,
  },
  currentDeliveriesCount: {
    type: Number,
    default: 0,
  },
  maxCapacity: {
    type: Number,
    default: 5,
  },
  totalDeliveriesCompleted: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 4.9,
  },
}, { timestamps: true });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);
