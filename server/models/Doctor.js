const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  registrationNumber: {
    type: String,
    required: [true, 'Medical Council registration number is required'],
    trim: true,
  },
  qualification: {
    type: String,
    required: true,
    default: 'MBBS',
  },
  specialization: {
    type: String,
    required: true,
    default: 'General Physician',
  },
  clinicName: {
    type: String,
    required: true,
  },
  clinicAddress: {
    type: String,
    required: true,
  },
  availableHours: {
    type: String,
    default: '09:00 - 17:00',
  },
  totalPrescriptions: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 4.8,
  },
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
