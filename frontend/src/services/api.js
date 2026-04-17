import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = window.localStorage.getItem('authToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Preserve error as an object with a .message property so catch blocks work uniformly
    const data = error?.response?.data;
    const message = data?.message || error?.message || 'Something went wrong';
    const err = new Error(message);
    err.status = error?.response?.status;
    err.data = data;
    return Promise.reject(err);
  }
);

export default api;
