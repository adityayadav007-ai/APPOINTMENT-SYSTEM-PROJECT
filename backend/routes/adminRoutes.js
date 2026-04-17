const express = require('express');
const {
  adminLogin,
  getDoctorsAdmin,
  approveDoctor,
  rejectDoctor,
  deleteDoctor,
  getUsers,
  deleteUser,
  getAllAppointments,
  updateAppointmentStatus,
  updateAppointmentStatusAlias,
  getDashboard,
  getContactMessages,
  deleteContactMessage,
  markContactRead,
} = require('../controllers/adminController');
const { adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// ─── PUBLIC: no token needed ───────────────────────────────────────────────────
// POST /api/admin/login  — password: "200xaditya"
router.post('/login', adminLogin);

// ─── PROTECTED: all routes below require admin JWT ────────────────────────────
router.use(adminMiddleware);

// Dashboard
router.get('/dashboard',                getDashboard);

// Doctor management
router.get('/doctors',                  getDoctorsAdmin);
router.put('/approve-doctor/:id',       approveDoctor);
router.put('/reject-doctor/:id',        rejectDoctor);
router.delete('/delete-doctor/:id',     deleteDoctor);

// User management
router.get('/users',                    getUsers);
router.delete('/users/:id',             deleteUser);
router.delete('/delete-user/:id',       deleteUser);

// Appointment management
router.get('/appointments',             getAllAppointments);
router.put('/appointment-status/:id',   updateAppointmentStatusAlias);
router.put('/update-status/:id',        updateAppointmentStatus);

// Contact messages
router.get('/contacts',              getContactMessages);
router.put('/contacts/:id/read',     markContactRead);
router.delete('/contacts/:id',       deleteContactMessage);

module.exports = router;

