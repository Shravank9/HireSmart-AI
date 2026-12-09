import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  UserRole,
  Job,
  Application,
  Resume,
  ResumeAnalysis,
  Company,
  CandidateProfile
} from './types';
import { api, NOTIFICATIONS_CHANGED_EVENT } from './services/api';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CandidateDashboard } from './components/Candidate/CandidateDashboard';
import { JobsBrowse } from './components/Candidate/JobsBrowse';
import { ResumeUploadModal } from './components/Candidate/ResumeUploadModal';
import { AiResumeAnalysisView } from './components/Candidate/AiResumeAnalysisView';
import { AiResumeImprovementModal } from './components/Candidate/AiResumeImprovementModal';
import { AiMockInterview } from './components/Candidate/AiMockInterview';
import { RecruiterDashboard } from './components/Recruiter/RecruiterDashboard';
import { ScheduleInterviewModal } from './components/Recruiter/ScheduleInterviewModal';
import { CreateJobModal } from './components/Recruiter/CreateJobModal';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { LandingPage } from './components/Landing/LandingPage';
import { NotificationsView } from './components/Candidate/NotificationsView';
import { CommunityView } from './components/CommunityView';
import { ProfileSettingsView } from './components/Candidate/ProfileSettingsView';
import { RecruiterProfileSettingsView } from './components/Recruiter/RecruiterProfileSettingsView';
import { COUNTRY_CODES } from './utils/countryCodes';
import {
  INDIAN_STATES,
  POPULAR_INDIAN_COLLEGES,
  DEGREES_LIST,
  GRADUATION_YEARS
} from './data/indianColleges';
import {
  CheckCircle2,
  AlertCircle,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  Briefcase,
  GraduationCap,
  Building,
  ShieldCheck,
  ArrowRight,
  Loader2,
  RefreshCw,
  Sparkles,
  Rocket,
  Check,
  Menu,
  Bell
} from 'lucide-react';
import {
  validatePhoneNumber,
  validatePersonName,
  validateEmail,
  validatePassword,
  formatE164
} from './utils/validators';

const DEMO_JOBS: Job[] = [];
const DEMO_APPLICATIONS: Application[] = [];

export function App() {
  const getInitialTab = (): string => {
    const p = window.location.pathname.toLowerCase();
    if (p === '/jobs' || p === '/explore') return 'jobs';
    if (p === '/community') return 'community';
    if (p === '/login' || p === '/register' || p === '/auth' || p === '/logout') return 'auth';
    return 'home';
  };

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTabState] = useState<string>(getInitialTab);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(() => window.location.pathname.toLowerCase() === '/register');

  useEffect(() => {
    if (!currentUser) {
      setUnreadNotificationCount(0);
      return;
    }

    let isActive = true;
    const refreshUnreadCount = async () => {
      try {
        const response = await api.getUnreadNotificationCount();
        if (isActive) setUnreadNotificationCount(response.data.count);
      } catch (error: unknown) {
        if (isActive) console.error('Could not refresh notification count.', error);
      }
    };

    void refreshUnreadCount();
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, refreshUnreadCount);
    const intervalId = window.setInterval(refreshUnreadCount, 60_000);
    return () => {
      isActive = false;
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, refreshUnreadCount);
      window.clearInterval(intervalId);
    };
  }, [currentUser?.id]);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
  };

  useEffect(() => {
    const onPopState = () => {
      const p = window.location.pathname.toLowerCase();
      if (p === '/jobs' || p === '/explore') {
        setActiveTabState('jobs');
      } else if (p === '/community') {
        setActiveTabState('community');
      } else if (p === '/login') {
        setIsRegisterMode(false);
        setActiveTabState('auth');
      } else if (p === '/register') {
        setIsRegisterMode(true);
        setActiveTabState('auth');
      } else if (p === '/' || p === '/home' || p === '') {
        setActiveTabState(currentUser ? (currentUser.role === 'CANDIDATE' ? 'candidate-dashboard' : 'recruiter-dashboard') : 'home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [currentUser]);

  // Auth Inputs
  const [authRole, setAuthRole] = useState<'CANDIDATE' | 'RECRUITER' | 'ADMIN'>('CANDIDATE');
  const [isSelectingRole, setIsSelectingRole] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<'role' | 'seeker_education' | 'recruiter_company'>('role');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [graduationYear, setGraduationYear] = useState('2026');
  const [cgpa, setCgpa] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [recruiterDesignation, setRecruiterDesignation] = useState('Technical Recruiter');
  const [recruiterPhone, setRecruiterPhone] = useState('');
  const [recruiterCompanyEmail, setRecruiterCompanyEmail] = useState('');
  const [companyLocation, setCompanyLocation] = useState('');
  const [companyIndustry, setCompanyIndustry] = useState('Technology & Software');
  const [companyDescription, setCompanyDescription] = useState('');
  const [vacanciesCount, setVacanciesCount] = useState('1');

  // Superset-style Indian College & Degree Selector states
  const [selectedState, setSelectedState] = useState<string>('Telangana');
  const [selectedCollegeOption, setSelectedCollegeOption] = useState<string>('CMR Technical Campus (CMRTC), Kandlakoya, Hyderabad');
  const [customCollege, setCustomCollege] = useState<string>('');
  const [selectedDegreeOption, setSelectedDegreeOption] = useState<string>(DEGREES_LIST[0]);
  const [customDegree, setCustomDegree] = useState<string>('');

  // Login 2FA OTP Step
  const [isLogin2faStep, setIsLogin2faStep] = useState(false);
  const [login2faCode, setLogin2faCode] = useState('');
  const [pendingLoginData, setPendingLoginData] = useState<{ token: string; user: User } | null>(null);

  // Legacy OTP Step state for fallback
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [pendingUser, setPendingUser] = useState<any>(null);

  // Status & Feedback
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const googleInitializedRef = useRef(false);

  // App Data (Initialized with standard active opportunities & persistent storage)
  const [jobs, setJobs] = useState<Job[]>(DEMO_JOBS);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [candidateProfile, setCandidateProfile] = useState<CandidateProfile | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<number[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminPendingJobs, setAdminPendingJobs] = useState<Job[]>([]);
  const [adminStats, setAdminStats] = useState<any>(null);

  // Modals & UI Responsiveness
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isImprovementModalOpen, setIsImprovementModalOpen] = useState(false);
  const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [interviewApplication, setInterviewApplication] = useState<Application | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const refreshAdminPendingJobs = async () => {
    try {
      const response = await api.getAdminPendingJobs();
      if (!Array.isArray(response.data)) {
        throw new Error('Pending job approvals response was invalid.');
      }
      setAdminPendingJobs(response.data);
    } catch (error: any) {
      showToast(error?.response?.data?.message || error?.message || 'Could not refresh pending job approvals.', 'info');
    }
  };

  const loadApplicationsAndResumes = async (user?: User | null) => {
    const token = localStorage.getItem('hiresmart_jwt');
    const activeUser = user || currentUser;
    if (!token || !activeUser) {
      setApplications([]);
      setResumes([]);
      return;
    }

    try {
      if (activeUser.role === 'RECRUITER' || activeUser.role === 'ADMIN') {
        const res = await api.getRecruiterCandidates();
        if (!Array.isArray(res.data)) {
          throw new Error('The server returned an invalid applicant list.');
        }
        setApplications(res.data);
        setResumes([]);
      } else if (activeUser.role === 'CANDIDATE') {
        const [appsRes, resumesRes, savedRes, profileRes] = await Promise.all([
          api.getMyApplications(),
          api.getMyResumes(),
          api.getSavedJobs().catch(() => ({ data: [] })),
          api.getCandidateProfile().catch(() => ({ data: null }))
        ]);
        if (!Array.isArray(appsRes.data) || !Array.isArray(resumesRes.data)) {
          throw new Error('The server returned invalid application or resume data.');
        }
        setApplications(appsRes.data);
        setResumes(resumesRes.data);
        if (profileRes.data) {
          setCandidateProfile(profileRes.data);
        }
        if (Array.isArray(savedRes.data)) {
          setSavedJobIds(savedRes.data.map((j: any) => j.id));
        }
        if (resumesRes.data.length > 0) {
          api.getResumeAnalysis(resumesRes.data[0].id)
            .then(anaRes => {
              if (anaRes.data) setAnalysis(anaRes.data);
            })
            .catch(() => {});
        }
      }
    } catch (error: any) {
      showToast(error?.response?.data?.message || error?.response?.data?.error || error?.message ||
        'Could not load your applications and resumes from the server.', 'error');
    }
  };

  useEffect(() => {
    const legacyResumeKeys = ['hiresmart_resumes', 'hiresmart_latest_resume_url', 'hiresmart_latest_resume_name', 'hiresmart_applications'];
    for (let index = localStorage.length - 1; index >= 0; index--) {
      const key = localStorage.key(index);
      if (key && (legacyResumeKeys.includes(key) || key.startsWith('hiresmart_resume_file_'))) {
        localStorage.removeItem(key);
      }
    }

    const token = localStorage.getItem('hiresmart_jwt');
    const savedUser = localStorage.getItem('hiresmart_user');

    if (token && savedUser) {
      try {
        const user: User = JSON.parse(savedUser);
        if (user && user.isVerified) {
          setCurrentUser(user);
          if (user.role === 'CANDIDATE') setActiveTab('candidate-dashboard');
          else if (user.role === 'RECRUITER') setActiveTab('recruiter-dashboard');
          else if (user.role === 'ADMIN') setActiveTab('admin-dashboard');
          loadApplicationsAndResumes(user);
        }
      } catch {
        localStorage.removeItem('hiresmart_jwt');
        localStorage.removeItem('hiresmart_user');
      }
    } else {
      loadApplicationsAndResumes();
    }

    // Load active approved jobs from backend API (no stale localStorage ghost jobs)
    localStorage.removeItem('hiresmart_custom_jobs');
    const loadAllJobs = async () => {
      try {
        const res = await api.getJobs();
        if (res.data && Array.isArray(res.data)) {
          setJobs(
            res.data.map((j: any) => ({
              ...j,
              companyName: j.company?.name || j.companyName || 'Hiring Organization',
              approvalStatus: j.approvalStatus || 'APPROVED',
              status: j.status || 'ACTIVE',
              requiredSkills: Array.isArray(j.requiredSkills) ? j.requiredSkills : []
            }))
          );
        }
      } catch (e) {
        console.warn("Could not fetch remote jobs:", e);
      }
    };

    loadAllJobs();
  }, []);

  // Fetch all admin data (jobs, users, companies) when Admin logs in or opens the admin dashboard
  useEffect(() => {
    if (currentUser?.role === 'ADMIN') {
      const fetchAdminData = async () => {
        try {
          const [pendingRes, allRes, usersRes, companiesRes, statsRes] = await Promise.allSettled([
            api.getAdminPendingJobs(),
            api.getAdminAllJobs(),
            api.getAdminUsers(),
            api.getAdminCompanies(),
            api.getAdminDashboard()
          ]);
          // Detect stale/fake local token (401/403 from backend)
          const anyAuthError = [pendingRes, allRes, usersRes, companiesRes].some(
            r => r.status === 'rejected' && (r.reason?.response?.status === 401 || r.reason?.response?.status === 403)
          );
          if (anyAuthError && allRes.status === 'rejected' && usersRes.status === 'rejected') {
            showToast('Admin session expired or missing valid JWT. Please logout and sign in again.', 'error');
            return;
          }

          const map = new Map<number, Job>();
          if (allRes.status === 'fulfilled' && allRes.value.data && Array.isArray(allRes.value.data)) {
            allRes.value.data.forEach((j: any) => {
              map.set(j.id, {
                ...j,
                companyName: j.company?.name || j.companyName || 'Hiring Company',
                approvalStatus: j.approvalStatus || 'PENDING_APPROVAL',
                status: j.status || 'PENDING'
              });
            });
          } else if (pendingRes.status === 'fulfilled' && pendingRes.value.data && Array.isArray(pendingRes.value.data)) {
            pendingRes.value.data.forEach((j: any) => {
              map.set(j.id, {
                ...j,
                companyName: j.company?.name || j.companyName || 'Hiring Company',
                approvalStatus: j.approvalStatus || 'PENDING_APPROVAL',
                status: j.status || 'PENDING'
              });
            });
          }

          const pendingMap = new Map<number, Job>();
          map.forEach(job => {
            if ((job.approvalStatus === 'PENDING_APPROVAL' || job.approvalStatus === 'PENDING' || job.status === 'PENDING')
                && job.approvalStatus !== 'APPROVED'
                && job.approvalStatus !== 'REJECTED'
                && job.status !== 'REJECTED') {
              pendingMap.set(job.id, job);
            }
          });
          if (pendingRes.status === 'fulfilled' && Array.isArray(pendingRes.value.data)) {
            pendingRes.value.data.forEach((job: Job) => pendingMap.set(job.id, job));
          }
          setAdminPendingJobs(Array.from(pendingMap.values()));

          if (map.size > 0) {
            setJobs(prev => {
              const merged = new Map<number, Job>();
              prev.forEach(j => merged.set(j.id, j));
              map.forEach((j, id) => merged.set(id, j));
              return Array.from(merged.values());
            });
          }

          if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value.data)) {
            setAdminUsers(usersRes.value.data);
          }

          if (companiesRes.status === 'fulfilled' && Array.isArray(companiesRes.value.data)) {
            setCompanies(companiesRes.value.data);
          }

          if (statsRes.status === 'fulfilled' && statsRes.value.data) {
            setAdminStats(statsRes.value.data);
          }
        } catch (err) {
          console.warn("Could not fetch admin dashboard data:", err);
        }
      };
      fetchAdminData();
    } else if (currentUser?.role === 'RECRUITER') {
      const fetchRecruiterJobs = async () => {
        try {
          const res = await api.getRecruiterJobs();
          if (res.data && Array.isArray(res.data) && res.data.length > 0) {
            setJobs(prev => {
              const map = new Map<number, Job>();
              prev.forEach(j => map.set(j.id, j));
              res.data.forEach((j: any) => {
                map.set(j.id, {
                  ...j,
                  companyName: j.company?.name || j.companyName || 'Hiring Company',
                  approvalStatus: j.approvalStatus || (j.status === 'ACTIVE' ? 'APPROVED' : 'PENDING_APPROVAL'),
                  status: j.status || 'PENDING'
                });
              });
              return Array.from(map.values());
            });
          }
        } catch (err) {
          console.warn("Could not fetch recruiter jobs:", err);
        }
      };
      fetchRecruiterJobs();
    }
  }, [currentUser, activeTab]);

  // Initialize Google Sign-In with official Google Identity Services
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || (activeTab !== 'auth' && activeTab !== 'home') || isSelectingRole || isOtpStep) return;

    const initGoogle = () => {
      const g = (window as any).google;
      if (g?.accounts?.id) {
        if (!googleInitializedRef.current) {
          g.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleAuthResponse
          });
          googleInitializedRef.current = true;
        }

        const container = document.getElementById('google-signin-btn-container');
        if (container) {
          container.innerHTML = '';
          g.accounts.id.renderButton(container, {
            theme: 'outline',
            size: 'large',
            width: 320,
            text: isRegisterMode ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
            logo_alignment: 'left'
          });
        }
      }
    };

    const timer = setTimeout(initGoogle, 200);
    return () => clearTimeout(timer);
  }, [activeTab, isRegisterMode, isSelectingRole, isOtpStep, isLogin2faStep]);

  const decodeGoogleCredential = (credential: string) => {
    try {
      const base64Url = credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  const handleGoogleAuthResponse = async (response: any) => {
    if (!response?.credential) return;
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');

    const payload = decodeGoogleCredential(response.credential);
    const googleEmail = (payload?.email || '').trim().toLowerCase();
    const googleName = payload?.name || 'Google User';
    const googleAvatar = payload?.picture || '';

    // 1. Check if this Google user has a saved role in localStorage
    const savedRoleStr = localStorage.getItem(`hiresmart_role_${googleEmail}`);

    // 2. Authenticate with backend to obtain a real JWT token
    let backendUser: User | null = null;
    let backendToken: string | null = null;
    let backendAuthError = '';
    try {
      const res = await api.loginWithGoogle(response.credential, savedRoleStr || undefined);
      const data = res.data;
      if (data && data.token) {
        backendToken = data.token;
        backendUser = {
          id: data.userId || data.id || Date.now(),
          email: data.email || googleEmail,
          fullName: data.fullName || googleName,
          role: data.role,
          avatarUrl: data.avatarUrl || googleAvatar,
          isVerified: true,
          status: 'ACTIVE'
        };
      }
    } catch (err: any) {
      backendAuthError = err?.response?.data?.message || err?.response?.data?.error || err?.message || '';
      console.warn("Backend Google auth call failed.", err);
    }

    const effectiveUser: User = backendUser || {
      id: Date.now(),
      email: googleEmail,
      fullName: googleName,
      role: (savedRoleStr as any) || 'CANDIDATE',
      avatarUrl: googleAvatar,
      isVerified: true,
      status: 'ACTIVE'
    };

    if (!backendToken) {
      setAuthError(backendAuthError || 'Google sign-in could not be completed. Please try again.');
      setAuthLoading(false);
      return;
    }

    if (effectiveUser.role === 'ADMIN') {
      loginUser(backendToken, effectiveUser);
      setAuthLoading(false);
      return;
    }

    // Check if user has an existing confirmed role from previous session
    const existingRole = localStorage.getItem(`hiresmart_role_${effectiveUser.email}`);
    if (existingRole === 'RECRUITER' || existingRole === 'CANDIDATE') {
      loginUser(backendToken, effectiveUser);
    } else {
      // First-time Google user: Always show "What are you looking for?" role selection tab!
      localStorage.setItem('hiresmart_jwt', backendToken);
      setPendingUser(effectiveUser);
      setIsSelectingRole(true);
      setOnboardingStep('role');
    }

    setAuthLoading(false);
  };

  // Two-Factor Authentication (2FA) Handlers (100% Free Email OTP via Brevo)
  const handleVerifyLogin2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (login2faCode.trim().length !== 6) {
      setAuthError('Please enter the 6-digit verification code.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');

    try {
      const res = await api.verifyLoginOtp(email.trim().toLowerCase(), login2faCode.trim());
      const data = res.data;
      const finalToken = data?.token || pendingLoginData?.token;
      const finalUser = data?.user || pendingLoginData?.user;
      if (finalToken && finalUser) {
        setIsLogin2faStep(false);
        loginUser(finalToken, finalUser);
        return;
      }
    } catch (err: any) {
      setAuthError(err?.response?.data?.error || 'Invalid or expired login code. Please check your inbox & spam folder.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendLogin2fa = async () => {
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');
    try {
      await api.sendLoginOtp(email.trim().toLowerCase());
      setLogin2faCode('');
      setAuthSuccess(`Login verification code sent to ${email}. Check your email inbox & spam folder.`);
    } catch (err: any) {
      setAuthError(err?.response?.data?.message || err?.response?.data?.error ||
        err?.message || 'Could not send email verification code.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Form Submit (Login & Register)
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);

    if (isRegisterMode) {
      // 1. Strict First Name Validation
      const fnCheck = validatePersonName(firstName, 'First Name');
      if (!fnCheck.isValid) {
        setAuthError(fnCheck.error!);
        setAuthLoading(false);
        return;
      }

      // 2. Strict Last Name Validation
      const lnCheck = validatePersonName(lastName, 'Last Name');
      if (!lnCheck.isValid) {
        setAuthError(lnCheck.error!);
        setAuthLoading(false);
        return;
      }

      // 3. Strict Mobile Phone Validation (Rejects dummy numbers like 1234567891, 0000000000, etc.)
      const phoneCheck = validatePhoneNumber(phoneCountryCode, phone);
      if (!phoneCheck.isValid) {
        setAuthError(phoneCheck.error!);
        setAuthLoading(false);
        return;
      }

      // 4. Strict Email Validation
      const emailCheck = validateEmail(email);
      if (!emailCheck.isValid) {
        setAuthError(emailCheck.error!);
        setAuthLoading(false);
        return;
      }

      // 5. Strict Password Validation
      const passCheck = validatePassword(password);
      if (!passCheck.isValid) {
        setAuthError(passCheck.error!);
        setAuthLoading(false);
        return;
      }

      const fullE164Phone = formatE164(phoneCountryCode, phone);

      const payload = {
        email: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        fullName: `${firstName.trim()} ${lastName.trim()}`.trim() || 'New User',
        phone: fullE164Phone,
        role: 'CANDIDATE'
      };

      setPendingUser(payload);

      try {
        await api.register(payload);
        setIsOtpStep(true);
        setOtpCode('');
        setAuthSuccess(`A verification code was sent to ${payload.email}. Check your inbox and spam folder.`);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.response?.data?.error ||
          err?.message || 'Could not register or send the verification code.';
        setAuthError(msg);
      } finally {
        setAuthLoading(false);
      }
      return;
    } else {
      // Authenticate via backend to receive a real JWT token (including Admin)
      try {
        const res = await api.login({ email: email.trim().toLowerCase(), password });
        const data = res.data;
        if (data.token) {
          const user: User = data.user || {
            id: data.userId || data.id || Date.now(),
            email: data.email || email,
            fullName: data.fullName || email.split('@')[0],
            role: data.role || 'CANDIDATE',
            isVerified: true,
            status: 'ACTIVE'
          };
          // Password matched! Trigger 2FA step
          setPendingLoginData({ token: data.token, user });
          setIsLogin2faStep(true);
          setLogin2faCode('');

          // Dispatch 2FA OTP to Email first
          try {
            await api.sendLoginOtp(email.trim().toLowerCase());
            setAuthSuccess(`Credentials verified! We sent a 6-digit login verification code to ${email}.`);
          } catch (otpErr: any) {
            console.warn('Backend sendLoginOtp notice:', otpErr);
            setAuthSuccess(`Credentials verified! Please enter your 6-digit login code.`);
          }
        } else {
          setAuthError('Invalid credentials. Please verify your email and password.');
        }
      } catch (err: any) {
        setAuthError(err?.response?.data?.error || 'Account not found or password incorrect. Please register a new account.');
      }
    }
    setAuthLoading(false);
  };

  // Registration OTP Verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const enteredOtp = otpCode.trim();
    if (!enteredOtp || enteredOtp.length !== 6) {
      setAuthError('Please enter the 6-digit verification code.');
      setAuthLoading(false);
      return;
    }

    const targetEmail = pendingUser?.email || email.trim().toLowerCase();
    try {
      await api.verifyOtp({
        email: targetEmail,
        otpCode: enteredOtp,
        purpose: 'REGISTRATION'
      });
      const loginRes = await api.login({
        email: targetEmail,
        password: pendingUser?.password
      });
      const backendUser = loginRes.data;
      if (!backendUser?.token) {
        throw new Error('Verification succeeded, but the account could not be authenticated.');
      }
      const verifiedUser: User = {
        id: backendUser.userId,
        email: targetEmail,
        fullName: backendUser.fullName || pendingUser?.fullName || `${firstName} ${lastName}`.trim() || 'Verified User',
        phone: pendingUser?.phone || formatE164(phoneCountryCode, phone),
        role: backendUser.role,
        companyName: backendUser.companyName || pendingUser?.companyName || undefined,
        isVerified: true,
        status: 'ACTIVE'
      };

      localStorage.setItem('hiresmart_jwt', backendUser.token);
      setIsOtpStep(false);
      setPendingUser(verifiedUser);
      setIsSelectingRole(true);
      setOnboardingStep('role');
      showToast('Profile and contact details verified successfully!');
    } catch (err: any) {
      setAuthError(err?.response?.data?.error || err?.message || 'Invalid or expired verification code.');
    }
    setAuthLoading(false);
  };

  // Role Selection Handlers
  const handleSelectRole = async (chosenRole: 'CANDIDATE' | 'RECRUITER') => {
    setAuthRole(chosenRole);
    if (pendingUser) {
      pendingUser.role = chosenRole;
    }
    if (chosenRole === 'CANDIDATE') {
      setOnboardingStep('seeker_education');
    } else {
      if (!recruiterPhone) {
        setRecruiterPhone(pendingUser?.phone || (phone ? formatE164(phoneCountryCode, phone) : ''));
      }
      if (!recruiterCompanyEmail) {
        setRecruiterCompanyEmail(pendingUser?.email || email.trim().toLowerCase());
      }
      setOnboardingStep('recruiter_company');
    }
  };

  const handleFinishSeekerOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalInstitution = selectedCollegeOption === 'Other (Not in list)' || selectedCollegeOption === 'Other'
      ? (customCollege.trim() || 'Other Institute')
      : selectedCollegeOption;

    const finalDegree = selectedDegreeOption === 'Other Degree / Branch'
      ? (customDegree.trim() || 'Other Degree')
      : selectedDegreeOption;

    const completedUser: User = {
      ...(pendingUser || {
        id: Date.now(),
        email: email.trim().toLowerCase() || 'candidate@hiresmart.ai',
        fullName: `${firstName} ${lastName}`.trim() || 'Job Seeker',
        isVerified: true,
        status: 'ACTIVE'
      }),
      role: 'CANDIDATE',
      institution: finalInstitution,
      degree: finalDegree,
      graduationYear: Number(graduationYear),
      cgpa
    };

    let roleResponse: Awaited<ReturnType<typeof api.chooseRole>>;
    try {
      roleResponse = await api.chooseRole({
        role: 'CANDIDATE',
        college: finalInstitution,
        degree: finalDegree,
        graduationYear: Number(graduationYear),
        cgpa
      });
      if (!roleResponse.data?.token) {
        throw new Error('The server did not return an authenticated session.');
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err?.message || 'Could not save your job seeker profile.', 'error');
      return;
    }

    const authenticatedUser: User = {
      ...completedUser,
      id: roleResponse.data.userId,
      role: roleResponse.data.role
    };
    try {
      localStorage.setItem(`hiresmart_role_${completedUser.email}`, 'CANDIDATE');
      localStorage.setItem(`hiresmart_user_${completedUser.email}`, JSON.stringify(authenticatedUser));
    } catch { }

    setIsSelectingRole(false);
    loginUser(roleResponse.data.token, authenticatedUser);
  };

  const handleFinishRecruiterOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    const completedUser: User = {
      ...(pendingUser || {
        id: Date.now(),
        email: email.trim().toLowerCase() || 'recruiter@hiresmart.ai',
        fullName: `${firstName} ${lastName}`.trim() || 'Recruiter',
        isVerified: true,
        status: 'ACTIVE'
      }),
      role: 'RECRUITER',
      companyName: companyName.trim() || 'Hiring Organization',
      companyWebsite: companyWebsite.trim()
    };

    let roleResponse: Awaited<ReturnType<typeof api.chooseRole>>;
    try {
      roleResponse = await api.chooseRole({
        role: 'RECRUITER',
        companyName: completedUser.companyName,
        designation: recruiterDesignation.trim() || 'Technical Recruiter',
        phone: (recruiterPhone.trim() || pendingUser?.phone || (phone ? formatE164(phoneCountryCode, phone) : '')).trim(),
        companyEmail: (recruiterCompanyEmail.trim() || completedUser.email).toLowerCase(),
        companyWebsite: companyWebsite.trim(),
        companyLocation: companyLocation.trim(),
        industry: companyIndustry.trim() || 'Technology & Software',
        companyDescription: companyDescription.trim()
      });
      if (!roleResponse.data?.token) {
        throw new Error('The server did not return an authenticated session.');
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err?.message || 'Could not save your recruiter profile.', 'error');
      return;
    }

    const authenticatedUser: User = {
      ...completedUser,
      id: roleResponse.data.userId,
      role: roleResponse.data.role
    };
    try {
      localStorage.setItem(`hiresmart_role_${completedUser.email}`, 'RECRUITER');
      localStorage.setItem(`hiresmart_user_${completedUser.email}`, JSON.stringify(authenticatedUser));
    } catch { }

    setIsSelectingRole(false);
    loginUser(roleResponse.data.token, authenticatedUser);
  };

  const handleResendOtp = async () => {
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');
    setOtpCode('');
    try {
      const targetEmail = pendingUser?.email || email.trim().toLowerCase();
      await api.resendOtp({ email: targetEmail, purpose: 'REGISTRATION' });
      setAuthSuccess(`A fresh verification code was sent to ${targetEmail}. Check your inbox and spam folder.`);
    } catch (err: any) {
      setAuthError(err?.response?.data?.message || err?.response?.data?.error ||
        err?.message || 'Could not resend verification code. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const loginUser = (token: string, user: User) => {
    localStorage.setItem('hiresmart_jwt', token);
    localStorage.setItem('hiresmart_user', JSON.stringify(user));
    setCurrentUser(user);

    // Send login security alert with detected device model, OS, and timestamp
    api.notifyLogin({
      email: user.email,
      fullName: user.fullName,
      role: user.role
    }).catch(err => console.warn('Login alert dispatch notice:', err));

    if (user.role === 'CANDIDATE') setActiveTab('candidate-dashboard');
    else if (user.role === 'RECRUITER') setActiveTab('recruiter-dashboard');
    else if (user.role === 'ADMIN') setActiveTab('admin-dashboard');

    showToast(`Welcome, ${user.fullName}!`);
    loadApplicationsAndResumes(user);
  };

  const updateCurrentUserName = (fullName: string) => {
    setCurrentUser((user) => {
      if (!user) return user;
      const updatedUser = { ...user, fullName };
      try {
        localStorage.setItem('hiresmart_user', JSON.stringify(updatedUser));
      } catch (error: unknown) {
        console.error('Could not update cached user profile.', error);
      }
      return updatedUser;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('hiresmart_jwt');
    localStorage.removeItem('hiresmart_user');
    setCurrentUser(null);
    setIsRegisterMode(false);
    setActiveTab('auth');
    setIsOtpStep(false);
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setPhone('');
    showToast('Signed out successfully');
    loadApplicationsAndResumes(null);
  };

  const handleApply = async (
    job: Job,
    resumeId: number,
    customResume: Resume | undefined,
    consentToShareResume: boolean
  ) => {
    if (!currentUser || currentUser.role !== 'CANDIDATE') {
      throw new Error('Sign in as a candidate before applying.');
    }
    if (!consentToShareResume) {
      throw new Error('Consent to share your resume is required to apply.');
    }
    const selectedResume = customResume || resumes.find(resume => resume.id === resumeId);
    if (!selectedResume?.id) {
      throw new Error('Upload or select a resume saved to your account before applying.');
    }

    try {
      const response = await api.applyForJob(job.id, selectedResume.id, consentToShareResume);
      if (!response.data?.id) {
        throw new Error('The server did not confirm that your application was saved.');
      }
      setApplications(prev => [
        response.data,
        ...prev.filter(application => application.id !== response.data.id)
      ]);
      showToast(`Application submitted for "${job.title}" at ${job.companyName}.`);
    } catch (error: any) {
      showToast(error?.response?.data?.message || error?.response?.data?.error || error?.message ||
        'Could not submit your application.', 'error');
      throw error;
    }
  };

  const handleUpdateStatus = async (appId: number, status: string, notes?: string, reason?: string) => {
    try {
      const response = await api.updateApplicationStatus(appId, status, notes, reason);
      if (!response.data?.id) {
        throw new Error('The server did not confirm the application status update.');
      }
      setApplications(prev => prev.map(application =>
        application.id === appId ? response.data : application
      ));
      showToast(`Application updated to: ${response.data.status}`);
    } catch (error: any) {
      showToast(error?.response?.data?.message || error?.response?.data?.error || error?.message ||
        'Could not update the application status.', 'error');
    }
  };

  const handleToggleSaveJob = async (job: Job) => {
    if (!currentUser || currentUser.role !== 'CANDIDATE') {
      showToast('Sign in as a job seeker to save jobs.', 'info');
      return;
    }
    const alreadySaved = savedJobIds.includes(job.id);
    try {
      if (alreadySaved) {
        await api.unsaveJob(job.id);
        setSavedJobIds(prev => prev.filter(id => id !== job.id));
        showToast(`Removed "${job.title}" from saved jobs.`, 'info');
      } else {
        await api.saveJob(job.id);
        setSavedJobIds(prev => [job.id, ...prev.filter(id => id !== job.id)]);
        showToast(`Saved "${job.title}".`);
      }
    } catch (e: any) {
      showToast(e?.response?.data?.message || e?.response?.data?.error || 'Could not update saved job.', 'error');
    }
  };

  const handleCloseJob = async (job: Job) => {
    try {
      const res = await api.closeJob(job.id);
      const updated = res.data;
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, ...updated, status: 'CLOSED' as const } : j));
      showToast(`Closed "${job.title}".`);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e?.response?.data?.error || 'Could not close job.', 'error');
    }
  };

  const handleToggleUserStatus = async (uid: number, currentStatus: string) => {
    const targetStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.updateUserStatus(uid, targetStatus);
      setAdminUsers(prev => prev.map(u => u.id === uid ? { ...u, status: targetStatus as User['status'] } : u));
      showToast(`User account ${targetStatus === 'ACTIVE' ? 'activated' : 'deactivated'}.`);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e?.response?.data?.error || 'Could not update user status.', 'error');
    }
  };

  const handleApproveJob = async (jobId: number) => {
    try {
      await api.approveJob(jobId);
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, approvalStatus: 'APPROVED' as const, status: 'ACTIVE' as const, rejectionReason: undefined } : j));
      setAdminPendingJobs(prev => prev.filter(j => j.id !== jobId));
      api.getAdminDashboard().then(r => setAdminStats(r.data)).catch(() => {});
      showToast('Job vacancy approved and published.');
    } catch (e: any) {
      showToast(e?.response?.data?.error || e?.response?.data?.message || 'Could not approve the job. Please try again.', 'error');
    }
  };

  const handleRejectJob = async (jobId: number, reason?: string) => {
    try {
      await api.rejectJob(jobId, reason);
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, approvalStatus: 'REJECTED' as const, status: 'REJECTED' as const, rejectionReason: reason } : j));
      setAdminPendingJobs(prev => prev.filter(j => j.id !== jobId));
      api.getAdminDashboard().then(r => setAdminStats(r.data)).catch(() => {});
      showToast('Job vacancy rejected.');
    } catch (e: any) {
      showToast(e?.response?.data?.error || e?.response?.data?.message || 'Could not reject the job. Please try again.', 'error');
    }
  };

  const handleSuspendJob = async (jobId: number, reason?: string) => {
    try {
      await api.suspendJob(jobId, reason);
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, approvalStatus: 'REJECTED' as const, status: 'SUSPENDED' as const, rejectionReason: reason } : j));
      setAdminPendingJobs(prev => prev.filter(j => j.id !== jobId));
      api.getAdminDashboard().then(r => setAdminStats(r.data)).catch(() => {});
      showToast('Job vacancy suspended.');
    } catch (e: any) {
      showToast(e?.response?.data?.error || e?.response?.data?.message || 'Could not suspend the job. Please try again.', 'error');
    }
  };

  // JOB SEEKERS ONLY SEE APPROVED & ACTIVE JOBS
  const approvedJobs = jobs.filter(j => j.approvalStatus === 'APPROVED' && j.status === 'ACTIVE');

  // ============================================================
  // 1. AUTHENTICATED USER: TALENTFLOW SAAS WORKSPACE LAYOUT
  // ============================================================
  if (currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 w-full">
        {/* Responsive Sidebar (Permanent Fixed on Desktop, Drawer on Mobile) */}
        <Sidebar
          user={currentUser}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={handleLogout}
          onOpenUpload={() => setIsUploadModalOpen(true)}
          onOpenCreateJob={() => setIsCreateJobModalOpen(true)}
          onOpenImprovementModal={() => setIsImprovementModalOpen(true)}
          unreadNotificationCount={unreadNotificationCount}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <div className="md:pl-64 flex-1 flex flex-col min-w-0 w-full overflow-x-hidden min-h-screen">
          {/* Top Header Bar (Clean MNC Standard with Mobile Menu Button) */}
          <header className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b border-slate-200 bg-white sticky top-0 z-30">
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open mobile navigation menu"
                className="md:hidden p-1.5 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-slate-400 font-medium hidden sm:inline">HireSmart</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="text-slate-900 font-bold text-sm sm:text-base capitalize truncate">
                {activeTab === 'candidate-dashboard' || activeTab === 'recruiter-dashboard' 
                  ? 'Dashboard' 
                  : activeTab === 'jobs' 
                  ? 'Browse Jobs' 
                  : activeTab.replace('-', ' ')}
              </h1>
            </div>

            {/* Notifications Quick Bell + User Profile Pill */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('notifications')}
                aria-label="Open notifications"
                className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-2.5 sm:gap-3 rounded-xl px-1.5 py-1 hover:bg-slate-100 transition-colors text-left"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs sm:text-sm shadow-sm shrink-0">
                  {currentUser.fullName 
                    ? currentUser.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() 
                    : (currentUser.email?.[0]?.toUpperCase() || 'U')}
                </div>
                <div className="text-left hidden sm:block">
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 block leading-tight truncate max-w-[140px] lg:max-w-[200px]">
                    {currentUser.fullName || currentUser.email}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium capitalize">
                    {currentUser.role === 'CANDIDATE' ? 'Job Seeker' : currentUser.role === 'RECRUITER' ? 'Recruiter' : 'SuperAdmin'}
                  </span>
                </div>
              </button>
            </div>
          </header>

          {/* Main Workspace Body */}
          <main className="p-3.5 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
            {/* 1. CANDIDATE WORKSPACE */}
            {currentUser.role === 'CANDIDATE' && (
              <>
                {activeTab === 'jobs' && (
                  <JobsBrowse
                    jobs={approvedJobs}
                    resumes={resumes}
                    currentUserRole={currentUser.role}
                    savedJobIds={savedJobIds}
                    recommendedSkills={Array.from(new Set([...(analysis?.technicalSkills || []), ...(candidateProfile?.skills || [])]))}
                    onToggleSaveJob={handleToggleSaveJob}
                    onApply={handleApply}
                    onOpenUpload={() => setIsUploadModalOpen(true)}
                  />
                )}
                {activeTab === 'candidate-dashboard' && (
                  <CandidateDashboard
                    applications={applications}
                    resumes={resumes}
                    jobs={approvedJobs}
                    savedJobsCount={savedJobIds.length}
                    currentUser={currentUser}
                    candidateProfile={candidateProfile}
                    onOpenUpload={() => setIsUploadModalOpen(true)}
                    onOpenMockInterview={() => setActiveTab('ai-interview')}
                    onBrowseJobs={() => setActiveTab('jobs')}
                    onOpenResumeAnalysis={() => setActiveTab('ai-resume')}
                    onOpenImprovementModal={() => setIsImprovementModalOpen(true)}
                  />
                )}
                {activeTab === 'ai-resume' && (
                  <AiResumeAnalysisView
                    analysis={analysis}
                    resumes={resumes}
                    onSelectResumeAnalysis={async (res) => {
                      try {
                        const { data } = await api.getResumeAnalysis(res.id);
                        setAnalysis(data);
                        showToast(`Loaded ATS analysis for "${res.originalFilename}".`);
                      } catch (e: any) {
                        showToast(e?.response?.data?.message || 'Could not load resume analysis.', 'error');
                      }
                    }}
                    onReplaceResume={async (resumeId, file) => {
                      try {
                        const { data } = await api.replaceResume(resumeId, file);
                        if (data.resume) {
                          setResumes(prev => prev.map(r => r.id === resumeId ? data.resume : r));
                        }
                        if (data.analysis) {
                          setAnalysis(data.analysis);
                        }
                        showToast('Resume replaced & re-analyzed!');
                      } catch (e: any) {
                        showToast(e?.response?.data?.message || e?.response?.data?.error || 'Could not replace resume.', 'error');
                      }
                    }}
                    onDeleteResume={async (resumeId) => {
                      try {
                        await api.deleteResume(resumeId);
                        setResumes(prev => prev.filter(r => r.id !== resumeId));
                        showToast('Resume deleted.');
                      } catch (e: any) {
                        showToast(e?.response?.data?.message || e?.response?.data?.error || 'Could not delete resume.', 'error');
                      }
                    }}
                    onOpenImprovementModal={() => setIsImprovementModalOpen(true)}
                    onOpenUpload={() => setIsUploadModalOpen(true)}
                  />
                )}
                {activeTab === 'ai-interview' && (
                  <AiMockInterview />
                )}
              </>
            )}

            {/* 2. RECRUITER WORKSPACE */}
            {currentUser.role === 'RECRUITER' && (
              <>
                {(activeTab === 'recruiter-dashboard' || activeTab === 'recruiter-pipeline') && (
                  <RecruiterDashboard
                    jobs={jobs}
                    applications={applications}
                    onUpdateStatus={handleUpdateStatus}
                    onOpenScheduleModal={(app) => setInterviewApplication(app)}
                    onOpenCreateJobModal={() => setIsCreateJobModalOpen(true)}
                  />
                )}
                {activeTab === 'recruiter-jobs' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900">Your Managed Job Vacancies</h2>
                        <p className="text-xs text-slate-500 mt-1">Tenant: {currentUser.fullName}</p>
                      </div>
                      <button
                        onClick={() => setIsCreateJobModalOpen(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm"
                      >
                        + Post New Vacancy
                      </button>
                    </div>
                    <JobsBrowse
                      jobs={jobs}
                      resumes={resumes}
                      currentUserRole="RECRUITER"
                      onEditJob={(job) => {
                        setEditingJob(job);
                        setIsCreateJobModalOpen(true);
                      }}
                      onCloseJob={handleCloseJob}
                      onApply={async () => {
                        throw new Error('Only candidate accounts can apply to jobs.');
                      }}
                      onOpenUpload={() => { }}
                    />
                  </div>
                )}
              </>
            )}

            {/* 3. SUPERADMIN WORKSPACE */}
            {currentUser.role === 'ADMIN' && (
              <>
                {(activeTab === 'admin-dashboard' || activeTab === 'admin-users') && (
                  <AdminDashboard
                    users={adminUsers}
                    companies={companies}
                    jobs={jobs}
                    pendingJobs={adminPendingJobs}
                    adminStats={adminStats}
                    onRefreshPendingJobs={refreshAdminPendingJobs}
                    onToggleUserStatus={handleToggleUserStatus}
                    onApproveJob={handleApproveJob}
                    onRejectJob={handleRejectJob}
                    onSuspendJob={handleSuspendJob}
                  />
                )}
              </>
            )}

            {/* Screen 11: Notifications View */}
            {activeTab === 'notifications' && (
              <NotificationsView currentUser={currentUser} onNavigate={setActiveTab} />
            )}

            {activeTab === 'community' && (
              <CommunityView currentUser={currentUser} />
            )}

            {/* Screen 12: Profile & Settings View */}
            {activeTab === 'profile' && currentUser.role === 'CANDIDATE' && (
              <ProfileSettingsView currentUser={currentUser} onProfileUpdated={updateCurrentUserName} />
            )}
            {activeTab === 'profile' && currentUser.role === 'RECRUITER' && (
              <RecruiterProfileSettingsView currentUser={currentUser} onProfileUpdated={updateCurrentUserName} />
            )}
            {activeTab === 'profile' && currentUser.role === 'ADMIN' && (
              <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Administrator account</h2>
                <p className="mt-2 text-sm text-slate-600">{currentUser.fullName} · {currentUser.email}</p>
                <p className="mt-3 text-sm text-slate-500">Account and platform management are available in the admin dashboard.</p>
                <button type="button" onClick={() => setActiveTab('admin-dashboard')} className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
                  Open admin dashboard
                </button>
              </section>
            )}

            {/* Candidate Pipeline View */}
            {currentUser.role === 'CANDIDATE' && activeTab === 'candidate-pipeline' && (
              <CandidateDashboard
                applications={applications}
                resumes={resumes}
                jobs={jobs}
                savedJobsCount={savedJobIds.length}
                currentUser={currentUser}
                candidateProfile={candidateProfile}
                onOpenUpload={() => setIsUploadModalOpen(true)}
                onOpenMockInterview={() => setActiveTab('ai-interview')}
                onBrowseJobs={() => setActiveTab('jobs')}
                onOpenResumeAnalysis={() => setActiveTab('ai-resume')}
                onOpenImprovementModal={() => setIsImprovementModalOpen(true)}
              />
            )}
          </main>
        </div>

        {/* Global Modals & Toast */}
        <ResumeUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onUploadSuccess={(res, ana) => {
            setResumes(prev => [res, ...prev.filter(r => r.id !== res.id)]);
            setAnalysis(ana);
            setActiveTab('ai-resume');
            showToast(`Resume "${res.originalFilename}" uploaded successfully!`);
          }}
        />

        <AiResumeImprovementModal
          isOpen={isImprovementModalOpen}
          onClose={() => setIsImprovementModalOpen(false)}
        />

        <CreateJobModal
          isOpen={isCreateJobModalOpen}
          editingJob={editingJob}
          onClose={() => {
            setIsCreateJobModalOpen(false);
            setEditingJob(null);
          }}
          onJobCreated={async (newJob) => {
            const payload = {
              title: newJob.title,
              department: newJob.department,
              description: newJob.description,
              location: newJob.location,
              companyName: newJob.companyName,
              employmentType: newJob.employmentType,
              experienceLevel: newJob.experienceLevel,
              minSalary: newJob.minSalary,
              maxSalary: newJob.maxSalary,
              vacanciesCount: newJob.vacanciesCount || 1,
              requiredSkills: newJob.requiredSkills
            };
            try {
              if (editingJob) {
                const res = await api.updateJob(editingJob.id, payload);
                const saved = res.data;
                setJobs(prev => prev.map(j => j.id === editingJob.id ? {
                  ...j,
                  ...saved,
                  companyName: (saved as any).company?.name || saved.companyName || newJob.companyName,
                  approvalStatus: saved.approvalStatus || 'PENDING_APPROVAL',
                  status: saved.status || 'PENDING'
                } : j));
                showToast(`Updated "${newJob.title}". Re-submitted for Admin approval.`);
              } else {
                const res = await api.createJob(payload);
                const saved = res.data;
                if (!saved?.id) {
                  throw new Error('Server did not return a created job ID.');
                }
                const backendSavedJob: Job = {
                  ...newJob,
                  ...saved,
                  id: saved.id,
                  companyName: (saved as any).company?.name || saved.companyName || newJob.companyName,
                  approvalStatus: saved.approvalStatus || 'PENDING_APPROVAL',
                  status: saved.status || 'PENDING'
                };
                setJobs(prev => [backendSavedJob, ...prev.filter(j => j.id !== backendSavedJob.id)]);
                showToast(`"${newJob.title}" (${newJob.vacanciesCount || 1} openings) submitted! Pending Admin approval.`);
              }
            } catch (e: any) {
              const errMsg = e?.response?.data?.error || e?.response?.data?.message || e?.message || 'Network error';
              showToast(`Could not save job: ${errMsg}`, 'error');
              throw e;
            }
          }}
        />

        <ScheduleInterviewModal
          application={interviewApplication}
          onClose={() => setInterviewApplication(null)}
          onScheduleConfirm={async (app, scheduledTime, meetingLink) => {
            handleUpdateStatus(app.id, 'INTERVIEW_SCHEDULED');
            try {
              await api.scheduleInterview({
                applicationId: app.id,
                scheduledTime: scheduledTime,
                meetingLink: meetingLink
              });
              showToast(`Interview scheduled & email invitation dispatched to ${app.candidateEmail}!`);
            } catch (err: any) {
              console.warn("Backend scheduleInterview API error:", err);
              showToast(`Interview scheduled for ${app.candidateName}!`);
            }
          }}
        />

        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl text-white font-semibold text-xs shadow-xl animate-slide-up border ${
            toast.type === 'error' ? 'bg-red-700 border-red-500' : 'bg-slate-900 border-slate-700'
          }`}>
            {toast.type === 'error'
              ? <AlertCircle className="w-4 h-4 shrink-0 text-white" />
              : <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-400" />}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // 2. UNAUTHENTICATED: LOGIN & REGISTRATION PORTAL
  // ============================================================
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">

      {/* Top Navbar */}
      <Navbar
        user={null}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onForRecruiters={() => {
          setIsRegisterMode(true);
          setActiveTab('auth');
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* PUBLIC VISITOR LANDING, FIND JOBS & COMMUNITY */}
        {activeTab === 'home' && !isSelectingRole && (
          <LandingPage
            approvedJobs={approvedJobs}
            onOpenRegister={() => {
              setIsRegisterMode(true);
              setActiveTab('auth');
            }}
            onOpenLogin={() => {
              setIsRegisterMode(false);
              setActiveTab('auth');
            }}
            onQuickDemo={() => {
              setIsRegisterMode(true);
              setActiveTab('auth');
            }}
            onSelectJob={() => setActiveTab('jobs')}
            onBrowseAllJobs={() => setActiveTab('jobs')}
          />
        )}

        {activeTab === 'jobs' && !isSelectingRole && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-700 font-medium">
                Browsing verified openings. Sign in or create a free Job Seeker account to apply and check your AI Job Match score.
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setActiveTab('auth');
                }}
                className="px-4 py-2 rounded-xl bg-[#4338CA] text-white font-bold hover:bg-[#3730a3]"
              >
                Sign In to Apply
              </button>
            </div>
            <JobsBrowse
              jobs={approvedJobs}
              resumes={[]}
              currentUserRole="CANDIDATE"
              onApply={async () => {
                setIsRegisterMode(false);
                setActiveTab('auth');
                throw new Error('Sign in as a Job Seeker to apply.');
              }}
              onOpenUpload={() => {
                setIsRegisterMode(false);
                setActiveTab('auth');
              }}
            />
          </div>
        )}

        {activeTab === 'community' && !isSelectingRole && (
          <CommunityView
            currentUser={null}
            onRequireAuth={() => {
              setIsRegisterMode(false);
              setActiveTab('auth');
            }}
          />
        )}

        {/* VIEW 3A: ONBOARDING ROLE SELECTION & SUPERSET PROFILE SETUP */}
        {(activeTab === 'auth' || activeTab === 'home') && isSelectingRole && (
          <div className="max-w-2xl mx-auto my-8 animate-fade-in px-4">
            <div className="bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden p-6 sm:p-10">

              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-sm">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {onboardingStep === 'role' && "How would you like to use HireSmart AI?"}
                  {onboardingStep === 'seeker_education' && "Educational Qualifications"}
                  {onboardingStep === 'recruiter_company' && "Company & Hiring Profile"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium max-w-md mx-auto">
                  {onboardingStep === 'role' && "Select your account experience to personalize your dashboard"}
                  {onboardingStep === 'seeker_education' && "Connect your college & degree to unlock explainable AI job matches"}
                  {onboardingStep === 'recruiter_company' && "Complete your recruiter & company details to start posting verified job openings"}
                </p>
              </div>

              {/* STEP 1: ROLE CHOICE (Job Seeker, Recruiter, and non-selectable Admin notice) */}
              {onboardingStep === 'role' && (
                <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Job Seeker Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectRole('CANDIDATE')}
                    className="group relative p-6 rounded-2xl border-2 border-slate-200 hover:border-blue-600 bg-white hover:bg-blue-50/20 hover:shadow-lg transition-all text-left flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-sm">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 mb-2">
                        Candidate & Student
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">
                        I am a Job Seeker
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        Search verified jobs, analyze your resume with AI scoring, and practice real-time AI mock interviews.
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-blue-600 group-hover:translate-x-1 transition-transform pt-2 border-t border-slate-100">
                      <span>Continue as Seeker</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </button>

                  {/* Recruiter Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectRole('RECRUITER')}
                    className="group relative p-6 rounded-2xl border-2 border-slate-200 hover:border-blue-600 bg-white hover:bg-blue-50/20 hover:shadow-lg transition-all text-left flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-sm">
                        <Building className="w-6 h-6" />
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 mb-2">
                        Employer & HR
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">
                        I am a Recruiter
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        Post job listings, screen candidates from colleges across India, review AI interview reports, and hire top talent.
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-slate-900 group-hover:translate-x-1 transition-transform pt-2 border-t border-slate-100">
                      <span>Continue as Recruiter</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </button>
                </div>

                {/* C. Admin (Locked — System-Managed Only) */}
                <div
                  aria-disabled="true"
                  className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 flex items-center justify-between gap-4 opacity-80 cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">Platform Administrator</p>
                      <p className="text-[11px] text-slate-500">Admin access is system-managed and cannot be self-selected during signup.</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-wide shrink-0">
                    Invite Only
                  </span>
                </div>
                </div>
              )}

              {/* STEP 2: JOB SEEKER SUPERSET EDUCATION FORM */}
              {onboardingStep === 'seeker_education' && (
                <form onSubmit={handleFinishSeekerOnboarding} className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3.5">

                    {/* State Selector */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">State / Region *</label>
                      <select
                        value={selectedState}
                        onChange={(e) => {
                          const newState = e.target.value;
                          setSelectedState(newState);
                          const list = POPULAR_INDIAN_COLLEGES[newState] || [];
                          if (list.length > 0) {
                            setSelectedCollegeOption(list[0]);
                          } else {
                            setSelectedCollegeOption('Other (Not in list)');
                          }
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    {/* College Dropdown */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">College / University *</label>
                      <select
                        value={selectedCollegeOption}
                        onChange={(e) => setSelectedCollegeOption(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                      >
                        {(POPULAR_INDIAN_COLLEGES[selectedState] || []).map((col) => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                        <option value="Other (Not in list)">➕ Other (Not in list - Enter College Name)</option>
                      </select>
                    </div>

                    {/* If 'Other' College selected -> Dynamic text input */}
                    {(selectedCollegeOption === 'Other (Not in list)' || selectedCollegeOption === 'Other') && (
                      <div className="animate-fade-in p-3 rounded-xl bg-blue-50/50 border border-blue-200">
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Enter your College / University Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Government Degree College, Hyderabad"
                          value={customCollege}
                          onChange={(e) => setCustomCollege(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>
                    )}

                    {/* Degree Dropdown */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Degree & Branch *</label>
                      <select
                        value={selectedDegreeOption}
                        onChange={(e) => setSelectedDegreeOption(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                      >
                        {DEGREES_LIST.map((deg) => (
                          <option key={deg} value={deg}>{deg}</option>
                        ))}
                      </select>
                    </div>

                    {/* If 'Other' Degree selected -> Dynamic text input */}
                    {selectedDegreeOption === 'Other Degree / Branch' && (
                      <div className="animate-fade-in p-3 rounded-xl bg-blue-50/50 border border-blue-200">
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Enter your Degree & Specialization *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. B.Tech in Artificial Intelligence & Data Science"
                          value={customDegree}
                          onChange={(e) => setCustomDegree(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>
                    )}

                    {/* Graduation Year & CGPA */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Graduation Year *</label>
                        <select
                          value={graduationYear}
                          onChange={(e) => setGraduationYear(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                        >
                          {GRADUATION_YEARS.map((yr) => (
                            <option key={yr} value={yr}>{yr}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">CGPA / Percentage</label>
                        <input
                          type="text"
                          placeholder="e.g. 8.75 CGPA or 85%"
                          value={cgpa}
                          onChange={(e) => setCgpa(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep('role')}
                      className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2"
                    >
                      <span>Save & Enter Candidate Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: RECRUITER COMPANY PROFILE FORM */}
              {onboardingStep === 'recruiter_company' && (
                <form onSubmit={handleFinishRecruiterOnboarding} className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Your Designation *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Technical Recruiter, HR Lead"
                          value={recruiterDesignation}
                          onChange={(e) => setRecruiterDesignation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Contact Mobile *</label>
                        <input
                          type="tel"
                          required
                          placeholder="+919876543210"
                          value={recruiterPhone}
                          onChange={(e) => setRecruiterPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Acme Corporation or TechCorp India"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Company Work Email *</label>
                        <input
                          type="email"
                          required
                          placeholder="hr@company.com"
                          value={recruiterCompanyEmail}
                          onChange={(e) => setRecruiterCompanyEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Company Website *</label>
                        <input
                          type="url"
                          required
                          placeholder="https://company.example.com"
                          value={companyWebsite}
                          onChange={(e) => setCompanyWebsite(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Company Location *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Hyderabad, Telangana"
                          value={companyLocation}
                          onChange={(e) => setCompanyLocation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Industry *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Software & Cloud Services"
                          value={companyIndustry}
                          onChange={(e) => setCompanyIndustry(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Active Job Vacancies to Hire</label>
                        <input
                          type="number"
                          min="1"
                          value={vacanciesCount}
                          onChange={(e) => setVacanciesCount(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Company Description *</label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Brief overview of your company, engineering team, and mission..."
                        value={companyDescription}
                        onChange={(e) => setCompanyDescription(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep('role')}
                      className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2"
                    >
                      <span>Save & Enter Recruiter Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        )}

        {/* VIEW 3B: SIGN IN / REGISTRATION SPLIT CARD */}
        {(activeTab === 'auth' || activeTab === 'logout') && !isSelectingRole && (
          <div className="max-w-4xl mx-auto my-6 animate-fade-in">
            <div className="bg-white border border-slate-200/90 shadow-xl rounded-3xl overflow-hidden flex flex-col md:flex-row">

              {/* LEFT BRAND PANEL (Clean Blue & White) */}
              <div className="md:w-5/12 bg-blue-600 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden min-h-[300px]">
                {/* Brand Header */}
                <div className="relative z-10 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white font-bold">
                    <Briefcase className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-xl font-bold tracking-tight text-white">HireSmart <span className="text-blue-200">AI</span></span>
                </div>

                {/* Center Copy */}
                <div className="my-8 relative z-10 space-y-4">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug text-white">
                    {!isRegisterMode ? 'Smart Talent Management' : 'Create Your Account'}
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    {!isRegisterMode
                      ? 'Your next opportunity is just a login away. Verified companies, direct applications, and explainable AI candidate ranking.'
                      : 'Join HireSmart AI to build your profile, showcase your skills, and get discovered by top tech employers.'
                    }
                  </p>

                  <div className="pt-2 space-y-2.5 text-xs text-blue-100">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-blue-200 shrink-0 stroke-[2.5]" />
                      <span>100% Admin-Verified Vacancies</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-blue-200 shrink-0 stroke-[2.5]" />
                      <span>4-Factor AI Resume Match Scoring</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-blue-200 shrink-0 stroke-[2.5]" />
                      <span>Interactive AI Video Mock Interviews</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT FORM PANEL (Exact Match to Blueprint Screens 2 & 3) */}
              <div className="md:w-7/12 p-6 sm:p-10 flex flex-col justify-center bg-white">

                {/* Form Headline */}
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    {!isRegisterMode ? 'Welcome Back!' : 'Create Your Account'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    {!isRegisterMode ? 'Sign in to continue your journey' : 'Join HireSmart AI in just a few seconds'}
                  </p>
                </div>

                {/* Status Notifications */}
                {authError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}
                {authSuccess && (
                  <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
                    <span>{authSuccess}</span>
                  </div>
                )}

                {/* REGISTRATION OTP SCREEN */}
                {isOtpStep ? (
                  <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-2 border border-blue-100">
                      <Mail className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Verify Your Account</h2>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        A 6-digit verification code was sent to <strong>{pendingUser?.email || email}</strong> from HireSmart AI.
                      </p>
                      {pendingUser?.phone && (
                        <p className="text-[11px] text-slate-500 mt-1 bg-slate-50 py-1 px-3 rounded-lg inline-block border border-slate-200">
                          Registered Mobile: <strong className="text-slate-800">{pendingUser.phone}</strong>
                        </p>
                      )}
                    </div>

                    <div className="max-w-xs mx-auto space-y-2">
                      <input
                        id="otp-verification-code-input"
                        name="otp_fresh_manual_code"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        required
                        autoComplete="one-time-code"
                        autoFocus
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••••"
                        className="w-full text-center font-mono font-bold text-2xl py-2.5 rounded-xl border border-slate-200 text-blue-600 tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500 bg-blue-50/30"
                      />
                      <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500">
                        <span>Check your inbox & spam folder</span>
                        <button
                          type="button"
                          onClick={handleResendOtp}
                          disabled={authLoading}
                          className="text-blue-600 hover:underline font-semibold disabled:opacity-50"
                        >
                          Resend Code
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-2 justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsOtpStep(false);
                          setOtpCode('');
                        }}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={authLoading || otpCode.length !== 6}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Verify & Enter Dashboard</span>
                      </button>
                    </div>
                  </form>
                ) : isLogin2faStep ? (
                  <form onSubmit={handleVerifyLogin2fa} className="space-y-4 text-center">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-2 border border-blue-100">
                      <ShieldCheck className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Two-Factor Verification</h2>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        A 6-digit login verification code was sent to <strong>{email}</strong> from HireSmart AI. Check your inbox and spam folder.
                      </p>
                    </div>

                    <div className="max-w-xs mx-auto space-y-2">
                      <input
                        id="login-2fa-code-input"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        required
                        autoFocus
                        value={login2faCode}
                        onChange={(e) => setLogin2faCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••••"
                        className="w-full text-center font-mono font-bold text-2xl py-2.5 rounded-xl border border-slate-200 text-blue-600 tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500 bg-blue-50/30"
                      />
                      <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500">
                        <button
                          type="button"
                          onClick={handleResendLogin2fa}
                          disabled={authLoading}
                          className="text-blue-600 hover:underline font-semibold disabled:opacity-50"
                        >
                          Resend Code
                        </button>
                        <span>Check inbox & spam</span>
                      </div>
                    </div>

                    <div className="flex gap-2 justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsLogin2faStep(false);
                          setLogin2faCode('');
                          setPendingLoginData(null);
                        }}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={authLoading || login2faCode.length !== 6}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Verify & Sign In</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* REGULAR LOGIN / REGISTER FORM */
                  <div>
                    {/* Mode Selector (Sign In vs Register) */}
                    <div className="flex border-b border-slate-200 mb-5 text-sm font-bold">
                      <button
                        type="button"
                        onClick={() => { setIsRegisterMode(false); setAuthError(''); setAuthSuccess(''); }}
                        className={`flex-1 pb-3 text-center border-b-2 transition-all ${!isRegisterMode ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => { setIsRegisterMode(true); setAuthError(''); setAuthSuccess(''); }}
                        className={`flex-1 pb-3 text-center border-b-2 transition-all ${isRegisterMode ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                      >
                        Register Account
                      </button>
                    </div>

                    {/* Standard Credentials Form (Password / Register) */}
                    <form onSubmit={handleAuthSubmit} className="space-y-4 text-sm">

                      {/* REGISTRATION FIELDS */}
                      {isRegisterMode && (
                        <>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1 text-sm">First Name *</label>
                              <input
                                type="text" required placeholder="Alex" value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              />
                              {firstName && !validatePersonName(firstName, 'First Name').isValid && (
                                <p className="text-[11px] text-red-600 font-medium mt-1">
                                  {validatePersonName(firstName, 'First Name').error}
                                </p>
                              )}
                            </div>
                            <div>
                              <label className="block font-semibold text-slate-700 mb-1 text-sm">Last Name *</label>
                              <input
                                type="text" required placeholder="Johnson" value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              />
                              {lastName && !validatePersonName(lastName, 'Last Name').isValid && (
                                <p className="text-[11px] text-red-600 font-medium mt-1">
                                  {validatePersonName(lastName, 'Last Name').error}
                                </p>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 text-sm mb-1">
                              Mobile Number *
                            </label>
                            <div className="flex gap-2">
                              <select
                                value={phoneCountryCode}
                                onChange={(e) => setPhoneCountryCode(e.target.value)}
                                className="px-2.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[130px]"
                              >
                                {COUNTRY_CODES.map((c) => (
                                  <option key={c.code} value={c.dialCode}>
                                    {c.flag} {c.dialCode} ({c.code})
                                  </option>
                                ))}
                              </select>
                              <input
                                type="tel"
                                required
                                placeholder="93477 65273"
                                value={phone}
                                onChange={(e) => {
                                  const val = e.target.value.replace(/[^\d\s-]/g, '');
                                  setPhone(val);
                                }}
                                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              />
                            </div>
                            {/* Real-time Phone Validation Feedback (Strict against 1234567891, 0000000000, etc.) */}
                            {phone && !validatePhoneNumber(phoneCountryCode, phone).isValid && (
                              <p className="text-[11px] text-red-600 font-medium mt-1.5 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{validatePhoneNumber(phoneCountryCode, phone).error}</span>
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      {/* Email Input */}
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1 text-sm">
                          Email Address *
                        </label>
                        <input
                          type="email" required value={email}
                          placeholder="candidate@email.com or recruiter@company.com"
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                        {email && !validateEmail(email).isValid && (
                          <p className="text-[11px] text-red-600 font-medium mt-1">
                            {validateEmail(email).error}
                          </p>
                        )}
                      </div>

                      {/* Password Input */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block font-semibold text-slate-700 text-sm">Password *</label>
                          {!isRegisterMode && (
                            <button
                              type="button"
                              onClick={() => showToast('Password reset code will be sent to your registered email.', 'info')}
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                            >
                              Forgot Password?
                            </button>
                          )}
                        </div>
                        <input
                          type="password" required minLength={8} value={password}
                          placeholder="••••••••"
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                        {isRegisterMode && password && !validatePassword(password).isValid && (
                          <p className="text-[11px] text-red-600 font-medium mt-1">
                            {validatePassword(password).error}
                          </p>
                        )}
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-all mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>{isRegisterMode ? 'Create Account & Send Verification Code' : 'Sign In'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                    </form>

                    {GOOGLE_CLIENT_ID ? (
                      <div className="mt-5 pt-4 border-t border-slate-200">
                        <div className="relative flex py-2 items-center justify-center">
                          <div className="flex-grow border-t border-slate-200"></div>
                          <span className="flex-shrink mx-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            {isRegisterMode ? 'or register with' : 'or continue with'}
                          </span>
                          <div className="flex-grow border-t border-slate-200"></div>
                        </div>
                        <div id="google-signin-btn-container" className="flex justify-center w-full min-h-[44px] mt-2"></div>
                      </div>
                    ) : (
                      <p role="status" className="mt-5 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
                        Google sign-in is currently unavailable. Please use email or try again later.
                      </p>
                    )}

                    {/* Mode Switch Link (Blueprint Screen 2 & 3) */}
                    <div className="text-center mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
                      {!isRegisterMode ? (
                        <p>
                          Don't have an account?{' '}
                          <button
                            type="button"
                            onClick={() => { setIsRegisterMode(true); setAuthError(''); setAuthSuccess(''); }}
                            className="font-bold text-blue-600 hover:text-blue-700 underline ml-1"
                          >
                            Register Now
                          </button>
                        </p>
                      ) : (
                        <p>
                          Already have an account?{' '}
                          <button
                            type="button"
                            onClick={() => { setIsRegisterMode(false); setAuthError(''); setAuthSuccess(''); }}
                            className="font-bold text-blue-600 hover:text-blue-700 underline ml-1"
                          >
                            Sign In
                          </button>
                        </p>
                      )}
                    </div>

                  </div>
                )}

              </div>
            </div>
          </div>
        )}

      </main>



      {/* Clean Modern Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="font-bold text-slate-700">
            HireSmart <span className="text-blue-600">AI</span>
          </div>
          <div className="text-slate-400 text-[11px]">
            © {new Date().getFullYear()} HireSmart AI. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white font-semibold text-xs shadow-xl animate-slide-up border border-slate-700">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-400" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
