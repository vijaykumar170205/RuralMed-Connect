const Supplier = require('../models/Supplier');
const StockRequest = require('../models/StockRequest');
const Pharmacy = require('../models/Pharmacy');
const MedicineBatch = require('../models/MedicineBatch');
const Inventory = require('../models/Inventory');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Get suppliers directory
// @route   GET /api/suppliers
// @access  Private (Pharmacy, Admin)
exports.getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find()
      .populate('user', 'name email mobile address verificationStatus');

    res.status(200).json({
      success: true,
      count: suppliers.length,
      suppliers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Pharmacy creates stock replenishment request to supplier
// @route   POST /api/suppliers/stock-requests
// @access  Private (Pharmacy)
exports.createStockRequest = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy profile not found' });
    }

    const { supplierId, items, totalAmount, notes } = req.body;
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    const stockRequest = await StockRequest.create({
      pharmacy: pharmacy._id,
      supplier: supplierId,
      items,
      totalAmount,
      status: 'Pending',
      notes: notes || '',
    });

    // Notify supplier
    await Notification.create({
      recipient: supplier.user,
      title: 'New Wholesale Replenishment Request',
      message: `${pharmacy.pharmacyName} placed a stock order for ${items.length} items (Total: ₹${totalAmount}).`,
      type: 'inventory',
      link: `/supplier/orders/${stockRequest._id}`,
    });

    res.status(201).json({
      success: true,
      message: 'Stock replenishment request submitted to wholesale supplier.',
      stockRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock requests (for pharmacy or supplier)
// @route   GET /api/suppliers/stock-requests
// @access  Private
exports.getStockRequests = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'pharmacy') {
      const pharmacy = await Pharmacy.findOne({ user: req.user._id });
      if (pharmacy) query.pharmacy = pharmacy._id;
    } else if (req.user.role === 'supplier') {
      const supplier = await Supplier.findOne({ user: req.user._id });
      if (supplier) query.supplier = supplier._id;
    }

    const stockRequests = await StockRequest.find(query)
      .populate('pharmacy')
      .populate('supplier')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: stockRequests.length,
      stockRequests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Supplier updates stock request status (Accepted, Dispatched, Rejected)
// @route   PUT /api/suppliers/stock-requests/:id/status
// @access  Private (Supplier)
exports.updateStockRequestStatus = async (req, res, next) => {
  try {
    const supplier = await Supplier.findOne({ user: req.user._id });
    const stockRequest = await StockRequest.findOne({
      _id: req.params.id,
      supplier: supplier._id,
    }).populate('pharmacy');

    if (!stockRequest) {
      return res.status(404).json({ success: false, message: 'Stock request not found' });
    }

    const { status, dispatchInfo, rejectionReason } = req.body;
    stockRequest.status = status;
    if (dispatchInfo) stockRequest.dispatchInfo = dispatchInfo;
    if (rejectionReason) stockRequest.rejectionReason = rejectionReason;

    await stockRequest.save();

    // Notify pharmacy
    await Notification.create({
      recipient: stockRequest.pharmacy.user,
      title: `Stock Replenishment: ${status}`,
      message: `Your wholesale order ${stockRequest.requestNumber} status is now: ${status}.`,
      type: 'inventory',
      link: `/pharmacy/stock-requests`,
    });

    res.status(200).json({
      success: true,
      message: `Stock request updated to ${status}`,
      stockRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Pharmacy confirms receipt of stock and creates batches in inventory
// @route   POST /api/suppliers/stock-requests/:id/confirm-receipt
// @access  Private (Pharmacy)
exports.confirmStockReceipt = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    const stockRequest = await StockRequest.findOne({
      _id: req.params.id,
      pharmacy: pharmacy._id,
    });

    if (!stockRequest) {
      return res.status(404).json({ success: false, message: 'Stock request not found' });
    }

    stockRequest.status = 'Delivered';
    stockRequest.deliveryConfirmedAt = new Date();
    await stockRequest.save();

    // Auto-create batches in pharmacy inventory for each supplied item
    const createdBatches = [];
    for (const item of stockRequest.items) {
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 2); // 2 year standard shelf life

      const batchNumber = 'BAT-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(10 + Math.random() * 90);
      const sellingPrice = Math.round(item.wholesaleUnitPrice * 1.25); // Standard 25% pharmacy margin

      const batch = await MedicineBatch.create({
        medicine: item.medicine,
        pharmacy: pharmacy._id,
        batchNumber,
        manufacturer: 'Odisha Pharma Formulations Ltd',
        expiryDate: expiry,
        purchasePrice: item.wholesaleUnitPrice,
        sellingPrice,
        initialQuantity: item.requestedQuantity,
        currentQuantity: item.requestedQuantity,
      });

      // Update Inventory
      let inv = await Inventory.findOne({
        pharmacy: pharmacy._id,
        medicine: item.medicine,
      });

      if (!inv) {
        inv = new Inventory({
          pharmacy: pharmacy._id,
          medicine: item.medicine,
          totalAvailableQuantity: item.requestedQuantity,
          sellingPrice,
          stockStatus: 'In Stock',
        });
      } else {
        inv.totalAvailableQuantity += item.requestedQuantity;
        inv.sellingPrice = sellingPrice;
        inv.stockStatus = 'In Stock';
      }
      inv.lastUpdated = new Date();
      await inv.save();

      createdBatches.push(batch);
    }

    res.status(200).json({
      success: true,
      message: 'Stock receipt confirmed! Inventory batches created and quantities replenished.',
      createdBatchesCount: createdBatches.length,
      stockRequest,
    });
  } catch (error) {
    next(error);
  }
};
