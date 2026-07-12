import axios from 'axios';

/**
 * Smart URL Detection:
 * If we are in GitHub Codespaces, the hostname will be something like:
 * 'jubilant-orbit-xyz-5173.app.github.dev'
 * We need to point the API to port 8000 on that same domain.
 */
const getBaseURL = () => {
  const hostname = window.location.hostname;
  
  if (hostname.includes('github.dev')) {
    // Replace the frontend port (5173) with the backend port (8000)
    // and ensure it uses https
    return `https://${hostname.replace('5173', '8000')}`;
  }
  
  // Fallback for local development
  return 'http://localhost:8000';
};

const API = axios.create({
  baseURL: getBaseURL(),
});

// 1. Upload Resume (Multipart Form Data)
export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return API.post('/api/upload/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// 2. Check Status from Redis (Method 2)
export const checkStatus = (taskId) => API.get(`/api/status/${taskId}/`);

// 3. Perform AI Semantic Search
export const searchCandidates = (jobDescription, limit) => {
  return API.post('/api/search/', { 
    job_description: jobDescription, 
    limit: parseInt(limit) 
  });
};

export const getFileUrl = (relativeUrl) => {
  const baseUrl = getBaseURL();
  return `${baseUrl}${relativeUrl}`;
};

export default API;