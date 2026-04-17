import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Modal from '../components/Modal';
import useToast from '../hooks/useToast';
import { getDoctorById } from '../services/doctorService';
import { bookAppointment } from '../services/appointmentService';

const DoctorProfile = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [booking, setBooking] = useState({ date: '', time: '', reason: '' });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const getNextDateForDay = (dayName) => {
    const dayMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const target = dayMap.indexOf(dayName.toLowerCase());
    if (target === -1) return '';
    const today = new Date();
    const diff = (target + 7 - today.getDay()) % 7;
    const next = new Date(today);
    next.setDate(today.getDate() + diff);
    return next.toISOString().split('T')[0];
  };

  const openBookingWithSlot = (slot) => {
    setSelectedSlot(slot);
    setBooking((prev) => ({
      ...prev,
      date: getNextDateForDay(slot.day),
      time: slot.from,
    }));
    setErrors({});
    setIsBookingOpen(true);
  };

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const data = await getDoctorById(id);
        setDoctor(data);
      } catch (err) {
        showToast('Unable to load doctor profile', 'error');
      }
    };

    fetchDoctor();
  }, [id]);

  const validateBooking = () => {
    const nextErrors = {};
    if (!booking.date) nextErrors.date = 'Please choose a date';
    if (!booking.time) nextErrors.time = 'Please select a time';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateBooking()) return;

    setLoading(true);
    try {
      await bookAppointment({ doctorId: id, ...booking });
      setIsBookingOpen(false);
      setBooking({ date: '', time: '', reason: '' });
      showToast('Appointment requested successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Booking failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Doctor Profile">
      <section className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        <div className="card-glow rounded-[32px] p-6 lg:col-span-2">
          <h2 className="text-2xl font-semibold text-white">{doctor?.userId?.name || 'Loading...'}</h2>
          <p className="mt-3 text-slate-300">{doctor?.specialization || 'Medical specialist'}</p>
          <div className="mt-6 space-y-4 text-slate-300">
            <p>{doctor?.bio || 'Experienced doctor with patient-first care.'}</p>
            {doctor?.hospital && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Hospital:</span>
                <span className="text-white">{doctor.hospital}</span>
              </div>
            )}
            {doctor?.contactNo && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Contact:</span>
                <a href={`tel:${doctor.contactNo}`} className="text-emerald-400 hover:text-white transition">
                  {doctor.contactNo}
                </a>
              </div>
            )}
            <div>
              <div className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-500">Availability</div>
              {doctor?.availability?.length ? (
                <div className="space-y-3">
                  {doctor.availability.map((slot, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => openBookingWithSlot(slot)}
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/80 p-4 text-left text-sm text-slate-200 transition hover:border-accent hover:text-white"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span>{slot.day}</span>
                        <span className="rounded-full bg-red-600/20 px-3 py-1 text-xs uppercase tracking-[0.2em] text-red-200">Book slot</span>
                      </div>
                      <div className="mt-2 text-slate-400">{slot.from} - {slot.to}</div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No availability listed yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="card-glow rounded-[32px] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-white">Ready to book?</h3>
              <p className="mt-2 text-slate-400">Reserve a slot with this doctor and receive confirmation via email.</p>
            </div>
          </div>
          <button
            onClick={() => setIsBookingOpen(true)}
            className="btn-primary mt-8 w-full"
          >
            Schedule appointment
          </button>
        </div>
      </section>

      <Modal
        title="Book a new appointment"
        open={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        footer={
          <button
            onClick={handleSubmit}
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? 'Booking...' : 'Confirm appointment'}
          </button>
        }
      >
        <div className="space-y-5">
          {selectedSlot && (
            <div className="rounded-3xl bg-slate-900/80 p-4 text-sm text-slate-300">
              <div className="font-medium text-white">Selected slot</div>
              <div className="mt-2 text-slate-400">{selectedSlot.day} • {selectedSlot.from} - {selectedSlot.to}</div>
            </div>
          )}
          <div>
            <label className="mb-2 block text-sm text-slate-300">Date</label>
            <input
              type="date"
              value={booking.date}
              onChange={(e) => setBooking((prev) => ({ ...prev, date: e.target.value }))}
              className="w-full"
            />
            {errors.date && <p className="mt-2 text-sm text-rose-400">{errors.date}</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Time</label>
            <input
              type="time"
              value={booking.time}
              onChange={(e) => setBooking((prev) => ({ ...prev, time: e.target.value }))}
              className="w-full"
            />
            {errors.time && <p className="mt-2 text-sm text-rose-400">{errors.time}</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Reason</label>
            <textarea
              rows="4"
              value={booking.reason}
              onChange={(e) => setBooking((prev) => ({ ...prev, reason: e.target.value }))}
              className="w-full"
              placeholder="Describe what you'd like to discuss"
            />
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default DoctorProfile;
