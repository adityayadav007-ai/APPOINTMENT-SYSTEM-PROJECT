import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const res = await api.get('/doctors/approved');
        setDoctors(res.data);
      } catch (err) {
        setError('Failed to load doctors. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const filtered = useMemo(() =>
    doctors.filter(
      (d) =>
        d.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.specialization?.toLowerCase().includes(search.toLowerCase())
    ),
    [doctors, search]
  );

  return (
    <DashboardLayout pageTitle="Book an Appointment">
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by name or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md"
        />
      </div>
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-glow h-52 animate-pulse rounded-[32px]" />
          ))}
        </div>
      ) : error ? (
        <div className="card-glow rounded-[32px] p-6 text-rose-400">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="card-glow rounded-[32px] p-6 text-slate-300">No approved doctors found.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <div key={doc._id} className="card-glow rounded-[32px] p-6 flex flex-col gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-red-400">Doctor</p>
                <h2 className="mt-1 text-xl font-semibold text-white">{doc.name}</h2>
              </div>
              <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">{doc.specialization}</span>
              <div className="grid grid-cols-2 gap-2 text-sm text-slate-300">
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-xs text-slate-500">Experience</p>
                  <p className="font-semibold text-white">{doc.experience} yrs</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-xs text-slate-500">Fees</p>
                  <p className="font-semibold text-white">₹{doc.fees}</p>
                </div>
              </div>
              {doc.availableDays?.length > 0 && (
                <p className="text-xs text-slate-400">
                  Available: {doc.availableDays.join(', ')}
                  {doc.availableTime?.start && ` • ${doc.availableTime.start} – ${doc.availableTime.end}`}
                </p>
              )}
              <button
                className="btn-primary mt-2"
                onClick={() => navigate(`/book-appointment/${doc._id}`)}
              >
                Book Appointment
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default BookAppointment;
