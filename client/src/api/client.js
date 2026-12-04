import axios from 'axios';

export const TOKEN_KEY = 'nutriwell_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Expired or invalid session: let the AuthContext log the user out.
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(err);
  }
);

/** Normalise an axios error into { message, fields }. */
export function parseError(err) {
  if (!err?.response) {
    return { message: 'Cannot reach the server. Check that the API is running.', fields: {} };
  }
  return {
    message: err.response.data?.message || 'Something went wrong',
    fields: err.response.data?.errors || {},
  };
}

export default api;
