import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DoctorList from './pages/DoctorList';
import DoctorProfile from './pages/DoctorProfile';
import BookAppointment from './pages/BookAppointment';
import AppointmentForm from './pages/AppointmentForm';
import AppointmentHistory from './pages/AppointmentHistory';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import ToastMessage from './components/ToastMessage';
import useToast from './hooks/useToast';
import ManageAvailability from './pages/ManageAvailability';
import ViewAppointments from './pages/ViewAppointments';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import AdminLogin from './pages/AdminLogin';
import AdminDoctors from './pages/AdminDoctors';
import AdminContacts from './pages/AdminContacts';
import DoctorRegister from './pages/DoctorRegister';
import DoctorDashboard from './pages/DoctorDashboard';
import EditDoctorProfile from './pages/EditDoctorProfile';
import Chatbot from './components/Chatbot';

function App() {
  const { toast } = useToast();

  return (
    <div className="min-h-screen bg-midnight text-slate-100">
      <Navbar />
      <ToastMessage toast={toast} />
      <main className="transition-colors duration-500">
        <Routes>
          <Route
            path="/book-appointment"
            element={
              <ProtectedRoute>
                <BookAppointment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book-appointment/:doctorId"
            element={
              <ProtectedRoute>
                <AppointmentForm />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors"
            element={
              <ProtectedRoute>
                <DoctorList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors/:id"
            element={
              <ProtectedRoute>
                <DoctorProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute>
                <AppointmentHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/availability"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['doctor']}>
                  <ManageAvailability />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-appointments"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['doctor']}>
                  <ViewAppointments />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['admin']}>
                  <AdminDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['admin']}>
                  <ManageUsers />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/doctors"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['admin']}>
                  <AdminDoctors />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/contacts"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['admin']}>
                  <AdminContacts />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route path="/doctor/register" element={<DoctorRegister />} />
          <Route
            path="/doctor/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['doctor']}>
                  <DoctorDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/profile/edit"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['doctor']}>
                  <EditDoctorProfile />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}

export default App;
