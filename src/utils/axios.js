import axios from 'axios';

// Use Vite envs via import.meta.env. If you prefer a different port, set VITE_API_BASE_URL
const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default instance;
