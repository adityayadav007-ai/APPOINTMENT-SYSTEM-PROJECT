import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import useToast from '../hooks/useToast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const EditDoctorProfile = () => {
  const [form, setForm] = useState({
    name: '',
    specialization: '',
    experience: '',
    fees: '',
    hospital: '',
    contactNo: '',
    bio: '',
    availableDays: [],
    availableTime: { start: '', end: '' },
  });
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const { showToast }           = useToast();
  const navigate                = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/doctors/profile');
        const p   = res.data;
        setForm({
          name:          p.name          || p.userId?.name || '',
          specialization:p.specialization|| '',
          experience:    String(p.experience || ''),
          fees:          String(p.fees       || ''),
          hospital:      p.hospital      || '',
          contactNo:     p.contactNo     || '',
          bio:           p.bio           || '',
          availableDays: p.availableDays || [],
          availableTime: p.availableTime || { start: '', end: '' },
        });
      } catch {
        showToast('Failed to load profile', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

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
    setSaving(true);
    try {
      await api.put('/doctors/profile/update', {
        ...form,
        experience: Number(form.experience) || 0,
        fees:       Number(form.fees)       || 0,
      });
      showToast('Profile updated!', 'success');
      navigate('/doctor/dashboard');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout pageTitle="Edit Profile">
        <div className="card-glow h-64 animate-pulse rounded-[32px]" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle="Edit Doctor Profile">
      <form onSubmit={handleSubmit} className="w-full max-w-2xl card-glow rounded-[32px] p-4 sm:p-8 space-y-5">
        <div>
          <label className="mb-2 block text-sm text-slate-300">Full Name</label>
          <input name="name" type="text" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Specialization</label>
          <input name="specialization" type="text" value={form.specialization} onChange={handleChange} required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Experience (years)</label>
            <input name="experience" type="number" min="0" value={form.experience} onChange={handleChange} />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Consultation Fees (₹)</label>
            <input name="fees" type="number" min="0" value={form.fees} onChange={handleChange} />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Hospital / Clinic</label>
          <input name="hospital" type="text" value={form.hospital} onChange={handleChange} />
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Contact Number</label>
          <input name="contactNo" type="tel" value={form.contactNo} onChange={handleChange} placeholder="+91 98765 43210" />
        </div>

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

        <div>
          <label className="mb-2 block text-sm text-slate-300">About / Bio</label>
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            rows={4}
            className="w-full"
            placeholder="Describe your expertise..."
          />
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/doctor/dashboard')}
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm text-slate-200 hover:bg-white/10"
          >
            Cancel
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default EditDoctorProfile;
