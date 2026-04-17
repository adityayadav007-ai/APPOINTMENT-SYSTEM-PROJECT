import { useState } from 'react';
import { submitContactForm } from '../services/contactService';
import useToast from '../hooks/useToast';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.email.trim() || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(form.email)) next.email = 'Valid email is required';
    if (!form.message.trim()) next.message = 'Message cannot be empty';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await submitContactForm(form);
      showToast('Message sent successfully!', 'success');
      setForm({ name: '', email: '', message: '' });
    } catch (error) {
      showToast('Unable to send message. Try again later.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-5 py-16 lg:py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <span className="rounded-full bg-red-600/15 px-4 py-2 text-sm uppercase tracking-[0.4em] text-red-200">Contact support</span>
          <h1 className="text-4xl font-semibold text-white">Need help booking an appointment?</h1>
          <p className="text-lg leading-8 text-slate-300">Reach out to our support team and we’ll guide you through the process or answer your questions.</p>
          <p className="rounded-3xl bg-slate-950/80 p-6 text-slate-300">
            Email: support@doctorappoint.example.com<br />Phone: +1 (555) 678-9012
          </p>
        </div>
        <div className="card-glow p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} type="text" />
              {errors.name && <p className="mt-2 text-sm text-rose-400">{errors.name}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" />
              {errors.email && <p className="mt-2 text-sm text-rose-400">{errors.email}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Message</label>
              <textarea rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              {errors.message && <p className="mt-2 text-sm text-rose-400">{errors.message}</p>}
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
