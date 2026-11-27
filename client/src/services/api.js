// client/src/services/api.js
import axios from 'axios';
import { getBrowserId } from '../utils/browserId';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 60000,
});

// Attach X-Browser-ID to every outgoing request
api.interceptors.request.use((config) => {
  const browserId = getBrowserId();
  if (browserId) {
    config.headers['X-Browser-ID'] = browserId;
  }
  return config;
});

export async function extractPdfText(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/extract-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function analyzeResumeJD({ resumeText, jdText }) {
  const response = await api.post('/analyze', { resumeText, jdText });
  return response.data;
}

export async function saveReport(reportData) {
  const response = await api.post('/reports', reportData);
  return response.data;
}

export async function getReports() {
  const response = await api.get('/reports');
  return response.data;
}

export async function getReportById(id) {
  const response = await api.get(`/reports/${id}`);
  return response.data;
}

export async function deleteReport(id) {
  const response = await api.delete(`/reports/${id}`);
  return response.data;
}

export default api;
