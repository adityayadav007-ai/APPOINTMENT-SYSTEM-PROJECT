import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import useToast from '../hooks/useToast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorRegister = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    specialization: '',
    experience: '',
    fees: '',
    hospital: '',
    contactNo: '',
    bio: '',
    availableDays: [],
    availableTime: { start: '', end: '' },
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim())           e.name           = 'Name is required';
    if (!form.email.trim())          e.email          = 'Email is required';
    if (form.password.length < 6)    e.password       = 'Password must be at least 6 characters';
    if (!form.specialization.trim()) e.specialization = 'Specialization is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTimeChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, availableTime: { ...prev.availableTime, [name]: value } }));
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post('/doctors/register', {
        ...form,
        experience: Number(form.experience) || 0,
        fees: Number(form.fees) || 0,
      });
      // Store token and user in localStorage then force a full reload so
      // AuthContext re-initialises from localStorage (same pattern as admin login).
      window.localStorage.setItem('authToken', res.data.token);
      window.localStorage.setItem('authUser', JSON.stringify(res.data.user));
      showToast('Registered successfully! You can now accept appointments.', 'success');
      window.location.href = '/doctor/dashboard';
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl rounded-[40px] border border-white/10 bg-slate-950/95 p-6 sm:p-10 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-emerald-400">Doctor Registration</p>
        <h1 className="text-4xl font-semibold text-white">Join as a Doctor</h1>
        <p className="mt-2 text-slate-400">Create your profile and start receiving appointments after admin approval.</p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          {/* Name */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Full Name</label>
            <input name="name" type="text" value={form.name} onChange={handleChange} placeholder="Dr. John Smith" required />
            {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="doctor@example.com" required />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
            {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password}</p>}
          </div>

          {/* Specialization */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Specialization</label>
            <input name="specialization" type="text" value={form.specialization} onChange={handleChange} placeholder="e.g. Cardiologist, Dentist" required />
            {errors.specialization && <p className="mt-1 text-xs text-rose-400">{errors.specialization}</p>}
          </div>

          {/* Experience + Fees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Experience (years)</label>
              <input name="experience" type="number" min="0" value={form.experience} onChange={handleChange} placeholder="5" />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Consultation Fees (₹)</label>
              <input name="fees" type="number" min="0" value={form.fees} onChange={handleChange} placeholder="500" />
            </div>
          </div>

          {/* Hospital */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Hospital / Clinic (optional)</label>
            <input name="hospital" type="text" value={form.hospital} onChange={handleChange} placeholder="City Hospital" />
          </div>

          {/* Contact Number */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Contact Number (optional)</label>
            <input name="contactNo" type="tel" value={form.contactNo} onChange={handleChange} placeholder="+91 98765 43210" />
          </div>

          {/* Available Days */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-2xl px-3 py-1.5 text-xs font-medium transition ${
                    form.availableDays.includes(day)
                      ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
                      : 'border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {/* Available Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Start Time</label>
              <input name="start" type="time" value={form.availableTime.start} onChange={handleTimeChange} />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">End Time</label>
              <input name="end" type="time" value={form.availableTime.end} onChange={handleTimeChange} />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">About / Bio (optional)</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              placeholder="Describe your expertise, experience and approach..."
              className="w-full"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Registering...' : 'Register as Doctor'}
          </button>
          <p className="text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-400 hover:text-white">Sign in</Link>
          </p>
          <p className="text-center text-sm text-slate-500">
            Registering as a patient?{' '}
            <Link to="/register" className="text-blue-400 hover:text-white">Patient Registration</Link>
          </p>
        </form>
      </div>
    </section>
  );
};

export default DoctorRegister;
