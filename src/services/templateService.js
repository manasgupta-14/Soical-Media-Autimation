import api, { clean } from './api.js';

export const listTemplates = (filters) => api.get('/templates', { params: clean(filters) });
export const createTemplate = async (values) => (await api.post('/templates', values)).data;
export const updateTemplate = async (id, values) => (await api.put(`/templates/${id}`, values)).data;
export const deleteTemplate = (id) => api.delete(`/templates/${id}`);
export const applyTemplate = async (id, mediaIds) => (await api.post(`/templates/${id}/apply`, { mediaIds })).data;
