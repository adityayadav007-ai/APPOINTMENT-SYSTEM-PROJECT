const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

const JWT_SECRET = process.env.JWT_SECRET || 'appt_jwt_secret_dev';

const signToken = (id, role) =>
  jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '7d' });

const formatUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: role || 'patient' });
    res.status(201).json({ user: formatUser(user), token: signToken(user._id, user.role) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
// Accepts optional `role` field in body:
//   role = "admin"   → checks Admin collection first, then User(role=admin)
//   role = "patient" → checks User collection (role=patient)
//   no role          → checks entire User collection (fallback)
const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    let account = null;
    let accountRole = null;

    if (role === 'admin') {
      // 1. Try standalone Admin collection
      const adminDoc = await Admin.findOne({ email });
      if (adminDoc && (await bcrypt.compare(password, adminDoc.password))) {
        account     = adminDoc;
        accountRole = 'admin';
      } else {
        // 2. Fall back to User collection with role=admin
        const userDoc = await User.findOne({ email, role: 'admin' });
        if (userDoc && (await bcrypt.compare(password, userDoc.password))) {
          account     = userDoc;
          accountRole = 'admin';
        }
      }
    } else if (role === 'patient') {
      const userDoc = await User.findOne({ email, role: 'patient' });
      if (userDoc && (await bcrypt.compare(password, userDoc.password))) {
        account     = userDoc;
        accountRole = 'patient';
      }
    } else {
      // No role specified — check full User collection (any role)
      const userDoc = await User.findOne({ email });
      if (userDoc && (await bcrypt.compare(password, userDoc.password))) {
        account     = userDoc;
        accountRole = userDoc.role;
      }
    }

    if (!account) {
      return res.status(401).json({ message: 'Invalid email, password, or role' });
    }

    const token = signToken(account._id, accountRole);
    res.json({
      user:  { id: account._id, name: account.name, email: account.email, role: accountRole },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ user: formatUser(req.user) });
};

module.exports = { registerUser, loginUser, getMe };

