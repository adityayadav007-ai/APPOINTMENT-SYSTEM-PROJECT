import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getDoctorsAdmin, deleteDoctorAdmin } from '../services/adminService';

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const data = await getDoctorsAdmin();
      setDoctors(data);
    } catch (err) {
      setError('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this doctor? This cannot be undone.')) return;
    try {
      await deleteDoctorAdmin(userId);
      setDoctors((prev) =>
        prev.filter((d) => (d.userId?._id || d._id) !== userId)
      );
      setActionMsg('Doctor deleted.');
    } catch (err) {
      setActionMsg(err.message || 'Failed to delete');
    }
  };

  return (
    <DashboardLayout pageTitle="Manage Doctors">
      {actionMsg && (
        <div className="mb-4 rounded-2xl bg-white/5 p-3 text-sm text-slate-200">{actionMsg}</div>
      )}
      <div className="grid gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-glow h-36 animate-pulse rounded-[32px]" />
          ))
        ) : error ? (
          <div className="card-glow rounded-[32px] p-6 text-rose-400">{error}</div>
        ) : doctors.length === 0 ? (
          <div className="card-glow rounded-[32px] p-6 text-slate-300">No doctors registered yet.</div>
        ) : (
          doctors.map((doc) => {
            const userId = doc.userId?._id || doc._id;
            const name = doc.userId?.name || doc.name || 'Unknown';
            const email = doc.userId?.email || '';
            return (
              <div key={userId} className="card-glow rounded-[32px] p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-red-400">Doctor</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">{name}</h3>
                    <p className="text-sm text-slate-400">{email}</p>
                    <p className="mt-1 text-sm text-slate-300">{doc.specialization}</p>
                  </div>
                  <span className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] bg-emerald-500/20 text-emerald-200">
                    Active
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 transition hover:bg-rose-500/20"
                    onClick={() => handleDelete(userId)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDoctors;
