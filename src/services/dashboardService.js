import api, { clean } from './api.js';

export const getStats = async (filters) => (await api.get('/dashboard/stats', { params: clean(filters) })).data;
export const getRecentActivity = async (filters) => (await api.get('/dashboard/recent-activity', { params: clean(filters) })).data;
export const getSystem = async () => (await api.get('/dashboard/system')).data;
