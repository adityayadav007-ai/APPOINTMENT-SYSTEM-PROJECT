import { useState } from 'react';
import api from '../services/api';
import useToast from '../hooks/useToast';

const AdminLogin = () => {
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/admin/login', { password });
      // Store token + user so ProtectedRoute / RoleRoute work
      window.localStorage.setItem('authToken', res.data.token);
      window.localStorage.setItem('authUser', JSON.stringify({ id: 'admin', name: 'Admin', role: 'admin' }));
      showToast('Admin login successful!', 'success');
      // Force a full reload so AuthContext picks up the new token from localStorage
      window.location.href = '/admin/dashboard';
    } catch (err) {
      const msg = err?.message || 'Invalid admin password';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[40px] border border-white/10 bg-slate-950/95 p-10 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-red-400">Admin Portal</p>
        <h1 className="text-4xl font-semibold text-white">Admin Sign In</h1>
        <p className="mt-2 text-slate-400">Enter the admin password to access the dashboard.</p>

        {error && (
          <div className="mt-6 rounded-3xl bg-rose-600/20 px-4 py-3 text-sm text-rose-100">{error}</div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Admin Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Login as Admin'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Not an admin?{' '}
          <a href="/login" className="text-slate-400 hover:text-white">
            Patient Login
          </a>
        </p>
      </div>
    </section>
  );
};

export default AdminLogin;
