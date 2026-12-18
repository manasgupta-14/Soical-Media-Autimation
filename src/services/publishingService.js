import api, { clean } from './api.js';

export const publishSingle = async (values) => (await api.post('/publishing/single', values)).data;
export const publishBulk = async (values) => (await api.post('/publishing/bulk', values)).data;
export const publishCarousel = async (values) => (await api.post('/publishing/carousel', values)).data;
export const checkCompatibility = async (mediaIds, platforms) => (await api.post('/publishing/check', { mediaIds, platforms })).data;

export const getJob = async (jobId) => (await api.get(`/publishing/jobs/${jobId}`)).data;
export const cancelJob = async (jobId) => (await api.post(`/publishing/jobs/${jobId}/cancel`)).data;
export const retryJob = async (jobId) => (await api.post(`/publishing/jobs/${jobId}/retry`)).data;

export const listHistory = (filters) => api.get('/publishing/history', { params: clean(filters) });
export const getHistory = async (id) => (await api.get(`/publishing/history/${id}`)).data;
export const retryHistory = async (id, confirmUnknownOutcome = false) =>
  (await api.post(`/publishing/retry/${id}`, { confirmUnknownOutcome })).data;
export const clearDemoResults = async () => (await api.delete('/publishing/demo-results')).data;
