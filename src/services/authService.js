import api from './api.js';

export const login = async (values) => (await api.post('/auth/login', values)).data;
export const logout = () => api.post('/auth/logout');
export const getMe = async () => (await api.get('/auth/me')).data;
export const updateProfile = async (values) => (await api.put('/auth/me', values)).data;
export const changePassword = (values) => api.put('/auth/password', values);
