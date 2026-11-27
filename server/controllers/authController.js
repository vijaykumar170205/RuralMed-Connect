const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Pharmacy = require('../models/Pharmacy');
const DeliveryPartner = require('../models/DeliveryPartner');
const Supplier = require('../models/Supplier');
const AuditLog = require('../models/AuditLog');
const jwt = require('jsonwebtoken');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'ruralmed_jwt_super_secret_production_key_2026_connect', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// Helper to get role profile
const getRoleProfile = async (userId, role) => {
  switch (role) {
    case 'doctor':
      return await Doctor.findOne({ user: userId });
    case 'pharmacy':
      return await Pharmacy.findOne({ user: userId });
    case 'delivery':
      return await DeliveryPartner.findOne({ user: userId });
    case 'supplier':
      return await Supplier.findOne({ user: userId });
    default:
      return null;
  }
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      role = 'patient',
      address,
      // Role specific fields
      doctorInfo,
      pharmacyInfo,
      deliveryInfo,
      supplierInfo,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists.',
      });
    }

    // Coordinates handling
    let userAddress = address || {
      village: '',
      district: 'Khordha',
      state: 'Odisha',
      pincode: '751001',
      fullAddress: '',
      location: {
        type: 'Point',
        coordinates: [85.8245, 20.2961],
      },
    };

    if (address && address.coordinates && Array.isArray(address.coordinates) && address.coordinates.length === 2) {
      userAddress.location = {
        type: 'Point',
        coordinates: [Number(address.coordinates[0]), Number(address.coordinates[1])],
      };
    }

    // Create user
    const user = await User.create({
      name,
      email,
      mobile,
      password,
      role,
      address: userAddress,
      verificationStatus: (role === 'patient' || role === 'admin') ? 'verified' : 'pending',
    });

    // Create role specific profile
    let roleProfile = null;
    if (role === 'doctor') {
      roleProfile = await Doctor.create({
        user: user._id,
        registrationNumber: doctorInfo?.registrationNumber || 'OR-MCI-' + Math.floor(10000 + Math.random() * 90000),
        qualification: doctorInfo?.qualification || 'MBBS',
        specialization: doctorInfo?.specialization || 'General Medicine',
        clinicName: doctorInfo?.clinicName || `${name}'s Clinic`,
        clinicAddress: doctorInfo?.clinicAddress || userAddress.fullAddress || `${userAddress.village}, ${userAddress.district}`,
        availableHours: doctorInfo?.availableHours || '09:00 - 18:00',
      });
    } else if (role === 'pharmacy') {
      roleProfile = await Pharmacy.create({
        user: user._id,
        pharmacyName: pharmacyInfo?.pharmacyName || `${name} Pharma Care`,
        drugLicenceNumber: pharmacyInfo?.drugLicenceNumber || 'DL-OD-' + Math.floor(100000 + Math.random() * 900000),
        pharmacistName: pharmacyInfo?.pharmacistName || name,
        operatingHours: pharmacyInfo?.operatingHours || '08:00 - 21:00',
        contactNumber: mobile,
      });
    } else if (role === 'delivery') {
      roleProfile = await DeliveryPartner.create({
        user: user._id,
        vehicleType: deliveryInfo?.vehicleType || 'Motorcycle',
        drivingLicence: deliveryInfo?.drivingLicence || 'DL-OD-2023-' + Math.floor(1000 + Math.random() * 9000),
        serviceAreas: deliveryInfo?.serviceAreas || [userAddress.village || userAddress.district || 'Khordha'],
      });
    } else if (role === 'supplier') {
      roleProfile = await Supplier.create({
        user: user._id,
        companyName: supplierInfo?.companyName || `${name} Med Wholesale & Logistics`,
        businessRegNumber: supplierInfo?.businessRegNumber || 'GSTIN-21AAAC-' + Math.floor(1000 + Math.random() * 9000),
        supplierLicence: supplierInfo?.supplierLicence || 'WHL-OD-' + Math.floor(10000 + Math.random() * 90000),
        categoriesSupplied: supplierInfo?.categoriesSupplied || ['Antibiotics', 'Analgesics', 'Cardiovascular', 'Pediatric'],
        warehouseAddress: supplierInfo?.warehouseAddress || userAddress.fullAddress || 'Industrial Area, Bhubaneswar',
      });
    }

    const token = generateToken(user._id);

    // Audit log
    await AuditLog.create({
      action: 'USER_REGISTERED',
      performedBy: user._id,
      targetEntity: 'User',
      targetId: user._id,
      details: { role, email: user.email },
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        address: user.address,
        verificationStatus: user.verificationStatus,
        profile: roleProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated or suspended. Please contact administrator.',
      });
    }

    user.lastLogin = Date.now();
    await user.save();

    const token = generateToken(user._id);
    const roleProfile = await getRoleProfile(user._id, user.role);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        address: user.address,
        verificationStatus: user.verificationStatus,
        verificationNote: user.verificationNote,
        profile: roleProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const roleProfile = await getRoleProfile(user._id, user.role);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        address: user.address,
        avatar: user.avatar,
        verificationStatus: user.verificationStatus,
        verificationNote: user.verificationNote,
        verificationDocuments: user.verificationDocuments,
        profile: roleProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, mobile, address, roleInfo } = req.body;
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (mobile) user.mobile = mobile;
    if (address) {
      user.address = {
        ...user.address,
        ...address,
      };
      if (address.coordinates && Array.isArray(address.coordinates)) {
        user.address.location = {
          type: 'Point',
          coordinates: [Number(address.coordinates[0]), Number(address.coordinates[1])],
        };
      }
    }

    await user.save();

    // Update role profile if provided
    let roleProfile = null;
    if (user.role === 'doctor' && roleInfo) {
      roleProfile = await Doctor.findOneAndUpdate({ user: user._id }, roleInfo, { new: true });
    } else if (user.role === 'pharmacy' && roleInfo) {
      roleProfile = await Pharmacy.findOneAndUpdate({ user: user._id }, roleInfo, { new: true });
    } else if (user.role === 'delivery' && roleInfo) {
      roleProfile = await DeliveryPartner.findOneAndUpdate({ user: user._id }, roleInfo, { new: true });
    } else if (user.role === 'supplier' && roleInfo) {
      roleProfile = await Supplier.findOneAndUpdate({ user: user._id }, roleInfo, { new: true });
    } else {
      roleProfile = await getRoleProfile(user._id, user.role);
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        address: user.address,
        verificationStatus: user.verificationStatus,
        profile: roleProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload professional verification documents
// @route   POST /api/auth/upload-doc
// @access  Private
exports.uploadVerificationDoc = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a document file',
      });
    }

    const user = await User.findById(req.user.id);
    const fileUrl = `/uploads/${req.file.filename}`;
    const title = req.body.title || req.file.originalname;

    user.verificationDocuments.push({
      title,
      fileUrl,
      uploadedAt: new Date(),
    });

    // Reset status to pending review if it was rejected
    if (user.verificationStatus === 'rejected') {
      user.verificationStatus = 'pending';
    }

    await user.save();

    await AuditLog.create({
      action: 'DOCUMENT_UPLOADED',
      performedBy: user._id,
      targetEntity: 'User',
      targetId: user._id,
      details: { fileName: req.file.filename, title },
    });

    res.status(200).json({
      success: true,
      message: 'Document uploaded for verification successfully',
      documents: user.verificationDocuments,
      verificationStatus: user.verificationStatus,
    });
  } catch (error) {
    next(error);
  }
};
