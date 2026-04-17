import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import api from '../services/api';

const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('patient');
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePatientSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ ...credentials, role: 'patient' });
      showToast('Welcome back!', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err?.message || (typeof err === 'string' ? err : 'Invalid credentials');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/admin/login', { password: adminPassword });
      window.localStorage.setItem('authToken', res.data.token);
      window.localStorage.setItem('authUser', JSON.stringify({ id: 'admin', name: 'Admin', role: 'admin' }));
      showToast('Admin login successful!', 'success');
      window.location.href = '/admin/dashboard';
    } catch (err) {
      const msg = err?.message || (typeof err === 'string' ? err : 'Invalid admin password');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (next) => {
    setTab(next);
    setError('');
  };

  return (
    <section className="mx-auto flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl rounded-[40px] border border-white/10 bg-slate-950/95 p-10 shadow-2xl shadow-black/40 backdrop-blur-xl">

        <div className="mb-8 flex rounded-2xl bg-slate-900/60 p-1">
          <button
            type="button"
            onClick={() => switchTab('patient')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${
              tab === 'patient' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Patient
          </button>
          <button
            type="button"
            onClick={() => switchTab('doctor')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${
              tab === 'doctor' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Doctor
          </button>
          <button
            type="button"
            onClick={() => switchTab('admin')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${
              tab === 'admin' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Admin
          </button>
        </div>

        {tab === 'patient' ? (
          <>
            <p className="mb-2 text-sm uppercase tracking-[0.3em] text-blue-400">Patient Portal</p>
            <h1 className="text-4xl font-semibold text-white">Welcome Back</h1>
            <p className="mt-2 text-slate-400">Sign in to manage appointments and consult doctors.</p>
          </>
        ) : tab === 'doctor' ? (
          <>
            <p className="mb-2 text-sm uppercase tracking-[0.3em] text-emerald-400">Doctor Portal</p>
            <h1 className="text-4xl font-semibold text-white">Doctor Sign In</h1>
            <p className="mt-2 text-slate-400">Access your dashboard and manage appointments.</p>
          </>
        ) : (
          <>
            <p className="mb-2 text-sm uppercase tracking-[0.3em] text-red-400">Admin Portal</p>
            <h1 className="text-4xl font-semibold text-white">Admin Sign In</h1>
            <p className="mt-2 text-slate-400">Enter the admin password to access the dashboard.</p>
          </>
        )}

        {error && (
          <div className="mt-6 rounded-3xl bg-rose-600/20 px-4 py-3 text-sm text-rose-100">{error}</div>
        )}

        {tab === 'patient' && (
          <form className="mt-8 space-y-5" onSubmit={handlePatientSubmit}>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => setCredentials((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="patient@example.com"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Password</label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="��������"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Signing in...' : 'Login'}
            </button>
            <p className="text-center text-sm text-slate-500">
              New here?{' '}
              <Link to="/register" className="text-blue-400 hover:text-white">
                Create a patient account
              </Link>
            </p>
          </form>
        )}

        {tab === 'doctor' && (
          <form className="mt-8 space-y-5" onSubmit={async (e) => {
            e.preventDefault();
            setError('');
            setLoading(true);
            try {
              await login({ ...credentials });
              showToast('Welcome, Doctor!', 'success');
              navigate('/doctor/dashboard');
            } catch (err) {
              const msg = err?.message || 'Invalid credentials';
              setError(msg);
              showToast(msg, 'error');
            } finally {
              setLoading(false);
            }
          }}>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => setCredentials((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="doctor@example.com"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Password</label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50">
              {loading ? 'Signing in...' : 'Login as Doctor'}
            </button>
            <p className="text-center text-sm text-slate-500">
              New doctor?{' '}
              <Link to="/doctor/register" className="text-emerald-400 hover:text-white">
                Register as Doctor
              </Link>
            </p>
          </form>
        )}

        {tab === 'admin' && (
          <form className="mt-8 space-y-5" onSubmit={handleAdminSubmit}>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Admin Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter admin password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Login as Admin'}
            </button>
          </form>
        )}

      </div>
    </section>
  );
};

export default Login;
