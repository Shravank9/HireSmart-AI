import React, { useState } from 'react';
import { 
  Briefcase, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  GraduationCap, 
  Building, 
  FileText, 
  Video, 
  Lock, 
  IndianRupee, 
  MapPin, 
  ChevronRight, 
  ShieldCheck, 
  Zap, 
  Search,
  Users,
  Award,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { Job, UserRole } from '../../types';
import { formatSalaryInr } from '../../utils/currency';

interface LandingPageProps {
  approvedJobs: Job[];
  onOpenRegister: (role: 'candidate' | 'recruiter') => void;
  onOpenLogin: (role: 'candidate' | 'recruiter' | 'admin') => void;
  onQuickDemo: (role: UserRole) => void;
  onSelectJob: (job: Job) => void;
  onBrowseAllJobs: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  approvedJobs,
  onOpenRegister,
  onOpenLogin,
  onSelectJob,
  onBrowseAllJobs
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');

  return (
    <div className="space-y-16 animate-fade-in pb-12">
      
      {/* ======================================================== */}
      {/* 1. ENTERPRISE HERO SECTION (MNC Standard)               */}
      {/* ======================================================== */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111827] via-[#1e1b4b] to-[#4338CA] p-8 sm:p-14 text-white shadow-2xl shadow-[#4338CA]/20 border border-purple-900/50">
        {/* Ambient Decorative Blurs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#EC4899]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-96 h-96 bg-[#7C3AED]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          
          {/* Top Enterprise Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-purple-200 text-xs font-bold tracking-wide shadow-sm">
            <Sparkles className="w-4 h-4 text-[#EC4899]" />
            <span>Next-Generation AI Recruitment & Career Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Where Top Tech Talent Meets <br />
            <span className="bg-gradient-to-r from-purple-200 via-pink-200 to-indigo-200 bg-clip-text text-transparent">
              Verified Career Opportunities
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-purple-100/90 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-normal">
            HireSmart AI accelerates your path to success. Job seekers get explainable AI resume scoring 
            and realistic mock interviews, while top tech employers discover and hire pre-screened talent effortlessly.
          </p>

          {/* Live MNC Search Box */}
          <div className="max-w-2xl mx-auto pt-2">
            <div className="bg-white/95 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-white/20 flex flex-col sm:flex-row items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-2 flex-1 w-full text-slate-800">
                <Search className="w-4 h-4 text-[#4338CA] shrink-0" />
                <input 
                  type="text" 
                  placeholder="Job title, skills (e.g. Java, React, AI)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-xs sm:text-sm font-medium text-slate-900 focus:outline-none w-full placeholder:text-slate-400"
                />
              </div>
              <div className="hidden sm:block w-px h-8 bg-slate-200" />
              <div className="flex items-center gap-2 px-3 py-2 flex-1 w-full text-slate-800">
                <MapPin className="w-4 h-4 text-[#7C3AED] shrink-0" />
                <input 
                  type="text" 
                  placeholder="Location (e.g. Bengaluru, Remote)..."
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="bg-transparent text-xs sm:text-sm font-medium text-slate-900 focus:outline-none w-full placeholder:text-slate-400"
                />
              </div>
              <button
                onClick={onBrowseAllJobs}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#4338CA]/30 transition-transform active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Search Jobs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Enterprise Trust Indicators */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-purple-200/90 font-medium">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Verified Job Openings
            </span>
            <span className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-300" /> Explainable AI Matching
            </span>
            <span className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-300" /> Strict Candidate Privacy
            </span>
          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. DUAL SOLUTION PILLARS: CANDIDATES & EMPLOYERS         */}
      {/* ======================================================== */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA] bg-purple-100 px-3 py-1 rounded-full">
            Tailored Experiences
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
            Built for High-Growth Careers & Modern Hiring
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Choose your journey to get started with HireSmart AI.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          
          {/* CANDIDATE SOLUTION CARD */}
          <div className="bg-white border-2 border-purple-100 hover:border-[#4338CA] rounded-3xl p-7 sm:p-9 flex flex-col justify-between shadow-lg shadow-purple-900/5 transition-all duration-300 hover:-translate-y-1">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#4338CA] to-[#7C3AED] text-white flex items-center justify-center mb-5 shadow-md shadow-[#4338CA]/20">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-[#4338CA] mb-3">
                For Job Seekers & Graduates
              </div>
              <h3 className="text-2xl font-black text-[#111827]">
                Land Your Next Tech Role
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                Build your verified profile, connect your college education, and let our explainable AI algorithms match you directly with top employers.
              </p>

              <div className="mt-6 space-y-3 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Curated jobs matching your exact skills and degrees</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Instant AI resume analysis with keyword improvement tips</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Interactive AI mock interviews with comprehensive scorecards</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Direct 1-click application without middleman recruiters</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onOpenRegister('candidate')}
                className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-xs shadow-md shadow-[#4338CA]/25 transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Get Started as Seeker</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenLogin('candidate')}
                className="py-3 px-5 rounded-xl border border-purple-200 text-[#4338CA] hover:bg-purple-50 font-bold text-xs transition-colors"
              >
                Sign In
              </button>
            </div>
          </div>

          {/* RECRUITER SOLUTION CARD */}
          <div className="bg-white border-2 border-purple-100 hover:border-[#7C3AED] rounded-3xl p-7 sm:p-9 flex flex-col justify-between shadow-lg shadow-purple-900/5 transition-all duration-300 hover:-translate-y-1">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#EC4899] text-white flex items-center justify-center mb-5 shadow-md shadow-[#7C3AED]/20">
                <Building className="w-7 h-7" />
              </div>
              <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-[#7C3AED] mb-3">
                For Employers & Recruiters
              </div>
              <h3 className="text-2xl font-black text-[#111827]">
                Hire Pre-Screened Talent Fast
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                Access verified graduates and engineers from premier colleges across India. Screen, rank, and hire talent with AI-assisted applicant tracking.
              </p>

              <div className="mt-6 space-y-3 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Publish open vacancies with custom skill requirements</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Automated AI resume ranking and candidate scoring</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Applicant pipelines: Applied → Shortlisted → Interviewed → Hired</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Schedule and review AI mock video interviews with reports</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onOpenRegister('recruiter')}
                className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#EC4899] hover:from-[#6d28d9] hover:to-[#db2777] text-white font-bold text-xs shadow-md shadow-[#7C3AED]/25 transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Post Jobs as Employer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenLogin('recruiter')}
                className="py-3 px-5 rounded-xl border border-purple-200 text-[#7C3AED] hover:bg-purple-50 font-bold text-xs transition-colors"
              >
                Employer Sign In
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. LATEST LIVE VACANCIES (Clean High-Contrast View)      */}
      {/* ======================================================== */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-purple-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Verified Tech Roles
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              Latest Live Job Vacancies
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Explore positions actively seeking qualified candidates.
            </p>
          </div>

          <button
            onClick={onBrowseAllJobs}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[#4338CA] text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>View All Vacancies ({approvedJobs.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {approvedJobs.length === 0 ? (
          <div className="text-center py-12 px-6 rounded-3xl bg-white border border-purple-100 shadow-sm space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#F5F3FF] text-[#4338CA] flex items-center justify-center mx-auto shadow-sm">
              <Briefcase className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Exciting New Opportunities Arriving Daily</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Verified tech employers are currently posting and reviewing vacancies. Complete your candidate profile now to get priority recommendations.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => onOpenRegister('candidate')}
                className="px-5 py-2.5 rounded-xl bg-[#4338CA] hover:bg-[#3730a3] text-white text-xs font-bold shadow-md shadow-[#4338CA]/20 flex items-center gap-1.5"
              >
                <span>Create Candidate Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onOpenRegister('recruiter')}
                className="px-5 py-2.5 rounded-xl border border-purple-200 text-[#4338CA] hover:bg-purple-50 text-xs font-bold"
              >
                <span>Post First Job</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {approvedJobs.slice(0, 6).map((job) => (
              <div
                key={job.id}
                onClick={() => onSelectJob(job)}
                className="bg-white border border-purple-100 hover:border-[#4338CA] rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1 shadow-sm hover:shadow-xl group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] flex items-center gap-1">
                        <Building className="w-3 h-3" /> {job.companyName || 'Hiring Company'}
                      </span>
                      <h3 className="text-base font-bold text-[#111827] group-hover:text-[#4338CA] transition-colors mt-0.5 line-clamp-1">
                        {job.title}
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#4338CA] text-[10px] font-bold shrink-0">
                      {job.jobType || 'Full Time'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {job.location || 'Remote'}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-slate-700">
                      <IndianRupee className="w-3.5 h-3.5 text-slate-400" /> {formatSalaryInr(job.salaryMin, job.salaryMax)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Skills Tags */}
                  {job.skills && job.skills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 4).map((sk, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-[#F5F3FF] border border-purple-100 text-[#4338CA] text-[10px] font-medium"
                        >
                          {sk}
                        </span>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="text-[10px] text-slate-400 self-center">
                          +{job.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-purple-50 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium text-[11px]">{job.vacanciesCount || 1} Openings</span>
                  <span className="font-bold text-[#4338CA] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    View Details & Apply <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* 4. ENTERPRISE VALUE PILLARS                             */}
      {/* ======================================================== */}
      <section className="bg-white border border-purple-100 rounded-3xl p-8 sm:p-12 shadow-sm">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">Why HireSmart AI</span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">Engineered for Modern Careers & Recruitment</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Powered by advanced AI models and intelligent data matching to deliver genuine results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-[#F5F3FF] border border-purple-100 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#4338CA] text-white flex items-center justify-center font-bold shadow-md shadow-[#4338CA]/25">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Explainable AI Match Scoring</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transparent 4-factor scoring evaluating skills, experience, project relevance, and educational background with clear reasons.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#F5F3FF] border border-purple-100 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center font-bold shadow-md shadow-[#7C3AED]/25">
              <Video className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Realistic AI Mock Interviews</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Real-time voice and video mock interview practice with immediate AI performance metrics and improvement suggestions.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#F5F3FF] border border-purple-100 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#EC4899] text-white flex items-center justify-center font-bold shadow-md shadow-[#EC4899]/25">
              <Users className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Campus-to-Corporate Network</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pre-integrated with colleges and universities across Indian states, connecting qualified graduates directly to active openings.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
