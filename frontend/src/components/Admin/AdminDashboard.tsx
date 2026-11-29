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
  ArrowUpRight 
} from 'lucide-react';
import { User, Company, Job } from '../../types';

interface AdminDashboardProps {
  users: User[];
  companies: Company[];
  jobs: Job[];
  onToggleUserStatus: (userId: number, currentStatus: string) => void;
  onApproveJob: (jobId: number) => void;
  onRejectJob: (jobId: number) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  users,
  companies,
  jobs,
  onToggleUserStatus,
  onApproveJob,
  onRejectJob
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'approvals' | 'users'>('overview');
  const [userSearch, setUserSearch] = useState('');

  const pendingJobs = jobs.filter(j => j.approvalStatus === 'PENDING_APPROVAL');

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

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
            <span className="text-3xl font-extrabold text-slate-900">{users.length ? users.length : '1,250'}</span>
            <p className="text-[11px] text-blue-600 font-semibold mt-0.5">Verified Accounts</p>
          </div>
        </div>

        {/* Card 2: Job Posted */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Job Posted</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{jobs.length ? jobs.length : '320'}</span>
            <p className="text-[11px] text-purple-600 font-semibold mt-0.5">Active & Pending</p>
          </div>
        </div>

        {/* Card 3: Success Rate */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Success Rate</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-emerald-600">89%</span>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Placement Accuracy</p>
          </div>
        </div>

        {/* Card 4: New Companies */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">New Companies</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{companies.length || 12}</span>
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

          {/* Top Companies Card (4 cols) */}
          <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Top Companies</h3>
              <span className="text-xs font-bold text-blue-600">View All</span>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-blue-600 text-sm shadow-sm">
                    G
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Google</h5>
                    <span className="text-[11px] text-slate-400">42 Postings</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-emerald-600 text-sm shadow-sm">
                    M
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Microsoft</h5>
                    <span className="text-[11px] text-slate-400">28 Postings</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-amber-600 text-sm shadow-sm">
                    A
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Amazon</h5>
                    <span className="text-[11px] text-slate-400">35 Postings</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Approvals Tab */}
      {activeAdminTab === 'approvals' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Pending Job Approvals</h3>
          {pendingJobs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No vacancies currently pending SuperAdmin approval.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingJobs.map((j) => (
                <div key={j.id} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{j.title}</h4>
                    <span className="text-xs text-slate-500">{j.companyName} • {j.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onApproveJob(j.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => onRejectJob(j.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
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
                  <button
                    onClick={() => onToggleUserStatus(u.id, u.status)}
                    className={`px-3 py-1 rounded-lg font-bold text-[11px] ${
                      u.status === 'ACTIVE'
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
