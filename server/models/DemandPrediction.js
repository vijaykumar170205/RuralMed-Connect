const mongoose = require('mongoose');

const demandPredictionSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true,
  },
  medicineName: {
    type: String,
    required: true,
  },
  pharmacy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
  },
  region: {
    type: String,
    default: 'Khordha & Rural Cuttack',
  },
  currentStock: {
    type: Number,
    default: 0,
  },
  predictedDemandNextMonth: {
    type: Number,
    required: true,
  },
  confidenceScore: {
    type: Number, // 0.0 - 1.0 (e.g. 0.91)
    default: 0.88,
  },
  shortageRisk: {
    type: String,
    enum: ['Low', 'Moderate', 'High', 'Critical'],
    default: 'Moderate',
  },
  suggestedReplenishmentQuantity: {
    type: Number,
    required: true,
  },
  factors: {
    seasonalIndex: { type: Number, default: 1.2 }, // Monsoon / Winter disease variation
    historicalMonthlyAverage: { type: Number, default: 120 },
    reportedShortagesCount: { type: Number, default: 0 },
    recentSpikeRate: { type: String, default: '+14%' },
  },
  modelVersion: {
    type: String,
    default: 'RF-DemandForecaster-v2.1',
  },
  generatedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('DemandPrediction', demandPredictionSchema);
