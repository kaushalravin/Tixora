import axios from 'axios';
import { toast } from 'sonner';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

const TOKEN_STORAGE_KEY = 'tixora_jwt_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const data = error?.response?.data;

    let message = 'An unexpected error occurred';

    if (data && typeof data === 'object' && data.error) {
      message = data.error;
    } else if (typeof data === 'string' && data.trim()) {
      message = data;
    } else if (status === 401) {
      message = 'Authentication required. Please sign in with a valid Bearer JWT.';
    } else if (status === 403) {
      message = 'Access denied. Your current role does not have permission for this action.';
    } else if (status === 404) {
      message = 'Requested resource was not found.';
    } else if (error.code === 'ERR_NETWORK') {
      message = `Cannot reach Tixora API at ${API_BASE_URL}. Ensure the Spring Boot server is running.`;
    }

    // Attach parsed message to error so callers (e.g. inline form validation) can inspect it
    error.apiMessage = message;

    // Avoid duplicate toasts when caller explicitly opts out
    if (!error.config?.skipErrorToast) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

