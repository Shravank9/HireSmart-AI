import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Briefcase, 
  GraduationCap, 
  CheckCircle2, 
  ShieldCheck, 
  Award, 
  Video, 
  Users 
} from 'lucide-react';
import { Job, UserRole } from '../../types';

interface LandingPageProps {
  approvedJobs: Job[];
  onOpenRegister: (role: 'candidate' | 'recruiter') => void;
  onOpenLogin: (role: 'candidate' | 'recruiter' | 'admin') => void;
  onQuickDemo: (role: UserRole) => void;
  onSelectJob: (job: Job) => void;
  onBrowseAllJobs: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenRegister,
  onOpenLogin,
  onBrowseAllJobs
}) => {
  return (
    <div className="max-w-6xl mx-auto my-6 sm:my-10 animate-fade-in space-y-8 px-2 sm:px-4">
      
      {/* ======================================================== */}
      {/* CLEAN MNC HERO (Matching Master Blueprint Screen 1)       */}
      {/* ======================================================== */}
      <div className="bg-white border border-purple-100 rounded-3xl p-8 sm:p-14 shadow-xl shadow-purple-900/5 flex flex-col lg:flex-row items-center justify-between gap-10">
        
        {/* Left Content Column */}
        <div className="max-w-xl space-y-5 text-center lg:text-left">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F3FF] border border-purple-100 text-[#4338CA] text-xs font-bold tracking-wide">
            <Sparkles className="w-4 h-4 text-[#EC4899]" />
            <span>Smart Talent Management Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[#111827] tracking-tight leading-tight">
            Build Your Career with <br />
            <span className="bg-gradient-to-r from-[#4338CA] to-[#7C3AED] bg-clip-text text-transparent">
              HireSmart AI
            </span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Find the right job, get AI-powered guidance, and grow your skills for a better future. 
            We connect ambitious candidates directly with verified employers through transparent AI matching and realistic mock interviews.
          </p>

          {/* Simple Direct Actions */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
            <button
              onClick={() => onOpenRegister('candidate')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-sm shadow-md shadow-[#4338CA]/25 transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onBrowseAllJobs}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-purple-200 text-[#4338CA] hover:bg-purple-50 font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Briefcase className="w-4 h-4 text-[#7C3AED]" />
              <span>Explore Jobs</span>
            </button>

            <button
              onClick={() => onOpenLogin('candidate')}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl text-slate-600 hover:text-[#4338CA] font-bold text-sm transition-colors text-center"
            >
              Sign In
            </button>
          </div>

          {/* 3 Trust Badges */}
          <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> 100% Verified Vacancies
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-[#4338CA]" /> Explainable AI Scoring
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <Video className="w-4 h-4 text-[#7C3AED]" /> Realistic Mock Interviews
            </span>
          </div>

        </div>

        {/* Right Graphic / Illustration Column (Screen 1 Visual) */}
        <div className="relative w-full sm:w-80 lg:w-96 flex justify-center items-center">
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-3xl bg-gradient-to-br from-[#F5F3FF] via-[#EDE9FE] to-white border border-purple-200/60 p-6 flex flex-col justify-between shadow-lg">
            
            {/* Floating Top Pill */}
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-white border border-purple-100 flex items-center justify-center text-xl shadow-sm">
                💼
              </div>
              <div className="px-3 py-1 rounded-full bg-white border border-purple-100 text-[11px] font-bold text-[#4338CA] shadow-sm flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#EC4899]" /> 95% Match
              </div>
            </div>

            {/* Center Avatar Graphic */}
            <div className="text-center py-4">
              <div className="w-24 h-24 rounded-full bg-white border-2 border-purple-200 flex items-center justify-center text-5xl mx-auto shadow-md shadow-purple-500/10">
                👨‍💻
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm mt-3">Ready for Opportunity</h3>
              <p className="text-[11px] text-slate-500">Verified Skills & AI Profile</p>
            </div>

            {/* Bottom Floating Card */}
            <div className="bg-white rounded-xl p-2.5 border border-purple-100 shadow-sm flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Interview Status</span>
              <span className="text-emerald-600 font-bold">Shortlisted</span>
            </div>

          </div>

          {/* Decorative ambient blur circles */}
          <div className="absolute -top-6 -right-6 w-32 h-32 bg-[#EC4899]/15 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-[#4338CA]/15 rounded-full blur-2xl pointer-events-none" />
        </div>

      </div>

      {/* ======================================================== */}
      {/* 3 SIMPLE CORE PILLARS                                    */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        <div className="bg-white border border-purple-100 rounded-2xl p-6 shadow-sm space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#4338CA] flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">Explainable AI Matching</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Multi-factor scoring evaluates your skills, projects, and education with clear, actionable match reasons.
          </p>
        </div>

        <div className="bg-white border border-purple-100 rounded-2xl p-6 shadow-sm space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center font-bold">
            <Video className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">AI Mock Interviews</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Practice role-specific technical and behavioral interviews with real-time feedback and detailed scorecards.
          </p>
        </div>

        <div className="bg-white border border-purple-100 rounded-2xl p-6 shadow-sm space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#EC4899] flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base">Verified Direct Employers</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Apply directly to company vacancies without recruiter spam or middleman delays.
          </p>
        </div>

      </div>

    </div>
  );
};
