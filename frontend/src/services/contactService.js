import api from './api';

export const submitContactForm = async (data) => {
  const response = await api.post('/contact', data);
  return response.data;
};

export const getContactMessages = async () => {
  const response = await api.get('/admin/contacts');
  return response.data;
};

export const deleteContactMessage = async (id) => {
  const response = await api.delete(`/admin/contacts/${id}`);
  return response.data;
};

export const markContactRead = async (id) => {
  const response = await api.put(`/admin/contacts/${id}/read`);
  return response.data;
};
