import api from './api.js';

export const listAccounts = async () => (await api.get('/accounts')).data;
export const startConnection = async (platform) => (await api.get(`/accounts/${platform}/connect`)).data.authorizationUrl;
export const disconnectAccount = (id) => api.delete(`/accounts/${id}`);
