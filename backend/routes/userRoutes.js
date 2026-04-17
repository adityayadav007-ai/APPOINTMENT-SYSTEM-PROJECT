const express = require('express');
const { registerUser } = require('../controllers/authController');

const router = express.Router();

// POST /api/users/register  — patient self-registration (spec route)
router.post('/register', registerUser);

module.exports = router;
