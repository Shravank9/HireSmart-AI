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
  ChevronRight
} from 'lucide-react';
import { Application, Resume, Job, User } from '../../types';
import { formatSalaryInr } from '../../utils/currency';

interface CandidateDashboardProps {
  applications: Application[];
  resumes: Resume[];
  jobs: Job[];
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
  currentUser,
  onOpenUpload,
  onOpenMockInterview,
  onBrowseJobs,
  onOpenResumeAnalysis
}) => {
  const firstName = currentUser?.fullName?.split(' ')[0] || 'Vamshi';
  const interviewCount = applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').length || (applications.length > 0 ? 3 : 0);
  const aiMatchScore = applications.length > 0 ? Math.round(applications[0].matchScore || 85) : 85;

  return (
    <div className="space-y-7 animate-fade-in max-w-6xl mx-auto">
      
      {/* Blueprint Screen 4: Welcome Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#4338CA] via-[#7C3AED] to-[#4338CA] p-6 sm:p-8 text-white shadow-xl shadow-[#4338CA]/20 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="relative z-10 max-w-lg space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold tracking-wide uppercase">
            Candidate Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {firstName}! ✨
          </h1>
          <p className="text-sm text-purple-100 leading-relaxed">
            Keep going! Your dream job is closer than you think. Explore verified openings with automated AI matching.
          </p>
          <div className="pt-2">
            <button
              onClick={onBrowseJobs}
              className="px-5 py-2.5 rounded-xl bg-white text-[#4338CA] hover:bg-purple-50 font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <span>Explore Jobs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3D Illustration Mascot Avatar (Screen 4 Style) */}
        <div className="relative z-10 w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center p-3 shadow-inner">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-[#4338CA] flex items-center justify-center font-black text-2xl shadow-lg">
            💻
          </div>
          <span className="text-[11px] font-bold text-white mt-2">Active Seeker</span>
        </div>

        {/* Decorative Background Circles */}
        <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-[#EC4899]/20 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-60 h-60 rounded-full bg-[#7C3AED]/30 blur-2xl pointer-events-none" />
      </div>

      {/* Blueprint Screen 4: 4 Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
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
              {applications.length || 12}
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
              {interviewCount || 3}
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
              {aiMatchScore}%
            </span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Verified Profile Rating</p>
          </div>
        </div>

        {/* Card 4: Complete Your Profile (Circular Progress Ring) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 block">Complete</span>
            <span className="text-xs font-bold text-slate-900 block">Your Profile</span>
            <span className="text-[11px] text-emerald-600 font-bold block mt-1">Ready to Apply</span>
          </div>
          {/* Circular Progress Gauge */}
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle cx="28" cy="28" r="22" stroke="#e2e8f0" strokeWidth="4" fill="transparent" />
              <circle cx="28" cy="28" r="22" stroke="#10b981" strokeWidth="4" fill="transparent" strokeDasharray="138" strokeDashoffset="0" strokeLinecap="round" />
            </svg>
            <span className="absolute text-xs font-black text-slate-900">100%</span>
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

        {/* Grid of Recommended Company Cards (Google, Microsoft, Amazon style) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          
          {/* Card 1: Google Software Engineer */}
          <div 
            onClick={onBrowseJobs}
            className="p-4 rounded-2xl border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20 transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-lg text-blue-600 shadow-sm">
                G
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">Software Engineer</h4>
                <span className="text-xs text-slate-500">Google • Bengaluru</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-bold text-slate-700">₹14L - 22L/yr</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                95% Match
              </span>
            </div>
          </div>

          {/* Card 2: Microsoft Frontend Developer */}
          <div 
            onClick={onBrowseJobs}
            className="p-4 rounded-2xl border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20 transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-lg text-emerald-600 shadow-sm">
                M
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">Frontend Developer</h4>
                <span className="text-xs text-slate-500">Microsoft • Hyderabad</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-bold text-slate-700">₹12L - 18L/yr</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                92% Match
              </span>
            </div>
          </div>

          {/* Card 3: Amazon Data Scientist */}
          <div 
            onClick={onBrowseJobs}
            className="p-4 rounded-2xl border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20 transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-lg text-amber-600 shadow-sm">
                A
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">Data Scientist</h4>
                <span className="text-xs text-slate-500">Amazon • Bengaluru</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-bold text-slate-700">₹16L - 25L/yr</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                89% Match
              </span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
