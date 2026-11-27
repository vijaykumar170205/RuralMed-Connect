const AvailabilitySearch = require('../models/AvailabilitySearch');
const Pharmacy = require('../models/Pharmacy');
const DeliveryPartner = require('../models/DeliveryPartner');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Pharmacy creates an unregistered shop availability check task
// @route   POST /api/availability-searches
// @access  Private (Pharmacy)
exports.createSearchTask = async (req, res, next) => {
  try {
    const { medicineName, requiredQuantity = 1, deliveryPartnerId, targetShops = [] } = req.body;

    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy profile not found' });
    }

    let deliveryPartner = await DeliveryPartner.findById(deliveryPartnerId).populate('user');
    if (!deliveryPartner) {
      deliveryPartner = await DeliveryPartner.findOne({ user: deliveryPartnerId }).populate('user');
    }
    if (!deliveryPartner) {
      deliveryPartner = await DeliveryPartner.findOne().populate('user');
    }
    if (!deliveryPartner) {
      return res.status(404).json({ success: false, message: 'Delivery partner not found' });
    }

    const defaultShops = targetShops.length > 0 ? targetShops : [
      { shopName: 'Maa Mangala Medical Store (Unregistered)', shopAddress: 'Pipili Bypass Chowk', status: 'Pending Check' },
      { shopName: 'Biswanath Pharma Store', shopAddress: 'Near Block Colony', status: 'Pending Check' },
      { shopName: 'Gramin Aushadhalaya', shopAddress: 'Hat Square', status: 'Pending Check' },
    ];

    const task = await AvailabilitySearch.create({
      pharmacy: pharmacy._id,
      pharmacyUser: req.user._id,
      medicineName,
      requiredQuantity,
      deliveryPartner: deliveryPartner._id,
      deliveryPartnerUser: deliveryPartner.user._id,
      targetShops: defaultShops,
      status: 'Assigned',
    });

    // Notify delivery partner
    await Notification.create({
      recipient: deliveryPartner.user._id,
      title: 'New Medicine Availability Search Task',
      message: `${pharmacy.pharmacyName} assigned you to check nearby local shops for ${medicineName}.`,
      type: 'request',
      link: '/delivery',
    });

    if (req.io) {
      req.io.to(`user_${deliveryPartner.user._id}`).emit('notification', {
        title: 'New Search Task Assigned',
        message: `Verify availability for ${medicineName} at local stores.`,
      });
    }

    await AuditLog.create({
      action: 'AVAILABILITY_SEARCH_ASSIGNED',
      performedBy: req.user._id,
      targetEntity: 'AvailabilitySearch',
      targetId: task._id,
      details: { medicineName, deliveryPartner: deliveryPartner.user.name },
    });

    res.status(201).json({
      success: true,
      message: `Availability search task assigned to delivery partner ${deliveryPartner.user.name}.`,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get availability search tasks (for Pharmacy or Delivery Partner)
// @route   GET /api/availability-searches
// @access  Private
exports.getMySearchTasks = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'pharmacy') {
      query.pharmacyUser = req.user._id;
    } else if (req.user.role === 'delivery') {
      query.deliveryPartnerUser = req.user._id;
    }

    const tasks = await AvailabilitySearch.find(query)
      .populate('pharmacy', 'pharmacyName contactNumber')
      .populate('deliveryPartnerUser', 'name mobile')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delivery partner updates search task findings and live location
// @route   PUT /api/availability-searches/:id/progress
// @access  Private (Delivery Partner)
exports.updateSearchProgress = async (req, res, next) => {
  try {
    const { targetShops, status, location, summaryNotes } = req.body;
    const task = await AvailabilitySearch.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Search task not found' });
    }

    if (targetShops) task.targetShops = targetShops;
    if (status) task.status = status;
    if (summaryNotes) task.summaryNotes = summaryNotes;
    if (location && location.lat && location.lng) {
      task.deliveryPartnerLocation = {
        lat: location.lat,
        lng: location.lng,
        lastUpdated: new Date(),
      };
    }

    await task.save();

    // Emit live update to pharmacy room
    if (req.io) {
      req.io.to(`user_${task.pharmacyUser}`).emit('search_task_progress', {
        taskId: task._id,
        status: task.status,
        location: task.deliveryPartnerLocation,
        targetShops: task.targetShops,
      });
    }

    // If completed, notify pharmacy
    if (status === 'Completed') {
      const verifiedCount = task.targetShops.filter((s) => s.status === 'Verified Available').length;
      await Notification.create({
        recipient: task.pharmacyUser,
        title: 'Availability Search Completed',
        message: `Delivery partner finished local shop verification for ${task.medicineName} (${verifiedCount} shops reported stock).`,
        type: 'request',
        link: '/pharmacy',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task progress updated successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
};
