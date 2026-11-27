const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Get all verified doctors
// @route   GET /api/appointments/doctors
// @access  Public
exports.getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find()
      .populate('user', 'name email mobile address avatar verificationStatus');

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Patient books an appointment
// @route   POST /api/appointments
// @access  Private (Patient)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, preferredTimeSlot, symptoms, notes } = req.body;

    let doctor = await Doctor.findById(doctorId).populate('user');
    if (!doctor) {
      doctor = await Doctor.findOne({ user: doctorId }).populate('user');
    }
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctor._id,
      doctorUser: doctor.user._id,
      appointmentDate: new Date(appointmentDate),
      preferredTimeSlot: preferredTimeSlot || '10:00 AM - 11:00 AM',
      symptoms: symptoms || '',
      consultationFee: doctor.consultationFee || 150,
      notes: notes || '',
      status: 'Requested',
    });

    // Notify doctor
    await Notification.create({
      recipient: doctor.user._id,
      title: 'New Appointment Booking Request',
      message: `${req.user.name} requested an appointment on ${new Date(appointmentDate).toLocaleDateString()} (${preferredTimeSlot}).`,
      type: 'system',
      link: '/doctor',
    });

    if (req.io) {
      req.io.to(`user_${doctor.user._id}`).emit('notification', {
        title: 'New Appointment Request',
        message: `${req.user.name} requested an appointment.`,
      });
    }

    await AuditLog.create({
      action: 'APPOINTMENT_REQUESTED',
      performedBy: req.user._id,
      targetEntity: 'Appointment',
      targetId: appointment._id,
      details: { doctor: doctor.user.name, date: appointmentDate },
    });

    res.status(201).json({
      success: true,
      message: 'Appointment requested successfully! The doctor will confirm your time slot.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointments for logged-in user (Patient or Doctor)
// @route   GET /api/appointments
// @access  Private
exports.getMyAppointments = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ user: req.user._id });
      if (doc) {
        query.doctor = doc._id;
      } else {
        query.doctorUser = req.user._id;
      }
    } else {
      query.patient = req.user._id;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name mobile address email')
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name mobile address' },
      })
      .sort({ appointmentDate: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Doctor accepts/rejects/confirms slot/completes appointment
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor, Admin)
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, confirmedTimeSlot, assignedSlot, rejectionReason } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient')
      .populate({ path: 'doctor', populate: { path: 'user' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = status;
    const slot = confirmedTimeSlot || assignedSlot;
    if (slot) appointment.confirmedTimeSlot = slot;
    if (rejectionReason) appointment.rejectionReason = rejectionReason;
    await appointment.save();

    // Notify patient
    const docName = appointment.doctor?.user?.name || 'Your Doctor';
    const msg =
      status === 'Confirmed'
        ? `${docName} has confirmed your appointment for slot: ${confirmedTimeSlot || appointment.preferredTimeSlot}.`
        : status === 'Rejected'
        ? `${docName} could not accept your appointment (${rejectionReason || 'Unavailable'}).`
        : `Appointment status updated to ${status}.`;

    await Notification.create({
      recipient: appointment.patient._id,
      title: `Appointment ${status}`,
      message: msg,
      type: 'system',
      link: '/patient',
    });

    if (req.io) {
      req.io.to(`user_${appointment.patient._id}`).emit('notification', {
        title: `Appointment ${status}`,
        message: msg,
      });
    }

    res.status(200).json({
      success: true,
      message: `Appointment ${status.toLowerCase()} successfully.`,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};
