import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import AppointmentCard from '../components/AppointmentCard';
import { getAppointments, cancelAppointment } from '../services/appointmentService';
import useToast from '../hooks/useToast';

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const loadAppointments = async () => {
      try {
        const data = await getAppointments();
        setAppointments(Array.isArray(data) ? data : []);
      } catch (error) {
        showToast('Unable to fetch appointment history', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadAppointments();
  }, []);

  const handleCancel = async (id) => {
    try {
      await cancelAppointment(id);
      setAppointments((prev) => prev.map((appointment) => (appointment._id === id ? { ...appointment, status: 'rejected' } : appointment)));
      showToast('Appointment cancelled successfully', 'success');
    } catch (error) {
      showToast('Unable to cancel appointment', 'error');
    }
  };


  return (
    <DashboardLayout pageTitle="Appointment History">
      <div className="grid gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => <div key={idx} className="card-glow h-44 animate-pulse" />)
        ) : appointments.length === 0 ? (
          <div className="card-glow p-6 text-slate-300">No appointment history yet. Schedule your next visit.</div>
        ) : (
          appointments.map((appointment) => (
            <AppointmentCard key={appointment._id} appointment={appointment} onCancel={handleCancel} />
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export default AppointmentHistory;
