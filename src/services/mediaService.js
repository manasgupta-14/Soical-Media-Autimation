import api, { clean } from './api.js';

/** Returns { data, meta }. */
export const listMedia = (filters) => api.get('/media', { params: clean(filters) });
export const getMedia = async (id) => (await api.get(`/media/${id}`)).data;
export const updateMedia = async (id, values) => (await api.put(`/media/${id}`, values)).data;
export const deleteMedia = (id) => api.delete(`/media/${id}`);

export async function uploadMedia(file, { onProgress, signal } = {}) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/media/upload', form, {
    signal,
    onUploadProgress: ({ loaded, total }) => total && onProgress?.(Math.round((loaded / total) * 100)),
  });
  return data;
}

// Thumbnails
export const listThumbnails = async (filters) => (await api.get('/thumbnails', { params: clean(filters) })).data;
export const deleteThumbnail = (id) => api.delete(`/thumbnails/${id}`);
export const assignThumbnail = async (id, mediaIds) => (await api.post(`/thumbnails/${id}/assign`, { mediaIds })).data;

const imageForm = (file) => {
  const form = new FormData();
  form.append('file', file);
  return form;
};
export const uploadThumbnail = async (file) => (await api.post('/thumbnails/upload', imageForm(file))).data;
export const replaceThumbnail = async (id, file) => (await api.put(`/thumbnails/${id}`, imageForm(file))).data;
