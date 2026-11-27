const MedicineRequest = require('../models/MedicineRequest');
const Pharmacy = require('../models/Pharmacy');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Create medicine availability request (Direct or Broadcast)
// @route   POST /api/medicine-requests
// @access  Private (Patient, Doctor)
exports.createMedicineRequest = async (req, res, next) => {
  try {
    const {
      medicineName,
      genericName,
      strength,
      dosageForm,
      requiredQuantity = 1,
      urgency = 'Normal',
      targetPharmacyId,
      isBroadcast = false,
      broadcastRadiusKm = 30,
      patientLocation,
      prescriptionId,
      notes,
    } = req.body;

    const coords = patientLocation?.coordinates || req.user.address?.location?.coordinates || [85.8245, 20.2961];

    const medicineRequest = await MedicineRequest.create({
      requester: req.user._id,
      requesterRole: req.user.role,
      medicineName,
      genericName,
      strength,
      dosageForm,
      requiredQuantity,
      urgency,
      targetPharmacy: targetPharmacyId || null,
      isBroadcast: Boolean(isBroadcast),
      broadcastRadiusKm,
      patientLocation: {
        village: patientLocation?.village || req.user.address?.village || '',
        district: patientLocation?.district || req.user.address?.district || 'Khordha',
        pincode: patientLocation?.pincode || req.user.address?.pincode || '',
        coordinates: coords,
      },
      prescription: prescriptionId || null,
      notes: notes || '',
    });

    // Notify targeted pharmacy or create notification
    if (targetPharmacyId) {
      const targetPharm = await Pharmacy.findById(targetPharmacyId);
      if (targetPharm) {
        await Notification.create({
          recipient: targetPharm.user,
          title: `New Medicine Inquiry: ${medicineName}`,
          message: `${req.user.name} (${req.user.role}) is inquiring about availability of ${medicineName} (${requiredQuantity} units).`,
          type: 'request',
          link: `/pharmacy/requests/${medicineRequest._id}`,
        });
      }
    }

    await AuditLog.create({
      action: 'MEDICINE_REQUEST_CREATED',
      performedBy: req.user._id,
      targetEntity: 'MedicineRequest',
      targetId: medicineRequest._id,
      details: { medicineName, isBroadcast, urgency },
    });

    res.status(201).json({
      success: true,
      message: isBroadcast
        ? 'Medicine availability broadcast sent to rural pharmacies in network!'
        : 'Medicine inquiry sent directly to selected pharmacy.',
      data: medicineRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get requests relevant to logged-in user
// @route   GET /api/medicine-requests
// @access  Private
exports.getMyRequests = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'patient' || req.user.role === 'doctor') {
      query.requester = req.user._id;
    } else if (req.user.role === 'pharmacy') {
      const pharmacy = await Pharmacy.findOne({ user: req.user._id });
      if (pharmacy) {
        query.$or = [
          { targetPharmacy: pharmacy._id },
          { isBroadcast: true },
        ];
      }
    }

    const requests = await MedicineRequest.find(query)
      .populate('requester', 'name email mobile address')
      .populate('targetPharmacy')
      .populate('responses.pharmacy')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Pharmacy submits availability response
// @route   POST /api/medicine-requests/:id/respond
// @access  Private (Pharmacy)
exports.respondToRequest = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ user: req.user._id });
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy profile not found' });
    }

    const {
      responseStatus, // 'Available', 'Partially Available', 'Out of Stock', 'Expected Restock Date', 'Unable to Supply'
      availableQuantity = 0,
      unitPrice = 0,
      expectedRestockDate,
      responseNote,
    } = req.body;

    const request = await MedicineRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Medicine request not found' });
    }

    // Check if pharmacy already responded
    const existingIndex = request.responses.findIndex(
      (r) => r.pharmacy.toString() === pharmacy._id.toString()
    );

    const responseObj = {
      pharmacy: pharmacy._id,
      responseStatus,
      availableQuantity,
      unitPrice,
      expectedRestockDate: expectedRestockDate || null,
      responseNote: responseNote || '',
      respondedAt: new Date(),
    };

    if (existingIndex >= 0) {
      request.responses[existingIndex] = responseObj;
    } else {
      request.responses.push(responseObj);
    }

    if (responseStatus === 'Available') {
      request.status = 'Confirmed Available';
    } else if (responseStatus === 'Partially Available' && request.status !== 'Confirmed Available') {
      request.status = 'Partially Available';
    }

    await request.save();

    // Notify requester
    await Notification.create({
      recipient: request.requester,
      title: `Pharmacy Response: ${request.medicineName}`,
      message: `${pharmacy.pharmacyName} reported: ${responseStatus} (${availableQuantity} units @ ₹${unitPrice}/unit).`,
      type: 'request',
      link: `/patient/requests/${request._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Response recorded and requester notified.',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept confirmed pharmacy response and convert to Order
// @route   POST /api/medicine-requests/:id/convert-to-order
// @access  Private (Patient)
exports.convertRequestToOrder = async (req, res, next) => {
  try {
    const request = await MedicineRequest.findOne({
      _id: req.params.id,
      requester: req.user._id,
    });

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const { pharmacyId, deliveryType = 'delivery', deliveryAddress } = req.body;
    const selectedResponse = request.responses.find(
      (r) => r.pharmacy.toString() === pharmacyId.toString()
    );

    if (!selectedResponse) {
      return res.status(400).json({ success: false, message: 'No valid response from this pharmacy' });
    }

    const totalAmount = (selectedResponse.unitPrice || 50) * (request.requiredQuantity || 1);

    const order = await Order.create({
      patient: req.user._id,
      pharmacy: pharmacyId,
      prescription: request.prescription,
      items: [{
        medicineName: request.medicineName,
        medicine: request.prescription ? null : pharmacyId, // reference or placeholder
        quantity: request.requiredQuantity,
        unitPrice: selectedResponse.unitPrice || 50,
        totalPrice: totalAmount,
      }],
      totalAmount,
      orderType: deliveryType,
      deliveryAddress: deliveryAddress || {
        village: request.patientLocation.village || req.user.address?.village || '',
        district: request.patientLocation.district || 'Khordha',
        pincode: request.patientLocation.pincode || '',
        fullAddress: req.user.address?.fullAddress || '',
        contactMobile: req.user.mobile,
        coordinates: request.patientLocation.coordinates,
      },
      status: 'Awaiting Pharmacy Review',
      isUrgent: request.urgency !== 'Normal',
      urgencyLevel: request.urgency === 'Critical Emergency' ? 'Critical' : request.urgency === 'Urgent' ? 'High' : 'Normal',
      milestones: [{
        status: 'Awaiting Pharmacy Review',
        timestamp: new Date(),
        note: 'Order converted from confirmed availability request',
      }],
    });

    request.status = 'Closed';
    request.selectedPharmacy = pharmacyId;
    request.convertedToOrderId = order._id;
    await request.save();

    res.status(201).json({
      success: true,
      message: 'Order created successfully from confirmed availability response!',
      order,
    });
  } catch (error) {
    next(error);
  }
};
