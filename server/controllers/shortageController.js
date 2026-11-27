const ShortageReport = require('../models/ShortageReport');
const AuditLog = require('../models/AuditLog');

// @desc    Report medicine shortage (Doctor, Pharmacist, Patient)
// @route   POST /api/shortages
// @access  Private
exports.reportShortage = async (req, res, next) => {
  try {
    const {
      medicineName,
      genericName,
      category,
      dosageForm,
      estimatedUnmetDemand = 30,
      location,
      frequency = 'Frequent',
      severity = 'High',
    } = req.body;

    const coords = location?.coordinates || req.user.address?.location?.coordinates || [85.8245, 20.2961];

    const report = await ShortageReport.create({
      reportedBy: req.user._id,
      reporterRole: req.user.role,
      medicineName,
      genericName,
      category,
      dosageForm,
      estimatedUnmetDemand,
      location: {
        village: location?.village || req.user.address?.village || 'Local Village',
        district: location?.district || req.user.address?.district || 'Khordha',
        pincode: location?.pincode || req.user.address?.pincode || '751001',
        coordinates: coords,
      },
      frequency,
      severity,
      status: 'Reported',
    });

    await AuditLog.create({
      action: 'SHORTAGE_REPORTED',
      performedBy: req.user._id,
      targetEntity: 'ShortageReport',
      targetId: report._id,
      details: { medicineName, village: report.location.village, severity },
    });

    res.status(201).json({
      success: true,
      message: 'Medicine shortage report recorded and flagged for regional health administration.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get shortage reports list with filters
// @route   GET /api/shortages
// @access  Private
exports.getShortageReports = async (req, res, next) => {
  try {
    const { district, severity, status } = req.query;
    const query = {};

    if (district && district !== 'All') query['location.district'] = district;
    if (severity && severity !== 'All') query.severity = severity;
    if (status && status !== 'All') query.status = status;

    const reports = await ShortageReport.find(query)
      .populate('reportedBy', 'name email role mobile')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregated shortage heatmap data (Innovation 7)
// @route   GET /api/shortages/heatmap
// @access  Public
exports.getShortageHeatmap = async (req, res, next) => {
  try {
    const reports = await ShortageReport.find({ status: { $ne: 'Resolved' } }).lean();

    // Group by village / location
    const locationMap = {};

    reports.forEach((r) => {
      const key = `${r.location.village}-${r.location.district}`;
      if (!locationMap[key]) {
        locationMap[key] = {
          village: r.location.village,
          district: r.location.district,
          pincode: r.location.pincode,
          coordinates: r.location.coordinates || [85.8245, 20.2961],
          totalReports: 0,
          unmetDemandTotal: 0,
          highestSeverity: 'Moderate',
          medicines: [],
        };
      }

      locationMap[key].totalReports += 1;
      locationMap[key].unmetDemandTotal += (r.estimatedUnmetDemand || 10);
      if (r.severity === 'Critical Life-Saving') locationMap[key].highestSeverity = 'Critical Life-Saving';
      else if (r.severity === 'High' && locationMap[key].highestSeverity !== 'Critical Life-Saving') locationMap[key].highestSeverity = 'High';

      if (!locationMap[key].medicines.includes(r.medicineName)) {
        locationMap[key].medicines.push(r.medicineName);
      }
    });

    const heatmapPoints = Object.values(locationMap).map((loc) => ({
      ...loc,
      intensityWeight: Math.min(1.0, 0.3 + (loc.totalReports * 0.15)),
    }));

    res.status(200).json({
      success: true,
      totalHotspots: heatmapPoints.length,
      hotspots: heatmapPoints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update shortage status / action taken (Admin)
// @route   PUT /api/shortages/:id/status
// @access  Private (Admin)
exports.updateShortageStatus = async (req, res, next) => {
  try {
    const { status, actionTakenNotes } = req.body;
    const report = await ShortageReport.findByIdAndUpdate(
      req.params.id,
      { status, actionTakenNotes },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.status(200).json({
      success: true,
      message: `Shortage status updated to ${status}`,
      report,
    });
  } catch (error) {
    next(error);
  }
};
