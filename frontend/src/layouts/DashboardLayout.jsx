import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { AuthContext } from '../context/AuthContext';

const DashboardLayout = ({ children, pageTitle }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const mobileLinks =
    user?.role === 'doctor'
      ? [
          { label: 'Dashboard', to: '/doctor/dashboard' },
          { label: 'Availability', to: '/availability' },
          { label: 'Requests', to: '/manage-appointments' },
          { label: 'Edit Profile', to: '/doctor/profile/edit' },
        ]
      : user?.role === 'admin'
      ? [
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Doctors', to: '/admin/doctors' },
          { label: 'Users', to: '/admin/users' },
          { label: 'Contacts', to: '/admin/contacts' },
        ]
      : [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Doctors', to: '/doctors' },
          { label: 'Book', to: '/book-appointment' },
          { label: 'Appointments', to: '/appointments' },
        ];

  return (
    <div className="min-h-screen bg-midnight text-slate-100">
      {/* Mobile horizontal nav — hidden on lg+ where sidebar takes over */}
      <nav className="sticky top-[73px] z-30 flex gap-2 overflow-x-auto border-b border-white/10 bg-slate-950/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        {mobileLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`flex-shrink-0 rounded-2xl px-4 py-2 text-xs font-medium transition ${
              location.pathname === link.to
                ? 'bg-red-600 text-white'
                : 'border border-white/10 bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row">
        <Sidebar />
        <main className="flex-1 space-y-6">
          <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-4 sm:p-6 shadow-2xl shadow-black/20">
            <h1 className="text-2xl sm:text-3xl font-semibold text-white">{pageTitle}</h1>
            <p className="mt-2 text-sm text-slate-400">Manage appointments, doctors and patients with confidence.</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
