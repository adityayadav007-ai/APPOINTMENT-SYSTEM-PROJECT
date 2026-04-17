import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import DoctorCard from '../components/DoctorCard';
import { getDoctors } from '../services/doctorService';

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await getDoctors();
        setDoctors(Array.isArray(data) ? data : []);
      } catch (error) {
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const filteredDoctors = useMemo(
    () => doctors.filter((doctor) => doctor.specialization?.toLowerCase().includes(query.toLowerCase())),
    [doctors, query]
  );

  const goToProfile = (id) => navigate(`/doctors/${id}`);

  return (
    <DashboardLayout pageTitle="Doctor directory">
      <div className="card-glow mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Browse doctors</h2>
          <p className="mt-2 text-slate-400">Filter by specialization and discover your next consultation partner.</p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search specialization..."
          className="max-w-sm"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => <div key={idx} className="card-glow h-48 animate-pulse" />)
        ) : filteredDoctors.length === 0 ? (
          <div className="card-glow p-6 text-slate-300">No doctors match your search. Try another specialty.</div>
        ) : (
          filteredDoctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} onView={goToProfile} />
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export default DoctorList;
