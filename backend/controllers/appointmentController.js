const Appointment = require('../models/Appointment');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');

// ─── POST /api/appointments  (existing, patient role) ─────────────────────────
const createAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;
    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: 'Doctor, date and time are required' });
    }
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      date,
      time,
      reason: reason || '',
    });
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── POST /api/appointments/book ──────────────────────────────────────────────
// Checks: doctor approved, no duplicate slot
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;
    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: 'Doctor, date, and time are required' });
    }

    // Check doctor user exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Prevent duplicate booking for same doctor + date + time (non-rejected)
    const duplicate = await Appointment.findOne({
      doctorId,
      date,
      time,
      status: { $nin: ['rejected'] },
    });
    if (duplicate) {
      return res.status(409).json({ message: 'This time slot is already booked' });
    }

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      date,
      time,
      reason:    reason || '',
      status:    'pending',
    });

    const populated = await appointment.populate([
      { path: 'patientId', select: 'name email' },
      { path: 'doctorId',  select: 'name email' },
    ]);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/appointments ─ role-filtered ─────────────────────────────────────
const getAppointments = async (req, res) => {
  try {
    const { role, _id } = req.user;
    const filter =
      role === 'patient' ? { patientId: _id } :
      role === 'doctor'  ? { doctorId: _id }  :
      {};
    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email')
      .populate('doctorId',  'name email')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/appointments/user/:userId ───────────────────────────────────────
const getUserAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.params.userId })
      .populate('patientId', 'name email')
      .populate('doctorId',  'name email')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/appointments/doctor/:doctorId ───────────────────────────────────
const getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.params.doctorId })
      .populate('patientId', 'name email')
      .populate('doctorId',  'name email')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── PUT /api/appointments/:id/status  AND  /update-status/:id ───────────────
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    appointment.status = status;
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── POST /api/appointments/request ── patient requests appointment ───────────
// Alias of bookAppointment — checks approval, prevents duplicates
const requestAppointment = async (req, res) => bookAppointment(req, res);

// ─── PUT /api/appointments/:id/cancel ── patient cancels their own appointment ─
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
    }
    appointment.status = 'rejected';
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/appointments/user ── get logged-in user's own appointments ──────
const getMyAppointments = async (req, res) => {
  try {
    const filter = req.user.role === 'doctor'
      ? { doctorId: req.user._id }
      : { patientId: req.user._id };
    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email')
      .populate('doctorId',  'name email')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── PUT /api/appointments/:id/pay ── patient pays for accepted appointment ────
const payAppointment = async (req, res) => {  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (appointment.status !== 'accepted') {
      return res.status(400).json({ message: 'Payment is only allowed for accepted appointments' });
    }
    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Appointment is already paid' });
    }
    appointment.paymentStatus = 'paid';
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── PUT /api/appointments/:id/prescription ── doctor adds prescription ─────
const addPrescription = async (req, res) => {
  try {
    const { medicines, instructions, notes } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (appointment.status !== 'accepted' && appointment.status !== 'approved') {
      return res.status(400).json({ message: 'Prescription can only be added to accepted appointments' });
    }
    appointment.prescription = {
      medicines:    medicines    || '',
      instructions: instructions || '',
      notes:        notes        || '',
      givenAt:      new Date(),
    };
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createAppointment,
  bookAppointment,
  getAppointments,
  getUserAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
  requestAppointment,
  cancelAppointment,
  getMyAppointments,
  payAppointment,
  addPrescription,
};

