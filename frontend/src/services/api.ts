import axios from 'axios';
import {
  Job,
  Application,
  Resume,
  ResumeAnalysis,
  InterviewQuestion,
  InterviewEvaluation,
  InAppNotification,
  CandidateProfile,
  CandidateProfileUpdate,
  RecruiterProfile,
  RecruiterProfileUpdate,
  CommunityPost,
  CommunityComment,
  CommunityReport
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
export const NOTIFICATIONS_CHANGED_EVENT = 'hiresmart_notifications_changed';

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

let cachedDeviceModel = '';

// Pre-fetch high entropy values asynchronously on page load (for Chromium / Android / Edge)
if (typeof window !== 'undefined' && (navigator as any)?.userAgentData?.getHighEntropyValues) {
  (navigator as any).userAgentData.getHighEntropyValues(['model', 'platform', 'platformVersion'])
    .then((hints: any) => {
      if (hints?.model && typeof hints.model === 'string' && hints.model.trim().length > 0 && hints.model !== 'K') {
        cachedDeviceModel = hints.model.trim();
      }
    })
    .catch(() => {});
}

export const getDeviceModel = (): string => {
  if (cachedDeviceModel) return cachedDeviceModel;
  try {
    const ua = navigator.userAgent || '';
    const uaData = (navigator as any).userAgentData;
    if (uaData && uaData.model && typeof uaData.model === 'string' && uaData.model.trim().length > 0 && uaData.model !== 'K') {
      cachedDeviceModel = uaData.model.trim();
      return cachedDeviceModel;
    }
    const match = ua.match(/;\s*([A-Za-z0-9_\-\s]+?)\s+Build\//i);
    if (match && match[1] && match[1].trim() !== 'K') {
      cachedDeviceModel = match[1].trim();
      return cachedDeviceModel;
    }
    const altMatch = ua.match(/;\s*([A-Za-z0-9_\-\s]+?)\s*\)/i);
    if (altMatch && altMatch[1] && altMatch[1].trim() !== 'K' && altMatch[1].toLowerCase() !== 'wv' && altMatch[1].length > 2) {
      cachedDeviceModel = altMatch[1].trim();
      return cachedDeviceModel;
    }
    if (/iPhone/i.test(ua)) return 'Apple iPhone';
    if (/iPad/i.test(ua)) return 'Apple iPad';
    if (/Macintosh/i.test(ua)) return 'Apple Mac';
    if (/Windows NT 10.0|Windows NT 11.0/i.test(ua)) return 'Windows PC / Laptop';
    if (/Linux/i.test(ua)) return 'Linux Device';
    return '';
  } catch {
    return '';
  }
};

export const api = {
  // Authentication
  register: (data: any) => apiClient.post('/auth/register', data),
  chooseRole: (data: {
    role: string;
    companyName?: string;
    designation?: string;
    phone?: string;
    companyEmail?: string;
    companyWebsite?: string;
    companyLocation?: string;
    industry?: string;
    companyDescription?: string;
    companyLogoUrl?: string;
    degree?: string;
    college?: string;
    graduationYear?: number;
    cgpa?: string;
  }) => apiClient.post('/auth/choose-role', data),
  login: (data: any) => apiClient.post('/auth/login', { ...data, deviceModel: data?.deviceModel || getDeviceModel() }),
  sendLoginOtp: (email: string) => apiClient.post('/auth/send-login-otp', { email }),
  verifyLoginOtp: (email: string, otpCode: string, deviceModel?: string) =>
    apiClient.post('/auth/verify-login-otp', { email, otpCode, deviceModel: deviceModel || getDeviceModel() }),
  loginWithGoogle: (credential: string, role?: string, deviceModel?: string) =>
    apiClient.post('/auth/google', { credential, role, deviceModel: deviceModel || getDeviceModel() }),
  verifyOtp: (data: any) => apiClient.post('/auth/verify-otp', data),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (data: { email: string; otpCode: string; newPassword: string }) => apiClient.post('/auth/reset-password', data),
  notifyLogin: (data: { email: string; fullName?: string; role?: string; deviceModel?: string }) =>
    apiClient.post('/auth/notify-login', { ...data, deviceModel: data.deviceModel || getDeviceModel() }),
  notifyProfileUpdated: (data: { email: string; fullName?: string; updatedFields?: string[]; deviceModel?: string }) =>
    apiClient.post('/auth/profile-updated', { ...data, deviceModel: data.deviceModel || getDeviceModel() }),
  resendOtp: (data: { email: string; purpose?: string } | string, purpose?: string) => {
    if (typeof data === 'object') {
      return apiClient.post('/auth/resend-otp', { email: data.email, purpose: data.purpose || 'REGISTRATION' });
    }
    return apiClient.post('/auth/resend-otp', { email: data, purpose: purpose || 'REGISTRATION' });
  },

  // Jobs & Saved Jobs
  getJobs: (params?: string | { search?: string; location?: string; employmentType?: string; experienceLevel?: string; minSalary?: number; skill?: string }) =>
    apiClient.get<Job[]>('/jobs', { params: typeof params === 'string' ? { search: params } : params }),
  getJobById: (id: number) => apiClient.get<Job>(`/jobs/${id}`),
  getRecruiterJobs: () => apiClient.get<Job[]>('/recruiter/jobs'),
  createJob: (data: any) => apiClient.post<Job>('/jobs', data),
  updateJob: (id: number, data: any) => apiClient.put<Job>(`/jobs/${id}`, data),
  closeJob: (id: number) => apiClient.put<Job>(`/jobs/${id}/close`),
  getSavedJobs: () => apiClient.get<Job[]>('/saved-jobs'),
  saveJob: (jobId: number) => apiClient.post(`/saved-jobs/${jobId}`),
  unsaveJob: (jobId: number) => apiClient.delete(`/saved-jobs/${jobId}`),

  // Resumes & Cloudflare R2
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<{ resume: Resume; analysis: ResumeAnalysis }>('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getMyResumes: () => apiClient.get<Resume[]>('/resumes/my'),
  getResumeAnalysis: (resumeId: number) => apiClient.get<ResumeAnalysis>(`/resumes/${resumeId}/analysis`),
  replaceResume: (resumeId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.put(`/resumes/${resumeId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deleteResume: (resumeId: number) => apiClient.delete(`/resumes/${resumeId}`),
  downloadResume: (resumeId: number, inline = false) =>
    apiClient.get<Blob>(`/resumes/${resumeId}/download`, { params: { inline }, responseType: 'blob' }),

  // Applications
  applyForJob: (jobId: number, resumeId: number, consentToShareResume: boolean) =>
    apiClient.post<Application>('/applications', { jobId, resumeId, consentToShareResume }),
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
  getRecruiterProfile: () => apiClient.get<RecruiterProfile>('/recruiter/profile'),
  updateRecruiterProfile: (data: RecruiterProfileUpdate) => apiClient.put<RecruiterProfile>('/recruiter/profile', data),
  getRecruiterCandidates: () => apiClient.get<Application[]>('/recruiter/candidates'),
  scheduleInterview: (data: any) => apiClient.post('/recruiter/interviews', data),
  getAdminDashboard: () => apiClient.get('/admin/dashboard'),
  getAdminUsers: () => apiClient.get('/admin/users'),
  getAdminCompanies: () => apiClient.get('/admin/companies'),
  getAdminPendingJobs: () => apiClient.get<Job[]>('/admin/jobs/pending'),
  getAdminAllJobs: () => apiClient.get<Job[]>('/admin/jobs/all'),
  updateUserStatus: (id: number, status: string) => apiClient.put(`/admin/users/${id}/status`, { status }),
  approveJob: (id: number) => apiClient.put(`/admin/jobs/${id}/approve`),
  rejectJob: (id: number, reason?: string) => apiClient.put(`/admin/jobs/${id}/reject`, { reason }),
  suspendJob: (id: number, reason?: string) => apiClient.put(`/admin/jobs/${id}/suspend`, { reason }),

  getCandidateProfile: () => apiClient.get<CandidateProfile>('/candidate/profile'),
  updateCandidateProfile: (data: CandidateProfileUpdate) => apiClient.put<CandidateProfile>('/candidate/profile', data),
  getNotifications: (page = 0, size = 50) =>
    apiClient.get<InAppNotification[]>('/notifications', { params: { page, size } }),
  getUnreadNotificationCount: () => apiClient.get<{ count: number }>('/notifications/unread-count'),
  markNotificationRead: (id: number) => apiClient.put<void>(`/notifications/${id}/read`),
  markAllNotificationsRead: () => apiClient.put<{ updatedCount: number }>('/notifications/read-all'),

  // Community
  getCommunityPosts: (page = 0, size = 20, feed: 'LATEST' | 'TRENDING' | 'FOLLOWING' | 'SAVED' = 'LATEST') =>
    apiClient.get<CommunityPost[]>('/community/posts', { params: { page, size, feed } }),
  createCommunityPost: (content: string, category: CommunityPost['category'], media?: File | File[] | null) => {
    const files = Array.isArray(media) ? media : (media ? [media] : []);
    if (files.length > 0) {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('category', category);
      files.forEach((f) => formData.append('media', f));
      return apiClient.post<CommunityPost>('/community/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return apiClient.post<CommunityPost>('/community/posts', { content, category });
  },
  updateCommunityPost: (id: number, content: string, category: CommunityPost['category']) =>
    apiClient.put<CommunityPost>(`/community/posts/${id}`, { content, category }),
  removeCommunityPost: (id: number) => apiClient.delete<void>(`/community/posts/${id}`),
  toggleCommunityLike: (id: number) => apiClient.post<CommunityPost>(`/community/posts/${id}/like`),
  toggleCommunitySave: (id: number) => apiClient.post<CommunityPost>(`/community/posts/${id}/save`),
  shareCommunityPost: (id: number) => apiClient.post<CommunityPost>(`/community/posts/${id}/share`),
  getCommunityComments: (id: number) =>
    apiClient.get<CommunityComment[]>(`/community/posts/${id}/comments`),
  getCommunityMedia: (id: number) =>
    apiClient.get<Blob>(`/community/posts/${id}/media`, { responseType: 'blob' }),
  getCommunityMediaUrl: (relativeApiPath: string) => {
    const cleaned = relativeApiPath.startsWith('/api') ? relativeApiPath.slice(4) : relativeApiPath;
    return apiClient.get<Blob>(cleaned, { responseType: 'blob' });
  },
  addCommunityComment: (id: number, content: string, parentCommentId?: number | null) =>
    apiClient.post<CommunityComment>(`/community/posts/${id}/comments`, { content, parentCommentId: parentCommentId ?? null }),
  getCommunityPublicProfile: (userId: number) =>
    apiClient.get(`/community/users/${userId}`),
  toggleFollowUser: (userId: number) =>
    apiClient.post<{ targetUserId: number; following: boolean; followersCount: number }>(`/community/users/${userId}/follow`),
  reportCommunityPost: (id: number, reason: string, details?: string) =>
    apiClient.post<void>(`/community/posts/${id}/reports`, { reason, details }),
  getCommunityReports: (page = 0, size = 20) =>
    apiClient.get<CommunityReport[]>('/community/admin/reports', { params: { page, size } }),
  moderateCommunityReport: (id: number, action: 'REMOVE_POST' | 'DISMISS', moderatorNote?: string) =>
    apiClient.put<void>(`/community/admin/reports/${id}`, { action, moderatorNote })
};
