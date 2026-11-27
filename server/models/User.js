const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide full name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide email address'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  mobile: {
    type: String,
    required: [true, 'Please provide mobile number'],
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide password'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'pharmacy', 'delivery', 'supplier', 'wholesaler', 'distributor', 'manufacturer', 'admin'],
    default: 'patient',
  },
  avatar: {
    type: String,
    default: '',
  },
  address: {
    village: { type: String, default: '' },
    district: { type: String, default: 'Khordha' },
    state: { type: String, default: 'Odisha' },
    pincode: { type: String, default: '751001' },
    fullAddress: { type: String, default: '' },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [85.8245, 20.2961], // Default coordinates for Bhubaneswar, Odisha
      },
    },
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'suspended'],
    default: function() {
      // Patients and Admins are verified upon creation; professionals require admin review
      return (this.role === 'patient' || this.role === 'admin') ? 'verified' : 'pending';
    },
  },
  verificationNote: {
    type: String,
    default: '',
  },
  verificationDocuments: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  lastLogin: {
    type: Date,
  },
}, {
  timestamps: true,
});

userSchema.index({ 'address.location': '2dsphere' });
userSchema.index({ role: 1, verificationStatus: 1 });

// Password hash middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
