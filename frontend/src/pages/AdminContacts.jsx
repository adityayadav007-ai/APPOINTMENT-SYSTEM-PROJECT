import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getContactMessages, deleteContactMessage, markContactRead } from '../services/contactService';

const AdminContacts = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMessages = async () => {
    try {
      const data = await getContactMessages();
      setMessages(data);
    } catch {
      setError('Failed to load contact messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m._id !== id));
    } catch {
      alert('Failed to delete message');
    }
  };

  const handleMarkRead = async (id) => {
    try {
      const updated = await markContactRead(id);
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, read: updated.read } : m)));
    } catch {
      // ignore
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <DashboardLayout pageTitle="Contact Messages">
      {unreadCount > 0 && (
        <div className="mb-4 rounded-2xl bg-amber-500/10 px-5 py-3 text-sm text-amber-300">
          {unreadCount} unread message{unreadCount > 1 ? 's' : ''}
        </div>
      )}

      <div className="grid gap-5">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-glow h-36 animate-pulse rounded-[32px]" />
          ))
        ) : error ? (
          <div className="card-glow rounded-[32px] p-6 text-rose-400">{error}</div>
        ) : messages.length === 0 ? (
          <div className="card-glow rounded-[32px] p-6 text-slate-300">No contact messages yet.</div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`card-glow rounded-[32px] p-6 ${!msg.read ? 'border-amber-500/30' : ''}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-white">{msg.name}</h3>
                    {!msg.read && (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">New</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-400">{msg.email}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!msg.read && (
                    <button
                      onClick={() => handleMarkRead(msg._id)}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-200 transition hover:bg-white/10"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(msg._id)}
                    className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-300 transition hover:bg-rose-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="mt-4 rounded-2xl bg-white/5 p-4 text-sm text-slate-300 leading-relaxed">
                {msg.message}
              </p>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminContacts;
