import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import useAuth from '../hooks/useAuth';
import { getAppointments } from '../services/appointmentService';

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (user.role === 'doctor') {
      navigate('/doctor/dashboard', { replace: true });
      return;
    }
    if (user.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
      return;
    }

    const loadAppointments = async () => {
      try {
        const data = await getAppointments();
        setAppointments(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch (error) {
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [user, navigate]);

  // Don't flash patient UI while redirect is in flight
  if (!user || user.role === 'doctor' || user.role === 'admin') {
    return null;
  }

  return (
    <DashboardLayout pageTitle="Patient Dashboard">
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div className="card-glow p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Welcome</p>
          <h2 className="mt-4 text-3xl font-semibold text-white">{user?.name}</h2>
          <p className="mt-3 text-slate-300">View your upcoming appointments or book a consultation with a top doctor.</p>
        </div>

        <div className="card-glow p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Upcoming</p>
          <h3 className="mt-4 text-2xl font-semibold text-white">{appointments.length} active appointment(s)</h3>
          <p className="mt-3 text-slate-300">Latest appointment activity is shown here.</p>
          <button onClick={() => navigate('/appointments')} className="btn-secondary mt-6">
            View history
          </button>
        </div>

        <div className="card-glow p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Quick actions</p>
          <div className="mt-6 space-y-3">
            <button onClick={() => navigate('/doctors')} className="btn-primary w-full">
              Find doctors
            </button>
            <button onClick={() => navigate('/appointments')} className="btn-secondary w-full">
              Review bookings
            </button>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-2xl font-semibold text-white">Recent appointments</h2>
        <div className="mt-6 grid gap-6 grid-cols-1 sm:grid-cols-2">
          {loading ? (
            Array.from({ length: 2 }).map((_, idx) => (
              <div key={idx} className="card-glow h-40 animate-pulse" />
            ))
          ) : appointments.length === 0 ? (
            <div className="card-glow p-6 text-slate-300">No appointments yet. Browse doctors to book one.</div>
          ) : (
            appointments.map((appointment) => (
              <div key={appointment._id} className="card-glow p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm uppercase tracking-[0.2em] text-red-400">{appointment.status}</p>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-white">{appointment.doctorId?.name}</h3>
                <p className="mt-2 text-slate-300">{appointment.date} • {appointment.time}</p>
                <p className="mt-3 text-sm text-slate-400">{appointment.reason || 'General consultation'}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </DashboardLayout>
  );
};

export default Dashboard;
