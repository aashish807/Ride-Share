import axios from 'axios';
import useAuth from '../hooks/useAuth.js';

// Ensure /api is included in the base URL
const getBaseURL = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || '/api';
  if (backendUrl === '/api') return '/api';
  return backendUrl.endsWith('/api') ? backendUrl : `${backendUrl}/api`;
};

const api = axios.create({
  baseURL: getBaseURL(),
});

let interceptorsConfigured = false;

export function attachInterceptors(getToken, logout) {
  if (interceptorsConfigured) return;
  api.interceptors.request.use(
    (config) => {
      const token = getToken();
      if (token) {
        // eslint-disable-next-line no-param-reassign
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        logout();
      }
      return Promise.reject(error);
    },
  );
  interceptorsConfigured = true;
}

export function useApi() {
  const { token, logout } = useAuth();
  if (!interceptorsConfigured) {
    attachInterceptors(() => token, logout);
  }
  return api;
}

export default api;

