import axios from 'axios';

// API base URL - must include /api at the end
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Ensure the API URL ends with /api for consistency
const baseURL = API_BASE_URL.endsWith('/api') 
  ? API_BASE_URL 
  : `${API_BASE_URL}/api`;

const client = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default client;
