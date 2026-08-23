import axios from 'axios';
import type { DailyAssessmentsResponse } from '../types';

const apiBaseUrl = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/+$/, '')}/api/v1`
  : '/api/v1';

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Session expired - redirect to login
      const currentPath = window.location.pathname;
      if (!currentPath.startsWith('/login') && !currentPath.startsWith('/register') && currentPath !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH API
// ============================================
export const authApi = {
  register: (data: { rollNumber: string; email: string }) =>
    api.post('/auth/register', data),

  requestActivation: (data: { rollNumber: string; email: string }) =>
    api.post('/auth/activation-request', data),

  checkActivationStatus: (params: { rollNumber?: string; email?: string }) =>
    api.get('/auth/activation-status', { params }),

  verifyActivationToken: (token: string) =>
    api.get(`/auth/activate/${token}`),

  activate: (data: { token: string; password: string }) =>
    api.post('/auth/activate', data),

  login: (data: { identifier: string; password: string }) =>
    api.post('/auth/login', data),

  logout: () =>
    api.post('/auth/logout'),

  me: () =>
    api.get('/auth/me'),

  forgotPassword: (data: { email: string }) =>
    api.post('/auth/forgot-password', data),

  resetPassword: (data: { token: string; password: string }) =>
    api.post('/auth/reset-password', data),
};

// ============================================
// PROFILE API
// ============================================
export const profileApi = {
  get: () =>
    api.get('/profile'),

  update: (data: Record<string, unknown>) =>
    api.put('/profile', data),

  uploadPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post('/profile/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/profile/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ============================================
// ATTENDANCE API
// ============================================
export const attendanceApi = {
  scan: (scannedIdentifier: string) =>
    api.post('/attendance/scan', { scannedIdentifier }),

  history: (page = 1, limit = 30) =>
    api.get('/attendance/history', { params: { page, limit } }),

  stats: () =>
    api.get('/attendance/stats'),

  status: () =>
    api.get('/attendance/status'),
};

// ============================================
// ASSESSMENT API
// ============================================
export const assessmentApi = {
  daily: () =>
    api.get<DailyAssessmentsResponse>('/assessments/daily'),

  list: (type?: string) =>
    api.get('/assessments', { params: type ? { type } : {} }),

  start: (id: string) =>
    api.post(`/assessments/${id}/start`),

  submit: (id: string, data: { attemptId: string; answers: Record<string, string> }) =>
    api.post(`/assessments/${id}/submit`, data),

  result: (id: string) =>
    api.get(`/assessments/${id}/result`),
};

// ============================================
// PERFORMANCE API
// ============================================
export const performanceApi = {
  get: () =>
    api.get('/performance'),
};

// ============================================
// SUPPORT API
// ============================================
export const supportApi = {
  createTicket: (data: { category: string; subject: string; description: string }) =>
    api.post('/support/tickets', data),

  listTickets: () =>
    api.get('/support/tickets'),

  getTicket: (id: string) =>
    api.get(`/support/tickets/${id}`),

  sendMessage: (ticketId: string, message: string) =>
    api.post(`/support/tickets/${ticketId}/messages`, { message }),
};

// ============================================
// CODING ARENA & ONLINE JUDGE API
// ============================================
export const codingApi = {
  listProblems: (params?: { category?: string; difficulty?: string; search?: string }) =>
    api.get('/coding/problems', { params }),

  getProblem: (id: string) =>
    api.get(`/coding/problems/${id}`),

  runCode: (id: string, data: { code: string; language: string; customInput?: string }) =>
    api.post(`/coding/problems/${id}/run`, data),

  submitCode: (id: string, data: { code: string; language: string }) =>
    api.post(`/coding/problems/${id}/submit`, data),

  getSubmissions: (id: string) =>
    api.get(`/coding/problems/${id}/submissions`),
};

// ============================================
// ADMIN API
// ============================================
export const adminApi = {
  dashboard: () =>
    api.get('/admin/dashboard'),

  students: (params?: Record<string, unknown>) =>
    api.get('/admin/students', { params }),

  studentDetail: (id: string) =>
    api.get(`/admin/students/${id}`),

  assessments: (params?: Record<string, unknown>) =>
    api.get('/admin/assessments', { params }),

  createAssessment: (data: Record<string, unknown>) =>
    api.post('/admin/assessments', data),

  publishAssessment: (id: string) =>
    api.patch(`/admin/assessments/${id}/publish`),

  attendance: (params?: Record<string, unknown>) =>
    api.get('/admin/attendance', { params }),

  auditLogs: (params?: Record<string, unknown>) =>
    api.get('/admin/audit-logs', { params }),

  supportTickets: (params?: Record<string, unknown>) =>
    api.get('/admin/support/tickets', { params }),

  updateTicket: (id: string, data: Record<string, unknown>) =>
    api.patch(`/admin/support/tickets/${id}`, data),

  activationRequests: (params?: Record<string, unknown>) =>
    api.get('/admin/activation-requests', { params }),

  activationRequestDetail: (id: string) =>
    api.get(`/admin/activation-requests/${id}`),

  approveActivationRequest: (id: string) =>
    api.post(`/admin/activation-requests/${id}/approve`),

  rejectActivationRequest: (id: string, reason?: string) =>
    api.post(`/admin/activation-requests/${id}/reject`, { reason }),

  resendActivationEmail: (id: string) =>
    api.post(`/admin/activation-requests/${id}/resend-email`),
};

export default api;
