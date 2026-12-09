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
  ChevronRight,
  X,
  MessageSquare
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
  unreadNotificationCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  onOpenUpload,
  onOpenCreateJob,
  unreadNotificationCount = 0,
  isOpenMobile = false,
  onCloseMobile
}) => {
  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col justify-between min-h-full h-full bg-[#111827]">
      <div>
        {/* Brand Logo matching Blueprint Screens 4-12 */}
        <div 
          onClick={() => {
            if (user.role === 'CANDIDATE') handleTabClick('candidate-dashboard');
            else if (user.role === 'RECRUITER') handleTabClick('recruiter-dashboard');
            else handleTabClick('admin-dashboard');
          }}
          className="flex items-center justify-between px-6 py-5 border-b border-gray-800/80 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white block">
                HireSmart <span className="text-blue-400">AI</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-400 block tracking-wider uppercase">
                {user.role === 'CANDIDATE' ? 'Job Seeker' : (user.role === 'RECRUITER' ? 'Recruiter' : 'SuperAdmin')}
              </span>
            </div>
          </div>
          {onCloseMobile && (
            <button 
              type="button" 
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-gray-800"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <div className="px-3.5 py-5">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2.5">
            MENU
          </div>

          <nav className="space-y-1">
            {/* 1. JOB SEEKER NAVIGATION (Exact match to Blueprint Screen 4) */}
            {user.role === 'CANDIDATE' && (
              <>
                <button
                  onClick={() => handleTabClick('candidate-dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'candidate-dashboard'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => handleTabClick('jobs')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'jobs'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Explore Jobs</span>
                </button>

                <button
                  onClick={() => handleTabClick('candidate-pipeline')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'candidate-pipeline'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>My Applications</span>
                </button>

                <button
                  onClick={() => handleTabClick('ai-resume')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'ai-resume'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Award className="w-4 h-4 shrink-0" />
                  <span>AI Resume Score</span>
                </button>

                <button
                  onClick={() => handleTabClick('ai-interview')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'ai-interview'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <span>Mock Interview</span>
                </button>

                <button
                  onClick={() => handleTabClick('notifications')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">Notifications</span>
                  {unreadNotificationCount > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-blue-500 text-white text-[10px] leading-5 text-center">
                      {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => handleTabClick('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <UserIcon className="w-4 h-4 shrink-0" />
                  <span>Profile</span>
                </button>

                <button
                  onClick={() => handleTabClick('profile')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-gray-800/70 transition-all"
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
                  onClick={() => handleTabClick('recruiter-dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'recruiter-dashboard'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => {
                    onOpenCreateJob();
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-blue-400 hover:text-white hover:bg-blue-600/20 transition-all"
                >
                  <PlusCircle className="w-4 h-4 shrink-0 text-blue-400" />
                  <span>Post Job</span>
                </button>

                <button
                  onClick={() => handleTabClick('recruiter-jobs')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'recruiter-jobs'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Job Vacancies</span>
                </button>

                <button
                  onClick={() => handleTabClick('recruiter-dashboard')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-gray-800/70 transition-all"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Manage Applicants</span>
                </button>

                <button
                  onClick={() => handleTabClick('recruiter-dashboard')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-gray-800/70 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Shortlisted</span>
                </button>

                <button
                  onClick={() => handleTabClick('notifications')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">Notifications</span>
                  {unreadNotificationCount > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-blue-500 text-white text-[10px] leading-5 text-center">
                      {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => handleTabClick('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Building className="w-4 h-4 shrink-0" />
                  <span>Company Profile</span>
                </button>

                <button
                  onClick={() => handleTabClick('profile')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-gray-800/70 transition-all"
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
                  onClick={() => handleTabClick('admin-dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'admin-dashboard'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => handleTabClick('admin-users')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'admin-users'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Manage Users</span>
                </button>

                <button
                  onClick={() => handleTabClick('admin-dashboard')}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-gray-800/70 transition-all"
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Manage Jobs</span>
                </button>

                <button
                  onClick={() => handleTabClick('notifications')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">Notifications</span>
                  {unreadNotificationCount > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-blue-500 text-white text-[10px] leading-5 text-center">
                      {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => handleTabClick('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span>Settings</span>
                </button>
              </>
            )}

            <button
              onClick={() => handleTabClick('community')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'community'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-gray-800/70'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Community</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Bottom Section: Quick Access Card & Sign Out */}
      <div className="p-3.5 space-y-3">
        {/* Quick Access Card */}
        <div className="p-3.5 rounded-2xl bg-[#1f2937] border border-gray-800 text-xs">
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center mb-2">
            <Briefcase className="w-3.5 h-3.5" />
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
    </div>
  );

  return (
    <>
      {/* 1. DESKTOP PERMANENT SIDEBAR: Fixed 100% full-height on desktop, never scrolls away */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 bg-[#111827] text-slate-300 border-r border-gray-800 flex-col justify-between overflow-y-auto sidebar-scrollbar select-none z-30 h-screen min-h-screen">
        {navContent}
      </aside>

      {/* 2. MOBILE DRAWER OVERLAY: Appears only when triggered on mobile */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop Blur Overlay */}
          <div 
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Off-canvas Slide-out Drawer */}
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#111827] text-slate-300 shadow-2xl flex flex-col justify-between overflow-y-auto sidebar-scrollbar z-50 animate-slide-right select-none">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
