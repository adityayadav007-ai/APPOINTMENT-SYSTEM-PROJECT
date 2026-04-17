const express = require('express');
const {
  getDoctors, searchDoctors, getDoctorById,
  applyDoctor, createDoctor, updateDoctor, deleteDoctor,
  getApprovedDoctors, registerDoctor, getDoctorProfile, updateDoctorProfile,
} = require('../controllers/doctorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// ⚠  Specific named routes MUST come before /:id
router.post('/register',           registerDoctor);                                // POST /api/doctors/register (self-registration)
router.get('/profile',             protect, getDoctorProfile);                     // GET  /api/doctors/profile (own profile)
router.put('/profile/update',      protect, updateDoctorProfile);                  // PUT  /api/doctors/profile/update
router.get('/search',              searchDoctors);                                 // GET  /api/doctors/search?name=&specialization=
router.get('/approved',            getApprovedDoctors);                            // GET  /api/doctors/approved
router.get('/',                    getDoctors);                                    // GET  /api/doctors
router.get('/:id',                 getDoctorById);                                 // GET  /api/doctors/:id
router.post('/apply',              protect, applyDoctor);                          // POST /api/doctors/apply
router.post('/',                   protect, authorizeRoles('admin'), createDoctor);// POST /api/doctors (admin)
router.put('/:id',                 protect, updateDoctor);                         // PUT  /api/doctors/:id
router.delete('/:id',              protect, authorizeRoles('admin'), deleteDoctor);// DELETE /api/doctors/:id

module.exports = router;

