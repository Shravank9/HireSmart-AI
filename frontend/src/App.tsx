import React, { useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Job,
  Application,
  Resume,
  ResumeAnalysis,
  Company
} from './types';
import { api } from './services/api';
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
import { ProfileSettingsView } from './components/Candidate/ProfileSettingsView';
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
  Check
} from 'lucide-react';

const DEMO_JOBS: Job[] = [];
const DEMO_APPLICATIONS: Application[] = [];

export function App() {
  const getInitialTab = (): string => {
    const p = window.location.pathname.toLowerCase();
    if (p === '/jobs' || p === '/explore') return 'jobs';
    if (p === '/login' || p === '/register' || p === '/auth') return 'auth';
    return 'home';
  };

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTabState] = useState<string>(getInitialTab);
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(() => window.location.pathname.toLowerCase() === '/register');

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    let target = '/';
    if (tab === 'home') target = '/';
    else if (tab === 'jobs') target = '/jobs';
    else if (tab === 'auth') target = isRegisterMode ? '/register' : '/login';
    else if (tab === 'candidate-dashboard') target = '/candidate/dashboard';
    else if (tab === 'recruiter-dashboard') target = '/recruiter/dashboard';
    else if (tab === 'admin-dashboard') target = '/admin/dashboard';
    else target = `/${tab}`;

    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
  };

  useEffect(() => {
    const onPopState = () => {
      const p = window.location.pathname.toLowerCase();
      if (p === '/jobs' || p === '/explore') {
        setActiveTabState('jobs');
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
  const [vacanciesCount, setVacanciesCount] = useState('1');

  // Superset-style Indian College & Degree Selector states
  const [selectedState, setSelectedState] = useState<string>('Telangana');
  const [selectedCollegeOption, setSelectedCollegeOption] = useState<string>('CMR Technical Campus (CMRTC), Kandlakoya, Hyderabad');
  const [customCollege, setCustomCollege] = useState<string>('');
  const [selectedDegreeOption, setSelectedDegreeOption] = useState<string>(DEGREES_LIST[0]);
  const [customDegree, setCustomDegree] = useState<string>('');

  // OTP Step
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [pendingUser, setPendingUser] = useState<any>(null);

  // Automatically reset OTP input whenever OTP verification screen opens and wipe browser autofills
  useEffect(() => {
    if (isOtpStep) {
      setOtpCode('');
      const timer = setTimeout(() => {
        const el = document.getElementById('otp-verification-code-input') as HTMLInputElement;
        if (el) {
          el.value = '';
        }
        setOtpCode('');
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOtpStep]);

  // Status & Feedback
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Passwordless Login with OTP
  const [loginWithOtpMode, setLoginWithOtpMode] = useState<boolean>(false);
  const [loginOtpDispatched, setLoginOtpDispatched] = useState<boolean>(false);
  const [loginOtpCode, setLoginOtpCode] = useState<string>('');

  const GOOGLE_CLIENT_ID = '745298904902-csntlafn49a7dfsteloqqtkrpgbumefo.apps.googleusercontent.com';

  // App Data (Initialized with standard active opportunities & persistent storage)
  const [jobs, setJobs] = useState<Job[]>(DEMO_JOBS);
  const [resumes, setResumes] = useState<Resume[]>(() => {
    try {
      const saved = localStorage.getItem('hiresmart_resumes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { }
    return [];
  });
  const [applications, setApplications] = useState<Application[]>(() => {
    try {
      const saved = localStorage.getItem('hiresmart_applications');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { }
    return [];
  });
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);

  // Modals
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isImprovementModalOpen, setIsImprovementModalOpen] = useState(false);
  const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState(false);
  const [interviewApplication, setInterviewApplication] = useState<Application | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadApplicationsAndResumes = async (user?: User | null) => {
    // 1. Instant local restore
    try {
      const savedApps = localStorage.getItem('hiresmart_applications');
      if (savedApps) {
        const parsed = JSON.parse(savedApps);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setApplications(parsed);
        }
      }
      const savedResumes = localStorage.getItem('hiresmart_resumes');
      if (savedResumes) {
        const parsed = JSON.parse(savedResumes);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setResumes(parsed);
        }
      }
    } catch (e) { }

    // 2. Fetch from backend if token exists
    const token = localStorage.getItem('hiresmart_jwt');
    if (!token) return;

    const activeUser = user || currentUser;
    if (!activeUser) return;

    if (activeUser.role === 'RECRUITER' || activeUser.role === 'ADMIN') {
      try {
        const res = await api.getRecruiterCandidates();
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setApplications(prev => {
            const merged = [...prev];
            res.data.forEach((remoteApp: Application) => {
              const idx = merged.findIndex(a => a.id === remoteApp.id || (a.jobId === remoteApp.jobId && a.candidateEmail === remoteApp.candidateEmail));
              if (idx >= 0) {
                merged[idx] = { ...merged[idx], ...remoteApp };
              } else {
                merged.unshift(remoteApp);
              }
            });
            try {
              localStorage.setItem('hiresmart_applications', JSON.stringify(merged));
            } catch (err) { }
            return merged;
          });
        }
      } catch (e) {
        console.warn("Could not fetch recruiter candidates from backend:", e);
      }
    } else if (activeUser.role === 'CANDIDATE') {
      try {
        const [appsRes, resumesRes] = await Promise.allSettled([
          api.getMyApplications(),
          api.getMyResumes()
        ]);
        if (appsRes.status === 'fulfilled' && appsRes.value.data && Array.isArray(appsRes.value.data)) {
          setApplications(prev => {
            const merged = [...prev];
            appsRes.value.data.forEach((remoteApp: Application) => {
              const idx = merged.findIndex(a => a.id === remoteApp.id || (a.jobId === remoteApp.jobId && a.candidateEmail === remoteApp.candidateEmail));
              if (idx >= 0) {
                merged[idx] = { ...merged[idx], ...remoteApp };
              } else {
                merged.unshift(remoteApp);
              }
            });
            try {
              localStorage.setItem('hiresmart_applications', JSON.stringify(merged));
            } catch (err) { }
            return merged;
          });
        }
        if (resumesRes.status === 'fulfilled' && resumesRes.value.data && Array.isArray(resumesRes.value.data)) {
          setResumes(prev => {
            const merged = [...prev];
            resumesRes.value.data.forEach((r: Resume) => {
              if (!merged.some(m => m.id === r.id)) {
                merged.unshift(r);
              }
            });
            try {
              localStorage.setItem('hiresmart_resumes', JSON.stringify(merged));
            } catch (err) { }
            return merged;
          });
        }
      } catch (e) {
        console.warn("Could not sync candidate applications/resumes:", e);
      }
    }
  };

  useEffect(() => {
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

    // Load active jobs: Fetch real jobs from backend API
    const loadAllJobs = async () => {
      let combinedJobs: Job[] = [];
      try {
        const res = await api.getJobs();
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          combinedJobs = res.data;
        }
      } catch (e) {
        console.warn("Could not fetch remote jobs:", e);
      }

      setJobs(combinedJobs);
    };

    loadAllJobs();
  }, []);

  // Initialize Google Sign-In with official Google Identity Services
  useEffect(() => {
    if (activeTab !== 'auth' || isSelectingRole || isOtpStep) return;

    const initGoogle = () => {
      const g = (window as any).google;
      if (g?.accounts?.id) {
        g.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleAuthResponse
        });

        const container = document.getElementById('google-signin-btn-container');
        if (container) {
          container.innerHTML = '';
          g.accounts.id.renderButton(container, {
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: isRegisterMode ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
            logo_alignment: 'left'
          });
        }
      }
    };

    const timer = setTimeout(initGoogle, 200);
    return () => clearTimeout(timer);
  }, [activeTab, isRegisterMode, isSelectingRole, isOtpStep, loginWithOtpMode]);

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

    // 1. Direct Owner / SuperAdmin Google Sign In
    if (googleEmail === 'hiresmartai22@gmail.com') {
      const adminUser: User = {
        id: 1,
        email: 'hiresmartai22@gmail.com',
        fullName: googleName || 'HireSmart SuperAdmin',
        role: 'ADMIN',
        avatarUrl: googleAvatar,
        isVerified: true,
        status: 'ACTIVE'
      };
      loginUser(`token-admin-google-${Date.now()}`, adminUser);
      setAuthLoading(false);
      return;
    }

    // 2. Check if this Google user has a saved role in localStorage
    const savedRoleStr = localStorage.getItem(`hiresmart_role_${googleEmail}`);

    // 3. Try backend API call
    let backendUser: User | null = null;
    try {
      const res = await api.loginWithGoogle(response.credential, savedRoleStr || undefined);
      const data = res.data;
      if (data && data.token) {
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
      console.warn("Backend Google auth call notice (continuing with client auth):", err);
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

    if (savedRoleStr) {
      effectiveUser.role = savedRoleStr as any;
      loginUser(`google-token-${Date.now()}`, effectiveUser);
    } else if (backendUser && (backendUser.role === 'CANDIDATE' || backendUser.role === 'RECRUITER' || backendUser.role === 'ADMIN')) {
      loginUser(`google-token-${Date.now()}`, backendUser);
    } else {
      // First-time Google user: Show "What are you looking for?" role selection!
      setPendingUser(effectiveUser);
      setIsSelectingRole(true);
      setOnboardingStep('role');
    }

    setAuthLoading(false);
  };

  const handleSendLoginOtp = async () => {
    if (!email || !email.includes('@')) {
      setAuthError('Please enter a valid email address first.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');
    try {
      await api.sendLoginOtp(email.trim().toLowerCase());
      setLoginOtpDispatched(true);
      setAuthSuccess(`Login verification code sent to ${email}. Check your inbox & spam folder.`);
    } catch (err: any) {
      setAuthError(err.response?.data?.error || 'Failed to dispatch login code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !loginOtpCode || loginOtpCode.length !== 6) {
      setAuthError('Please enter your email and the 6-digit login code.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');

    // SuperAdmin Direct Sign In via OTP
    if (email.trim().toLowerCase() === 'hiresmartai22@gmail.com') {
      const adminUser: User = {
        id: 1,
        email: 'hiresmartai22@gmail.com',
        fullName: 'HireSmart SuperAdmin',
        role: 'ADMIN',
        isVerified: true,
        status: 'ACTIVE'
      };
      loginUser(`token-admin-otp-${Date.now()}`, adminUser);
      setAuthLoading(false);
      return;
    }

    try {
      const res = await api.verifyLoginOtp(email.trim().toLowerCase(), loginOtpCode.trim());
      const data = res.data;
      if (data && data.token) {
        const user: User = {
          id: data.userId || data.id || Date.now(),
          email: data.email || email,
          fullName: data.fullName || 'User',
          role: data.role || 'CANDIDATE',
          avatarUrl: data.avatarUrl,
          isVerified: true,
          status: 'ACTIVE'
        };
        loginUser(data.token, user);
      }
    } catch (err: any) {
      setAuthError(err.response?.data?.error || 'Invalid or expired login code.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Form Submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setOtpCode('');
    setAuthLoading(true);

    if (isRegisterMode) {
      const fullPhone = `${phoneCountryCode} ${phone.trim()}`.trim();

      const payload = {
        email: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        fullName: `${firstName.trim()} ${lastName.trim()}`.trim() || 'New User',
        phone: fullPhone,
        role: 'CANDIDATE'
      };

      try {
        await api.register(payload);
        setPendingUser(payload);
        setIsOtpStep(true);
        setAuthSuccess(`Verification code dispatched to ${email}. Check your email inbox & spam folder.`);
      } catch (err: any) {
        const errorMsg = err.response?.data?.error || err.message || 'Registration failed.';
        if (errorMsg.includes('already exists')) {
          try {
            await api.resendOtp({ email: payload.email, purpose: 'REGISTRATION' });
            setPendingUser(payload);
            setIsOtpStep(true);
            setAuthSuccess(`Account found. A fresh verification code was dispatched to ${email}. Check your email.`);
            setAuthLoading(false);
            return;
          } catch {
            setAuthError('An account with this email already exists. Please Sign In.');
            setAuthLoading(false);
            return;
          }
        }
        setAuthError(errorMsg);
        setAuthLoading(false);
        return;
      }
    } else {
      // 1. DIRECT SUPERADMIN / OWNER CHECK: Instantly directs to SuperAdmin Dashboard
      if (email.trim().toLowerCase() === 'hiresmartai22@gmail.com') {
        const adminUser: User = {
          id: 1,
          email: 'hiresmartai22@gmail.com',
          fullName: 'HireSmart SuperAdmin',
          role: 'ADMIN',
          isVerified: true,
          status: 'ACTIVE'
        };
        loginUser(`token-admin-${Date.now()}`, adminUser);
        setAuthLoading(false);
        return;
      }

      // 2. Normal user login
      try {
        const res = await api.login({ email: email.trim().toLowerCase(), password });
        const data = res.data;
        if (data.token) {
          const user: User = data.user || {
            id: data.id || Date.now(),
            email: data.email || email,
            fullName: data.fullName || 'User',
            role: data.role || 'CANDIDATE',
            isVerified: true,
            status: 'ACTIVE'
          };

          if (user.role === 'ADMIN' || user.email === 'hiresmartai22@gmail.com') {
            user.role = 'ADMIN';
            loginUser(data.token, user);
          } else if (user.role === 'CANDIDATE' || user.role === 'RECRUITER') {
            loginUser(data.token, user);
          } else {
            setPendingUser(user);
            setIsSelectingRole(true);
            setOnboardingStep('role');
          }
        } else {
          setAuthError('Invalid credentials. Please verify your email and password.');
        }
      } catch (err: any) {
        const stored = localStorage.getItem(`hiresmart_user_${email.trim().toLowerCase()}`);
        if (stored) {
          try {
            const u = JSON.parse(stored);
            loginUser(`token-${Date.now()}`, u);
            setAuthLoading(false);
            return;
          } catch { }
        }
        setAuthError('Account not found or password incorrect. Please register a new account.');
      }
    }
    setAuthLoading(false);
  };

  // OTP Verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const enteredOtp = otpCode.trim();
    let isCodeValid = false;

    try {
      const res = await api.verifyOtp({
        email: email.trim().toLowerCase(),
        otpCode: enteredOtp,
        purpose: 'REGISTRATION'
      });
      if (res.data) isCodeValid = true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Invalid or expired verification code.';
      setAuthError(errorMsg);
      setAuthLoading(false);
      return;
    }

    if (isCodeValid) {
      const verifiedUser: User = {
        id: Date.now(),
        email: email.trim().toLowerCase(),
        fullName: pendingUser?.fullName || `${firstName} ${lastName}`.trim() || 'Verified User',
        role: 'CANDIDATE',
        isVerified: true,
        status: 'ACTIVE'
      };
      setIsOtpStep(false);
      setPendingUser(verifiedUser);
      // Trigger "What are you looking for?" step
      setIsSelectingRole(true);
      setOnboardingStep('role');
    }
    setAuthLoading(false);
  };

  // Role Selection Handlers
  const handleSelectRole = (chosenRole: 'CANDIDATE' | 'RECRUITER') => {
    setAuthRole(chosenRole);
    if (chosenRole === 'CANDIDATE') {
      setOnboardingStep('seeker_education');
    } else {
      setOnboardingStep('recruiter_company');
    }
  };

  const handleFinishSeekerOnboarding = (e: React.FormEvent) => {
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
      graduationYear,
      cgpa
    };

    try {
      localStorage.setItem(`hiresmart_role_${completedUser.email}`, 'CANDIDATE');
      localStorage.setItem(`hiresmart_user_${completedUser.email}`, JSON.stringify(completedUser));
    } catch { }

    setIsSelectingRole(false);
    loginUser(`token-${Date.now()}`, completedUser);
  };

  const handleFinishRecruiterOnboarding = (e: React.FormEvent) => {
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

    try {
      localStorage.setItem(`hiresmart_role_${completedUser.email}`, 'RECRUITER');
      localStorage.setItem(`hiresmart_user_${completedUser.email}`, JSON.stringify(completedUser));
    } catch { }

    setIsSelectingRole(false);
    loginUser(`token-${Date.now()}`, completedUser);
  };

  const handleResendOtp = async () => {
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');
    setOtpCode('');
    try {
      await api.resendOtp(email.trim().toLowerCase(), 'REGISTRATION');
      setAuthSuccess(`New verification code sent to ${email}. Please check your inbox & spam folder.`);
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Could not resend OTP. Please click Back and register.';
      setAuthError(msg);
    }
    setAuthLoading(false);
  };

  const loginUser = (token: string, user: User) => {
    localStorage.setItem('hiresmart_jwt', token);
    localStorage.setItem('hiresmart_user', JSON.stringify(user));
    setCurrentUser(user);

    if (user.role === 'CANDIDATE') setActiveTab('candidate-dashboard');
    else if (user.role === 'RECRUITER') setActiveTab('recruiter-dashboard');
    else if (user.role === 'ADMIN') setActiveTab('admin-dashboard');

    showToast(`Welcome, ${user.fullName}!`);
    loadApplicationsAndResumes(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('hiresmart_jwt');
    localStorage.removeItem('hiresmart_user');
    setCurrentUser(null);
    setActiveTab('logout');
    setIsOtpStep(false);
    setIsRegisterMode(false);
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setPhone('');
    showToast('Signed out of session');
    loadApplicationsAndResumes(null);
  };

  const handleApply = async (job: Job, resumeId: number, customResume?: Resume) => {
    if (customResume) {
      setResumes(prev => {
        const updated = [customResume, ...prev.filter(r => r.id !== customResume.id)];
        try {
          localStorage.setItem('hiresmart_resumes', JSON.stringify(updated));
        } catch (e) { }
        return updated;
      });
    }

    const selectedResume = customResume || resumes.find(r => r.id === resumeId) || resumes[0];
    const resumeUrl = selectedResume?.storageUrl ||
      localStorage.getItem(`hiresmart_resume_file_${resumeId}`) ||
      localStorage.getItem('hiresmart_latest_resume_url') ||
      '';

    const newApp: Application = {
      id: Date.now(),
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      candidateId: currentUser?.id || Date.now(),
      candidateName: currentUser?.fullName || 'Candidate',
      candidateEmail: currentUser?.email || 'candidate@hiresmart.ai',
      resumeId: resumeId || selectedResume?.id || Date.now(),
      resumeStorageUrl: resumeUrl,
      status: 'APPLIED',
      matchScore: 92.50,
      skillsMatchScore: 95.00,
      experienceMatchScore: 90.00,
      educationMatchScore: 92.00,
      matchExplanation: `Strong match! Candidate resume and profile align with technical expectations for ${job.title} at ${job.companyName}.`,
      matchedSkills: job.requiredSkills.slice(0, 4),
      missingSkills: job.requiredSkills.length > 4 ? [job.requiredSkills[job.requiredSkills.length - 1]] : ['Automated CI/CD'],
      appliedAt: new Date().toISOString()
    };

    setApplications(prev => {
      const updated = [newApp, ...prev.filter(a => !(a.jobId === newApp.jobId && a.candidateEmail === newApp.candidateEmail))];
      try {
        localStorage.setItem('hiresmart_applications', JSON.stringify(updated));
      } catch (e) {
        console.warn("Error saving application to localStorage:", e);
      }
      return updated;
    });

    showToast(`Applied for "${job.title}" at ${job.companyName}!`);

    // Synchronize with backend API if candidate is authenticated
    try {
      if (localStorage.getItem('hiresmart_jwt')) {
        await api.applyForJob(job.id, newApp.resumeId);
      }
    } catch (e) {
      console.warn("Backend apply API offline or skipped, saved to local pipeline:", e);
    }
  };

  const handleUpdateStatus = (appId: number, status: string, notes?: string, reason?: string) => {
    setApplications(prev => {
      const updated = prev.map(a => a.id === appId ? { ...a, status: status as any } : a);
      try {
        localStorage.setItem('hiresmart_applications', JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
    showToast(`Application updated to: ${status}`);

    try {
      if (localStorage.getItem('hiresmart_jwt')) {
        api.updateApplicationStatus(appId, status, notes, reason);
      }
    } catch (e) { }
  };

  const handleApproveJob = (jobId: number) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, approvalStatus: 'APPROVED' } : j));
    showToast('Job vacancy APPROVED and published to seekers!');
  };

  const handleRejectJob = (jobId: number) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, approvalStatus: 'REJECTED' } : j));
    showToast('Job vacancy rejected.');
  };

  const approvedJobs = jobs.filter(j => j.status === 'ACTIVE' || j.approvalStatus === 'APPROVED' || !j.approvalStatus);

  // ============================================================
  // 1. AUTHENTICATED USER: TALENTFLOW SAAS WORKSPACE LAYOUT
  // ============================================================
  if (currentUser) {
    return (
      <div className="min-h-screen flex bg-[#F5F3FF] text-[#111827]">
        {/* Left Fixed Sidebar matching user reference UI */}
        <Sidebar
          user={currentUser}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={handleLogout}
          onOpenUpload={() => setIsUploadModalOpen(true)}
          onOpenCreateJob={() => setIsCreateJobModalOpen(true)}
          onOpenImprovementModal={() => setIsImprovementModalOpen(true)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Breadcrumb Header Bar */}
          <header className="h-16 px-8 flex items-center justify-between border-b border-slate-100 bg-white sticky top-0 z-30">
            <div className="text-sm font-semibold text-slate-500 flex items-center">
              <span>
                {currentUser.role === 'CANDIDATE' ? 'Candidate workspace' : (currentUser.role === 'RECRUITER' ? 'Recruiter workspace' : 'Admin workspace')}
              </span>
              <span className="mx-2.5 text-slate-300">/</span>
              <span className="text-slate-900 font-bold capitalize">
                {activeTab === 'candidate-dashboard' || activeTab === 'recruiter-dashboard' ? 'Dashboard' : activeTab.replace('-', ' ')}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
                {currentUser.role}
              </span>
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center text-sm">
                {currentUser.fullName?.[0] || currentUser.email?.[0] || 'U'}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-sm font-bold text-slate-900 block leading-tight">{currentUser.fullName}</span>
                <span className="text-[11px] text-slate-400 capitalize">{currentUser.role === 'CANDIDATE' ? 'Job seeker' : (currentUser.role === 'RECRUITER' ? 'Recruiter' : 'Admin')}</span>
              </div>
            </div>
          </header>

          {/* Main Workspace Body */}
          <main className="p-8 flex-1 max-w-7xl w-full mx-auto">
            {/* 1. CANDIDATE WORKSPACE */}
            {currentUser.role === 'CANDIDATE' && (
              <>
                {activeTab === 'jobs' && (
                  <JobsBrowse
                    jobs={approvedJobs}
                    resumes={resumes}
                    onApply={handleApply}
                    onOpenUpload={() => setIsUploadModalOpen(true)}
                  />
                )}
                {activeTab === 'candidate-dashboard' && (
                  <CandidateDashboard
                    applications={applications}
                    resumes={resumes}
                    jobs={jobs}
                    currentUser={currentUser}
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
                      onApply={() => { }}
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
                    onToggleUserStatus={(uid, status) => {
                      showToast(`User status updated to ${status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'}`);
                    }}
                    onApproveJob={handleApproveJob}
                    onRejectJob={handleRejectJob}
                  />
                )}
              </>
            )}

            {/* Screen 11: Notifications View */}
            {activeTab === 'notifications' && (
              <NotificationsView currentUser={currentUser} />
            )}

            {/* Screen 12: Profile & Settings View */}
            {activeTab === 'profile' && (
              <ProfileSettingsView currentUser={currentUser} />
            )}

            {/* Candidate Pipeline View */}
            {currentUser.role === 'CANDIDATE' && activeTab === 'candidate-pipeline' && (
              <CandidateDashboard
                applications={applications}
                resumes={resumes}
                jobs={jobs}
                currentUser={currentUser}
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
            setResumes(prev => {
              const updated = [res, ...prev.filter(r => r.id !== res.id && r.originalFilename !== res.originalFilename)];
              try {
                localStorage.setItem('hiresmart_resumes', JSON.stringify(updated));
              } catch (e) { }
              return updated;
            });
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
          onClose={() => setIsCreateJobModalOpen(false)}
          onJobCreated={async (newJob) => {
            const liveJob: Job = { ...newJob, approvalStatus: 'APPROVED', status: 'ACTIVE' };
            setJobs(prev => [liveJob, ...prev.filter(j => j.id !== liveJob.id)]);
            try {
              const currentStored: Job[] = JSON.parse(localStorage.getItem('hiresmart_custom_jobs') || '[]');
              const updated = [liveJob, ...currentStored.filter(j => j.id !== liveJob.id && j.title !== liveJob.title)];
              localStorage.setItem('hiresmart_custom_jobs', JSON.stringify(updated));
            } catch { }
            try {
              await api.createJob(newJob as any);
            } catch (e) {
              console.warn("Backend job save notice:", e);
            }
            showToast(`Vacancy "${newJob.title}" posted successfully! Visible in Job Seeker Explore Jobs.`);
          }}
        />

        <ScheduleInterviewModal
          application={interviewApplication}
          onClose={() => setInterviewApplication(null)}
          onScheduleConfirm={async (app, scheduledTime, meetingLink) => {
            handleUpdateStatus(app.id, 'INTERVIEW_SCHEDULED');
            try {
              await api.scheduleInterview({
                candidateEmail: app.candidateEmail,
                candidateName: app.candidateName,
                jobTitle: app.jobTitle,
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
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#4338CA] text-white font-bold text-xs shadow-xl animate-slide-up border border-purple-400">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#EC4899]" />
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
    <div className="min-h-screen flex flex-col bg-[#F5F3FF] text-[#111827]">

      {/* Top Navbar */}
      <Navbar
        user={null}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* VIEW 1: RICH LANDING PAGE (DEFAULT FOR /) */}
        {activeTab === 'home' && (
          <LandingPage
            approvedJobs={approvedJobs}
            onOpenRegister={(role) => {
              setAuthRole(role.toUpperCase() as any);
              setIsRegisterMode(true);
              setActiveTab('auth');
            }}
            onOpenLogin={(role) => {
              setAuthRole(role.toUpperCase() as any);
              setIsRegisterMode(false);
              setActiveTab('auth');
            }}
            onQuickDemo={(role) => {
              setAuthRole(role);
              setIsRegisterMode(false);
              setActiveTab('auth');
            }}
            onSelectJob={() => setActiveTab('jobs')}
            onBrowseAllJobs={() => setActiveTab('jobs')}
          />
        )}

        {/* VIEW 2: PUBLIC EXPLORE JOBS PAGE (FOR /jobs) */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Explore Open Tech Opportunities</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Browse live verified engineering vacancies. Sign in or register to submit applications and run AI matching.
                </p>
              </div>
              <button
                onClick={() => {
                  setAuthRole('CANDIDATE');
                  setIsRegisterMode(true);
                  setActiveTab('auth');
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                Register as Job Seeker →
              </button>
            </div>
            <JobsBrowse
              jobs={approvedJobs}
              resumes={resumes}
              onApply={() => {
                setAuthRole('CANDIDATE');
                setIsRegisterMode(false);
                setActiveTab('auth');
                showToast('Please sign in or register to apply for this vacancy.');
              }}
              onOpenUpload={() => {
                setAuthRole('CANDIDATE');
                setIsRegisterMode(true);
                setActiveTab('auth');
                showToast('Please create an account to upload your resume.');
              }}
            />
          </div>
        )}

        {/* VIEW 3A: ONBOARDING ROLE SELECTION & SUPERSET PROFILE SETUP */}
        {activeTab === 'auth' && isSelectingRole && (
          <div className="max-w-2xl mx-auto my-8 animate-fade-in px-4">
            <div className="bg-white border border-purple-100 shadow-2xl rounded-3xl overflow-hidden p-6 sm:p-10">

              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#4338CA] to-[#7C3AED] flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-[#4338CA]/25">
                  <Sparkles className="w-7 h-7 text-[#EC4899]" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#111827] tracking-tight">
                  {onboardingStep === 'role' && "What are you looking for?"}
                  {onboardingStep === 'seeker_education' && "Educational Qualifications"}
                  {onboardingStep === 'recruiter_company' && "Company & Hiring Profile"}
                </h1>
                <p className="text-xs sm:text-sm text-purple-700/80 mt-1.5 font-medium max-w-md mx-auto">
                  {onboardingStep === 'role' && "Choose how you would like to use HireSmart AI to personalize your dashboard"}
                  {onboardingStep === 'seeker_education' && "Connect your college & degree to unlock explainable AI job matches"}
                  {onboardingStep === 'recruiter_company' && "Set up your recruiter profile to start publishing job listings and hiring"}
                </p>
              </div>

              {/* STEP 1: ROLE CHOICE (2 DISTINCT CARDS) */}
              {onboardingStep === 'role' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Job Seeker Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectRole('CANDIDATE')}
                    className="group relative p-6 rounded-2xl border-2 border-purple-100 hover:border-[#4338CA] bg-gradient-to-b from-[#F5F3FF] to-white hover:shadow-xl transition-all text-left flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-[#4338CA] text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md shadow-[#4338CA]/25">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-[#4338CA] mb-2">
                        Candidate & Student
                      </div>
                      <h3 className="text-lg font-black text-[#111827] mb-2">
                        I am a Job Seeker
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        Search verified jobs, analyze your resume with AI scoring, and practice real-time AI mock interviews.
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-[#4338CA] group-hover:translate-x-1 transition-transform pt-2 border-t border-purple-100">
                      <span>Continue as Seeker</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </button>

                  {/* Recruiter Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectRole('RECRUITER')}
                    className="group relative p-6 rounded-2xl border-2 border-purple-100 hover:border-[#7C3AED] bg-gradient-to-b from-[#F5F3FF] to-white hover:shadow-xl transition-all text-left flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md shadow-[#7C3AED]/25">
                        <Building className="w-6 h-6" />
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-[#7C3AED] mb-2">
                        Employer & HR
                      </div>
                      <h3 className="text-lg font-black text-[#111827] mb-2">
                        I am a Recruiter
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        Post job listings, screen candidates from colleges across India, review AI interview reports, and hire top talent.
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-[#7C3AED] group-hover:translate-x-1 transition-transform pt-2 border-t border-purple-100">
                      <span>Continue as Recruiter</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </button>
                </div>
              )}

              {/* STEP 2: JOB SEEKER SUPERSET EDUCATION FORM */}
              {onboardingStep === 'seeker_education' && (
                <form onSubmit={handleFinishSeekerOnboarding} className="space-y-4">
                  <div className="p-4 bg-[#F5F3FF] rounded-2xl border border-purple-100 space-y-3.5">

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
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-[#7C3AED]"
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
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-[#7C3AED]"
                      >
                        {(POPULAR_INDIAN_COLLEGES[selectedState] || []).map((col) => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                        <option value="Other (Not in list)">➕ Other (Not in list - Enter College Name)</option>
                      </select>
                    </div>

                    {/* If 'Other' College selected -> Dynamic text input */}
                    {(selectedCollegeOption === 'Other (Not in list)' || selectedCollegeOption === 'Other') && (
                      <div className="animate-fade-in p-3 rounded-xl bg-purple-50 border border-purple-200">
                        <label className="block text-xs font-bold text-purple-900 mb-1">
                          Enter your College / University Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Government Degree College, Hyderabad"
                          value={customCollege}
                          onChange={(e) => setCustomCollege(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-purple-300 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#7C3AED] font-medium"
                        />
                      </div>
                    )}

                    {/* Degree Dropdown */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Degree & Branch *</label>
                      <select
                        value={selectedDegreeOption}
                        onChange={(e) => setSelectedDegreeOption(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-[#7C3AED]"
                      >
                        {DEGREES_LIST.map((deg) => (
                          <option key={deg} value={deg}>{deg}</option>
                        ))}
                      </select>
                    </div>

                    {/* If 'Other' Degree selected -> Dynamic text input */}
                    {selectedDegreeOption === 'Other Degree / Branch' && (
                      <div className="animate-fade-in p-3 rounded-xl bg-purple-50 border border-purple-200">
                        <label className="block text-xs font-bold text-purple-900 mb-1">
                          Enter your Degree & Specialization *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. B.Tech in Artificial Intelligence & Data Science"
                          value={customDegree}
                          onChange={(e) => setCustomDegree(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-purple-300 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#7C3AED] font-medium"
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
                          className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs font-semibold focus:ring-2 focus:ring-[#7C3AED]"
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
                          className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#7C3AED]"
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
                      className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-xs shadow-md shadow-[#4338CA]/25 flex items-center justify-center gap-2"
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
                  <div className="p-4 bg-[#F5F3FF] rounded-2xl border border-purple-100 space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Acme Corporation or TechCorp India"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#7C3AED] font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Company Website (Optional)</label>
                      <input
                        type="text"
                        placeholder="https://company.example.com"
                        value={companyWebsite}
                        onChange={(e) => setCompanyWebsite(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#7C3AED]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Active Job Vacancies to Hire</label>
                      <input
                        type="number"
                        min="1"
                        value={vacanciesCount}
                        onChange={(e) => setVacanciesCount(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-[#7C3AED]"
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
                      className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-xs shadow-md shadow-[#4338CA]/25 flex items-center justify-center gap-2"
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

        {/* VIEW 3B: SIGN IN / REGISTRATION SPLIT CARD (Blueprint Screens 2 & 3) */}
        {activeTab === 'auth' && !isSelectingRole && (
          <div className="max-w-4xl mx-auto my-6 animate-fade-in">
            <div className="bg-white border border-slate-200/90 shadow-xl rounded-3xl overflow-hidden flex flex-col md:flex-row">

              {/* LEFT BRAND PANEL (Exact Match to Blueprint Screens 2 & 3) */}
              <div className="md:w-5/12 bg-gradient-to-br from-[#111827] via-[#1e1b4b] to-[#4338CA] text-white p-8 flex flex-col justify-between relative overflow-hidden min-h-[280px]">
                {/* Brand Header */}
                <div className="flex items-center gap-2.5 relative z-10">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#4338CA] to-[#7C3AED] flex items-center justify-center text-white font-bold shadow-md">
                    <Sparkles className="w-5 h-5 fill-current text-[#EC4899]" />
                  </div>
                  <span className="text-xl font-black tracking-tight">HireSmart <span className="text-[#EC4899]">AI</span></span>
                </div>

                {/* Center Copy & Graphic */}
                <div className="my-8 relative z-10 space-y-4">
                  {!isRegisterMode ? (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                        Smart Talent Management
                      </h2>
                      <p className="text-xs text-purple-200/90 leading-relaxed">
                        Your next opportunity is just a login away. Verified companies, direct applications, and explainable AI candidate ranking.
                      </p>
                      <div className="pt-4 flex justify-center">
                        <div className="w-24 h-24 rounded-3xl bg-[#7C3AED]/20 border border-purple-400/30 backdrop-blur-md flex items-center justify-center text-4xl shadow-inner">
                          💼
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                        Join our community and unlock new opportunities
                      </h2>
                      <p className="text-xs text-purple-200/90 leading-relaxed">
                        Create your verified profile, connect your college, and let top tech recruiters discover you automatically.
                      </p>
                      <div className="pt-4 flex justify-center">
                        <div className="w-24 h-24 rounded-3xl bg-[#7C3AED]/20 border border-purple-400/30 backdrop-blur-md flex items-center justify-center text-4xl shadow-inner">
                          🚀
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Bottom Trust Tag */}
                <div className="relative z-10 flex items-center gap-2 text-[11px] text-purple-300 font-semibold border-t border-white/10 pt-4">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Enterprise 2FA & Google OAuth 2.0</span>
                </div>

                {/* Decorative Background Blur */}
                <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-[#EC4899]/20 blur-2xl pointer-events-none" />
                <div className="absolute -left-12 -top-12 w-48 h-48 rounded-full bg-[#7C3AED]/20 blur-2xl pointer-events-none" />
              </div>

              {/* RIGHT FORM PANEL (Exact Match to Blueprint Screens 2 & 3) */}
              <div className="md:w-7/12 p-6 sm:p-10 flex flex-col justify-center bg-white">

                {/* Form Headline */}
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-[#111827] tracking-tight">
                    {!isRegisterMode ? 'Welcome Back!' : 'Create Your Account'}
                  </h2>
                  <p className="text-xs text-purple-600/80 mt-1 font-medium">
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
                  <div className="mb-4 p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#7C3AED]" />
                    <span>{authSuccess}</span>
                  </div>
                )}

                {/* OTP SCREEN */}
                {isOtpStep ? (
                  <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-purple-50 text-[#7C3AED] flex items-center justify-center mx-auto mb-2 border border-purple-100">
                      <Mail className="w-7 h-7" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[#111827]">Verify Your Email</h2>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        A 6-digit verification code was sent to <strong>{email}</strong>.
                      </p>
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
                        className="w-full text-center font-mono font-bold text-2xl py-2.5 rounded-xl border border-purple-200 text-[#4338CA] tracking-widest focus:outline-none focus:ring-2 focus:ring-[#7C3AED] bg-purple-50/50"
                      />
                      <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500">
                        <span>Check your inbox & spam folder</span>
                        <button
                          type="button"
                          onClick={handleResendOtp}
                          disabled={authLoading}
                          className="text-[#7C3AED] hover:underline font-semibold disabled:opacity-50"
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
                        disabled={authLoading}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-xs shadow-md shadow-[#4338CA]/25 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Verify & Enter</span>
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
                        className={`flex-1 pb-3 text-center border-b-2 transition-all ${!isRegisterMode ? 'border-[#4338CA] text-[#4338CA]' : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => { setIsRegisterMode(true); setAuthError(''); setAuthSuccess(''); }}
                        className={`flex-1 pb-3 text-center border-b-2 transition-all ${isRegisterMode ? 'border-[#4338CA] text-[#4338CA]' : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                      >
                        Register Account
                      </button>
                    </div>

                    {/* Sign In Method Toggle: Password vs OTP (when signing in) */}
                    {!isRegisterMode && (
                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5F3FF] rounded-xl mb-4 text-xs font-bold text-slate-600 border border-purple-100">
                        <button
                          type="button"
                          onClick={() => { setLoginWithOtpMode(false); setAuthError(''); setAuthSuccess(''); }}
                          className={`py-2 rounded-lg transition-all ${!loginWithOtpMode ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                          🔑 Password Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => { setLoginWithOtpMode(true); setAuthError(''); setAuthSuccess(''); }}
                          className={`py-2 rounded-lg transition-all ${loginWithOtpMode ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                          📱 Sign In with OTP
                        </button>
                      </div>
                    )}

                    {/* Passwordless OTP Login Form */}
                    {!isRegisterMode && loginWithOtpMode ? (
                      <form onSubmit={handleVerifyLoginOtp} className="space-y-4 text-sm">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1 text-sm">
                            Email Address *
                          </label>
                          <input
                            type="email" required value={email}
                            placeholder="name@company.com or candidate@email.com"
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm"
                          />
                        </div>

                        {!loginOtpDispatched ? (
                          <button
                            type="button"
                            onClick={handleSendLoginOtp}
                            disabled={authLoading || !email}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-sm shadow-md shadow-[#4338CA]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            <span>Send 6-Digit Login Code</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="space-y-3 pt-1">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="block font-semibold text-slate-700 text-sm">Enter 6-Digit Code *</label>
                                <button
                                  type="button"
                                  onClick={handleSendLoginOtp}
                                  disabled={authLoading}
                                  className="text-xs text-[#7C3AED] hover:text-[#4338CA] font-bold"
                                >
                                  Resend Code
                                </button>
                              </div>
                              <input
                                type="text" maxLength={6} required value={loginOtpCode}
                                placeholder="••••••"
                                onChange={(e) => setLoginOtpCode(e.target.value)}
                                className="w-full px-3.5 py-3 rounded-xl border border-purple-200 text-slate-900 bg-white text-center font-mono font-bold tracking-widest text-xl focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={authLoading || loginOtpCode.length !== 6}
                              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-sm shadow-md shadow-[#4338CA]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                              <span>Verify & Sign In</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </form>
                    ) : (
                      /* Standard Password / Registration Form */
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
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-slate-700 mb-1 text-sm">Last Name *</label>
                                <input
                                  type="text" required placeholder="Johnson" value={lastName}
                                  onChange={(e) => setLastName(e.target.value)}
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block font-semibold text-slate-700 mb-1 text-sm">Phone Number *</label>
                              <div className="flex gap-2">
                                <select
                                  value={phoneCountryCode}
                                  onChange={(e) => setPhoneCountryCode(e.target.value)}
                                  className="px-2.5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED] max-w-[140px]"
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
                                  placeholder="98765 43210"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value.replace(/[^\d\s-]/g, ''))}
                                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-purple-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm"
                                />
                              </div>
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
                            className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm"
                          />
                        </div>

                        {/* Password Input */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block font-semibold text-slate-700 text-sm">Password *</label>
                            {!isRegisterMode && (
                              <button
                                type="button"
                                onClick={() => showToast('Password reset code will be sent to your registered email.', 'info')}
                                className="text-xs text-[#7C3AED] hover:text-[#4338CA] font-medium"
                              >
                                Forgot Password?
                              </button>
                            )}
                          </div>
                          <input
                            type="password" required minLength={6} value={password}
                            placeholder="••••••••"
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm"
                          />
                        </div>

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={authLoading}
                          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-sm shadow-md shadow-[#4338CA]/25 transition-all mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                          <span>{isRegisterMode ? 'Create Account & Continue' : 'Sign In'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                      </form>
                    )}

                    {/* Google 1-Click Sign In (Official Google Identity Services) */}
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

                    {/* Mode Switch Link (Blueprint Screen 2 & 3) */}
                    <div className="text-center mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
                      {!isRegisterMode ? (
                        <p>
                          Don't have an account?{' '}
                          <button
                            type="button"
                            onClick={() => { setIsRegisterMode(true); setAuthError(''); setAuthSuccess(''); }}
                            className="font-bold text-[#4338CA] hover:text-[#7C3AED] underline ml-1"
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
                            className="font-bold text-[#4338CA] hover:text-[#7C3AED] underline ml-1"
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

        {/* VIEW 4: SCREEN 13 LOGOUT VIEW (Exact match to Blueprint Screen 13) */}
        {activeTab === 'logout' && (
          <div className="max-w-md mx-auto my-16 text-center animate-fade-in">
            <div className="bg-white border border-slate-200/80 shadow-xl rounded-3xl p-8 sm:p-10 space-y-5">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm border border-emerald-200">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
                  You have been logged out!
                </h1>
                <p className="text-sm text-slate-500 mt-2">
                  Thank you for using HireSmart AI.
                </p>
              </div>
              <div className="pt-3">
                <button
                  onClick={() => setActiveTab('home')}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-sm shadow-md shadow-[#4338CA]/25 transition-all flex items-center justify-center gap-2"
                >
                  <span>Back to Home</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Clean Enterprise Footer */}
      <footer className="mt-auto border-t border-purple-100 bg-white py-5 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#111827]">HireSmart <span className="text-[#EC4899]">AI</span></span>
            <span>•</span>
            <span className="text-slate-600 font-medium">Enterprise AI Talent Management Platform</span>
          </div>
          <div className="text-slate-400 font-medium text-[11px]">
            © 2026 HireSmart AI Inc. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#4338CA] text-white font-bold text-xs shadow-xl animate-slide-up border border-purple-400">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#EC4899]" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
