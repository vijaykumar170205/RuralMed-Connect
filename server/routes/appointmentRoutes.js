const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getDoctors,
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');

// Public doctor discovery
router.get('/doctors', getDoctors);

// Authenticated booking & management
router.use(protect);
router.route('/')
  .post(bookAppointment)
  .get(getMyAppointments);

router.route('/:id/status')
  .put(updateAppointmentStatus);

module.exports = router;
