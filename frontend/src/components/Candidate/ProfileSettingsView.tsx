import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  MapPin, 
  Shield, 
  Settings, 
  Edit3, 
  CheckCircle2, 
  GraduationCap, 
  Building, 
  Key,
  Code,
  FolderGit2,
  Briefcase,
  Award,
  Trophy,
  ExternalLink,
  Plus,
  Trash2,
  X,
  FileCheck,
  Loader2
} from 'lucide-react';
import { CandidateProfileUpdate, User } from '../../types';
import { validatePhoneNumber, validatePersonName } from '../../utils/validators';
import { api } from '../../services/api';

interface ProjectItem {
  id: string;
  title: string;
  tech: string;
  description: string;
  githubUrl?: string;
  liveUrl?: string;
}

interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  duration: string;
  location: string;
  description: string;
}

interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
}

interface AchievementItem {
  id: string;
  title: string;
  year: string;
  description: string;
}

interface ProfileSettingsViewProps {
  currentUser: User | null;
  onProfileUpdated: (fullName: string) => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({ currentUser, onProfileUpdated }) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'settings' | 'security'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState('India');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [educationYear, setEducationYear] = useState('');
  const [educationCgpa, setEducationCgpa] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [preferredJobRoles, setPreferredJobRoles] = useState<string[]>([]);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [expectedSalary, setExpectedSalary] = useState('');
  const [careerInterests, setCareerInterests] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  // Profile Skills, Projects, Experiences, Certificates, Achievements (Clean Production Defaults)
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState('');

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);

  // Modal / Form toggle states
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProj, setNewProj] = useState({ title: '', tech: '', description: '', githubUrl: '', liveUrl: '' });

  const [showAddExp, setShowAddExp] = useState(false);
  const [newExp, setNewExp] = useState({ role: '', company: '', duration: '', location: '', description: '' });

  const [showAddCert, setShowAddCert] = useState(false);
  const [newCert, setNewCert] = useState({ name: '', issuer: '', issueDate: '', credentialUrl: '' });

  const [showAddAch, setShowAddAch] = useState(false);
  const [newAch, setNewAch] = useState({ title: '', year: '', description: '' });

  useEffect(() => {
    if (!currentUser) {
      setIsProfileLoading(false);
      return;
    }

    let isActive = true;
    setIsProfileLoading(true);
    setProfileError('');
    api.getCandidateProfile()
      .then(({ data }) => {
        if (!isActive) return;
        setFullName(data.fullName || currentUser.fullName);
        setPhone(data.phone || '');
        setLocation(data.location || '');
        setTitle(data.title || '');
        setBio(data.bio || '');
        const education = data.education[0];
        setCollege(education?.institution || '');
        setDegree(education?.degree || '');
        setEducationYear(education?.graduationYear || '');
        setEducationCgpa(education?.cgpa || '');
        setSkills(data.skills);
        setProjects(data.projects);
        setExperiences(data.experiences);
        setCertificates(data.certifications);
        setAchievements(data.achievements);
        setPreferredJobRoles(data.preferredJobRoles);
        setPreferredLocations(data.preferredLocations);
        setExpectedSalary(data.expectedSalary?.toString() || '');
        setCareerInterests(data.careerInterests || '');
        setLinkedinUrl(data.linkedinUrl || '');
        setGithubUrl(data.githubUrl || '');
        setPortfolioUrl(data.portfolioUrl || '');
      })
      .catch((error: unknown) => {
        if (isActive) {
          setProfileError(axios.isAxiosError<{ error?: string; message?: string }>(error)
            ? error.response?.data?.error || error.response?.data?.message || error.message
            : error instanceof Error ? error.message : 'Could not load your profile.');
        }
      })
      .finally(() => {
        if (isActive) setIsProfileLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [currentUser?.id]);

  const persistProfile = async (dataOverrides?: Partial<{
    fullName: string;
    phone: string;
    location: string;
    college: string;
    degree: string;
    skills: string[];
    projects: ProjectItem[];
    experiences: ExperienceItem[];
    certificates: CertificateItem[];
    achievements: AchievementItem[];
  }>): Promise<boolean> => {
    const payload = {
      fullName,
      phone,
      location,
      college,
      degree,
      skills,
      projects,
      experiences,
      certificates,
      achievements,
      ...dataOverrides
    };
    const education = payload.college || payload.degree
      ? [{
          degree: payload.degree,
          institution: payload.college,
          graduationYear: educationYear,
          cgpa: educationCgpa
        }]
      : [];
    const profileRequest: CandidateProfileUpdate = {
      fullName: payload.fullName,
      phone: payload.phone,
      title,
      location: payload.location,
      bio,
      education,
      skills: payload.skills,
      experiences: payload.experiences,
      projects: payload.projects,
      certifications: payload.certificates,
      achievements: payload.achievements,
      preferredJobRoles,
      preferredLocations,
      expectedSalary: expectedSalary ? Number(expectedSalary) : undefined,
      careerInterests,
      linkedinUrl,
      githubUrl,
      portfolioUrl
    };

    setProfileError('');
    try {
      const { data } = await api.updateCandidateProfile(profileRequest);
      onProfileUpdated(data.fullName);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      if (currentUser?.email) {
        const updatedSections: string[] = [];
        if (dataOverrides?.skills) updatedSections.push('Technical Skills');
        if (dataOverrides?.projects) updatedSections.push('Key Projects');
        if (dataOverrides?.experiences) updatedSections.push('Work & Internship Experience');
        if (dataOverrides?.certificates) updatedSections.push('Professional Certifications');
        if (dataOverrides?.achievements) updatedSections.push('Honors & Achievements');
        if (!dataOverrides || Object.keys(dataOverrides).length === 0 || dataOverrides.fullName || dataOverrides.phone || dataOverrides.college) {
          updatedSections.push('Personal Details & Academic Credentials');
        }
        api.notifyProfileUpdated({
          email: currentUser.email,
          fullName: payload.fullName || currentUser.fullName,
          updatedFields: updatedSections
        }).catch((error: unknown) => console.error('Profile update email notification failed.', error));
      }
      return true;
    } catch (error: unknown) {
      setProfileError(axios.isAxiosError<{ error?: string; message?: string }>(error)
        ? error.response?.data?.error || error.response?.data?.message || error.message
        : error instanceof Error ? error.message : 'Could not save your profile.');
      return false;
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    if (phone) {
      const phoneCheck = validatePhoneNumber('+91', phone);
      if (!phoneCheck.isValid) {
        setProfileError(phoneCheck.error!);
        return;
      }
    }
    const nameCheck = validatePersonName(fullName, 'Full Name');
    if (!nameCheck.isValid) {
      setProfileError(nameCheck.error!);
      return;
    }
    if (await persistProfile()) setIsEditing(false);
  };

  // Skill Add / Remove
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    const clean = newSkillInput.trim();
    if (!skills.includes(clean)) {
      const updated = [...skills, clean];
      setSkills(updated);
      persistProfile({ skills: updated });
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const updated = skills.filter(s => s !== skillToRemove);
    setSkills(updated);
    persistProfile({ skills: updated });
  };

  // Project Add / Remove
  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProj.title.trim()) return;
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: newProj.title.trim(),
      tech: newProj.tech.trim(),
      description: newProj.description.trim(),
      githubUrl: newProj.githubUrl.trim(),
      liveUrl: newProj.liveUrl.trim()
    };
    const updated = [newItem, ...projects];
    setProjects(updated);
    persistProfile({ projects: updated });
    setNewProj({ title: '', tech: '', description: '', githubUrl: '', liveUrl: '' });
    setShowAddProject(false);
  };

  const handleDeleteProject = (id: string) => {
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    persistProfile({ projects: updated });
  };

  // Experience Add / Remove
  const handleAddExpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.role.trim() || !newExp.company.trim()) return;
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: newExp.role.trim(),
      company: newExp.company.trim(),
      duration: newExp.duration.trim(),
      location: newExp.location.trim(),
      description: newExp.description.trim()
    };
    const updated = [newItem, ...experiences];
    setExperiences(updated);
    persistProfile({ experiences: updated });
    setNewExp({ role: '', company: '', duration: '', location: '', description: '' });
    setShowAddExp(false);
  };

  const handleDeleteExp = (id: string) => {
    const updated = experiences.filter(exp => exp.id !== id);
    setExperiences(updated);
    persistProfile({ experiences: updated });
  };

  // Certificate Add / Remove
  const handleAddCertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.name.trim()) return;
    const newItem: CertificateItem = {
      id: `cert-${Date.now()}`,
      name: newCert.name.trim(),
      issuer: newCert.issuer.trim(),
      issueDate: newCert.issueDate.trim(),
      credentialUrl: newCert.credentialUrl.trim()
    };
    const updated = [newItem, ...certificates];
    setCertificates(updated);
    persistProfile({ certificates: updated });
    setNewCert({ name: '', issuer: '', issueDate: '', credentialUrl: '' });
    setShowAddCert(false);
  };

  const handleDeleteCert = (id: string) => {
    const updated = certificates.filter(c => c.id !== id);
    setCertificates(updated);
    persistProfile({ certificates: updated });
  };

  // Achievement Add / Remove
  const handleAddAchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAch.title.trim()) return;
    const newItem: AchievementItem = {
      id: `ach-${Date.now()}`,
      title: newAch.title.trim(),
      year: newAch.year.trim(),
      description: newAch.description.trim()
    };
    const updated = [newItem, ...achievements];
    setAchievements(updated);
    persistProfile({ achievements: updated });
    setNewAch({ title: '', year: '', description: '' });
    setShowAddAch(false);
  };

  const handleDeleteAch = (id: string) => {
    const updated = achievements.filter(a => a.id !== id);
    setAchievements(updated);
    persistProfile({ achievements: updated });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Sub tabs: Profile | Settings | Security (Clean Blue & White Theme) */}
      <div className="flex border border-slate-200 bg-white rounded-2xl p-1.5 px-3 shadow-sm gap-2">
        <button
          onClick={() => setActiveSubTab('profile')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'profile'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/50'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Profile</span>
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'settings'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/50'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>

        <button
          onClick={() => setActiveSubTab('security')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'security'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/50'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Profile details saved successfully!</span>
        </div>
      )}
      {profileError && (
        <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {profileError}
        </div>
      )}
      {isProfileLoading && (
        <div role="status" className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your profile...
        </div>
      )}

      {/* 1. PROFILE TAB */}
      {activeSubTab === 'profile' && (
        <div className="space-y-6">
          {/* Main Profile Header Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-blue-600 text-white font-extrabold text-xl flex items-center justify-center shadow-sm">
                  {fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'VA'}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{fullName}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wide">
                      {currentUser?.role === 'CANDIDATE' ? 'Job Seeker' : (currentUser?.role === 'RECRUITER' ? 'Recruiter' : 'SuperAdmin')}
                    </span>
                    <span className="text-xs text-slate-400">• Active Member</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                disabled={isProfileLoading}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'Cancel Editing' : 'Edit Contact Info'}</span>
              </button>
            </div>

            {/* Basic Info Details Form / Grid */}
            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      placeholder="93477 65273"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d\s+-]/g, ''))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                    {phone && !validatePhoneNumber('+91', phone).isValid && (
                      <p className="text-[11px] text-red-600 font-medium mt-1">
                        {validatePhoneNumber('+91', phone).error}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">College / University</label>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Degree</label>
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Graduation year</label>
                    <input
                      type="text"
                      value={educationYear}
                      onChange={(e) => setEducationYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">GPA / Grade</label>
                    <input
                      type="text"
                      value={educationCgpa}
                      onChange={(e) => setEducationCgpa(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Professional headline</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Preferred job roles (comma separated)</label>
                    <input
                      type="text"
                      value={preferredJobRoles.join(', ')}
                      onChange={(e) => setPreferredJobRoles(e.target.value.split(',').map((item) => item.trim()).filter(Boolean))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Preferred locations (comma separated)</label>
                    <input
                      type="text"
                      value={preferredLocations.join(', ')}
                      onChange={(e) => setPreferredLocations(e.target.value.split(',').map((item) => item.trim()).filter(Boolean))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Expected annual salary</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={expectedSalary}
                      onChange={(e) => setExpectedSalary(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Career interests and about</label>
                    <textarea
                      rows={3}
                      value={careerInterests || bio}
                      onChange={(e) => {
                        setCareerInterests(e.target.value);
                        setBio(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn URL</label>
                    <input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">GitHub URL</label>
                    <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Portfolio URL</label>
                    <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                    <span className="text-sm font-semibold text-slate-900 truncate block">{currentUser?.email || 'candidate@email.com'}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</span>
                    <span className="text-sm font-semibold text-slate-900">{phone}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-slate-600 shrink-0" />
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Location</span>
                    <span className="text-sm font-semibold text-slate-900">{location}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Education & College</span>
                    <span className="text-sm font-semibold text-slate-900 block truncate">{college}</span>
                    <span className="text-xs text-slate-500 truncate block">{degree}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: TECHNICAL SKILLS & EXPERTISE */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Skills & Technical Expertise</h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">{skills.length} Skills</span>
            </div>

            {/* Skill Tags */}
            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold group hover:bg-blue-100 transition-colors"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-blue-400 hover:text-red-500 transition-colors"
                    title={`Remove ${skill}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Skill Form */}
            <form onSubmit={handleAddSkill} className="flex gap-2 pt-2 max-w-md">
              <input
                type="text"
                placeholder="Add a new skill (e.g. AWS, Next.js, Node.js)"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </form>
          </div>

          {/* SECTION 3: PROJECTS */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Projects</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProject(!showAddProject)}
                className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {/* Add Project Form Drawer/Card */}
            {showAddProject && (
              <form onSubmit={handleAddProjectSubmit} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-fade-in">
                <div className="font-bold text-xs text-slate-800">New Project Details</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Project Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AI-Powered Resume Matcher"
                      value={newProj.title}
                      onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Tech Stack *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. React, Spring Boot, MySQL"
                      value={newProj.tech}
                      onChange={(e) => setNewProj({ ...newProj, tech: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Project Description</label>
                  <textarea
                    rows={2}
                    placeholder="Briefly describe what this project does and key achievements..."
                    value={newProj.description}
                    onChange={(e) => setNewProj({ ...newProj, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">GitHub Repository Link</label>
                    <input
                      type="url"
                      placeholder="https://github.com/your-username/repo"
                      value={newProj.githubUrl}
                      onChange={(e) => setNewProj({ ...newProj, githubUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Live Demo Link</label>
                    <input
                      type="url"
                      placeholder="https://your-demo-url.app"
                      value={newProj.liveUrl}
                      onChange={(e) => setNewProj({ ...newProj, liveUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddProject(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            )}

            {/* Project List */}
            {projects.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No projects added yet. Click &quot;Add Project&quot; to showcase your work.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors shadow-sm space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-slate-900 text-sm leading-snug">{proj.title}</h4>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="inline-block mt-1 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                        {proj.tech}
                      </span>
                      {proj.description && (
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{proj.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 pt-2 text-xs font-semibold text-blue-600">
                      {proj.githubUrl && (
                        <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
                          <span>GitHub</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {proj.liveUrl && (
                        <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
                          <span>Live Demo</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 4: INTERNSHIPS & WORK EXPERIENCE */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Internships & Work Experience</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddExp(!showAddExp)}
                className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Experience</span>
              </button>
            </div>

            {/* Add Experience Form */}
            {showAddExp && (
              <form onSubmit={handleAddExpSubmit} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-fade-in">
                <div className="font-bold text-xs text-slate-800">New Experience Details</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Role / Job Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Frontend Developer Intern"
                      value={newExp.role}
                      onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Company / Organization *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Tech Corporation"
                      value={newExp.company}
                      onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Duration *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jan 2025 - Present or 6 Months"
                      value={newExp.duration}
                      onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Location</label>
                    <input
                      type="text"
                      placeholder="e.g. Hyderabad / Remote"
                      value={newExp.location}
                      onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Responsibilities / Work Summary</label>
                  <textarea
                    rows={2}
                    placeholder="Describe key responsibilities and impact..."
                    value={newExp.description}
                    onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddExp(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                  >
                    Save Experience
                  </button>
                </div>
              </form>
            )}

            {/* Experience List */}
            {experiences.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No experience added yet. Click &quot;Add Experience&quot; to list your internships.</p>
            ) : (
              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div key={exp.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors shadow-sm flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900 text-sm">{exp.role}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                        <span className="font-semibold text-blue-700">{exp.company}</span>
                        <span>•</span>
                        <span>{exp.duration}</span>
                        {exp.location && (
                          <>
                            <span>•</span>
                            <span className="text-slate-500">{exp.location}</span>
                          </>
                        )}
                      </div>
                      {exp.description && (
                        <p className="text-xs text-slate-600 pt-1 leading-relaxed">{exp.description}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteExp(exp.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors shrink-0 p-1"
                      title="Delete Experience"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 5: CERTIFICATES & LICENSES */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Certifications & Licenses</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCert(!showAddCert)}
                className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Certificate</span>
              </button>
            </div>

            {/* Add Certificate Form */}
            {showAddCert && (
              <form onSubmit={handleAddCertSubmit} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-fade-in">
                <div className="font-bold text-xs text-slate-800">New Certificate Details</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Certificate Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AWS Certified Solutions Architect"
                      value={newCert.name}
                      onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Issuing Organization</label>
                    <input
                      type="text"
                      placeholder="e.g. Amazon Web Services, Coursera, Google"
                      value={newCert.issuer}
                      onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Issue Year / Date</label>
                    <input
                      type="text"
                      placeholder="e.g. 2025"
                      value={newCert.issueDate}
                      onChange={(e) => setNewCert({ ...newCert, issueDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Credential Link (Optional)</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={newCert.credentialUrl}
                      onChange={(e) => setNewCert({ ...newCert, credentialUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddCert(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                  >
                    Save Certificate
                  </button>
                </div>
              </form>
            )}

            {/* Certificate List */}
            {certificates.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No certificates added yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {certificates.map((cert) => (
                  <div key={cert.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors shadow-sm flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900 text-xs leading-snug">{cert.name}</h4>
                      <div className="text-[11px] text-slate-500">
                        {cert.issuer} {cert.issueDate && `• ${cert.issueDate}`}
                      </div>
                      {cert.credentialUrl && (
                        <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-blue-600 font-semibold hover:underline pt-1">
                          <span>View Credential</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCert(cert.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors shrink-0 p-1"
                      title="Delete Certificate"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 6: ACHIEVEMENTS & AWARDS */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-slate-900">Achievements & Honors</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAch(!showAddAch)}
                className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Achievement</span>
              </button>
            </div>

            {/* Add Achievement Form */}
            {showAddAch && (
              <form onSubmit={handleAddAchSubmit} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-fade-in">
                <div className="font-bold text-xs text-slate-800">New Achievement Details</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Achievement Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1st Place at National Hackathon"
                      value={newAch.title}
                      onChange={(e) => setNewAch({ ...newAch, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Year / Date</label>
                    <input
                      type="text"
                      placeholder="e.g. 2025"
                      value={newAch.year}
                      onChange={(e) => setNewAch({ ...newAch, year: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Description / Summary</label>
                  <textarea
                    rows={2}
                    placeholder="Describe the context, competition size, or honor..."
                    value={newAch.description}
                    onChange={(e) => setNewAch({ ...newAch, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddAch(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                  >
                    Save Achievement
                  </button>
                </div>
              </form>
            )}

            {/* Achievement List */}
            {achievements.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No achievements added yet.</p>
            ) : (
              <div className="space-y-3">
                {achievements.map((ach) => (
                  <div key={ach.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors shadow-sm flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-xs leading-snug">{ach.title}</h4>
                          {ach.year && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {ach.year}
                            </span>
                          )}
                        </div>
                        {ach.description && (
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ach.description}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteAch(ach.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors shrink-0 p-1"
                      title="Delete Achievement"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. SETTINGS TAB (Clean Blue MNC Look) */}
      {activeSubTab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">Platform Preferences</h3>
          <div className="space-y-4 divide-y divide-slate-100 text-sm">
            <div className="pt-3 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">Email Notifications</span>
                <span className="text-xs text-slate-500">Receive automated interview requests and match alerts.</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">AI Resume Auto-Match</span>
                <span className="text-xs text-slate-500">Automatically calculate match percentage for new vacancies.</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">SMS Alerts</span>
                <span className="text-xs text-slate-500">Get OTP codes and interview reminders via SMS.</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
            </div>
          </div>
        </div>
      )}

      {/* 3. SECURITY TAB (Clean Blue MNC Look) */}
      {activeSubTab === 'security' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Key className="w-5 h-5 text-blue-600" /> Account Security
          </h3>
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
            <span className="font-bold block">Two-Factor Authentication (OTP Protected)</span>
            <span>Your account is safeguarded with Brevo email verification and Google Identity OAuth 2.0.</span>
          </div>

          <div className="space-y-3 pt-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Active Session Details</span>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block">Current Web Session</span>
                <span className="text-slate-500">JWT Token Active • Status: Verified</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                Secure
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
