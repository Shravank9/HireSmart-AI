import axios from 'axios';
import { Job, Application, Resume, ResumeAnalysis, InterviewQuestion, InterviewEvaluation } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT Bearer Token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('hiresmart_jwt');
  if (token && !token.startsWith('demo-') && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Interceptor to handle 401 → auto-logout
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem('hiresmart_jwt');
      if (token && !token.startsWith('demo-')) {
        localStorage.removeItem('hiresmart_jwt');
        localStorage.removeItem('hiresmart_user');
        window.dispatchEvent(new Event('hiresmart_logout'));
      }
    }
    return Promise.reject(error);
  }
);

export const getDeviceModel = (): string => {
  try {
    const uaData = (navigator as any).userAgentData;
    if (uaData && uaData.model && typeof uaData.model === 'string' && uaData.model.trim().length > 0) {
      return uaData.model.trim();
    }
    const ua = navigator.userAgent || '';
    const match = ua.match(/;\s*([A-Za-z0-9_\-\s]+?)\s+Build\//i);
    if (match && match[1]) {
      return match[1].trim();
    }
    if (/iPhone/i.test(ua)) return 'Apple iPhone';
    if (/iPad/i.test(ua)) return 'Apple iPad';
    if (/Macintosh/i.test(ua)) return 'Apple Mac';
    if (/Windows/i.test(ua)) return 'Windows PC';
    if (/Linux/i.test(ua)) return 'Linux Device';
    return 'Web Client';
  } catch {
    return 'Web Client';
  }
};

export const api = {
  // Authentication
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (data: any) => apiClient.post('/auth/login', { ...data, deviceModel: data?.deviceModel || getDeviceModel() }),
  sendLoginOtp: (email: string) => apiClient.post('/auth/send-login-otp', { email }),
  verifyLoginOtp: (email: string, otpCode: string, deviceModel?: string) =>
    apiClient.post('/auth/verify-login-otp', { email, otpCode, deviceModel: deviceModel || getDeviceModel() }),
  loginWithGoogle: (credential: string, role?: string, deviceModel?: string) =>
    apiClient.post('/auth/google', { credential, role, deviceModel: deviceModel || getDeviceModel() }),
  verifyOtp: (data: any) => apiClient.post('/auth/verify-otp', data),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (data: { email: string; otpCode: string; newPassword: string }) => apiClient.post('/auth/reset-password', data),
  resendOtp: (data: { email: string; purpose?: string } | string, purpose?: string) => {
    if (typeof data === 'object') {
      return apiClient.post('/auth/resend-otp', { email: data.email, purpose: data.purpose || 'REGISTRATION' });
    }
    return apiClient.post('/auth/resend-otp', { email: data, purpose: purpose || 'REGISTRATION' });
  },

  // Jobs
  getJobs: (search?: string) => apiClient.get<Job[]>('/jobs', { params: { search } }),
  getJobById: (id: number) => apiClient.get<Job>(`/jobs/${id}`),
  createJob: (data: any) => apiClient.post<Job>('/jobs', data),

  // Resumes & Cloudflare R2
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getMyResumes: () => apiClient.get<Resume[]>('/resumes/my'),

  // Applications
  applyForJob: (jobId: number, resumeId: number) => apiClient.post<Application>('/applications', { jobId, resumeId }),
  getMyApplications: () => apiClient.get<Application[]>('/applications/my'),
  getJobApplications: (jobId: number) => apiClient.get<Application[]>(`/applications/job/${jobId}`),
  updateApplicationStatus: (id: number, status: string, notes?: string, rejectionReason?: string) =>
    apiClient.put<Application>(`/applications/${id}/status`, { status, notes, rejectionReason }),

  // AI Services
  analyzeResume: (resumeId?: number, text?: string) => apiClient.post<ResumeAnalysis>('/ai/analyze-resume', { resumeId, text }),
  matchJob: (candidateId: number, jobId: number) => apiClient.post('/ai/match-job', { candidateId, jobId }),
  generateInterviewQuestions: (jobId: number, difficulty: string = 'MEDIUM') =>
    apiClient.post<InterviewQuestion[]>('/ai/generate-interview-questions', { jobId, difficulty }),
  improveResume: (resumeId: number) => apiClient.post('/ai/improve-resume', { resumeId }),
  evaluateInterview: (transcript: string) => apiClient.post<InterviewEvaluation>('/ai/evaluate-interview', { transcript }),

  // Recruiter & Admin Dashboards
  getRecruiterDashboard: () => apiClient.get('/recruiter/dashboard'),
  getRecruiterCandidates: () => apiClient.get<Application[]>('/recruiter/candidates'),
  scheduleInterview: (data: any) => apiClient.post('/recruiter/interviews', data),
  getAdminDashboard: () => apiClient.get('/admin/dashboard'),
  getAdminUsers: () => apiClient.get('/admin/users'),
  getAdminCompanies: () => apiClient.get('/admin/companies'),
  updateUserStatus: (id: number, status: string) => apiClient.put(`/admin/users/${id}/status`, { status }),
  approveJob: (id: number) => apiClient.put(`/admin/jobs/${id}/approve`),
  rejectJob: (id: number, reason?: string) => apiClient.put(`/admin/jobs/${id}/reject`, { reason })
};
