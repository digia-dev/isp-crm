import axios from 'axios';
import { useAuthStore } from '../store/auth.store';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If the error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Here we'd call the refresh endpoint.
        // E.g., if refresh tokens are in HTTP-only cookies, we just post to /auth/refresh
        // const res = await axios.post('http://localhost:3000/v1/auth/refresh', {}, { withCredentials: true });
        
        // As a placeholder for the missing backend endpoint:
        // const { access_token } = res.data;
        // useAuthStore.getState().setAuth(useAuthStore.getState().user!, access_token);
        
        // originalRequest.headers.Authorization = `Bearer ${access_token}`;
        // return api(originalRequest);
        
        // For now, logout if 401 occurs because refresh isn't fully implemented on backend
        useAuthStore.getState().logout();
      } catch (refreshError) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
