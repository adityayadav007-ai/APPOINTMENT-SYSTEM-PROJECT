const express = require('express');
const {
  createAppointment, bookAppointment, getAppointments,
  getUserAppointments, getDoctorAppointments, updateAppointmentStatus,
  requestAppointment, cancelAppointment, getMyAppointments, payAppointment, addPrescription,
} = require('../controllers/appointmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // all appointment routes require auth

// ⚠  Named path segments BEFORE /:id patterns to avoid mis-routing
router.post('/book',              bookAppointment);                                // POST /api/appointments/book
router.post('/request',           requestAppointment);                             // POST /api/appointments/request
router.get('/user',               getMyAppointments);                              // GET  /api/appointments/user (own)
router.get('/user/:userId',       getUserAppointments);                            // GET  /api/appointments/user/:userId
router.get('/doctor/:doctorId',   getDoctorAppointments);                          // GET  /api/appointments/doctor/:doctorId

router.post('/',                  authorizeRoles('patient'), createAppointment);   // POST /api/appointments
router.get('/',                   getAppointments);                                // GET  /api/appointments (role-filtered)

router.put('/update-status/:id',  authorizeRoles('doctor', 'admin'), updateAppointmentStatus);
router.put('/:id/status',         authorizeRoles('doctor', 'admin'), updateAppointmentStatus);
router.put('/:id/cancel',         cancelAppointment);  // patient cancels own appointment
router.put('/:id/pay',            authorizeRoles('patient'), payAppointment);
router.put('/:id/prescription',   authorizeRoles('doctor'),  addPrescription);

module.exports = router;

