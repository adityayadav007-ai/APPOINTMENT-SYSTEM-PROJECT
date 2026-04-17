import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { theme, toggleTheme, colorTheme, setColorTheme, colorThemes } = useContext(ThemeContext);
  const { user, logout, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardPath =
    user?.role === 'doctor' ? '/doctor/dashboard' :
    user?.role === 'admin'  ? '/admin/dashboard'  :
    '/dashboard';

  const links = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-xl" style={{ backgroundColor: 'var(--navbar-bg)', borderColor: 'var(--card-border)' }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="flex items-center gap-3" style={{ color: 'var(--text-primary)' }}>
          <div className="h-11 w-11 rounded-3xl bg-gradient-to-br from-red-600 to-fuchsia-600 p-2 shadow-glow" />
          <div>
            <p className="text-lg font-semibold">Care +</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Patient Portal</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.path} to={link.path} className="text-sm transition" style={{ color: 'var(--text-secondary)' }}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {/* Color theme palette picker — admin only */}
          {user?.role === 'admin' && (
            <div className="relative">
              <button
                onClick={() => setShowPalette((p) => !p)}
                className="flex h-9 w-9 items-center justify-center rounded-3xl border transition" style={{ borderColor: 'var(--card-border)', backgroundColor: 'var(--input-bg)' }}
                title="Change theme color"
              >
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: colorThemes?.find((t) => t.id === colorTheme)?.color || '#e63946' }}
                />
              </button>
              {showPalette && (
                <div className="absolute right-0 top-12 z-50 flex gap-2 rounded-2xl border p-3 shadow-2xl backdrop-blur-xl" style={{ backgroundColor: 'var(--navbar-bg)', borderColor: 'var(--card-border)' }}>
                  {colorThemes?.map((t) => (
                    <button
                      key={t.id}
                      title={t.label}
                      onClick={() => { setColorTheme(t.id); setShowPalette(false); }}
                      className={`h-7 w-7 rounded-full transition hover:scale-110 ${colorTheme === t.id ? 'ring-2 ring-white ring-offset-1' : ''}`}
                      style={{ backgroundColor: t.color }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Dark / light toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-3xl border px-4 py-2 text-sm transition" style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)', backgroundColor: 'var(--input-bg)' }}
          >
            {theme === 'dark' ? '🌙' : '☀️'}
          </button>

          {isAuthenticated ? (
            <div className="hidden items-center gap-3 md:flex">
              <button
                onClick={() => navigate(dashboardPath)}
                className="rounded-3xl border px-4 py-2 text-sm transition" style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)', backgroundColor: 'var(--input-bg)' }}
              >
                {user?.name}
              </button>
              <button onClick={handleLogout} className="btn-primary text-sm px-4 py-2">
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-3 md:flex">
              <Link to="/login" className="text-sm transition" style={{ color: 'var(--text-secondary)' }}>
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="inline-flex items-center rounded-3xl border px-3 py-2 text-sm transition md:hidden" style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)', backgroundColor: 'var(--input-bg)' }}
            onClick={() => setOpen((prev) => !prev)}
          >
            Menu
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t px-5 py-4 md:hidden" style={{ borderColor: 'var(--card-border)', backgroundColor: 'var(--navbar-bg)' }}>
          <nav className="flex flex-col gap-3">
            {links.map((link) => (
              <Link key={link.path} to={link.path} className="text-sm transition" style={{ color: 'var(--text-secondary)' }} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => { navigate(dashboardPath); setOpen(false); }}
                  className="rounded-3xl border px-4 py-2 text-sm transition w-full text-left" style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)', backgroundColor: 'var(--input-bg)' }}
                >
                  {user?.name}
                </button>
                <button onClick={handleLogout} className="btn-primary w-full text-sm px-4 py-2">
                  Logout
                </button>
              </>
            ) : (
              <div className="grid gap-3">
                <Link to="/login" className="rounded-3xl border px-4 py-2 text-sm transition" style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)', backgroundColor: 'var(--input-bg)' }} onClick={() => setOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn-primary w-full text-sm px-4 py-2" onClick={() => setOpen(false)}>
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
