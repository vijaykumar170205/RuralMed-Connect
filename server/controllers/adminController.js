const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Pharmacy = require('../models/Pharmacy');
const DeliveryPartner = require('../models/DeliveryPartner');
const Supplier = require('../models/Supplier');
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const MedicineRequest = require('../models/MedicineRequest');
const ShortageReport = require('../models/ShortageReport');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

// @desc    Get complete platform metrics & analytics for Admin
// @route   GET /api/admin/overview
// @access  Private (Admin)
exports.getPlatformOverview = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const patientCount = await User.countDocuments({ role: 'patient' });
    const doctorCount = await User.countDocuments({ role: 'doctor' });
    const pharmacyCount = await User.countDocuments({ role: 'pharmacy' });
    const deliveryCount = await User.countDocuments({ role: 'delivery' });
    const supplierCount = await User.countDocuments({ role: 'supplier' });

    const pendingVerifications = await User.countDocuments({
      role: { $in: ['doctor', 'pharmacy', 'delivery', 'supplier'] },
      verificationStatus: 'pending',
    });

    const totalMedicines = await Medicine.countDocuments();
    const totalOrders = await Order.countDocuments();
    const deliveredOrders = await Order.countDocuments({ status: 'Delivered' });
    const activeOrders = await Order.countDocuments({
      status: { $in: ['Submitted', 'Awaiting Pharmacy Review', 'Accepted', 'Preparing', 'Ready for Pickup', 'Delivery Assigned', 'Out for Delivery'] },
    });

    const totalRequests = await MedicineRequest.countDocuments();
    const activeShortages = await ShortageReport.countDocuments({ status: { $ne: 'Resolved' } });

    // Recent 7 days order volume for charts
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const ordersByDay = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      metrics: {
        users: {
          total: totalUsers,
          patients: patientCount,
          doctors: doctorCount,
          pharmacies: pharmacyCount,
          deliveryPartners: deliveryCount,
          suppliers: supplierCount,
          pendingVerifications,
        },
        medicines: {
          total: totalMedicines,
        },
        orders: {
          total: totalOrders,
          delivered: deliveredOrders,
          active: activeOrders,
        },
        requests: totalRequests,
        activeShortages,
      },
      chartData: ordersByDay,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get professional users for verification review
// @route   GET /api/admin/verifications
// @access  Private (Admin)
exports.getVerifications = async (req, res, next) => {
  try {
    const { status = 'pending', role } = req.query;
    const query = {
      role: role ? role : { $in: ['doctor', 'pharmacy', 'delivery', 'supplier'] },
    };

    if (status && status !== 'All') {
      query.verificationStatus = status;
    }

    const users = await User.find(query).sort({ createdAt: -1 }).lean();

    // Attach role profiles
    const enhancedUsers = await Promise.all(
      users.map(async (u) => {
        let profile = null;
        if (u.role === 'doctor') profile = await Doctor.findOne({ user: u._id });
        else if (u.role === 'pharmacy') profile = await Pharmacy.findOne({ user: u._id });
        else if (u.role === 'delivery') profile = await DeliveryPartner.findOne({ user: u._id });
        else if (u.role === 'supplier') profile = await Supplier.findOne({ user: u._id });

        return {
          ...u,
          profile,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enhancedUsers.length,
      users: enhancedUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve, reject, or update user verification status
// @route   PUT /api/admin/verifications/:id
// @access  Private (Admin)
exports.updateVerificationStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body; // status: 'verified', 'rejected', 'suspended'
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.verificationStatus = status;
    if (note) user.verificationNote = note;
    if (status === 'suspended') user.isActive = false;
    else if (status === 'verified') user.isActive = true;

    await user.save();

    // Audit log
    await AuditLog.create({
      action: `USER_VERIFICATION_${status.toUpperCase()}`,
      performedBy: req.user._id,
      targetEntity: 'User',
      targetId: user._id,
      details: { role: user.role, status, note },
    });

    // Notify user
    await Notification.create({
      recipient: user._id,
      title: `Account Verification: ${status.toUpperCase()}`,
      message: `Your professional account has been ${status}. ${note || ''}`,
      type: 'verification',
      link: '/profile',
    });

    res.status(200).json({
      success: true,
      message: `User verification updated to ${status}`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
exports.getAuditLogs = async (req, res, next) => {
  try {
    const { limit = 100 } = req.query;
    const logs = await AuditLog.find()
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    next(error);
  }
};
