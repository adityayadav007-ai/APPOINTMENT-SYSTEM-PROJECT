import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getAppointments, updateAppointmentStatus } from '../services/appointmentService';
import { getAllAppointments, updateAppointmentStatusAdmin } from '../services/adminService';
import useAuth from '../hooks/useAuth';

const statusColor = (s) =>
  s === 'accepted' || s === 'approved'
    ? 'bg-emerald-500/20 text-emerald-200'
    : s === 'rejected'
    ? 'bg-rose-500/20 text-rose-200'
    : 'bg-amber-500/20 text-amber-200';

const ViewAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data =
          user?.role === 'admin' ? await getAllAppointments() : await getAppointments();
        setAppointments(Array.isArray(data) ? data : []);
      } catch (err) {
        setError('Failed to load appointments');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const handleStatus = async (id, status) => {
    try {
      if (user?.role === 'admin') {
        await updateAppointmentStatusAdmin(id, status);
      } else {
        await updateAppointmentStatus(id, status);
      }
      setAppointments((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout pageTitle="Appointment Requests">
      <div className="grid gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-glow h-44 animate-pulse rounded-[32px]" />
          ))
        ) : error ? (
          <div className="card-glow rounded-[32px] p-6 text-rose-400">{error}</div>
        ) : appointments.length === 0 ? (
          <div className="card-glow rounded-[32px] p-6 text-slate-300">No appointment requests found.</div>
        ) : (
          appointments.map((item) => (
            <div key={item._id} className="card-glow rounded-[32px] p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-red-400">Patient</p>
                  <h3 className="mt-1 text-xl font-semibold text-white">
                    {item.patientId?.name || 'Unknown Patient'}
                  </h3>
                  <p className="text-sm text-slate-400">{item.patientId?.email}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${statusColor(item.status)}`}>
                  {item.status}
                </span>
              </div>
              <div className="mt-4 rounded-2xl bg-white/5 p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Doctor</p>
                <p className="mt-1 font-semibold text-white">{item.doctorId?.name || 'Unknown Doctor'}</p>
              </div>
              <p className="mt-4 text-slate-300">
                Date: <span className="font-semibold text-white">{item.date}</span>{' & Time: '}
                <span className="font-semibold text-white">{item.time}</span>
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Reason: {item.reason || 'No reason provided'}
              </p>
              {(user?.role === 'doctor' || user?.role === 'admin') && item.status === 'pending' && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => handleStatus(item._id, 'accepted')}
                    className="btn-primary"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleStatus(item._id, 'rejected')}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:bg-white/10"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export default ViewAppointments;
