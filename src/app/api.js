// utils/api.js
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// Specific API methods
export const patientsAPI = {
  getAll: (page = 1) => apiRequest(`/api/patients/?page=${page}`),
  getById: (id) => apiRequest(`/api/patients/${id}/`),
  create: (data) => apiRequest('/api/patients/', { 
    method: 'POST', 
    body: JSON.stringify(data) 
  }),
  delete: (id) => apiRequest(`/api/patients/${id}/`, { method: 'DELETE' }),
  process: (id) => apiRequest(`/api/patients/${id}/process/`, { method: 'POST' }),
};