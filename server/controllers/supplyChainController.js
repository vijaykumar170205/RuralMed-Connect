const SupplyChainInventory = require('../models/SupplyChainInventory');
const SupplyChainOrder = require('../models/SupplyChainOrder');
const MedicineBatch = require('../models/MedicineBatch');
const Inventory = require('../models/Inventory');
const Pharmacy = require('../models/Pharmacy');
const Wholesaler = require('../models/Wholesaler');
const Distributor = require('../models/Distributor');
const Manufacturer = require('../models/Manufacturer');
const User = require('../models/User');
const Medicine = require('../models/Medicine');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Get supply chain inventory for logged in B2B tier
// @route   GET /api/supply-chain/inventory
// @access  Private (Wholesaler, Distributor, Manufacturer, Admin)
exports.getMyInventory = async (req, res, next) => {
  try {
    const ownerId = req.query.ownerId || req.user._id;
    const inventory = await SupplyChainInventory.find({ owner: ownerId })
      .populate('medicine')
      .sort({ expiryDate: 1 });

    res.status(200).json({
      success: true,
      count: inventory.length,
      inventory,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add / Produce a new medicine batch into supply chain tier
// @route   POST /api/supply-chain/inventory/batches
// @access  Private (Wholesaler, Distributor, Manufacturer)
exports.addTierBatch = async (req, res, next) => {
  try {
    const {
      medicineId,
      batchNumber,
      manufacturingDate,
      expiryDate,
      purchasePrice,
      sellingPrice,
      quantity,
      minimumStockThreshold = 40,
      locationZone = 'Zone A',
    } = req.body;

    const med = await Medicine.findById(medicineId);
    if (!med) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    let ownerRole = req.user.role;
    if (ownerRole === 'supplier') ownerRole = 'wholesaler';

    const qty = parseInt(quantity, 10);
    const status = qty <= 0 ? 'Out of Stock' : qty <= minimumStockThreshold ? 'Low Stock' : 'In Stock';

    const item = await SupplyChainInventory.create({
      ownerRole,
      owner: req.user._id,
      medicine: medicineId,
      batchNumber: batchNumber || `BCH-${Date.now().toString(36).toUpperCase()}`,
      manufacturingDate: manufacturingDate ? new Date(manufacturingDate) : new Date(),
      expiryDate: new Date(expiryDate),
      purchasePrice: parseFloat(purchasePrice) || 0,
      sellingPrice: parseFloat(sellingPrice) || 0,
      availableQuantity: qty,
      minimumStockThreshold,
      stockStatus: status,
      locationZone,
    });

    await AuditLog.create({
      action: 'SUPPLY_CHAIN_BATCH_ADDED',
      performedBy: req.user._id,
      targetEntity: 'SupplyChainInventory',
      targetId: item._id,
      details: { medicine: med.name, batchNumber: item.batchNumber, quantity: qty, ownerRole },
    });

    res.status(201).json({
      success: true,
      message: `Batch ${item.batchNumber} added to ${ownerRole} inventory successfully.`,
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create B2B Purchase Order (Pharmacy->Wholesaler, Wholesaler->Distributor, Distributor->Manufacturer)
// @route   POST /api/supply-chain/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const { sellerId, items = [], notes = '' } = req.body;

    const seller = await User.findById(sellerId);
    if (!seller) {
      return res.status(404).json({ success: false, message: 'Supplier / Seller not found' });
    }

    let buyerRole = req.user.role;
    if (buyerRole === 'supplier') buyerRole = 'wholesaler';
    let sellerRole = seller.role;
    if (sellerRole === 'supplier') sellerRole = 'wholesaler';

    let totalAmount = 0;
    const orderItems = [];

    for (const it of items) {
      const q = parseInt(it.quantity, 10);
      const price = parseFloat(it.unitPrice);
      const lineTotal = q * price;
      totalAmount += lineTotal;

      orderItems.push({
        medicine: it.medicineId || it.medicine,
        medicineName: it.medicineName,
        batchNumber: it.batchNumber || '',
        quantity: q,
        unitPrice: price,
        totalPrice: lineTotal,
      });
    }

    const order = await SupplyChainOrder.create({
      buyerRole,
      buyer: req.user._id,
      buyerName: req.user.name,
      sellerRole,
      seller: seller._id,
      sellerName: seller.name,
      items: orderItems,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      notes,
      status: 'Pending',
    });

    // Notify seller
    await Notification.create({
      recipient: seller._id,
      title: `New B2B Supply Order: ${order.orderNumber}`,
      message: `${req.user.name} (${buyerRole}) submitted purchase order for ${orderItems.length} items (Total: ₹${totalAmount}).`,
      type: 'inventory',
      link: `/${sellerRole}`,
    });

    if (req.io) {
      req.io.to(`user_${seller._id}`).emit('notification', {
        title: 'New B2B Purchase Order',
        message: `${req.user.name} ordered ${orderItems.length} medicines.`,
      });
    }

    await AuditLog.create({
      action: 'SUPPLY_CHAIN_ORDER_PLACED',
      performedBy: req.user._id,
      targetEntity: 'SupplyChainOrder',
      targetId: order._id,
      details: { orderNumber: order.orderNumber, totalAmount, buyerRole, sellerRole },
    });

    res.status(201).json({
      success: true,
      message: `B2B purchase order ${order.orderNumber} sent to ${seller.name}.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get supply chain orders (incoming and outgoing)
// @route   GET /api/supply-chain/orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const incoming = await SupplyChainOrder.find({ seller: req.user._id })
      .populate('buyer', 'name email mobile address')
      .sort({ createdAt: -1 });

    const outgoing = await SupplyChainOrder.find({ buyer: req.user._id })
      .populate('seller', 'name email mobile address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      incomingCount: incoming.length,
      outgoingCount: outgoing.length,
      incoming,
      outgoing,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update supply chain order status (Dispatch, Deliver & Auto Stock Transfer)
// @route   PUT /api/supply-chain/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingNumber } = req.body;
    const order = await SupplyChainOrder.findById(req.params.id)
      .populate('buyer')
      .populate('seller');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    if (status === 'Dispatched') {
      order.dispatchDate = new Date();

      // Deduct stock from seller's inventory
      for (const item of order.items) {
        const scStock = await SupplyChainInventory.findOne({
          owner: order.seller._id,
          medicine: item.medicine,
          availableQuantity: { $gt: 0 },
        }).sort({ expiryDate: 1 });

        if (scStock) {
          scStock.availableQuantity = Math.max(0, scStock.availableQuantity - item.quantity);
          scStock.stockStatus =
            scStock.availableQuantity <= 0
              ? 'Out of Stock'
              : scStock.availableQuantity <= scStock.minimumStockThreshold
              ? 'Low Stock'
              : 'In Stock';
          await scStock.save();
        }
      }
    }

    if (status === 'Delivered') {
      order.deliveryDate = new Date();

      // Atomically credit stock to buyer
      if (order.buyerRole === 'pharmacy') {
        const pharm = await Pharmacy.findOne({ user: order.buyer._id });
        if (pharm) {
          for (const item of order.items) {
            const exp = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year out default
            const batchNum = item.batchNumber || `BCH-${Date.now().toString(36).toUpperCase()}`;

            await MedicineBatch.create({
              medicine: item.medicine,
              pharmacy: pharm._id,
              batchNumber: batchNum,
              manufacturer: order.seller.name,
              expiryDate: exp,
              purchasePrice: item.unitPrice,
              sellingPrice: Math.round(item.unitPrice * 1.3),
              initialQuantity: item.quantity,
              currentQuantity: item.quantity,
            });

            let inv = await Inventory.findOne({ pharmacy: pharm._id, medicine: item.medicine });
            if (!inv) {
              inv = await Inventory.create({
                pharmacy: pharm._id,
                medicine: item.medicine,
                totalAvailableQuantity: item.quantity,
                minimumStockThreshold: 15,
                stockStatus: 'In Stock',
                sellingPrice: Math.round(item.unitPrice * 1.3),
              });
            } else {
              inv.totalAvailableQuantity += item.quantity;
              inv.stockStatus = 'In Stock';
              await inv.save();
            }
          }
        }
      } else if (order.buyerRole === 'wholesaler' || order.buyerRole === 'distributor') {
        // Credit to buyer's SupplyChainInventory
        for (const item of order.items) {
          const exp = new Date(Date.now() + 450 * 24 * 60 * 60 * 1000);
          await SupplyChainInventory.create({
            ownerRole: order.buyerRole,
            owner: order.buyer._id,
            medicine: item.medicine,
            batchNumber: item.batchNumber || `BCH-${Date.now().toString(36).toUpperCase()}`,
            expiryDate: exp,
            purchasePrice: item.unitPrice,
            sellingPrice: Math.round(item.unitPrice * 1.15),
            availableQuantity: item.quantity,
            minimumStockThreshold: 40,
            stockStatus: 'In Stock',
          });
        }
      }

      await AuditLog.create({
        action: 'SUPPLY_CHAIN_TRANSFER_COMPLETED',
        performedBy: req.user._id,
        targetEntity: 'SupplyChainOrder',
        targetId: order._id,
        details: {
          from: order.seller.name,
          to: order.buyer.name,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
        },
      });
    }

    await order.save();

    // Notify buyer
    await Notification.create({
      recipient: order.buyer._id,
      title: `Order ${order.orderNumber} ${status}`,
      message: `Your supply order from ${order.seller.name} is now ${status}.`,
      type: 'inventory',
      link: `/${order.buyerRole}`,
    });

    res.status(200).json({
      success: true,
      message: `Order marked as ${status}. Stock movements synchronized across supply chain.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List authorized supply chain partners (Wholesalers, Distributors, Manufacturers)
// @route   GET /api/supply-chain/partners
// @access  Private
exports.getPartners = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = { verificationStatus: 'verified' };
    if (role) {
      query.role = role === 'supplier' ? { $in: ['supplier', 'wholesaler'] } : role;
    } else {
      query.role = { $in: ['wholesaler', 'distributor', 'manufacturer', 'supplier'] };
    }

    const partners = await User.find(query)
      .select('name email mobile role address verificationStatus')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: partners.length,
      partners,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Central supply chain analytics for Super Admin
// @route   GET /api/supply-chain/central-analytics
// @access  Private (Admin)
exports.getCentralAnalytics = async (req, res, next) => {
  try {
    const [
      pharmaciesCount,
      wholesalersCount,
      distributorsCount,
      manufacturersCount,
      medicinesCount,
      pharmacyBatches,
      b2bInventory,
      recentOrders,
    ] = await Promise.all([
      Pharmacy.countDocuments(),
      User.countDocuments({ role: { $in: ['wholesaler', 'supplier'] } }),
      User.countDocuments({ role: 'distributor' }),
      User.countDocuments({ role: 'manufacturer' }),
      Medicine.countDocuments(),
      MedicineBatch.aggregate([
        { $group: { _id: null, totalStock: { $sum: '$currentQuantity' } } },
      ]),
      SupplyChainInventory.aggregate([
        { $group: { _id: '$ownerRole', totalUnits: { $sum: '$availableQuantity' } } },
      ]),
      SupplyChainOrder.find().sort({ createdAt: -1 }).limit(10),
    ]);

    const pharmacyStock = pharmacyBatches[0]?.totalStock || 0;
    const b2bStockMap = {};
    b2bInventory.forEach((b) => {
      b2bStockMap[b._id] = b.totalUnits;
    });

    const totalEcosystemStock =
      pharmacyStock +
      (b2bStockMap['wholesaler'] || 0) +
      (b2bStockMap['distributor'] || 0) +
      (b2bStockMap['manufacturer'] || 0);

    res.status(200).json({
      success: true,
      analytics: {
        totalPharmacies: pharmaciesCount,
        totalWholesalers: wholesalersCount,
        totalDistributors: distributorsCount,
        totalManufacturers: manufacturersCount,
        totalMedicinesCatalogued: medicinesCount,
        totalEcosystemStock,
        tierBreakdown: {
          manufacturerStock: b2bStockMap['manufacturer'] || 0,
          distributorStock: b2bStockMap['distributor'] || 0,
          wholesalerStock: b2bStockMap['wholesaler'] || 0,
          pharmacyStock,
        },
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};
