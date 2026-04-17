import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { getDashboardStats } from '../services/adminService';
import { getContactMessages } from '../services/contactService';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const PIE_COLORS_STATUS = ['#f59e0b', '#10b981', '#e63946'];
const PIE_COLORS_ROLES  = ['#3b82f6', '#8b5cf6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/95 px-4 py-3 text-sm shadow-2xl">
      {label && <p className="mb-1 text-slate-400">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color || p.fill }}>
          {p.name}: <span className="font-semibold text-white">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalUsers: 0,
    totalAppointments: 0,
    registrationTrend: [],
    appointmentStatus: [],
    userRoles: [],
  });
  const [unreadContacts, setUnreadContacts] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error(error);
      }
    };
    const loadContacts = async () => {
      try {
        const msgs = await getContactMessages();
        setUnreadContacts(msgs.filter((m) => !m.read).length);
      } catch {
        // ignore
      }
    };
    loadStats();
    loadContacts();
  }, []);

  return (
    <DashboardLayout pageTitle="Admin Dashboard">

      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div className="card-glow rounded-[32px] p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Doctors</p>
          <h2 className="mt-4 text-4xl font-semibold text-white">{stats.totalDoctors}</h2>
          <p className="mt-2 text-slate-400">Registered doctors</p>
          <button className="btn-primary mt-5 w-full" onClick={() => navigate('/admin/doctors')}>Manage Doctors</button>
        </div>
        <div className="card-glow rounded-[32px] p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Patients</p>
          <h2 className="mt-4 text-4xl font-semibold text-white">{stats.totalUsers}</h2>
          <p className="mt-2 text-slate-400">Registered patients</p>
          <button className="btn-primary mt-5 w-full" onClick={() => navigate('/admin/users')}>Manage Users</button>
        </div>
        <div className="card-glow rounded-[32px] p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-amber-400">Support</p>
          <h2 className="mt-4 text-4xl font-semibold text-white">{unreadContacts}</h2>
          <p className="mt-2 text-slate-400">Unread messages</p>
          <button className="btn-primary mt-5 w-full" onClick={() => navigate('/admin/contacts')}>View Messages</button>
        </div>
      </div>

      {/* ── Registration trend bar chart ─────────────────────────────────── */}
      <div className="card-glow rounded-[32px] p-6">
        <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-500">Registrations — last 7 days</p>
        <h3 className="mb-6 text-xl font-semibold text-white">New Doctors &amp; Patients</h3>
        {stats.registrationTrend?.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.registrationTrend} barCategoryGap="30%">
              <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12, paddingTop: 16 }} />
              <Bar dataKey="doctors"  name="Doctors"  fill="#3b82f6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="patients" name="Patients" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="py-10 text-center text-slate-500">No registration data yet.</p>
        )}
      </div>

      {/* ── Pie charts row ──────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* User role split */}
        <div className="card-glow rounded-[32px] p-6">
          <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-500">Platform users</p>
          <h3 className="mb-6 text-xl font-semibold text-white">Doctors vs Patients</h3>
          {(stats.userRoles?.[0]?.value + stats.userRoles?.[1]?.value) > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.userRoles}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={4}
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                >
                  {stats.userRoles?.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS_ROLES[i % PIE_COLORS_ROLES.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-slate-500">No users yet.</p>
          )}
        </div>

        {/* Appointment status split */}
        <div className="card-glow rounded-[32px] p-6">
          <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-500">Appointments</p>
          <h3 className="mb-6 text-xl font-semibold text-white">Status Breakdown</h3>
          {stats.appointmentStatus?.some((s) => s.value > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.appointmentStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={4}
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                >
                  {stats.appointmentStatus?.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS_STATUS[i % PIE_COLORS_STATUS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-slate-500">No appointments yet.</p>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
