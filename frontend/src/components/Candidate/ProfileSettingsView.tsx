import React, { useState } from 'react';
import { User as UserIcon, Mail, Phone, MapPin, Shield, Settings, Edit3, CheckCircle2, GraduationCap, Building, Key } from 'lucide-react';
import { User } from '../../types';

interface ProfileSettingsViewProps {
  currentUser: User | null;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({ currentUser }) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'settings' | 'security'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName || 'Vamshi Ambatipudi');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [location, setLocation] = useState('Hyderabad, India');
  const [college, setCollege] = useState('CMR Technical Campus (CMRTC), Hyderabad');
  const [degree, setDegree] = useState('B.Tech - Artificial Intelligence & Machine Learning');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Sub tabs: Profile | Settings | Security (Matching Blueprint Screen 12) */}
      <div className="flex border-b border-slate-200 bg-white rounded-2xl p-2 px-4 shadow-sm gap-2">
        <button
          onClick={() => setActiveSubTab('profile')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'profile'
              ? 'bg-[#4338CA] text-white shadow-md shadow-[#4338CA]/25'
              : 'text-slate-600 hover:text-[#4338CA] hover:bg-[#F5F3FF]'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Profile</span>
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'settings'
              ? 'bg-[#4338CA] text-white shadow-md shadow-[#4338CA]/25'
              : 'text-slate-600 hover:text-[#4338CA] hover:bg-[#F5F3FF]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>

        <button
          onClick={() => setActiveSubTab('security')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'security'
              ? 'bg-[#4338CA] text-white shadow-md shadow-[#4338CA]/25'
              : 'text-slate-600 hover:text-[#4338CA] hover:bg-[#F5F3FF]'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Profile updated successfully!</span>
        </div>
      )}

      {/* 1. PROFILE TAB */}
      {activeSubTab === 'profile' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* User Header Card */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
                {fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'VA'}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{fullName}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wide">
                    {currentUser?.role === 'CANDIDATE' ? 'Job Seeker' : (currentUser?.role === 'RECRUITER' ? 'Recruiter' : 'SuperAdmin')}
                  </span>
                  <span className="text-xs text-slate-400">• Active Member</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Cancel Editing' : 'Edit Profile'}</span>
            </button>
          </div>

          {/* User Details Form / Grid */}
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">College / University</label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                  <span className="text-sm font-semibold text-slate-900">{currentUser?.email || 'candidate@email.com'}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</span>
                  <span className="text-sm font-semibold text-slate-900">{phone}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-purple-600 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Location</span>
                  <span className="text-sm font-semibold text-slate-900">{location}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Education & College</span>
                  <span className="text-sm font-semibold text-slate-900 block truncate">{college}</span>
                  <span className="text-xs text-slate-500">{degree}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. SETTINGS TAB */}
      {activeSubTab === 'settings' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">Platform Preferences</h3>
          <div className="space-y-4 divide-y divide-slate-100 text-sm">
            <div className="pt-3 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">Email Notifications</span>
                <span className="text-xs text-slate-500">Receive automated interview requests and match alerts.</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">AI Resume Auto-Match</span>
                <span className="text-xs text-slate-500">Automatically calculate match percentage for new vacancies.</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">SMS Alerts</span>
                <span className="text-xs text-slate-500">Get OTP codes and interview reminders via SMS.</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
            </div>
          </div>
        </div>
      )}

      {/* 3. SECURITY TAB */}
      {activeSubTab === 'security' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Key className="w-5 h-5 text-blue-600" /> Account Security
          </h3>
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs text-blue-900 space-y-1">
            <span className="font-bold block">Two-Factor Authentication (OTP Protected)</span>
            <span>Your account is safeguarded with Gmail SMTP OTP verification and Google Identity OAuth 2.0.</span>
          </div>

          <div className="space-y-3 pt-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Active Session Details</span>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block">Current Web Session</span>
                <span className="text-slate-500">JWT Token Active • Status: Verified</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                Secure
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
