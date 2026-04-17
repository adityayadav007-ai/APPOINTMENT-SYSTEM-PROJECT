import api from './api';

export const getUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

export const getAllAppointments = async () => {
  const response = await api.get('/admin/appointments');
  return response.data;
};

export const updateAppointmentStatusAdmin = async (id, status) => {
  const response = await api.put(`/admin/appointment-status/${id}`, { status });
  return response.data;
};

export const getDoctorsAdmin = async () => {
  const response = await api.get('/admin/doctors');
  return response.data;
};

export const approveDoctor = async (userId) => {
  const response = await api.put(`/admin/approve-doctor/${userId}`);
  return response.data;
};

export const rejectDoctor = async (userId) => {
  const response = await api.put(`/admin/reject-doctor/${userId}`);
  return response.data;
};

export const deleteDoctorAdmin = async (userId) => {
  const response = await api.delete(`/admin/delete-doctor/${userId}`);
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};
