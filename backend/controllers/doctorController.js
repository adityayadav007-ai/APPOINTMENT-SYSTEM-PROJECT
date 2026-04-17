const bcrypt = require('bcryptjs');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');

// ─── Helper ────────────────────────────────────────────────────────────────────
const mergeDoctor = (user, profile) => ({
  _id:            profile?._id || user?._id,
  userId:         { _id: user?._id, name: user?.name, email: user?.email, role: user?.role },
  name:           profile?.name || user?.name || '',
  specialization: profile?.specialization || 'General Physician',
  experience:     profile?.experience      || 0,
  fees:           profile?.fees            || 0,
  hospital:       profile?.hospital        || '',
  availableDays:  profile?.availableDays   || [],
  availableTime:  profile?.availableTime   || { start: '', end: '' },
  availability:   profile?.availability    || [],
  bio:            profile?.bio             || '',
  isApproved:     profile?.isApproved      ?? false,
  createdAt:      profile?.createdAt  || user?.createdAt,
  updatedAt:      profile?.updatedAt  || user?.updatedAt,
});

// ─── GET /api/doctors ─ all registered doctors (public) ────────────────────────
const getDoctors = async (req, res) => {
  try {
    const profiles = await DoctorProfile.find({}).lean();
    const userIds  = profiles.map((p) => p.userId);
    const users    = await User.find({ _id: { $in: userIds } }).lean();
    const userMap  = new Map(users.map((u) => [u._id.toString(), u]));
    res.json(
      profiles
        .map((p) => mergeDoctor(userMap.get(p.userId.toString()), p))
        .filter((d) => d.userId?._id)
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/doctors/search?name=&specialization= ────────────────────────────
const searchDoctors = async (req, res) => {
  try {
    const { name, specialization } = req.query;

    const profileFilter = {};
    if (specialization) profileFilter.specialization = { $regex: specialization, $options: 'i' };

    const profiles = await DoctorProfile.find(profileFilter).lean();
    const userIds  = profiles.map((p) => p.userId);

    const userFilter = { _id: { $in: userIds }, role: 'doctor' };
    if (name) userFilter.name = { $regex: name, $options: 'i' };

    const users   = await User.find(userFilter).lean();
    const profMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    res.json(users.map((u) => mergeDoctor(u, profMap.get(u._id.toString()))));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/doctors/:id ─────────────────────────────────────────────────────
const getDoctorById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user || user.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    const profile = await DoctorProfile.findOne({ userId: user._id }).lean();
    res.json(mergeDoctor(user, profile));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── POST /api/doctors/apply ─ doctor submits application ────────────────────
const applyDoctor = async (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctor accounts can apply' });
    }
    const { specialization, experience, fees, hospital, availableDays, availableTime, bio } = req.body;
    if (!specialization) {
      return res.status(400).json({ message: 'Specialization is required' });
    }

    const profileData = {
      specialization,
      experience:    Number(experience)   || 0,
      fees:          Number(fees)         || 0,
      hospital:      hospital             || '',
      availableDays: availableDays        || [],
      availableTime: availableTime        || { start: '', end: '' },
      bio:           bio                  || '',
      isApproved:    true,
    };

    let profile = await DoctorProfile.findOne({ userId: req.user._id });
    if (profile) {
      Object.assign(profile, profileData);
      await profile.save();
    } else {
      profile = await DoctorProfile.create({ userId: req.user._id, ...profileData });
    }

    res.status(201).json({ message: 'Profile submitted successfully.', profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── POST /api/doctors ─ admin creates doctor directly ───────────────────────
const createDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, experience, fees, hospital,
            availableDays, availableTime, availability, bio } = req.body;
    if (!name || !email || !password || !specialization) {
      return res.status(400).json({ message: 'Name, email, password and specialization are required' });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    const hashed  = await bcrypt.hash(password, 10);
    const user    = await User.create({ name, email, password: hashed, role: 'doctor' });
    const profile = await DoctorProfile.create({
      userId:        user._id,
      name:          name,
      specialization,
      experience:    Number(experience)  || 0,
      fees:          Number(fees)        || 0,
      hospital:      hospital            || '',
      availableDays: availableDays       || [],
      availableTime: availableTime       || { start: '', end: '' },
      availability:  availability        || [],
      bio:           bio                 || '',
      isApproved:    false,
    });
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email }, profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── PUT /api/doctors/:id ─────────────────────────────────────────────────────
const updateDoctor = async (req, res) => {
  try {
    const { name, email, specialization, experience, fees, hospital,
            availableDays, availableTime, availability, bio } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    if (name)  user.name  = name;
    if (email) user.email = email;
    await user.save();

    let profile = await DoctorProfile.findOne({ userId: user._id });
    if (!profile) {
      profile = await DoctorProfile.create({
        userId:         user._id,
        name:           name || user.name,
        specialization: specialization || 'General Physician',
      });
    }
    if (specialization !== undefined) profile.specialization = specialization;
    if (experience     !== undefined) profile.experience     = Number(experience);
    if (fees           !== undefined) profile.fees           = Number(fees);
    if (hospital       !== undefined) profile.hospital       = hospital;
    if (availableDays  !== undefined) profile.availableDays  = availableDays;
    if (availableTime  !== undefined) profile.availableTime  = availableTime;
    if (availability   !== undefined) profile.availability   = availability;
    if (bio            !== undefined) profile.bio            = bio;
    if (name           !== undefined) profile.name           = name;
    await profile.save();

    res.json(mergeDoctor(user.toObject(), profile.toObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── DELETE /api/doctors/:id ──────────────────────────────────────────────────
const deleteDoctor = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    await DoctorProfile.deleteOne({ userId: user._id });
    await user.deleteOne();
    res.json({ message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/doctors/approved ─────────────────────────────────────────────
const getApprovedDoctors = async (req, res) => {
  try {
    const profiles = await DoctorProfile.find({ isApproved: true })
      .select('userId specialization experience fees availableDays availableTime')
      .lean();
    const userIds = profiles.map((p) => p.userId);
    const users = await User.find({ _id: { $in: userIds } })
      .select('_id name')
      .lean();
    const userMap = new Map(users.map((u) => [u._id.toString(), u]));
    const doctors = profiles.map((p) => ({
      _id: p.userId,
      name: userMap.get(p.userId.toString())?.name || '',
      specialization: p.specialization,
      experience: p.experience,
      fees: p.fees,
      availableDays: p.availableDays,
      availableTime: p.availableTime,
    }));
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── POST /api/doctors/register ── self-registration with full profile ────────
const registerDoctor = async (req, res) => {
  try {
    const {
      name, email, password,
      specialization, experience, fees, hospital, contactNo,
      availableDays, availableTime, bio,
    } = req.body;

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({ message: 'Name, email, password and specialization are required' });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user   = await User.create({ name, email, password: hashed, role: 'doctor' });

    const profile = await DoctorProfile.create({
      userId:        user._id,
      name,
      specialization,
      experience:    Number(experience)  || 0,
      fees:          Number(fees)        || 0,
      hospital:      hospital            || '',
      contactNo:     contactNo           || '',
      availableDays: availableDays       || [],
      availableTime: availableTime       || { start: '', end: '' },
      bio:           bio                 || '',
      isApproved:    true,
    });

    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'appt_jwt_secret_dev';
    const token = jwt.sign({ id: user._id, role: 'doctor' }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Doctor registered successfully.',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      profile,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /api/doctors/profile ── own profile (authenticated doctor) ───────────
const getDoctorProfile = async (req, res) => {
  try {
    const user    = await User.findById(req.user._id).select('-password').lean();
    if (!user || user.role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can access this' });
    }
    const profile = await DoctorProfile.findOne({ userId: req.user._id }).lean();
    res.json(mergeDoctor(user, profile));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── PUT /api/doctors/profile/update ── update own profile ────────────────────
const updateDoctorProfile = async (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can update their profile' });
    }
    const {
      name, specialization, experience, fees, hospital, contactNo,
      availableDays, availableTime, bio,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (name) { user.name = name; await user.save(); }

    let profile = await DoctorProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await DoctorProfile.create({ userId: req.user._id, specialization: specialization || 'General Physician' });
    }
    if (name           !== undefined) profile.name           = name;
    if (specialization !== undefined) profile.specialization = specialization;
    if (experience     !== undefined) profile.experience     = Number(experience);
    if (fees           !== undefined) profile.fees           = Number(fees);
    if (hospital       !== undefined) profile.hospital       = hospital;
    if (availableDays  !== undefined) profile.availableDays  = availableDays;
    if (availableTime  !== undefined) profile.availableTime  = availableTime;
    if (bio            !== undefined) profile.bio            = bio;
    if (contactNo      !== undefined) profile.contactNo      = contactNo;
    await profile.save();

    res.json(mergeDoctor(user.toObject(), profile.toObject()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getDoctors,
  searchDoctors,
  getDoctorById,
  applyDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getApprovedDoctors,
  registerDoctor,
  getDoctorProfile,
  updateDoctorProfile,
};
