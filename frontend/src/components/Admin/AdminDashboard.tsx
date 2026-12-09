import React, { useState } from 'react';
import { 
  Shield, 
  Users, 
  Building, 
  Briefcase, 
  CheckCircle2, 
  Search, 
  Check, 
  X, 
  Sparkles, 
  TrendingUp, 
  ChevronDown, 
  ArrowUpRight,
  Clock,
  Ban,
  Eye,
  UserCheck
} from 'lucide-react';
import { User, Company, Job } from '../../types';

interface AdminDashboardProps {
  users: User[];
  companies: Company[];
  jobs: Job[];
  pendingJobs: Job[];
  adminStats?: {
    totalUsers?: number;
    totalCandidates?: number;
    totalRecruiters?: number;
    totalJobs?: number;
    activeJobs?: number;
    pendingJobs?: number;
    approvedJobs?: number;
    rejectedJobs?: number;
    closedJobs?: number;
    recentRegistrations?: Array<{ id: number; fullName: string; email: string; role: string; createdAt: string }>;
    recentJobActivities?: Array<{ id: number; title: string; companyName: string; approvalStatus: string; status: string; createdAt: string }>;
  } | null;
  onRefreshPendingJobs: () => Promise<void>;
  onToggleUserStatus: (userId: number, currentStatus: string) => void;
  onApproveJob: (jobId: number) => void;
  onRejectJob: (jobId: number, reason?: string) => void;
  onSuspendJob?: (jobId: number, reason?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  users,
  companies,
  jobs,
  pendingJobs,
  adminStats,
  onRefreshPendingJobs,
  onToggleUserStatus,
  onApproveJob,
  onRejectJob,
  onSuspendJob
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'approvals' | 'users'>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');
  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [reasonModal, setReasonModal] = useState<{ job: Job; mode: 'reject' | 'suspend' } | null>(null);
  const [reasonText, setReasonText] = useState('');

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredTabJobs = jobs.filter(j => {
    if (jobStatusFilter === 'PENDING') {
      return (j.approvalStatus === 'PENDING_APPROVAL' || j.approvalStatus === 'PENDING' || j.status === 'PENDING') &&
        j.approvalStatus !== 'APPROVED' && j.approvalStatus !== 'REJECTED' && j.status !== 'REJECTED';
    }
    if (jobStatusFilter === 'APPROVED') {
      return j.approvalStatus === 'APPROVED' && j.status === 'ACTIVE';
    }
    if (jobStatusFilter === 'REJECTED') {
      return j.approvalStatus === 'REJECTED' || j.status === 'REJECTED' || j.status === 'SUSPENDED';
    }
    return true;
  });

  const effectivePendingJobs = jobStatusFilter === 'PENDING' && pendingJobs.length >= filteredTabJobs.length
    ? pendingJobs
    : filteredTabJobs;

  const approvedCount = adminStats?.approvedJobs ?? jobs.filter(j => j.approvalStatus === 'APPROVED' && j.status === 'ACTIVE').length;
  const rejectedCount = adminStats?.rejectedJobs ?? jobs.filter(j => j.approvalStatus === 'REJECTED' || j.status === 'REJECTED').length;
  const candidateCount = adminStats?.totalCandidates ?? users.filter(u => u.role === 'CANDIDATE').length;
  const recruiterCount = adminStats?.totalRecruiters ?? users.filter(u => u.role === 'RECRUITER').length;

  return (
    <div className="space-y-7 animate-fade-in max-w-6xl mx-auto">
      
      {/* Blueprint Screen 6: Top Header with Timeframe Dropdown */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            SuperAdmin Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            System overview and platform management.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
            <span>Last 30 Days</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            Live Production
          </span>
        </div>
      </div>

      {/* Blueprint Screen 6: 4 Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Card 1: Total Users */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Users</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{adminStats?.totalUsers ?? users.length}</span>
            <p className="text-[11px] text-[#4338CA] font-semibold mt-0.5">
              {candidateCount} Seekers • {recruiterCount} Recruiters
            </p>
          </div>
        </div>

        {/* Card 2: Job Posted */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Job Postings</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{adminStats?.totalJobs ?? jobs.length}</span>
            <p className="text-[11px] text-purple-600 font-semibold mt-0.5">
              {approvedCount} Approved • {rejectedCount} Rejected
            </p>
          </div>
        </div>

        {/* Card 3: Pending Approvals */}
        <div
          onClick={() => {
            setJobStatusFilter('PENDING');
            setActiveAdminTab('approvals');
          }}
          className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between cursor-pointer hover:border-amber-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Pending Approval</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-amber-600">
              {adminStats?.pendingJobs ?? pendingJobs.length}
            </span>
            <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Awaiting Review</p>
          </div>
        </div>

        {/* Card 4: New Companies */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Companies</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{companies.length}</span>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Registered Partners</p>
          </div>
        </div>

      </div>

      {/* Admin Tabs */}
      <div className="flex border-b border-purple-100 gap-2 p-1.5 bg-[#F5F3FF] rounded-xl text-xs font-bold max-w-md border">
        <button
          onClick={() => setActiveAdminTab('overview')}
          className={`flex-1 py-2 rounded-lg transition-all ${
            activeAdminTab === 'overview' ? 'bg-[#4338CA] text-white shadow-sm' : 'text-slate-600 hover:text-[#4338CA]'
          }`}
        >
          Overview & Growth
        </button>
        <button
          onClick={() => setActiveAdminTab('approvals')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeAdminTab === 'approvals' ? 'bg-[#4338CA] text-white shadow-sm' : 'text-slate-600 hover:text-[#4338CA]'
          }`}
        >
          <span>Job Approvals</span>
          {pendingJobs.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#EC4899] text-white text-[10px] flex items-center justify-center font-bold">
              {pendingJobs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveAdminTab('users')}
          className={`flex-1 py-2 rounded-lg transition-all ${
            activeAdminTab === 'users' ? 'bg-[#4338CA] text-white shadow-sm' : 'text-slate-600 hover:text-[#4338CA]'
          }`}
        >
          Manage Users
        </button>
      </div>

      {/* Blueprint Screen 6: Overview - Platform Growth Chart & Top Companies */}
      {activeAdminTab === 'overview' && (
        <div className="space-y-6">
          {/* Action Required: Pending Job Approvals Banner */}
          {pendingJobs.length > 0 && (
            <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-6 shadow-sm animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <span className="p-2.5 rounded-xl bg-amber-500 text-white shadow-sm flex items-center justify-center">
                    <Clock className="w-5 h-5 animate-pulse" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {pendingJobs.length} Job Vacanc{pendingJobs.length > 1 ? 'ies' : 'y'} Pending SuperAdmin Approval
                    </h3>
                    <p className="text-xs text-slate-600">
                      Review recruiter job postings below. Once approved, vacancies are instantly published live to job seekers with automated candidate email alerts.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveAdminTab('approvals')}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all whitespace-nowrap self-start sm:self-auto"
                >
                  Manage All Approvals ({pendingJobs.length}) →
                </button>
              </div>

              <div className="space-y-3">
                {pendingJobs.map((j) => (
                  <div key={j.id} className="bg-white border border-amber-200/70 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm hover:border-amber-300 transition-all">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-sm">{j.title}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-100">
                          {j.companyName || 'Hiring Organization'}
                        </span>
                        {j.vacanciesCount && (
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold border border-purple-100">
                            {j.vacanciesCount} Vacanc{j.vacanciesCount > 1 ? 'ies' : 'y'}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-100">
                          Pending Approval
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-3 flex-wrap">
                        <span>📍 {j.location}</span>
                        <span>🎓 {j.department}</span>
                        <span>💼 {j.experienceLevel}</span>
                        {j.minSalary && (
                          <span>💰 ₹{(j.minSalary / 100000).toFixed(1)} - ₹{((j.maxSalary || j.minSalary * 1.5) / 100000).toFixed(1)} LPA</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setDetailJob(j)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                      <button
                        onClick={() => onApproveJob(j.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve & Publish Live
                      </button>
                      <button
                        onClick={() => {
                          setReasonText('');
                          setReasonModal({ job: j, mode: 'reject' });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center gap-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Platform Growth Chart (8 cols) */}
          <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Platform Growth</h3>
              <div className="flex items-center gap-4 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-[#4338CA]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4338CA]" /> Users
                </span>
                <span className="flex items-center gap-1.5 text-[#EC4899]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" /> Jobs
                </span>
              </div>
            </div>

            {/* SVG Visual Representation of the Growth Curve */}
            <div className="h-56 w-full pt-4 flex flex-col justify-end">
              <svg className="w-full h-44 overflow-visible" viewBox="0 0 500 160">
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4338CA" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#4338CA" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Grid Lines */}
                <line x1="0" y1="40" x2="500" y2="40" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="120" x2="500" y2="120" stroke="#f1f5f9" strokeWidth="1" />
                
                {/* Users Primary Curve */}
                <path
                  d="M0,140 C100,120 150,70 250,60 C350,50 400,25 500,20 L500,160 L0,160 Z"
                  fill="url(#blueGrad)"
                />
                <path
                  d="M0,140 C100,120 150,70 250,60 C350,50 400,25 500,20"
                  fill="none"
                  stroke="#4338CA"
                  strokeWidth="3"
                />

                {/* Jobs Accent Curve */}
                <path
                  d="M0,150 C100,140 180,110 260,95 C340,80 420,60 500,45"
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="2.5"
                  strokeDasharray="4 2"
                />
              </svg>
              {/* X-Axis Dates */}
              <div className="flex justify-between text-[11px] font-semibold text-slate-400 pt-2 border-t border-slate-100">
                <span>Nov 1</span>
                <span>Nov 8</span>
                <span>Nov 15</span>
                <span>Nov 22</span>
                <span>Nov 30</span>
              </div>
            </div>
          </div>

          {/* Registered Partner Companies Card (4 cols) */}
          <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Partner Companies</h3>
              <span className="text-xs font-bold text-[#4338CA]">{companies.length} Total</span>
            </div>

            <div className="space-y-3 pt-1">
              {companies.length > 0 ? (
                companies.slice(0, 5).map((comp) => (
                  <div key={comp.id} className="flex items-center justify-between p-3 rounded-2xl bg-purple-50/50 hover:bg-purple-100/50 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-purple-200 flex items-center justify-center font-black text-[#4338CA] text-sm shadow-sm">
                        {comp.name ? comp.name.charAt(0).toUpperCase() : '🏢'}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-900">{comp.name}</h5>
                        <span className="text-[11px] text-slate-400">{comp.activeJobsCount || 0} Vacancies</span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  No employer companies registered yet.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Recent Registrations & Recent Job Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#4338CA]" /> Recent Registrations
              </h3>
              <button
                type="button"
                onClick={() => setActiveAdminTab('users')}
                className="text-xs font-bold text-[#4338CA] hover:underline"
              >
                View All Users
              </button>
            </div>
            {(adminStats?.recentRegistrations && adminStats.recentRegistrations.length > 0 ? adminStats.recentRegistrations : users.slice(-5).reverse()).length > 0 ? (
              <div className="divide-y divide-slate-100">
                {(adminStats?.recentRegistrations && adminStats.recentRegistrations.length > 0
                  ? adminStats.recentRegistrations
                  : users.slice(-5).reverse()
                ).slice(0, 5).map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{u.fullName}</p>
                      <p className="text-slate-400">{u.email}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No recent registrations.</p>
            )}
          </div>

          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#4338CA]" /> Recent Job Activities
              </h3>
              <button
                type="button"
                onClick={() => {
                  setJobStatusFilter('ALL');
                  setActiveAdminTab('approvals');
                }}
                className="text-xs font-bold text-[#4338CA] hover:underline"
              >
                View All Jobs
              </button>
            </div>
            {(adminStats?.recentJobActivities && adminStats.recentJobActivities.length > 0 ? adminStats.recentJobActivities : jobs.slice(0, 5)).length > 0 ? (
              <div className="divide-y divide-slate-100">
                {(adminStats?.recentJobActivities && adminStats.recentJobActivities.length > 0
                  ? adminStats.recentJobActivities
                  : jobs.slice(0, 5)
                ).slice(0, 5).map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-slate-400">{item.companyName || 'Company'}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                      item.approvalStatus === 'APPROVED' && item.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.approvalStatus === 'REJECTED' || item.status === 'REJECTED' || item.status === 'SUSPENDED'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {item.status === 'SUSPENDED' ? 'SUSPENDED' : item.approvalStatus || item.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No recent job activity.</p>
            )}
          </div>
        </div>
        </div>
      )}

      {/* Approvals & Job Management Tab */}
      {activeAdminTab === 'approvals' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Job Postings & Approvals</h3>
              <p className="text-xs text-slate-500 mt-0.5">Review pending vacancies, inspect details, approve, reject with feedback, or suspend suspicious postings.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
                {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setJobStatusFilter(status)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      jobStatusFilter === status ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void onRefreshPendingJobs()}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Refresh
              </button>
            </div>
          </div>
          {effectivePendingJobs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No job postings match the {jobStatusFilter.toLowerCase()} filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {effectivePendingJobs.map((j) => {
                const isApproved = j.approvalStatus === 'APPROVED' && j.status === 'ACTIVE';
                const isRejectedOrSuspended = j.approvalStatus === 'REJECTED' || j.status === 'REJECTED' || j.status === 'SUSPENDED';
                return (
                <div key={j.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">{j.title}</h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-100">
                        {j.companyName || 'Hiring Organization'}
                      </span>
                      {j.vacanciesCount && (
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold border border-purple-100">
                          {j.vacanciesCount} Vacanc{j.vacanciesCount > 1 ? 'ies' : 'y'}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isApproved
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isRejectedOrSuspended
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {j.status === 'SUSPENDED' ? 'SUSPENDED' : isApproved ? 'APPROVED' : isRejectedOrSuspended ? 'REJECTED' : 'PENDING'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-3 flex-wrap">
                      <span>📍 {j.location}</span>
                      <span>🎓 {j.department}</span>
                      <span>💼 {j.experienceLevel}</span>
                      {j.minSalary && (
                        <span>💰 ₹{(j.minSalary / 100000).toFixed(1)} - ₹{((j.maxSalary || j.minSalary * 1.5) / 100000).toFixed(1)} LPA</span>
                      )}
                    </div>
                    {j.rejectionReason && (
                      <p className="text-xs text-rose-600 mt-1">
                        <strong>Reason:</strong> {j.rejectionReason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setDetailJob(j)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </button>
                    {!isApproved && (
                      <button
                        onClick={() => onApproveJob(j.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve & Publish</span>
                      </button>
                    )}
                    {!isRejectedOrSuspended && (
                      <button
                        onClick={() => {
                          setReasonText('');
                          setReasonModal({ job: j, mode: isApproved && onSuspendJob ? 'suspend' : 'reject' });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center gap-1.5"
                      >
                        {isApproved && onSuspendJob ? <Ban className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        <span>{isApproved && onSuspendJob ? 'Suspend' : 'Reject'}</span>
                      </button>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeAdminTab === 'users' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Platform Users</h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">{u.fullName}</h4>
                  <span className="text-slate-400">{u.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                    {u.role}
                  </span>
                  {u.role !== 'ADMIN' && (
                    <button
                      onClick={() => onToggleUserStatus(u.id, u.status)}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] ${
                        u.status === 'ACTIVE'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Job Details Modal */}
      {detailJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-blue-600">{detailJob.companyName || 'Hiring Organization'}</p>
                <h3 className="text-xl font-bold text-slate-900">{detailJob.title}</h3>
              </div>
              <button type="button" onClick={() => setDetailJob(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-slate-600">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100">📍 {detailJob.location}</span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100">💼 {detailJob.employmentType}</span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100">🎓 {detailJob.experienceLevel}</span>
              {detailJob.vacanciesCount && (
                <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-bold">{detailJob.vacanciesCount} Vacancies</span>
              )}
            </div>
            <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4 whitespace-pre-line">
              {detailJob.description}
            </div>
            {detailJob.requiredSkills && detailJob.requiredSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {detailJob.requiredSkills.map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold">
                    {sk}
                  </span>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDetailJob(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              {detailJob.approvalStatus !== 'APPROVED' && (
                <button
                  type="button"
                  onClick={() => {
                    onApproveJob(detailJob.id);
                    setDetailJob(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Approve & Publish
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject / Suspend With Reason Modal */}
      {reasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {reasonModal.mode === 'suspend' ? 'Suspend Job Posting' : 'Reject Job Posting'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{reasonModal.job.title}</p>
              </div>
              <button type="button" onClick={() => setReasonModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Reason shown to recruiter {reasonModal.mode === 'reject' ? '*' : '(optional)'}
              </label>
              <textarea
                rows={3}
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder={reasonModal.mode === 'suspend'
                  ? 'Explain why this job was suspended...'
                  : 'Explain why this job cannot be published (e.g., incomplete requirements, unclear compensation)...'}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReasonModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const trimmed = reasonText.trim() || (reasonModal.mode === 'suspend' ? 'Suspended by administrator' : 'Did not meet publishing guidelines');
                  if (reasonModal.mode === 'suspend' && onSuspendJob) {
                    onSuspendJob(reasonModal.job.id, trimmed);
                  } else {
                    onRejectJob(reasonModal.job.id, trimmed);
                  }
                  setReasonModal(null);
                  setReasonText('');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                {reasonModal.mode === 'suspend' ? 'Confirm Suspend' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
