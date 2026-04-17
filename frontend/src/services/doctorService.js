import api from './api';

export const registerDoctor = async (data) => {
  const response = await api.post('/doctors/register', data);
  return response.data;
};

export const getDoctorProfile = async () => {
  const response = await api.get('/doctors/profile');
  return response.data;
};

export const updateDoctorProfile = async (data) => {
  const response = await api.put('/doctors/profile/update', data);
  return response.data;
};

export const getDoctors = async () => {
  const response = await api.get('/doctors');
  return response.data;
};

export const getDoctorById = async (id) => {
  const response = await api.get(`/doctors/${id}`);
  return response.data;
};

export const updateDoctor = async (id, data) => {
  const response = await api.put(`/doctors/${id}`, data);
  return response.data;
};
