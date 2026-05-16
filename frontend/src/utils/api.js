import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.PROD ? 'https://habit-tracker-ryul.onrender.com/api' : '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('habitflow_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('habitflow_token');
      localStorage.removeItem('habitflow_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
