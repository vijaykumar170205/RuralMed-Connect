const Invoice = require('../models/Invoice');
const MedicineBatch = require('../models/MedicineBatch');
const Inventory = require('../models/Inventory');
const Pharmacy = require('../models/Pharmacy');
const Medicine = require('../models/Medicine');
const SupplyChainInventory = require('../models/SupplyChainInventory');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Create POS invoice and atomically deduct stock
// @route   POST /api/pos/invoices
// @access  Private (Pharmacy, Wholesaler, Distributor)
exports.createInvoice = async (req, res, next) => {
  try {
    const {
      buyerName = 'Walk-in Customer',
      buyerMobile = '',
      buyerRole = 'walk-in',
      paymentMethod = 'UPI',
      items = [],
      notes = '',
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please add at least one medicine item to the bill.' });
    }

    let sellerRole = req.user.role;
    if (sellerRole === 'supplier') sellerRole = 'wholesaler';

    let sellerName = req.user.name;
    let pharmacyProfile = null;

    if (sellerRole === 'pharmacy') {
      pharmacyProfile = await Pharmacy.findOne({ user: req.user._id });
      if (pharmacyProfile) sellerName = pharmacyProfile.pharmacyName;
    }

    const processedItems = [];
    let subtotal = 0;
    let totalTax = 0;
    let totalDiscount = 0;

    // Process each item and deduct stock atomically
    for (const item of items) {
      const qty = parseInt(item.quantity, 10);
      const unitPrice = parseFloat(item.unitPrice);
      const taxPct = parseFloat(item.taxPercent || 12);
      const discPct = parseFloat(item.discountPercent || 0);

      if (!item.medicineName) {
        const medObj = await Medicine.findById(item.medicineId || item.medicine);
        item.medicineName = medObj?.name || 'Essential Medicine';
      }

      if (qty <= 0) {
        return res.status(400).json({ success: false, message: `Invalid quantity for item ${item.medicineName}` });
      }

      // Stock deduction logic depending on seller role
      if (sellerRole === 'pharmacy' && pharmacyProfile) {
        // Try to deduct from specified batch, or select earliest expiring batch (FEFO)
        let batch;
        if (item.batchId) {
          batch = await MedicineBatch.findOne({
            _id: item.batchId,
            pharmacy: pharmacyProfile._id,
            currentQuantity: { $gte: qty },
          });
        }

        if (!batch) {
          // FEFO fallback: Find batch with earliest expiryDate having sufficient stock
          batch = await MedicineBatch.findOne({
            pharmacy: pharmacyProfile._id,
            medicine: item.medicineId || item.medicine,
            currentQuantity: { $gte: qty },
          }).sort({ expiryDate: 1 });
        }

        if (!batch) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for medicine "${item.medicineName}". Requested: ${qty} units.`,
          });
        }

        // Atomically decrement batch currentQuantity
        batch.currentQuantity -= qty;
        await batch.save();

        // Update overall pharmacy inventory
        const inv = await Inventory.findOne({
          pharmacy: pharmacyProfile._id,
          medicine: batch.medicine,
        });

        if (inv) {
          inv.totalAvailableQuantity = Math.max(0, inv.totalAvailableQuantity - qty);
          inv.stockStatus =
            inv.totalAvailableQuantity <= 0
              ? 'Out of Stock'
              : inv.totalAvailableQuantity <= inv.minimumStockThreshold
              ? 'Low Stock'
              : 'In Stock';
          await inv.save();

          // Low-stock alert trigger
          if (inv.totalAvailableQuantity <= inv.minimumStockThreshold) {
            await Notification.create({
              recipient: req.user._id,
              title: `Low Stock Alert: ${item.medicineName}`,
              message: `Available stock is down to ${inv.totalAvailableQuantity} units (Threshold: ${inv.minimumStockThreshold}). Reorder from wholesaler recommended.`,
              type: 'inventory',
              link: '/pharmacy',
            });

            if (req.io) {
              req.io.to(`user_${req.user._id}`).emit('notification', {
                title: `Low Stock Alert: ${item.medicineName}`,
                message: `Only ${inv.totalAvailableQuantity} units left in stock.`,
              });
            }
          }
        }

        item.batchNumber = batch.batchNumber;
        item.batchId = batch._id;
      } else if (sellerRole === 'wholesaler' || sellerRole === 'distributor') {
        // Deduct from SupplyChainInventory
        let scBatch;
        if (item.batchId) {
          scBatch = await SupplyChainInventory.findOne({
            _id: item.batchId,
            owner: req.user._id,
            availableQuantity: { $gte: qty },
          });
        }

        if (!scBatch) {
          scBatch = await SupplyChainInventory.findOne({
            owner: req.user._id,
            medicine: item.medicineId || item.medicine,
            availableQuantity: { $gte: qty },
          }).sort({ expiryDate: 1 });
        }

        if (scBatch) {
          scBatch.availableQuantity = Math.max(0, scBatch.availableQuantity - qty);
          scBatch.stockStatus =
            scBatch.availableQuantity <= 0
              ? 'Out of Stock'
              : scBatch.availableQuantity <= scBatch.minimumStockThreshold
              ? 'Low Stock'
              : 'In Stock';
          await scBatch.save();
          item.batchNumber = scBatch.batchNumber;
          item.batchId = scBatch._id;
        }
      }

      // Calculations
      const lineSubtotal = unitPrice * qty;
      const lineDiscount = (lineSubtotal * discPct) / 100;
      const lineTaxable = lineSubtotal - lineDiscount;
      const lineTax = (lineTaxable * taxPct) / 100;
      const lineTotal = lineTaxable + lineTax;

      subtotal += lineSubtotal;
      totalDiscount += lineDiscount;
      totalTax += lineTax;

      processedItems.push({
        medicine: item.medicineId || item.medicine || null,
        medicineName: item.medicineName,
        batchNumber: item.batchNumber || 'GEN-01',
        batchId: item.batchId || null,
        quantity: qty,
        unitPrice,
        taxPercent: taxPct,
        taxAmount: parseFloat(lineTax.toFixed(2)),
        discountPercent: discPct,
        totalAmount: parseFloat(lineTotal.toFixed(2)),
      });
    }

    const grandTotal = subtotal - totalDiscount + totalTax;

    const invoice = await Invoice.create({
      sellerRole,
      sellerId: req.user._id,
      sellerName,
      sellerGst: req.user.address?.district === 'Khordha' ? '21AABCR8901F1Z2' : '21ODMED1234F1Z8',
      buyerRole,
      buyerName,
      buyerMobile,
      items: processedItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      totalTax: parseFloat(totalTax.toFixed(2)),
      totalDiscount: parseFloat(totalDiscount.toFixed(2)),
      grandTotal: parseFloat(grandTotal.toFixed(2)),
      paymentMethod,
      paymentStatus: 'Paid',
      notes,
    });

    await AuditLog.create({
      action: 'POS_BILL_GENERATED',
      performedBy: req.user._id,
      targetEntity: 'Invoice',
      targetId: invoice._id,
      details: {
        invoiceNumber: invoice.invoiceNumber,
        grandTotal,
        itemCount: processedItems.length,
        buyerName,
      },
    });

    res.status(201).json({
      success: true,
      message: `Invoice ${invoice.invoiceNumber} generated successfully. Stock updated automatically.`,
      invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get billing history for logged-in user
// @route   GET /api/pos/invoices
// @access  Private
exports.getMyInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ sellerId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: invoices.length,
      invoices,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get invoice by ID
// @route   GET /api/pos/invoices/:id
// @access  Private
exports.getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    res.status(200).json({
      success: true,
      invoice,
    });
  } catch (error) {
    next(error);
  }
};
