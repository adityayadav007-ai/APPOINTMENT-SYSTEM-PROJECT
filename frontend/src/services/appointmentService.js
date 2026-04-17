import api from './api';

export const createAppointment = async (data) => {
  const response = await api.post('/appointments', data);
  return response.data;
};

export const bookAppointment = async (data) => {
  const response = await api.post('/appointments/book', data);
  return response.data;
};

export const getAppointments = async () => {
  const response = await api.get('/appointments');
  return response.data;
};

export const updateAppointmentStatus = async (id, status) => {
  const response = await api.put(`/appointments/${id}/status`, { status });
  return response.data;
};

export const cancelAppointment = async (id) => {
  const response = await api.put(`/appointments/${id}/cancel`);
  return response.data;
};

export const addPrescription = async (id, data) => {
  const response = await api.put(`/appointments/${id}/prescription`, data);
  return response.data;
};
