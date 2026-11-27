const Medicine = require('../models/Medicine');
const Inventory = require('../models/Inventory');
const Pharmacy = require('../models/Pharmacy');
const { rankPharmacies } = require('../services/matchingEngine');
const AuditLog = require('../models/AuditLog');

// @desc    Search medicines with filters
// @route   GET /api/medicines/search
// @access  Public
exports.searchMedicines = async (req, res, next) => {
  try {
    const {
      q = '',
      category,
      dosageForm,
      isEssential,
      page = 1,
      limit = 20,
    } = req.query;

    const query = { isRecalled: { $ne: true } };

    if (q.trim()) {
      const searchRegex = new RegExp(q.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { genericName: searchRegex },
        { brandName: searchRegex },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (dosageForm && dosageForm !== 'All') {
      query.dosageForm = dosageForm;
    }

    if (isEssential === 'true') {
      query.isEssential = true;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Medicine.countDocuments(query);
    const medicines = await Medicine.find(query)
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: medicines.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: medicines,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get medicine details with nearby stocking pharmacies (Smart Matching Engine)
// @route   GET /api/medicines/:id/availability
// @access  Public
exports.getMedicineAvailability = async (req, res, next) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    const lng = parseFloat(req.query.lng) || 85.8245;
    const lat = parseFloat(req.query.lat) || 20.2961;
    const qty = parseInt(req.query.qty) || 1;

    // Find all pharmacy inventories stocking this medicine
    const inventories = await Inventory.find({ medicine: medicine._id })
      .populate({
        path: 'pharmacy',
        populate: { path: 'user', select: 'name email mobile address verificationStatus' },
      })
      .lean();

    // Map into format required by rankPharmacies
    const formattedList = inventories.map((inv) => ({
      ...inv,
      medicine,
    }));

    // Apply Smart Matching Engine
    const rankedPharmacies = rankPharmacies(formattedList, [lng, lat], qty);

    res.status(200).json({
      success: true,
      medicine,
      totalPharmaciesStocking: rankedPharmacies.length,
      pharmacies: rankedPharmacies,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get list of unique medicine categories
// @route   GET /api/medicines/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Medicine.distinct('category');
    const dosageForms = await Medicine.distinct('dosageForm');
    res.status(200).json({
      success: true,
      categories,
      dosageForms,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single medicine by ID
// @route   GET /api/medicines/:id
// @access  Public
exports.getMedicineById = async (req, res, next) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }
    res.status(200).json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new medicine (Admin only)
// @route   POST /api/medicines
// @access  Private (Admin)
exports.createMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create(req.body);

    await AuditLog.create({
      action: 'MEDICINE_CREATED',
      performedBy: req.user._id,
      targetEntity: 'Medicine',
      targetId: medicine._id,
      details: { name: medicine.name, generic: medicine.genericName },
    });

    res.status(201).json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// @desc    Update medicine (Admin only)
// @route   PUT /api/medicines/:id
// @access  Private (Admin)
exports.updateMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    await AuditLog.create({
      action: 'MEDICINE_UPDATED',
      performedBy: req.user._id,
      targetEntity: 'Medicine',
      targetId: medicine._id,
      details: req.body,
    });

    res.status(200).json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};
