const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date:      { type: String, required: true },
    time:      { type: String, required: true },
    reason:    { type: String, trim: true, default: '' },
    status:    {
      type:    String,
      enum:    ['pending', 'approved', 'accepted', 'rejected'],
      default: 'pending',
    },
    paymentStatus: {
      type:    String,
      enum:    ['unpaid', 'paid'],
      default: 'unpaid',
    },
    prescription: {
      medicines:   { type: String, trim: true, default: '' },
      instructions:{ type: String, trim: true, default: '' },
      notes:       { type: String, trim: true, default: '' },
      givenAt:     { type: Date },
    },
  },
  { timestamps: true }
);

// userId virtual → alias for patientId (spec compatibility)
appointmentSchema.virtual('userId').get(function () {
  return this.patientId;
});

appointmentSchema.set('toJSON',   { virtuals: true });
appointmentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
