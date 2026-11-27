const Pharmacy = require('../models/Pharmacy');
const User = require('../models/User');
const { calculateDistanceKm } = require('../services/matchingEngine');

// @desc    Get nearby pharmacies with location, contact, and opening status
// @route   GET /api/pharmacies/nearby
// @access  Public
exports.getNearbyPharmacies = async (req, res, next) => {
  try {
    const lng = parseFloat(req.query.lng) || 85.8245;
    const lat = parseFloat(req.query.lat) || 20.2961;
    const radiusKm = parseFloat(req.query.radius) || 30;
    const village = req.query.village;
    const pincode = req.query.pincode;

    // Fetch verified pharmacies with user details
    const pharmacies = await Pharmacy.find()
      .populate('user', 'name email mobile address verificationStatus isActive')
      .lean();

    const results = pharmacies
      .filter((p) => p.user && p.user.isActive !== false)
      .map((p) => {
        const coords = p.user.address?.location?.coordinates || [85.8245, 20.2961];
        const distance = calculateDistanceKm(lat, lng, coords[1], coords[0]);

        return {
          id: p._id,
          pharmacyName: p.pharmacyName,
          pharmacistName: p.pharmacistName,
          drugLicenceNumber: p.drugLicenceNumber,
          operatingHours: p.operatingHours,
          isOpen: p.isOpen,
          contactNumber: p.contactNumber || p.user.mobile,
          rating: p.rating,
          totalOrdersCompleted: p.totalOrdersCompleted,
          lastInventoryUpdate: p.lastInventoryUpdate,
          distanceKm: distance,
          address: {
            village: p.user.address?.village || '',
            district: p.user.address?.district || 'Khordha',
            pincode: p.user.address?.pincode || '',
            fullAddress: p.user.address?.fullAddress || '',
            coordinates: coords,
          },
          verificationStatus: p.user.verificationStatus,
        };
      })
      .filter((p) => {
        if (pincode && pincode.trim()) {
          return p.address.pincode === pincode.trim();
        }
        if (village && village !== 'All Villages' && village.trim()) {
          return p.address.village.toLowerCase().includes(village.trim().toLowerCase());
        }
        return p.distanceKm <= radiusKm;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.status(200).json({
      success: true,
      count: results.length,
      pharmacies: results,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pharmacy by ID with stocked inventory count
// @route   GET /api/pharmacies/:id
// @access  Public
exports.getPharmacyById = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findById(req.params.id)
      .populate('user', 'name email mobile address verificationStatus');

    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy not found' });
    }

    res.status(200).json({
      success: true,
      data: pharmacy,
    });
  } catch (error) {
    next(error);
  }
};
