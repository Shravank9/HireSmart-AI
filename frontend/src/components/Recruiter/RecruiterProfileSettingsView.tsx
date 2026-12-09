import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Building, CheckCircle2, Loader2, Save, User as UserIcon } from 'lucide-react';
import { RecruiterProfile, RecruiterProfileUpdate, User } from '../../types';
import { api } from '../../services/api';

interface RecruiterProfileSettingsViewProps {
  currentUser: User;
  onProfileUpdated: (fullName: string) => void;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return error.response?.data?.error || error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const emptyProfile = (currentUser: User): RecruiterProfile => ({
  userId: currentUser.id,
  email: currentUser.email,
  fullName: currentUser.fullName,
  companyName: currentUser.companyName || ''
});

export const RecruiterProfileSettingsView: React.FC<RecruiterProfileSettingsViewProps> = ({
  currentUser,
  onProfileUpdated
}) => {
  const [profile, setProfile] = useState<RecruiterProfile>(() => emptyProfile(currentUser));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage('');
    api.getRecruiterProfile()
      .then(({ data }) => {
        if (active) setProfile(data);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(getErrorMessage(error, 'Could not load the recruiter profile.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser.id]);

  const setField = (field: keyof RecruiterProfileUpdate, value: string) => {
    setProfile((previous) => ({ ...previous, [field]: value }));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    setSaved(false);
    const request: RecruiterProfileUpdate = {
      fullName: profile.fullName.trim(),
      phone: profile.phone || '',
      designation: profile.designation || '',
      department: profile.department || '',
      companyName: profile.companyName.trim(),
      companyEmail: profile.companyEmail || '',
      companyWebsite: profile.companyWebsite || '',
      companyDescription: profile.companyDescription || '',
      industry: profile.industry || '',
      companyLocation: profile.companyLocation || '',
      companyLogoUrl: profile.companyLogoUrl || ''
    };
    try {
      const { data } = await api.updateRecruiterProfile(request);
      setProfile(data);
      onProfileUpdated(data.fullName);
      setSaved(true);
      if (currentUser.email) {
        api.notifyProfileUpdated({
          email: currentUser.email,
          fullName: data.fullName,
          updatedFields: ['Recruiter and company profile']
        }).catch((error: unknown) => console.error('Profile update email notification failed.', error));
      }
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not save your recruiter profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div role="status" className="flex items-center justify-center gap-2 rounded-2xl bg-white p-12 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading recruiter profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <Building className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-bold text-slate-900">Recruiter and company profile</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">Keep your contact and company details current before posting jobs.</p>
        </div>

        {errorMessage && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}
        {saved && (
          <div role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> Profile saved.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <UserIcon className="h-4 w-4 text-slate-500" /> Recruiter details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Full name
                <input required maxLength={150} value={profile.fullName} onChange={(event) => setField('fullName', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Account email
                <input disabled value={profile.email} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Phone
                <input required maxLength={30} value={profile.phone || ''} onChange={(event) => setField('phone', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Designation
                <input required maxLength={100} value={profile.designation || ''} onChange={(event) => setField('designation', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Department
                <input maxLength={100} value={profile.department || ''} onChange={(event) => setField('department', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Company contact email
                <input required type="email" maxLength={254} value={profile.companyEmail || ''} onChange={(event) => setField('companyEmail', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
            </div>
          </section>

          <section className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Building className="h-4 w-4 text-slate-500" /> Company details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Company name
                <input required maxLength={200} value={profile.companyName} onChange={(event) => setField('companyName', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Website
                <input required type="url" maxLength={500} value={profile.companyWebsite || ''} onChange={(event) => setField('companyWebsite', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Industry
                <input required maxLength={100} value={profile.industry || ''} onChange={(event) => setField('industry', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                Company location
                <input required maxLength={150} value={profile.companyLocation || ''} onChange={(event) => setField('companyLocation', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700 sm:col-span-2">
                Company logo URL
                <input type="url" maxLength={500} value={profile.companyLogoUrl || ''} onChange={(event) => setField('companyLogoUrl', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700 sm:col-span-2">
                Company description
                <textarea required rows={4} maxLength={5000} value={profile.companyDescription || ''} onChange={(event) => setField('companyDescription', event.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              </label>
            </div>
          </section>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
