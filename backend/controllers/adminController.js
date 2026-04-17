const jwt = require('jsonwebtoken');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');
const Appointment = require('../models/Appointment');
const ContactMessage = require('../models/ContactMessage');

const JWT_SECRET = process.env.JWT_SECRET || 'appt_jwt_secret_dev';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '200xaditya';

// POST /api/admin/login  — fixed password, no email needed
const adminLogin = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ message: 'Password is required' });
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: 'Invalid admin password' });
    }
    const token = jwt.sign({ id: 'admin', role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Admin login successful', token, role: 'admin' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const mergeDoctor = (user, profile) => ({
  _id:            profile?._id || user._id,
  userId:         { _id: user._id, name: user.name, email: user.email, role: user.role },
  specialization: profile?.specialization || 'General Physician',
  availability:   profile?.availability   || [],
  bio:            profile?.bio            || '',
  isApproved:     profile?.isApproved     ?? false,
  createdAt:      profile?.createdAt      || user.createdAt,
});

// GET /api/admin/doctors
const getDoctorsAdmin = async (req, res) => {
  try {
    const doctorUsers = await User.find({ role: 'doctor' }).lean();
    const profiles   = await DoctorProfile.find({ userId: { $in: doctorUsers.map((u) => u._id) } }).lean();
    const map = new Map(profiles.map((p) => [p.userId.toString(), p]));
    res.json(doctorUsers.map((u) => mergeDoctor(u, map.get(u._id.toString()))));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/approve-doctor/:id
const approveDoctor = async (req, res) => {
  try {
    let profile = await DoctorProfile.findOne({ userId: req.params.id });
    if (!profile) {
      const user = await User.findById(req.params.id);
      if (!user || user.role !== 'doctor') return res.status(404).json({ message: 'Doctor not found' });
      profile = await DoctorProfile.create({ userId: user._id, specialization: 'General Physician', isApproved: true });
    } else {
      profile.isApproved = true;
      await profile.save();
    }
    res.json({ message: 'Doctor approved successfully', doctor: profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/reject-doctor/:id
const rejectDoctor = async (req, res) => {
  try {
    let profile = await DoctorProfile.findOne({ userId: req.params.id });
    if (!profile) {
      const user = await User.findById(req.params.id);
      if (!user || user.role !== 'doctor') return res.status(404).json({ message: 'Doctor not found' });
      profile = await DoctorProfile.create({ userId: user._id, specialization: 'General Physician', isApproved: false });
    } else {
      profile.isApproved = false;
      await profile.save();
    }
    res.json({ message: 'Doctor rejected successfully', doctor: profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/delete-doctor/:id
const deleteDoctor = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'doctor') return res.status(404).json({ message: 'Doctor not found' });
    await DoctorProfile.deleteOne({ userId: user._id });
    await user.deleteOne();
    res.json({ message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id  OR  /api/admin/delete-user/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    // Clean up doctor profile if this user is a doctor
    if (user.role === 'doctor') {
      await DoctorProfile.deleteOne({ userId: user._id });
    }
    await user.deleteOne();
    res.json({ message: 'User removed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/appointments
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'name email')
      .populate('doctorId',  'name email')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/appointment-status/:id  (spec alias)
const updateAppointmentStatusAlias = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Use: pending, approved, accepted, rejected' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    appointment.status = status;
    await appointment.save();
    res.json({ message: 'Appointment status updated', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/update-status/:id
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    appointment.status = status;
    await appointment.save();
    res.json({ message: 'Appointment status updated', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [totalDoctors, totalUsers, totalAppointments, allUsers, allAppointments] = await Promise.all([
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'patient' }),
      Appointment.countDocuments(),
      User.find({}, 'role createdAt').lean(),
      Appointment.find({}, 'status createdAt').lean(),
    ]);

    // ── Registrations over last 7 days (doctors + patients) ──────────────────
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const nextDay = new Date(d);
      nextDay.setDate(d.getDate() + 1);
      const doctors  = allUsers.filter((u) => u.role === 'doctor'  && new Date(u.createdAt) >= d && new Date(u.createdAt) < nextDay).length;
      const patients = allUsers.filter((u) => u.role === 'patient' && new Date(u.createdAt) >= d && new Date(u.createdAt) < nextDay).length;
      days.push({ label, doctors, patients });
    }

    // ── Appointment status breakdown ──────────────────────────────────────────
    const statusMap = { pending: 0, accepted: 0, approved: 0, rejected: 0 };
    allAppointments.forEach((a) => { if (statusMap[a.status] !== undefined) statusMap[a.status]++; });
    const appointmentStatus = [
      { name: 'Pending',  value: statusMap.pending },
      { name: 'Accepted', value: statusMap.accepted + statusMap.approved },
      { name: 'Rejected', value: statusMap.rejected },
    ];

    // ── User role split ───────────────────────────────────────────────────────
    const userRoles = [
      { name: 'Doctors',  value: totalDoctors },
      { name: 'Patients', value: totalUsers },
    ];

    res.json({ totalDoctors, totalUsers, totalAppointments, registrationTrend: days, appointmentStatus, userRoles });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/contacts
const getContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/contacts/:id
const deleteContactMessage = async (req, res) => {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    await msg.deleteOne();
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/contacts/:id/read
const markContactRead = async (req, res) => {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    msg.read = true;
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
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
};
