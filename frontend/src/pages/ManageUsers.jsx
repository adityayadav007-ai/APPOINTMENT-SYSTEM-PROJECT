import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getUsers, deleteUser, getAllAppointments } from '../services/adminService';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [appointmentMap, setAppointmentMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersData, appts] = await Promise.all([getUsers(), getAllAppointments()]);
        setUsers(usersData);

        // Build a map: patientId → unique doctor names
        const map = {};
        appts.forEach((a) => {
          const pid = String(a.patientId?._id || a.patientId || '');
          if (!pid) return;
          if (!map[pid]) map[pid] = new Set();
          const dname = a.doctorId?.name;
          if (dname) map[pid].add(dname);
        });
        // Convert sets to arrays
        const resolved = {};
        Object.entries(map).forEach(([k, v]) => { resolved[k] = [...v]; });
        setAppointmentMap(resolved);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((user) => user._id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <DashboardLayout pageTitle="Manage Users">
      <div className="grid gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-glow h-28 animate-pulse rounded-[32px]" />
          ))
        ) : (
          users.map((user) => {
          const doctors = appointmentMap[String(user._id)] || [];
            return (
              <div key={user._id} className="card-glow rounded-[32px] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-white">{user.name}</h3>
                    <p className="mt-1 text-sm text-slate-400">{user.email}</p>
                    <p className="mt-1 text-sm text-slate-500 capitalize">Role: {user.role}</p>
                    {user.role === 'patient' && doctors.length > 0 && (
                      <p className="mt-2 text-sm text-emerald-400">
                        Doctor(s): <span className="text-white">{doctors.join(', ')}</span>
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(user._id)}
                    className="rounded-2xl border border-red-500 px-4 py-3 text-sm text-red-200 transition hover:bg-red-500/10"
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

export default ManageUsers;
