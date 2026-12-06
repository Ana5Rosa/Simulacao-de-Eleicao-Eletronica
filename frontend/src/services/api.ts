import axios from 'axios';

// Para gerar o APK no celular Android, trocar pelo IP da sua máquina na rede Wi-Fi (ex: http://192.168.0.15:3000)
const api = axios.create({
  baseURL: 'http://localhost:3000', 
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@eleicao:token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;