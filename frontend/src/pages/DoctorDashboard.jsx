import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Modal from '../components/Modal';
import api from '../services/api';
import { addPrescription } from '../services/appointmentService';
import useToast from '../hooks/useToast';

const statusColor = (s) =>
  s === 'accepted' || s === 'approved'
    ? 'bg-emerald-500/20 text-emerald-300'
    : s === 'rejected'
    ? 'bg-rose-500/20 text-rose-300'
    : 'bg-amber-500/20 text-amber-300';

const DoctorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [rxModal, setRxModal] = useState(null); // appt object being prescribed
  const [rxForm, setRxForm] = useState({ medicines: '', instructions: '', notes: '' });
  const [rxSaving, setRxSaving] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/doctors/profile');
        setProfile(res.data);
      } catch {
        showToast('Failed to load profile', 'error');
      } finally {
        setLoadingProfile(false);
      }
    };

    const fetchAppointments = async () => {
      try {
        const res = await api.get('/appointments/user');
        setAppointments(res.data);
      } catch {
        showToast('Failed to load appointments', 'error');
      } finally {
        setLoadingAppts(false);
      }
    };

    fetchProfile();
    fetchAppointments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status } : a))
      );
      showToast(`Appointment ${status}`, 'success');
    } catch (err) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  const openRx = (appt) => {
    setRxForm({
      medicines:    appt.prescription?.medicines    || '',
      instructions: appt.prescription?.instructions || '',
      notes:        appt.prescription?.notes        || '',
    });
    setRxModal(appt);
  };

  const handleRxSave = async () => {
    if (!rxModal) return;
    setRxSaving(true);
    try {
      const updated = await addPrescription(rxModal._id, rxForm);
      setAppointments((prev) =>
        prev.map((a) => (a._id === rxModal._id ? { ...a, prescription: updated.prescription } : a))
      );
      showToast('Prescription saved successfully', 'success');
      setRxModal(null);
    } catch (err) {
      showToast(err.message || 'Failed to save prescription', 'error');
    } finally {
      setRxSaving(false);
    }
  };

  const pendingCount  = appointments.filter((a) => a.status === 'pending').length;
  const acceptedCount = appointments.filter((a) => a.status === 'accepted' || a.status === 'approved').length;

  return (
    <DashboardLayout pageTitle="Doctor Dashboard">
      {/* Profile Summary */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3 mb-8">
        <div className="card-glow rounded-[32px] p-6 lg:col-span-2">
          {loadingProfile ? (
            <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
          ) : profile ? (
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">Your Profile</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">{profile.name || profile.userId?.name}</h2>
                <p className="mt-1 text-slate-400">{profile.specialization}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {profile.experience} yrs experience &bull; ₹{profile.fees} fees
                </p>
                {profile.availableDays?.length > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    Available: {profile.availableDays.join(', ')}
                    {profile.availableTime?.start
                      ? ` • ${profile.availableTime.start} – ${profile.availableTime.end}`
                      : ''}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <span className="rounded-full px-3 py-1 text-xs font-medium bg-emerald-500/20 text-emerald-300">
                  Active
                </span>
                <button
                  className="btn-secondary text-sm"
                  onClick={() => navigate('/doctor/profile/edit')}
                >
                  Edit Profile
                </button>
              </div>
            </div>
          ) : (
            <p className="text-slate-400">Profile not found.</p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
          <div className="card-glow rounded-[32px] p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-400">Pending</p>
            <p className="mt-2 text-4xl font-semibold text-white">{pendingCount}</p>
            <p className="text-sm text-slate-400">requests waiting</p>
          </div>
          <div className="card-glow rounded-[32px] p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">Accepted</p>
            <p className="mt-2 text-4xl font-semibold text-white">{acceptedCount}</p>
            <p className="text-sm text-slate-400">appointments</p>
          </div>
        </div>
      </div>

      {/* Appointment Requests */}
      <h2 className="mb-4 text-xl font-semibold text-white">Appointment Requests</h2>
      <div className="grid gap-4">
        {loadingAppts ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-glow h-32 animate-pulse rounded-[32px]" />
          ))
        ) : appointments.length === 0 ? (
          <div className="card-glow rounded-[32px] p-6 text-slate-300">
            No appointment requests yet.
          </div>
        ) : (
          appointments.map((appt) => (
            <div key={appt._id} className="card-glow rounded-[32px] p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Patient</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">
                    {appt.patientId?.name || 'Unknown'}
                  </h3>
                  <p className="text-sm text-slate-400">{appt.patientId?.email}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${statusColor(appt.status)}`}>
                  {appt.status}
                </span>
              </div>
              <p className="mt-3 text-slate-300 text-sm">
                Date: <span className="font-semibold text-white">{appt.date}</span> &bull; Time:{' '}
                <span className="font-semibold text-white">{appt.time}</span>
              </p>
              {appt.reason && (
                <p className="mt-1 text-sm text-slate-400">Reason: {appt.reason}</p>
              )}
              {appt.status === 'pending' && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleStatus(appt._id, 'accepted')}
                    className="btn-primary text-sm px-5 py-2"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleStatus(appt._id, 'rejected')}
                    className="rounded-2xl border border-white/10 bg-white/5 px-5 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                  >
                    Reject
                  </button>
                </div>
              )}
              {(appt.status === 'accepted' || appt.status === 'approved') && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => openRx(appt)}
                    className="btn-primary text-sm px-5 py-2"
                  >
                    {appt.prescription?.givenAt ? '✏ Edit Prescription' : '+ Add Prescription'}
                  </button>
                  {appt.prescription?.givenAt && (
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs text-emerald-300">
                      Prescription given
                    </span>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Prescription Modal */}
      <Modal
        title={rxModal?.prescription?.givenAt ? 'Edit Prescription' : 'Write Prescription'}
        open={!!rxModal}
        onClose={() => !rxSaving && setRxModal(null)}
      >
        {rxModal && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-900/80 p-4 text-sm text-slate-300">
              <span className="font-semibold text-white">{rxModal.patientId?.name}</span>
              <span className="mx-2 text-slate-500">•</span>
              {rxModal.date} at {rxModal.time}
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-400">Medicines / Dosage</label>
              <textarea
                rows={3}
                value={rxForm.medicines}
                onChange={(e) => setRxForm((p) => ({ ...p, medicines: e.target.value }))}
                placeholder="e.g. Paracetamol 500mg – twice daily after meals&#10;Amoxicillin 250mg – three times daily"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-400">Instructions</label>
              <textarea
                rows={2}
                value={rxForm.instructions}
                onChange={(e) => setRxForm((p) => ({ ...p, instructions: e.target.value }))}
                placeholder="e.g. Drink plenty of water, rest for 2 days, avoid spicy food"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-400">Doctor's Notes (optional)</label>
              <textarea
                rows={2}
                value={rxForm.notes}
                onChange={(e) => setRxForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="e.g. Follow up in 7 days if symptoms persist"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-red-500 focus:outline-none"
              />
            </div>
            <button
              onClick={handleRxSave}
              disabled={rxSaving || (!rxForm.medicines.trim() && !rxForm.instructions.trim())}
              className="btn-primary w-full"
            >
              {rxSaving ? 'Saving...' : 'Save Prescription'}
            </button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
