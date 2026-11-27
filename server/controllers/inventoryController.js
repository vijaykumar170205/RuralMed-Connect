const Inventory = require('../models/Inventory');
const MedicineBatch = require('../models/MedicineBatch');
const Medicine = require('../models/Medicine');
const Pharmacy = require('../models/Pharmacy');
const Order = require('../models/Order');
const MedicineRequest = require('../models/MedicineRequest');
const StockRequest = require('../models/StockRequest');
const AuditLog = require('../models/AuditLog');

// Helper to determine stock status
const calculateStockStatus = (quantity, threshold = 15) => {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= threshold) return 'Low Stock';
  return 'In Stock';
};

// @desc    Get inventory for logged-in pharmacy
// @route   GET /api/inventory
// @access  Private (Pharmacy)
exports.getMyInventory = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy profile not found' });
    }

    const { status, search, page = 1, limit = 50 } = req.query;
    const query = { pharmacy: pharmacy._id };

    if (status && status !== 'All') {
      query.stockStatus = status;
    }

    const inventories = await Inventory.find(query)
      .populate('medicine')
      .sort({ updatedAt: -1 });

    // Filter by medicine name if search query provided
    let filtered = inventories;
    if (search && search.trim()) {
      const term = search.toLowerCase();
      filtered = inventories.filter(
        (inv) =>
          inv.medicine?.name.toLowerCase().includes(term) ||
          inv.medicine?.genericName.toLowerCase().includes(term) ||
          inv.medicine?.brandName?.toLowerCase().includes(term)
      );
    }

    // Attach batch summaries
    const enhanced = await Promise.all(
      filtered.map(async (inv) => {
        const batches = await MedicineBatch.find({
          pharmacy: pharmacy._id,
          medicine: inv.medicine?._id,
          currentQuantity: { $gt: 0 },
        }).sort({ expiryDate: 1 });

        return {
          ...inv.toObject(),
          batchCount: batches.length,
          batches,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enhanced.length,
      data: enhanced,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new medicine batch and update inventory
// @route   POST /api/inventory/batches
// @access  Private (Pharmacy)
exports.addBatch = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy profile not found' });
    }

    const {
      medicineId,
      batchNumber,
      manufacturer,
      manufacturingDate,
      expiryDate,
      purchasePrice,
      sellingPrice,
      quantity,
    } = req.body;

    // Check expiry date
    if (new Date(expiryDate) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot add an already expired medicine batch into inventory.',
      });
    }

    // Create batch
    const batch = await MedicineBatch.create({
      medicine: medicineId,
      pharmacy: pharmacy._id,
      batchNumber,
      manufacturer,
      manufacturingDate,
      expiryDate,
      purchasePrice,
      sellingPrice,
      initialQuantity: quantity,
      currentQuantity: quantity,
    });

    // Update or create Inventory record
    let inventory = await Inventory.findOne({
      pharmacy: pharmacy._id,
      medicine: medicineId,
    });

    if (!inventory) {
      inventory = new Inventory({
        pharmacy: pharmacy._id,
        medicine: medicineId,
        totalAvailableQuantity: 0,
        minimumStockThreshold: 15,
        sellingPrice,
      });
    }

    // Recalculate total available quantity across all non-expired, non-recalled batches
    const activeBatches = await MedicineBatch.find({
      pharmacy: pharmacy._id,
      medicine: medicineId,
      isRecalled: false,
      expiryDate: { $gt: new Date() },
    });

    const totalQty = activeBatches.reduce((acc, b) => acc + (b.currentQuantity - b.reservedQuantity), 0);
    inventory.totalAvailableQuantity = totalQty;
    inventory.sellingPrice = sellingPrice;
    inventory.stockStatus = calculateStockStatus(totalQty, inventory.minimumStockThreshold);
    inventory.lastUpdated = new Date();
    await inventory.save();

    pharmacy.lastInventoryUpdate = new Date();
    await pharmacy.save();

    await AuditLog.create({
      action: 'BATCH_ADDED',
      performedBy: req.user._id,
      targetEntity: 'Inventory',
      targetId: inventory._id,
      details: { batchNumber, quantity, sellingPrice },
    });

    res.status(201).json({
      success: true,
      message: 'Batch added and inventory updated successfully',
      batch,
      inventory,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update batch details (e.g. mark recalled or adjust count)
// @route   PUT /api/inventory/batches/:id
// @access  Private (Pharmacy)
exports.updateBatch = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    const batch = await MedicineBatch.findOne({
      _id: req.params.id,
      pharmacy: pharmacy._id,
    });

    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    const { currentQuantity, sellingPrice, isRecalled, recallReason } = req.body;
    if (currentQuantity !== undefined) batch.currentQuantity = currentQuantity;
    if (sellingPrice !== undefined) batch.sellingPrice = sellingPrice;
    if (isRecalled !== undefined) {
      batch.isRecalled = isRecalled;
      batch.recallReason = recallReason || 'Recalled by manufacturer or safety notice';
    }

    await batch.save();

    // Recompute inventory
    const activeBatches = await MedicineBatch.find({
      pharmacy: pharmacy._id,
      medicine: batch.medicine,
      isRecalled: false,
      expiryDate: { $gt: new Date() },
    });

    const totalQty = activeBatches.reduce((acc, b) => acc + Math.max(0, b.currentQuantity - b.reservedQuantity), 0);

    const inventory = await Inventory.findOne({
      pharmacy: pharmacy._id,
      medicine: batch.medicine,
    });

    if (inventory) {
      inventory.totalAvailableQuantity = totalQty;
      if (sellingPrice) inventory.sellingPrice = sellingPrice;
      inventory.stockStatus = calculateStockStatus(totalQty, inventory.minimumStockThreshold);
      inventory.lastUpdated = new Date();
      await inventory.save();
    }

    res.status(200).json({
      success: true,
      message: 'Batch updated successfully',
      batch,
      inventory,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pharmacy overview metrics
// @route   GET /api/inventory/dashboard-metrics
// @access  Private (Pharmacy)
exports.getPharmacyMetrics = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy profile not found' });
    }

    const totalMedicines = await Inventory.countDocuments({ pharmacy: pharmacy._id });
    const lowStockCount = await Inventory.countDocuments({
      pharmacy: pharmacy._id,
      stockStatus: 'Low Stock',
    });
    const outOfStockCount = await Inventory.countDocuments({
      pharmacy: pharmacy._id,
      stockStatus: 'Out of Stock',
    });

    // Batches expiring in next 60 days
    const next60Days = new Date();
    next60Days.setDate(next60Days.getDate() + 60);

    const expiringBatches = await MedicineBatch.find({
      pharmacy: pharmacy._id,
      currentQuantity: { $gt: 0 },
      expiryDate: { $gt: new Date(), $lte: next60Days },
    }).populate('medicine', 'name genericName brandName strength');

    // Today's orders
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayOrdersCount = await Order.countDocuments({
      pharmacy: pharmacy._id,
      createdAt: { $gte: startOfToday },
    });

    const pendingRequestsCount = await MedicineRequest.countDocuments({
      $or: [{ targetPharmacy: pharmacy._id }, { isBroadcast: true }],
      status: 'Open',
    });

    const pendingSupplierRequests = await StockRequest.countDocuments({
      pharmacy: pharmacy._id,
      status: { $in: ['Pending', 'Accepted', 'Dispatched'] },
    });

    res.status(200).json({
      success: true,
      metrics: {
        totalMedicines,
        lowStockCount,
        outOfStockCount,
        expiringBatchesCount: expiringBatches.length,
        todayOrdersCount,
        pendingRequestsCount,
        pendingSupplierRequests,
        lastInventoryUpdate: pharmacy.lastInventoryUpdate,
      },
      expiringBatches,
    });
  } catch (error) {
    next(error);
  }
};
