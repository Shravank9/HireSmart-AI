import React from 'react';
import { 
  LayoutGrid, 
  Briefcase, 
  FileText, 
  Send, 
  Video, 
  User as UserIcon, 
  LogOut, 
  Sparkles,
  PlusCircle,
  Users,
  Building,
  CheckCircle2,
  Bell,
  Settings,
  ShieldCheck,
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenUpload: () => void;
  onOpenCreateJob: () => void;
  onOpenImprovementModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  onOpenUpload,
  onOpenCreateJob
}) => {
  return (
    <aside className="w-64 bg-[#111c2e] text-slate-300 border-r border-slate-800 flex flex-col justify-between shrink-0 min-h-screen sticky top-0 h-screen overflow-y-auto custom-scrollbar select-none">
      <div>
        {/* Brand Logo matching Blueprint Screens 4-12 */}
        <div 
          onClick={() => {
            if (user.role === 'CANDIDATE') setActiveTab('candidate-dashboard');
            else if (user.role === 'RECRUITER') setActiveTab('recruiter-dashboard');
            else setActiveTab('admin-dashboard');
          }}
          className="flex items-center gap-3 px-6 py-6 border-b border-slate-800/80 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/20">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white block">
              HireSmart<span className="text-blue-500"> AI</span>
            </span>
            <span className="text-[10px] font-semibold text-slate-400 block tracking-wider uppercase">
              {user.role === 'CANDIDATE' ? 'Job Seeker' : (user.role === 'RECRUITER' ? 'Recruiter' : 'SuperAdmin')}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="px-3.5 py-5">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2.5">
            MENU
          </div>

          <nav className="space-y-1">
            {/* 1. JOB SEEKER NAVIGATION (Exact match to Blueprint Screen 4) */}
            {user.role === 'CANDIDATE' && (
              <>
                <button
                  onClick={() => setActiveTab('candidate-dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'candidate-dashboard'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => setActiveTab('jobs')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'jobs'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Explore Jobs</span>
                </button>

                <button
                  onClick={() => setActiveTab('candidate-pipeline')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'candidate-pipeline'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>My Applications</span>
                </button>

                <button
                  onClick={() => setActiveTab('ai-resume')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'ai-resume'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Award className="w-4 h-4 shrink-0" />
                  <span>AI Resume Score</span>
                </button>

                <button
                  onClick={() => setActiveTab('ai-interview')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'ai-interview'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <span>Mock Interview</span>
                </button>

                <button
                  onClick={() => setActiveTab('notifications')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Notifications</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <UserIcon className="w-4 h-4 shrink-0" />
                  <span>Profile</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span>Settings</span>
                </button>
              </>
            )}

            {/* 2. RECRUITER NAVIGATION (Exact match to Blueprint Screen 5) */}
            {user.role === 'RECRUITER' && (
              <>
                <button
                  onClick={() => setActiveTab('recruiter-dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'recruiter-dashboard'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={onOpenCreateJob}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-blue-400 hover:text-white hover:bg-blue-600/20 transition-all"
                >
                  <PlusCircle className="w-4 h-4 shrink-0 text-blue-400" />
                  <span>Post Job</span>
                </button>

                <button
                  onClick={() => setActiveTab('recruiter-jobs')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'recruiter-jobs'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Job Vacancies</span>
                </button>

                <button
                  onClick={() => setActiveTab('recruiter-dashboard')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Manage Applicants</span>
                </button>

                <button
                  onClick={() => setActiveTab('recruiter-dashboard')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Shortlisted</span>
                </button>

                <button
                  onClick={() => setActiveTab('notifications')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Notifications</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Building className="w-4 h-4 shrink-0" />
                  <span>Company Profile</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span>Settings</span>
                </button>
              </>
            )}

            {/* 3. SUPERADMIN NAVIGATION (Exact match to Blueprint Screen 6) */}
            {user.role === 'ADMIN' && (
              <>
                <button
                  onClick={() => setActiveTab('admin-dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'admin-dashboard'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => setActiveTab('admin-users')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'admin-users'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Manage Users</span>
                </button>

                <button
                  onClick={() => setActiveTab('admin-dashboard')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Manage Jobs</span>
                </button>

                <button
                  onClick={() => setActiveTab('notifications')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Notifications</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span>Settings</span>
                </button>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Bottom Section: Quick Access Card & Sign Out */}
      <div className="p-3.5 space-y-3">
        {/* Quick Access Card */}
        <div className="p-3.5 rounded-2xl bg-slate-800/70 border border-slate-700/60 text-xs">
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2">
            <Sparkles className="w-3.5 h-3.5 fill-current" />
          </div>
          <h4 className="font-bold text-white text-[11px] leading-tight">
            HireSmart AI Platform
          </h4>
          <p className="text-[10px] text-slate-400 mt-1">
            Real-time talent matching & AI automated hiring.
          </p>
        </div>

        {/* Sign Out Button (Blueprint Screen 13 Trigger) */}
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 text-xs font-bold transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
