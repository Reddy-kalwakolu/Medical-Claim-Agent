import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

api.interceptors.request.use(
  async (config) => {
    let authTokens = localStorage.getItem('authTokens') ? JSON.parse(localStorage.getItem('authTokens')) : null;

    if (authTokens) {
      const user = jwtDecode(authTokens.access);
      const isExpired = Date.now() >= user.exp * 1000;

      if (!isExpired) {
        config.headers.Authorization = `Bearer ${authTokens.access}`;
        return config;
      }

      // Handle token refresh
      try {
        const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/token/refresh/`, {
          refresh: authTokens.refresh,
        });
        localStorage.setItem('authTokens', JSON.stringify(response.data));
        config.headers.Authorization = `Bearer ${response.data.access}`;
      } catch (refreshError) {
        // On refresh error (e.g., refresh token expired), log out the user
        console.error('Token refresh failed:', refreshError);
        localStorage.removeItem('authTokens');
        window.location.href = '/login'; // Force a reload to the login page
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;