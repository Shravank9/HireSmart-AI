import React, { useState } from 'react';
import {
  Briefcase,
  LogOut,
  Sparkles,
  Video,
  Menu,
  X
} from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onForRecruiters?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onLogout,
  activeTab,
  setActiveTab,
  onForRecruiters
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer select-none" 
            onClick={() => {
              if (user) {
                if (user.role === 'CANDIDATE') setActiveTab('candidate-dashboard');
                else if (user.role === 'RECRUITER') setActiveTab('recruiter-dashboard');
                else if (user.role === 'ADMIN') setActiveTab('admin-dashboard');
              } else {
                setActiveTab('home');
              }
            }}
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm font-bold">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-1">
                HireSmart <span className="text-blue-600">AI</span>
              </span>
            </div>
          </div>

          {/* Public Navigation (Visitors / Logged Out) */}
          {!user && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => navigate('home')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'home' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => navigate('jobs')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'jobs' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Find Jobs
              </button>
              <button
                type="button"
                onClick={() => navigate('community')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'community' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Community
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onForRecruiters) onForRecruiters();
                  else navigate('auth');
                  setMobileMenuOpen(false);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:text-[#4338CA] transition-all"
              >
                For Recruiters
              </button>
            </nav>
          )}

          {/* Navigation Items (ONLY FOR LOGGED-IN ROLE) */}
          {user && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {user.role === 'CANDIDATE' && (
                <>
                  <button
                    onClick={() => setActiveTab('jobs')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === 'jobs' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    Browse Jobs
                  </button>
                  <button
                    onClick={() => setActiveTab('candidate-dashboard')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === 'candidate-dashboard' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    My Applications
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-resume')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'ai-resume' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" /> AI Resume Studio
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-interview')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                      activeTab === 'ai-interview' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    <Video className="w-4 h-4" /> AI Mock Interview
                  </button>
                </>
              )}

              {user.role === 'RECRUITER' && (
                <>
                  <button
                    onClick={() => setActiveTab('recruiter-dashboard')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === 'recruiter-dashboard' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    Applicant Pipeline
                  </button>
                  <button
                    onClick={() => setActiveTab('recruiter-jobs')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === 'recruiter-jobs' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    My Job Posts
                  </button>
                </>
              )}

              {user.role === 'ADMIN' && (
                <>
                  <button
                    onClick={() => setActiveTab('admin-dashboard')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === 'admin-dashboard' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    Admin Analytics & Approvals
                  </button>
                  <button
                    onClick={() => setActiveTab('admin-users')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === 'admin-users' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    User Management
                  </button>
                </>
              )}
            </nav>
          )}

          {/* User Profile & Sign Out (Strict Single Role) */}
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="block text-xs font-bold text-slate-900 truncate max-w-[160px]">
                  {user.fullName}
                </span>
                <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 uppercase tracking-wide border border-blue-200">
                  {user.role === 'CANDIDATE' ? 'Job Seeker' : user.role === 'RECRUITER' ? 'Recruiter' : 'SuperAdmin'}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-600 hover:text-red-600 text-xs font-semibold transition-colors shadow-sm"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm bg-[#4338CA] hover:bg-[#3730a3] text-white flex items-center gap-1.5"
              >
                <span>Sign In / Register</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle public menu"
                className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          )}

        </div>

        {/* Mobile Public Drawer */}
        {!user && mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 py-3 flex flex-col gap-1">
            <button type="button" onClick={() => navigate('home')} className="text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100">Home</button>
            <button type="button" onClick={() => navigate('jobs')} className="text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100">Find Jobs</button>
            <button type="button" onClick={() => navigate('community')} className="text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100">Community</button>
            <button type="button" onClick={() => { if (onForRecruiters) onForRecruiters(); else navigate('auth'); setMobileMenuOpen(false); }} className="text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100">For Recruiters</button>
          </div>
        )}
      </div>
    </header>
  );
};
