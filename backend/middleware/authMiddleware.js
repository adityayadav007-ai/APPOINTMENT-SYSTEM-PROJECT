const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'appt_jwt_secret_dev';

/** Verify JWT — sets req.user from User collection.
 *  Also handles fixed-password admin token (id='admin'). */
const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }
  try {
    const decoded = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    // Fixed-password admin token
    if (decoded.id === 'admin' && decoded.role === 'admin') {
      req.user = { _id: 'admin', name: 'Admin', role: 'admin' };
      return next();
    }
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch {
    res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

/** Same as protect but also requires role='admin'.
 *  Handles both DB-user admins and fixed-password admin token (id='admin'). */
const protectAdmin = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }
  try {
    const decoded = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    // Fixed-password admin token (no DB user)
    if (decoded.id === 'admin') {
      req.user = { _id: 'admin', name: 'Admin', role: 'admin' };
      return next();
    }
    // DB-user admin
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });
    if (user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

/**
 * adminMiddleware — alias for protectAdmin.
 * Named separately so routes can import it explicitly:
 *   const { adminMiddleware } = require('../middleware/authMiddleware');
 */
const adminMiddleware = protectAdmin;

/** Role guard — use after protect */
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  }
  next();
};

module.exports = { protect, protectAdmin, adminMiddleware, authorizeRoles };

