/**
 * Doctor model — admin panel alias for DoctorProfile.
 * All doctor-specific data (specialization, availability, isApproved) is
 * stored in the DoctorProfile collection.
 *
 * Admin routes import from this file; other routes import from DoctorProfile
 * directly. Both resolve to the same Mongoose model and MongoDB collection.
 *
 * @see models/DoctorProfile.js for the full schema definition.
 */
module.exports = require('./DoctorProfile');
