import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getDoctorById, updateDoctor } from '../services/doctorService';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';

const ManageAvailability = () => {
  const { user } = useContext(AuthContext);
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      try {
        const data = await getDoctorById(user.id);
        setDoctor(data);
        setAvailability(data.availability || []);
      } catch (error) {
        setMessage('Unable to load profile');
      }
    };
    loadProfile();
  }, [user]);

  const updateSlot = (index, field, value) => {
    setAvailability((prev) => prev.map((slot, idx) => idx === index ? { ...slot, [field]: value } : slot));
  };

  const addSlot = () => {
    setAvailability((prev) => [...prev, { day: 'Monday', from: '09:00', to: '17:00' }]);
  };

  const removeSlot = (index) => {
    setAvailability((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    try {
      await updateDoctor(user.id, { availability });
      setMessage('Availability updated successfully.');
    } catch (error) {
      setMessage('Unable to save availability.');
    }
  };

  return (
    <DashboardLayout pageTitle="Manage Availability">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-glow rounded-[32px] p-6">
          <h2 className="text-xl font-semibold text-white">My Schedule</h2>
          <p className="mt-3 text-slate-300">Edit available time slots and keep patients informed.</p>
          <div className="mt-6 space-y-4">
            {availability.map((slot, index) => (
              <div key={index} className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <select value={slot.day} onChange={(e) => updateSlot(index, 'day', e.target.value)}>
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                  <input type="time" value={slot.from} onChange={(e) => updateSlot(index, 'from', e.target.value)} />
                  <input type="time" value={slot.to} onChange={(e) => updateSlot(index, 'to', e.target.value)} />
                </div>
                <button type="button" className="mt-3 rounded-2xl border border-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/5" onClick={() => removeSlot(index)}>
                  Remove slot
                </button>
              </div>
            ))}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn-primary" onClick={addSlot}>Add slot</button>
              <button type="button" className="btn-primary" onClick={handleSave}>Save Schedule</button>
            </div>
            {message && <div className="rounded-3xl bg-white/5 p-4 text-slate-200">{message}</div>}
          </div>
        </div>
        <div className="card-glow rounded-[32px] p-6">
          <h2 className="text-xl font-semibold text-white">Doctor Overview</h2>
          <p className="mt-3 text-slate-300">You can control your available weekdays and working windows here.</p>
          <div className="mt-6 space-y-3 text-slate-400">
            <p className="text-sm">Your current specialization: {doctor?.specialization || 'Loading...'}</p>
            <p className="text-sm">Bio: {doctor?.bio || 'Keep your profile up to date for patients.'}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManageAvailability;
