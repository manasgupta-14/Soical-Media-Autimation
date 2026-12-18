import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

/** Every failed request becomes an Error with a message that can be shown as it is. */
export class ApiError extends Error {
  constructor(message, { code, status, details } = {}) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

let onSessionEnd = () => {};
export const setSessionEndHandler = (handler) => { onSessionEnd = handler; };

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) throw error;
    const { response } = error;
    const known = response?.data?.error;
    if (response?.status === 401 && known?.code !== 'INVALID_CREDENTIALS') onSessionEnd();
    if (known) throw new ApiError(known.message, { ...known, status: response.status });
    // A proxy answers with an empty 5xx when the API itself is not running.
    throw new ApiError(
      response?.status === 413 ? 'The file is too large for this server.' : 'The server cannot be reached. Check that it is running and try again.',
      { code: 'NETWORK', status: response?.status }
    );
  }
);

/** Leaves out empty filters so addresses stay short. */
export const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined));

export default api;
