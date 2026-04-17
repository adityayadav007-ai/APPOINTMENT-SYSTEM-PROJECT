const mongoose = require('mongoose');

// Legacy slot schema (kept for backward compatibility)
const availabilitySlotSchema = new mongoose.Schema(
  { day: String, from: String, to: String },
  { _id: false }
);

const doctorProfileSchema = new mongoose.Schema(
  {
    userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    // Basic info (mirrors User.name for direct queries)
    name:           { type: String, trim: true, default: '' },
    specialization: { type: String, required: true, trim: true },
    experience:     { type: Number, default: 0 },
    fees:           { type: Number, default: 0 },
    hospital:       { type: String, trim: true, default: '' },
    contactNo:      { type: String, trim: true, default: '' },
    bio:            { type: String, trim: true, default: '' },
    // Availability
    availableDays:  { type: [String], default: [] },
    availableTime:  {
      start: { type: String, default: '' },
      end:   { type: String, default: '' },
    },
    availability:   { type: [availabilitySlotSchema], default: [] }, // legacy slots
    // Approval
    isApproved:     { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DoctorProfile', doctorProfileSchema);
