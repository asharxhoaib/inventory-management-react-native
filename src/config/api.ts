import axios from 'axios';
import { storage } from '../services/storage';

const API_BASE_URL = 'https://api.inventory.example.com/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = storage.getString('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401) storage.delete('auth_token');
    return Promise.reject(error);
  },
);
