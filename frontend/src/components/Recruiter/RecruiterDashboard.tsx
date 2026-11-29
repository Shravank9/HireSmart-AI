import React, { useState } from 'react';
import { 
  Users, 
  Briefcase, 
  CheckCircle2, 
  Calendar, 
  Sparkles, 
  ArrowRight,
  PlusCircle, 
  Clock, 
  Award,
  ExternalLink,
  Eye,
  Filter
} from 'lucide-react';
import { Application, Job } from '../../types';
import { ResumeViewerModal } from './ResumeViewerModal';

interface RecruiterDashboardProps {
  jobs: Job[];
  applications: Application[];
  onUpdateStatus: (applicationId: number, status: string, notes?: string, reason?: string) => void;
  onOpenScheduleModal: (application: Application) => void;
  onOpenCreateJobModal: () => void;
}

export const RecruiterDashboard: React.FC<RecruiterDashboardProps> = ({
  jobs,
  applications,
  onUpdateStatus,
  onOpenScheduleModal,
  onOpenCreateJobModal
}) => {
  const [selectedStage, setSelectedStage] = useState('ALL');
  const [viewingResumeApp, setViewingResumeApp] = useState<Application | null>(null);

  const STAGES = ['ALL', 'APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED', 'REJECTED'];

  const filteredApps = selectedStage === 'ALL' 
    ? applications 
    : applications.filter(a => a.status === selectedStage);

  const activeJobsCount = jobs.filter(j => j.status === 'ACTIVE' || j.approvalStatus === 'APPROVED' || !j.approvalStatus).length;
  const applicationsCount = applications.length;
  const shortlistedCount = applications.filter(a => a.status === 'SHORTLISTED').length;
  const hiredCount = applications.filter(a => a.status === 'SELECTED').length;

  return (
    <div className="space-y-7 animate-fade-in max-w-6xl mx-auto">
      
      {/* Blueprint Screen 5: Welcome Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#4338CA] via-[#7C3AED] to-[#4338CA] p-6 sm:p-8 text-white shadow-xl shadow-[#4338CA]/20 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="relative z-10 max-w-lg space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold tracking-wide uppercase">
            Recruiter Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, Recruiter! ✨
          </h1>
          <p className="text-sm text-purple-100 leading-relaxed">
            Find the best talent for your team. Review automated AI candidate scores, resume matches, and schedule interviews.
          </p>
          <div className="pt-2">
            <button
              onClick={onOpenCreateJobModal}
              className="px-5 py-2.5 rounded-xl bg-white text-[#4338CA] hover:bg-purple-50 font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post a Job</span>
            </button>
          </div>
        </div>

        {/* 3D Illustration Mascot Avatar */}
        <div className="relative z-10 w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center p-3 shadow-inner">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-[#4338CA] flex items-center justify-center font-black text-2xl shadow-lg">
            👥
          </div>
          <span className="text-[11px] font-bold text-white mt-2">Talent Manager</span>
        </div>

        <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      </div>

      {/* Blueprint Screen 5: 4 Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Card 1: Active Jobs */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Active Jobs</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{activeJobsCount}</span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Live Vacancies</p>
          </div>
        </div>

        {/* Card 2: Applications */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Applications</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{applicationsCount}</span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Received Resumes</p>
          </div>
        </div>

        {/* Card 3: Shortlisted */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Shortlisted</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-emerald-600">{shortlistedCount}</span>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Top AI Matches</p>
          </div>
        </div>

        {/* Card 4: Hired */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Hired</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{hiredCount}</span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Offers Accepted</p>
          </div>
        </div>

      </div>

      {/* Blueprint Screen 5: Recent Applications Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Applications</h2>
            <p className="text-xs text-slate-500">Real-time applicants evaluated by explainable AI scoring</p>
          </div>
          
          {/* Stage Filter */}
          <div className="flex flex-wrap gap-1.5">
            {STAGES.slice(0, 4).map((s) => (
              <button
                key={s}
                onClick={() => setSelectedStage(s)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedStage === s
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        {filteredApps.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            No applications found for this stage filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredApps.map((app) => (
              <div 
                key={app.id}
                className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 px-2 rounded-xl transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-purple-100 text-[#4338CA] font-black text-sm flex items-center justify-center">
                    {app.candidateName?.[0] || 'C'}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{app.candidateName || 'Candidate'}</h4>
                    <span className="text-xs text-slate-500">{app.jobTitle || 'Applied Role'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {app.matchScore ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {Math.round(app.matchScore)}% Match
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-slate-50 text-slate-600 border border-slate-200 text-xs font-medium">
                      Under Review
                    </span>
                  )}
                  <span className="text-xs text-slate-400 font-medium">Applied 2h ago</span>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewingResumeApp(app)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors"
                      title="View Candidate Resume in App"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Resume</span>
                    </button>
                    <button
                      onClick={() => onOpenScheduleModal(app)}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm flex items-center gap-1"
                    >
                      <Calendar className="w-3 h-3" />
                      <span>Interview</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* In-App Candidate Profile & Resume Viewer Modal */}
      <ResumeViewerModal
        isOpen={!!viewingResumeApp}
        onClose={() => setViewingResumeApp(null)}
        application={viewingResumeApp}
        onScheduleInterview={onOpenScheduleModal}
      />

    </div>
  );
};
