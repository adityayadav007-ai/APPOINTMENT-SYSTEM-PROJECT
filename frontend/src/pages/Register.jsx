import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const [formState, setFormState] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const validationErrors = {};
    if (!formState.name.trim()) validationErrors.name = 'Full name is required';
    if (!formState.email.trim()) validationErrors.email = 'Email is required';
    if (formState.password.length < 6) validationErrors.password = 'Password must be at least 6 characters';
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(formState);
      showToast('Account created successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section className="mx-auto flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl rounded-[40px] border border-white/10 bg-slate-950/95 p-10 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-red-400">Patient registration</p>
        <h1 className="text-4xl font-semibold text-white">Create your patient account</h1>
        <p className="mt-2 text-slate-400">Register quickly and start booking doctor appointments in minutes.</p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Full Name</label>
            <input name="name" type="text" value={formState.name} onChange={handleChange} required />
            {errors.name && <p className="mt-2 text-sm text-rose-400">{errors.name}</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Email</label>
            <input name="email" type="email" value={formState.email} onChange={handleChange} required />
            {errors.email && <p className="mt-2 text-sm text-rose-400">{errors.email}</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Password</label>
            <input name="password" type="password" value={formState.password} onChange={handleChange} required />
            {errors.password && <p className="mt-2 text-sm text-rose-400">{errors.password}</p>}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:text-white">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Register;
