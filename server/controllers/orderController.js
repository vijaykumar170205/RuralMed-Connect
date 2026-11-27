const Order = require('../models/Order');
const Pharmacy = require('../models/Pharmacy');
const DeliveryPartner = require('../models/DeliveryPartner');
const MedicineBatch = require('../models/MedicineBatch');
const Inventory = require('../models/Inventory');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { bundleVillageDeliveries } = require('../services/sharedDeliveryEngine');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Patient)
exports.createOrder = async (req, res, next) => {
  try {
    const {
      pharmacyId,
      items,
      totalAmount,
      orderType = 'delivery',
      deliveryAddress,
      prescriptionId,
      isUrgent = false,
      urgencyLevel = 'Normal',
    } = req.body;

    const pharmacy = await Pharmacy.findById(pharmacyId);
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy not found' });
    }

    const order = await Order.create({
      patient: req.user._id,
      pharmacy: pharmacyId,
      prescription: prescriptionId || null,
      items,
      totalAmount,
      orderType,
      deliveryAddress: deliveryAddress || {
        village: req.user.address?.village || '',
        district: req.user.address?.district || 'Khordha',
        pincode: req.user.address?.pincode || '',
        fullAddress: req.user.address?.fullAddress || '',
        contactMobile: req.user.mobile,
        coordinates: req.user.address?.location?.coordinates || [85.8245, 20.2961],
      },
      isUrgent,
      urgencyLevel,
      status: 'Submitted',
      milestones: [{
        status: 'Submitted',
        timestamp: new Date(),
        note: 'Order submitted by patient, awaiting pharmacy review',
        updatedBy: req.user._id,
      }],
    });

    // Notify pharmacy
    await Notification.create({
      recipient: pharmacy.user,
      title: `New Order: ${order.orderNumber}`,
      message: `Patient ${req.user.name} placed a new order for ₹${totalAmount}.`,
      type: 'order',
      link: `/pharmacy/orders/${order._id}`,
    });

    await AuditLog.create({
      action: 'ORDER_CREATED',
      performedBy: req.user._id,
      targetEntity: 'Order',
      targetId: order._id,
      details: { orderNumber: order.orderNumber, totalAmount },
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Waiting for pharmacy confirmation.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders relevant to logged-in user
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    } else if (req.user.role === 'pharmacy') {
      const pharmacy = await Pharmacy.findOne({ user: req.user._id });
      if (pharmacy) {
        query.pharmacy = pharmacy._id;
      }
    } else if (req.user.role === 'delivery') {
      const deliveryPartner = await DeliveryPartner.findOne({ user: req.user._id });
      if (deliveryPartner) {
        query.deliveryPartner = deliveryPartner._id;
      }
    }

    const { status } = req.query;
    if (status && status !== 'All') {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('patient', 'name email mobile address')
      .populate('pharmacy')
      .populate('deliveryPartner')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available deliveries for delivery partners (with Innovation 6 Shared Village Delivery)
// @route   GET /api/orders/available-deliveries
// @access  Private (Delivery Partner)
exports.getAvailableDeliveries = async (req, res, next) => {
  try {
    const orders = await Order.find({
      orderType: 'delivery',
      status: { $in: ['Ready for Pickup', 'Accepted', 'Preparing'] },
      deliveryPartner: null,
    })
      .populate('pharmacy')
      .populate('patient', 'name mobile address')
      .sort({ createdAt: 1 });

    // Apply Village-Based Shared Delivery algorithm
    const bundledRoutes = bundleVillageDeliveries(orders);

    res.status(200).json({
      success: true,
      totalOrders: orders.length,
      totalBundledRoutes: bundledRoutes.length,
      routes: bundledRoutes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept delivery assignment (single order or shared village bundle)
// @route   POST /api/orders/:id/accept-delivery
// @access  Private (Delivery Partner)
exports.acceptDeliveryAssignment = async (req, res, next) => {
  try {
    const deliveryPartner = await DeliveryPartner.findOne({ user: req.user._id });
    if (!deliveryPartner) {
      return res.status(404).json({ success: false, message: 'Delivery partner profile not found' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.deliveryPartner && order.deliveryPartner.toString() !== deliveryPartner._id.toString()) {
      return res.status(400).json({ success: false, message: 'Order already claimed by another delivery partner' });
    }

    order.deliveryPartner = deliveryPartner._id;
    order.status = 'Delivery Assigned';
    order.milestones.push({
      status: 'Delivery Assigned',
      timestamp: new Date(),
      note: `Delivery assigned to partner ${req.user.name} (${deliveryPartner.vehicleType})`,
      updatedBy: req.user._id,
    });
    await order.save();

    deliveryPartner.currentDeliveriesCount = (deliveryPartner.currentDeliveriesCount || 0) + 1;
    await deliveryPartner.save();

    // Notify patient
    await Notification.create({
      recipient: order.patient,
      title: 'Delivery Partner Assigned',
      message: `${req.user.name} has been assigned for your medicine delivery. Your OTP is: ${order.deliveryOtp}`,
      type: 'order',
      link: `/patient/orders/${order._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Delivery assignment accepted!',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status across milestone lifecycle
// @route   PUT /api/orders/:id/status
// @access  Private (Pharmacy, Delivery, Admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, rejectionReason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Role safety checks
    if (req.user.role === 'pharmacy') {
      const pharmacy = await Pharmacy.findOne({ user: req.user._id });
      if (order.pharmacy.toString() !== pharmacy._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized for this pharmacy order' });
      }

      // If Pharmacy accepts order, deduct/reserve batch stock
      if (status === 'Accepted' && order.status !== 'Accepted') {
        for (const item of order.items) {
          if (item.medicine) {
            // Find batch to allocate
            const batch = await MedicineBatch.findOne({
              pharmacy: pharmacy._id,
              medicine: item.medicine,
              currentQuantity: { $gte: item.quantity },
              isRecalled: false,
              expiryDate: { $gt: new Date() },
            }).sort({ expiryDate: 1 }); // FEFO - First Expiry First Out

            if (batch) {
              batch.currentQuantity -= item.quantity;
              await batch.save();
              item.batchNumber = batch.batchNumber;
              item.batchId = batch._id;
            }

            // Update inventory totals
            const inventory = await Inventory.findOne({
              pharmacy: pharmacy._id,
              medicine: item.medicine,
            });
            if (inventory) {
              inventory.totalAvailableQuantity = Math.max(0, inventory.totalAvailableQuantity - item.quantity);
              inventory.stockStatus = inventory.totalAvailableQuantity <= 0 ? 'Out of Stock' : (inventory.totalAvailableQuantity <= inventory.minimumStockThreshold ? 'Low Stock' : 'In Stock');
              inventory.lastUpdated = new Date();
              await inventory.save();
            }
          }
        }
      }
    }

    if (rejectionReason) {
      order.rejectionReason = rejectionReason;
    }

    order.status = status;
    order.milestones.push({
      status,
      timestamp: new Date(),
      note: note || `Order updated to ${status}`,
      updatedBy: req.user._id,
    });

    await order.save();

    // Notify patient
    await Notification.create({
      recipient: order.patient,
      title: `Order Update: ${status}`,
      message: `Your medicine order ${order.orderNumber} is now: ${status}.`,
      type: 'order',
      link: `/patient/orders/${order._id}`,
    });

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify delivery OTP and finalize delivery
// @route   POST /api/orders/:id/verify-otp
// @access  Private (Delivery Partner)
exports.verifyDeliveryOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.deliveryOtp !== otp?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Delivery OTP. Please request the 4-digit OTP from the recipient patient.',
      });
    }

    order.status = 'Delivered';
    order.paymentStatus = 'Completed';
    order.milestones.push({
      status: 'Delivered',
      timestamp: new Date(),
      note: 'Medicine successfully handed over. Recipient OTP verified.',
      updatedBy: req.user._id,
    });
    await order.save();

    // Update delivery partner metrics
    const partner = await DeliveryPartner.findOne({ user: req.user._id });
    if (partner) {
      partner.totalDeliveriesCompleted = (partner.totalDeliveriesCompleted || 0) + 1;
      partner.currentDeliveriesCount = Math.max(0, (partner.currentDeliveriesCount || 1) - 1);
      await partner.save();
    }

    // Update pharmacy completed counter
    await Pharmacy.findByIdAndUpdate(order.pharmacy, {
      $inc: { totalOrdersCompleted: 1 },
    });

    // Notify patient
    await Notification.create({
      recipient: order.patient,
      title: 'Order Delivered Successfully!',
      message: `Your order ${order.orderNumber} has been delivered. Thank you for using RuralMed Connect.`,
      type: 'order',
      link: `/patient/orders/${order._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Delivery confirmed and finalized with verified OTP!',
      order,
    });
  } catch (error) {
    next(error);
  }
};
