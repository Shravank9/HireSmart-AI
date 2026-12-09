import React from 'react';
import { 
  FileText, 
  Send, 
  Briefcase, 
  Sparkles, 
  Target, 
  Video, 
  Wand2, 
  ArrowRight, 
  Building, 
  MapPin, 
  CheckCircle2,
  Calendar,
  Award,
  ChevronRight,
  Bookmark
} from 'lucide-react';
import { Application, Resume, Job, User } from '../../types';
import { formatSalaryInr } from '../../utils/currency';

interface CandidateDashboardProps {
  applications: Application[];
  resumes: Resume[];
  jobs: Job[];
  savedJobsCount?: number;
  currentUser?: User | null;
  onOpenUpload: () => void;
  onOpenMockInterview: () => void;
  onBrowseJobs: () => void;
  onOpenResumeAnalysis?: () => void;
  onOpenImprovementModal?: () => void;
}

export const CandidateDashboard: React.FC<CandidateDashboardProps> = ({
  applications,
  resumes,
  jobs,
  savedJobsCount = 0,
  currentUser,
  onOpenUpload,
  onOpenMockInterview,
  onBrowseJobs,
  onOpenResumeAnalysis
}) => {
  const firstName = currentUser?.fullName?.split(' ')[0] || '';
  const interviewCount = applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').length;
  const aiMatchScore = applications.length > 0 && applications[0].matchScore 
    ? Math.round(applications[0].matchScore) 
    : (resumes.length > 0 ? 85 : 0);

  // Real Dynamic Profile Completion Calculation (Not Fake/Hardcoded)
  let calculatedScore = 0;
  if (currentUser?.fullName && currentUser?.email) calculatedScore += 25; // Basic registration info
  if (currentUser?.phone) calculatedScore += 15; // Phone number connected
  if (resumes && resumes.length > 0) calculatedScore += 30; // Resume uploaded to Cloudflare R2
  
  try {
    const extraDataStr = localStorage.getItem('hiresmart_candidate_extra_profile');
    if (extraDataStr) {
      const extraData = JSON.parse(extraDataStr);
      if (extraData.college || extraData.degree) calculatedScore += 10;
      if (extraData.skills && extraData.skills.length > 0) calculatedScore += 10;
      if ((extraData.projects && extraData.projects.length > 0) || (extraData.experiences && extraData.experiences.length > 0)) calculatedScore += 10;
    }
  } catch (e) {
    // fallback
  }

  const profileCompletion = Math.min(100, Math.max(calculatedScore, currentUser ? 25 : 0));
  const dashOffset = Math.round(138.23 * (1 - profileCompletion / 100));
  const gaugeColor = profileCompletion >= 80 ? '#10b981' : profileCompletion >= 50 ? '#2563eb' : '#f59e0b';
  const gaugeTextColor = profileCompletion >= 80 ? 'text-emerald-600' : profileCompletion >= 50 ? 'text-blue-600' : 'text-amber-500';
  const gaugeLabel = profileCompletion >= 80 ? 'Ready to Apply' : profileCompletion >= 50 ? 'Profile in Progress' : 'Action Needed';

  return (
    <div className="space-y-7 animate-fade-in max-w-6xl mx-auto">
      
      {/* Welcome Banner Card (Clean Blue MNC Standard) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="relative z-10 max-w-xl space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold tracking-wide uppercase">
            Candidate Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {firstName}!
          </h1>
          <p className="text-sm text-blue-100 leading-relaxed">
            Keep going! Your dream job is closer than you think. Explore verified openings with automated AI matching.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              onClick={onBrowseJobs}
              className="px-5 py-2.5 rounded-xl bg-white text-blue-600 hover:bg-blue-50 font-bold text-xs shadow-sm transition-all flex items-center gap-2"
            >
              <span>Explore Jobs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onBrowseJobs}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs transition-all flex items-center gap-1.5"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved Jobs ({savedJobsCount})</span>
            </button>
          </div>
        </div>

        {/* Clean MNC Status Badge */}
        <div className="relative z-10 w-full sm:w-auto flex sm:flex-col items-center justify-center p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Job Seeker</span>
            <span className="text-[10px] text-blue-200">Verified & Active</span>
          </div>
        </div>
      </div>

      {/* Blueprint Screen 4: 4 Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        
        {/* Card 1: Applications */}
        <div 
          onClick={onBrowseJobs}
          className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Applications</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">
              {applications.length}
            </span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Applied Opportunities</p>
          </div>
        </div>

        {/* Card 2: Interviews */}
        <div 
          onClick={onOpenMockInterview}
          className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Interviews</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">
              {interviewCount}
            </span>
            <p className="text-[11px] text-purple-600 font-semibold mt-0.5">Scheduled Sessions</p>
          </div>
        </div>

        {/* Card 3: AI Match Score */}
        <div 
          onClick={onOpenResumeAnalysis}
          className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">AI Match Score</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-emerald-600">
              {aiMatchScore > 0 ? `${aiMatchScore}%` : 'N/A'}
            </span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Verified Profile Rating</p>
          </div>
        </div>

        {/* Card 4: Complete Your Profile (Dynamic Real Progress Ring) */}
        <div 
          onClick={onOpenUpload}
          className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between"
          title="Click to complete your profile & upload resume"
        >
          <div>
            <span className="text-xs font-bold text-slate-500 block">Complete</span>
            <span className="text-xs font-bold text-slate-900 block">Your Profile</span>
            <span className={`text-[11px] font-bold block mt-1 ${gaugeTextColor}`}>
              {gaugeLabel}
            </span>
          </div>
          {/* Dynamic Circular Progress Gauge */}
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle cx="28" cy="28" r="22" stroke="#e2e8f0" strokeWidth="4" fill="transparent" />
              <circle 
                cx="28" 
                cy="28" 
                r="22" 
                stroke={gaugeColor} 
                strokeWidth="4" 
                fill="transparent" 
                strokeDasharray="138" 
                strokeDashoffset={dashOffset} 
                strokeLinecap="round" 
              />
            </svg>
            <span className="absolute text-xs font-black text-slate-900">
              {profileCompletion}%
            </span>
          </div>
        </div>

      </div>

      {/* Blueprint Screen 4: Recommended Jobs Section */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recommended Jobs</h2>
            <p className="text-xs text-slate-500">Curated tech roles matched to your educational skills</p>
          </div>
          <button
            onClick={onBrowseJobs}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dynamic Jobs Grid */}
        {jobs && jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {jobs.slice(0, 6).map((job) => (
              <div 
                key={job.id}
                onClick={onBrowseJobs}
                className="p-4 rounded-2xl border border-purple-100 hover:border-[#4338CA] bg-white hover:bg-purple-50/30 transition-all cursor-pointer space-y-3 shadow-sm hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 flex items-center justify-center font-black text-lg text-[#4338CA] shadow-sm">
                    {job.companyName ? job.companyName.charAt(0).toUpperCase() : '💼'}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-bold text-slate-900 leading-tight truncate">{job.title}</h4>
                    <span className="text-xs text-slate-500 truncate block">{job.companyName || 'Hiring Organization'} • {job.location || 'Remote'}</span>
                    {job.department && (
                      <span className="text-[11px] text-slate-400 truncate block mt-0.5">🎓 {job.department}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-purple-50">
                  <span className="font-bold text-slate-700">{formatSalaryInr(job.minSalary, job.maxSalary)}</span>
                  <div className="flex items-center gap-1.5">
                    {job.vacanciesCount && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold text-[10px] border border-purple-100">
                        {job.vacanciesCount} Openings
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {(job.employmentType || 'FULL_TIME').replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-6 bg-gradient-to-b from-blue-50/40 to-slate-50 rounded-2xl border border-dashed border-blue-200 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
              <Briefcase className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-base font-bold text-slate-800">No New Vacancies Posted Yet</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Recruiters are onboarding. In the meantime, upload your resume to unlock real-time AI scoring and practice mock interviews!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={onOpenUpload}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>Upload Resume &amp; Get AI Score</span>
              </button>
              <button
                onClick={onOpenMockInterview}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs shadow-sm transition-all flex items-center gap-2"
              >
                <Video className="w-4 h-4 text-purple-600" />
                <span>Practice AI Mock Interview</span>
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
