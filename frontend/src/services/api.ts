import axios from 'axios';

// Em produção/APK ou com back-end hospedado, configure VITE_API_URL no arquivo .env
// (ex.: IP da máquina na rede Wi-Fi http://192.168.0.15:3000 ou URL do Render).
const urlConfigurada = import.meta.env.VITE_API_URL?.trim();

export const API_BASE_URL = (urlConfigurada || 'http://localhost:3000').replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@eleicao:token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
