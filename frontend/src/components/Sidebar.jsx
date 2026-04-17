import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const links = [];

  if (user?.role === 'doctor') {
    links.push({ label: 'Doctor Dashboard', to: '/doctor/dashboard' });
    links.push({ label: 'My Availability', to: '/availability' });
    links.push({ label: 'Patient Requests', to: '/manage-appointments' });
  } else if (user?.role === 'admin') {
    links.push({ label: 'Admin Center', to: '/admin/dashboard' });
    links.push({ label: 'Manage Doctors', to: '/admin/doctors' });
    links.push({ label: 'Users', to: '/admin/users' });
    links.push({ label: 'Contact Messages', to: '/admin/contacts' });
  } else {
    links.push({ label: 'Dashboard', to: '/dashboard' });
    links.push({ label: 'Doctors', to: '/doctors' });
    links.push({ label: 'Book Appointment', to: '/book-appointment' });
    links.push({ label: 'My Appointments', to: '/appointments' });
  }

  return (
    <aside
      className="hidden min-h-[calc(100vh-96px)] w-72 flex-col gap-4 rounded-[32px] border p-5 text-sm shadow-2xl lg:flex"
      style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)' }}
    >
      <div className="mb-4 text-sm uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>Workspace</div>
      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`rounded-3xl px-4 py-3 transition ${location.pathname === link.to ? 'bg-accent text-white shadow-xl' : ''}`}
            style={location.pathname !== link.to ? { color: 'var(--text-secondary)' } : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
