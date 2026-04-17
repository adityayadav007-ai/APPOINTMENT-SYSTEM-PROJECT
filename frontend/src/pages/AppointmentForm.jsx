import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import DashboardLayout from '../layouts/DashboardLayout';

const AppointmentForm = () => {
  const { doctorId } = useParams();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [form, setForm] = useState({
    patientName: user?.name || '',
    date: '',
    time: '',
    reason: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/doctors/${doctorId}`);
        setDoctor(res.data);
      } catch (err) {
        setError('Failed to load doctor details');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [doctorId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/appointments/book', {
        doctorId,
        date: form.date,
        time: form.time,
        reason: form.reason,
      });
      setSuccess('Appointment booked! Redirecting...');
      setTimeout(() => navigate('/appointments'), 1500);
    } catch (err) {
      setError(err.message || 'Failed to book appointment');
    }
  };

  return (
    <DashboardLayout pageTitle="Book Appointment">
      {loading ? (
        <div className="card-glow rounded-[32px] p-6 text-slate-300">Loading doctor details...</div>
      ) : error && !doctor ? (
        <div className="card-glow rounded-[32px] p-6 text-rose-400">{error}</div>
      ) : doctor ? (
        <form onSubmit={handleSubmit} className="max-w-lg card-glow rounded-[32px] p-8 flex flex-col gap-5">
          {/* Doctor Info */}
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-red-400">Selected Doctor</p>
            <p className="mt-2 text-xl font-semibold text-white">{doctor.name || doctor.userId?.name}</p>
            <p className="mt-1 text-sm text-slate-400">{doctor.specialization}</p>
            {doctor.fees > 0 && <p className="mt-1 text-sm text-slate-400">Fees: ₹{doctor.fees}</p>}
          </div>
          {/* Patient Name */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Patient Name</label>
            <input
              type="text"
              name="patientName"
              value={form.patientName}
              className="w-full"
              disabled
            />
          </div>
          {/* Date */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className="w-full"
              required
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          {/* Time */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Time</label>
            <input
              type="time"
              name="time"
              value={form.time}
              onChange={handleChange}
              className="w-full"
              required
            />
          </div>
          {/* Reason */}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Problem Description</label>
            <textarea
              name="reason"
              value={form.reason}
              onChange={handleChange}
              className="w-full"
              rows={3}
              placeholder="Describe your symptoms or reason for visit..."
              required
            />
          </div>
          {error && <div className="rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-400">{error}</div>}
          {success && <div className="rounded-2xl bg-emerald-500/10 p-3 text-sm text-emerald-400">{success}</div>}
          <button type="submit" className="btn-primary">Confirm Booking</button>
        </form>
      ) : null}
    </DashboardLayout>
  );
};

export default AppointmentForm;
