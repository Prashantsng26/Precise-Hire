import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'precisehire_token';

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearStoredToken() {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 600000
});

API.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || '');
    const isAuthCredentialRequest =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/signup');

    if (status === 401 && !isAuthCredentialRequest) {
      clearStoredToken();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const getAuthConfig = () => API.get('/api/auth/config');
export const loginUser = (data) => API.post('/api/auth/login', data);
export const signupUser = (data) => API.post('/api/auth/signup', data);
export const updateUserPassword = (data) => API.post('/api/auth/password', data);
export const getCurrentUser = () => API.get('/api/auth/me');

// App endpoints
export const uploadCandidates = (formData) => API.post('/api/upload', formData);
export const screenCandidates = (data) => API.post('/api/screen', data);
export const getShortlist = (jobId) => API.get(`/api/screen/${jobId}`);
export const sendInterviewInvites = (data) => API.post('/api/email/interview', data);
export const sendAssessmentLinks = (data) => API.post('/api/email/assessment', data);
export const sendOfferLetters = (data) => API.post('/api/email/offer', data);
export const getPipelineStatus = (jobId) => API.get(`/api/pipeline/status/${jobId}`);
export const createPipeline = (data) => API.post('/api/pipeline/create', data);
export const markResult = (data) => API.post('/api/pipeline/mark-result', data);
export const addCustomRound = (data) => API.post('/api/pipeline/add-round', data);
export const moveCandidate = (data) => API.post('/api/pipeline/move-candidate', data);
export const getDashboardStats = () => API.get('/api/dashboard/stats');
export const getAiProcessingInfo = () => API.get('/api/ai-info');
export const getOwnedJobs = () => API.get('/api/jobs');
export const exportJobCandidates = (jobId) => API.get(`/api/jobs/${encodeURIComponent(jobId)}/candidates.csv`, { responseType: 'blob' });
export const deleteJobData = (jobId) => API.delete(`/api/jobs/${encodeURIComponent(jobId)}`, { data: { confirm: true } });
export const previewBulkEmail = (data) => API.post('/api/email/bulk/preview', data);
export const sendBulkEmail = (data) => API.post('/api/email/bulk/send', data);

export default API;
