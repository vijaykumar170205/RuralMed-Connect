const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentNumber: {
    type: String,
    unique: true,
    required: true,
    default: () => 'APT-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
    index: true,
  },
  doctorUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required'],
  },
  preferredTimeSlot: {
    type: String,
    default: '10:00 AM - 11:00 AM',
  },
  confirmedTimeSlot: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['Requested', 'Accepted', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'],
    default: 'Requested',
    index: true,
  },
  symptoms: {
    type: String,
    default: '',
    trim: true,
  },
  consultationFee: {
    type: Number,
    default: 150,
  },
  rejectionReason: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
