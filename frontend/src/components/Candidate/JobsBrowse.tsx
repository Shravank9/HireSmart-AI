import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  MapPin, 
  IndianRupee, 
  Briefcase, 
  Building, 
  CheckCircle2, 
  Sparkles, 
  X,
  ChevronRight,
  ShieldCheck,
  Lock,
  UploadCloud,
  FileText,
  Paperclip,
  Bookmark,
  Edit3,
  PowerOff,
  SlidersHorizontal
} from 'lucide-react';
import { Job, Resume, JobMatchResult } from '../../types';
import { api } from '../../services/api';
import { formatSalaryInr } from '../../utils/currency';

interface JobsBrowseProps {
  jobs: Job[];
  resumes: Resume[];
  currentUserRole?: string;
  savedJobIds?: number[];
  recommendedSkills?: string[];
  onToggleSaveJob?: (job: Job) => Promise<void>;
  onEditJob?: (job: Job) => void;
  onCloseJob?: (job: Job) => Promise<void>;
  onApply: (job: Job, resumeId: number, customResume: Resume | undefined, consentToShareResume: boolean) => Promise<void>;
  onOpenUpload: () => void;
}

export const JobsBrowse: React.FC<JobsBrowseProps> = ({
  jobs,
  resumes,
  currentUserRole = 'CANDIDATE',
  savedJobIds = [],
  recommendedSkills = [],
  onToggleSaveJob,
  onEditJob,
  onCloseJob,
  onApply,
  onOpenUpload
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState('All');
  const [minSalaryLpa, setMinSalaryLpa] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'all' | 'recommended' | 'saved'>('all');
  const [recruiterStatusTab, setRecruiterStatusTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'CLOSED'>('ALL');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobMatch, setJobMatch] = useState<JobMatchResult | null>(null);
  const [isMatchingJob, setIsMatchingJob] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<number>(resumes[0]?.id || 1);
  const [hasApplied, setHasApplied] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedResume, setAttachedResume] = useState<Resume | null>(null);
  const [isAttaching, setIsAttaching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consentToShareResume, setConsentToShareResume] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!attachedResume && resumes.length > 0 && !resumes.some(resume => resume.id === selectedResumeId)) {
      setSelectedResumeId(resumes[0].id);
    }
  }, [attachedResume, resumes, selectedResumeId]);

  useEffect(() => {
    if (!selectedJob || currentUserRole !== 'CANDIDATE' || resumes.length === 0) {
      setJobMatch(null);
      return;
    }
    let cancelled = false;
    setIsMatchingJob(true);
    setJobMatch(null);
    const activeResume = resumes.find(r => r.id === selectedResumeId) || resumes[0];
    api.matchJob(activeResume.candidateId, selectedJob.id)
      .then((res) => {
        if (!cancelled && res.data) {
          setJobMatch(res.data as JobMatchResult);
        }
      })
      .catch(() => {
        if (!cancelled) setJobMatch(null);
      })
      .finally(() => {
        if (!cancelled) setIsMatchingJob(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedJob, currentUserRole, resumes, selectedResumeId]);

  const ALL_SKILLS = ['All', 'Java', 'Python', 'React.js', 'Spring Boot', 'Node.js', 'SQL', 'AWS', 'Docker', 'Microservices'];

  const approvedJobs = useMemo(() => {
    if (currentUserRole === 'RECRUITER' || currentUserRole === 'ADMIN') {
      return jobs;
    }
    return jobs.filter(j => j.approvalStatus === 'APPROVED' && j.status === 'ACTIVE');
  }, [jobs, currentUserRole]);

  const availableLocations = useMemo(() => {
    const locs = new Set<string>();
    approvedJobs.forEach(j => {
      if (j.location) locs.add(j.location.trim());
    });
    return ['All', ...Array.from(locs).sort()];
  }, [approvedJobs]);

  const normalizedCandidateSkills = useMemo(() => {
    return recommendedSkills.map(s => s.toLowerCase().trim()).filter(Boolean);
  }, [recommendedSkills]);

  const filteredJobs = useMemo(() => {
    return approvedJobs.filter(job => {
      if (currentUserRole === 'CANDIDATE') {
        if (viewMode === 'saved' && !savedJobIds.includes(job.id)) {
          return false;
        }
        if (viewMode === 'recommended' && normalizedCandidateSkills.length > 0) {
          const hasMatchingSkill = (job.requiredSkills || []).some(sk =>
            normalizedCandidateSkills.some(cs => sk.toLowerCase().includes(cs) || cs.includes(sk.toLowerCase()))
          );
          if (!hasMatchingSkill) return false;
        }
      }

      if (currentUserRole === 'RECRUITER' && recruiterStatusTab !== 'ALL') {
        if (recruiterStatusTab === 'PENDING' && !(job.approvalStatus === 'PENDING_APPROVAL' || job.approvalStatus === 'PENDING' || job.status === 'PENDING')) return false;
        if (recruiterStatusTab === 'APPROVED' && !(job.approvalStatus === 'APPROVED' && job.status === 'ACTIVE')) return false;
        if (recruiterStatusTab === 'REJECTED' && !(job.approvalStatus === 'REJECTED' || job.status === 'REJECTED')) return false;
        if (recruiterStatusTab === 'CLOSED' && !(job.status === 'CLOSED' || job.status === 'SUSPENDED')) return false;
      }

      const matchesSearch = searchQuery === '' ||
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.companyName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.requiredSkills || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesSkill = selectedSkill === 'All' ||
        (job.requiredSkills || []).some(s => s.toLowerCase().includes(selectedSkill.toLowerCase()));

      const matchesLocation = locationFilter === 'All' ||
        (job.location || '').toLowerCase().includes(locationFilter.toLowerCase());

      const matchesExp = experienceFilter === 'All' ||
        (job.experienceLevel || '').toLowerCase().includes(experienceFilter.toLowerCase());

      const matchesType = employmentTypeFilter === 'All' ||
        job.employmentType === employmentTypeFilter;

      const salaryCeiling = job.maxSalary ?? job.minSalary ?? 0;
      const matchesSalary = minSalaryLpa === 0 || salaryCeiling >= minSalaryLpa * 100000;

      return matchesSearch && matchesSkill && matchesLocation && matchesExp && matchesType && matchesSalary;
    });
  }, [
    approvedJobs,
    currentUserRole,
    viewMode,
    savedJobIds,
    normalizedCandidateSkills,
    recruiterStatusTab,
    searchQuery,
    selectedSkill,
    locationFilter,
    experienceFilter,
    employmentTypeFilter,
    minSalaryLpa
  ]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsAttaching(true);
      setErrorMessage('');
      try {
        const { data } = await api.uploadResume(file);
        if (!data.resume?.id) {
          throw new Error('The server did not confirm that this resume was saved.');
        }
        setAttachedFile(file);
        setAttachedResume(data.resume);
        setSelectedResumeId(data.resume.id);
      } catch (error: unknown) {
        const message = axios.isAxiosError<{ error?: string; message?: string }>(error)
          ? error.response?.data?.message || error.response?.data?.error || error.message
          : error instanceof Error ? error.message : 'Resume upload failed.';
        setErrorMessage(message);
      } finally {
        setIsAttaching(false);
      }
    }
  };

  const handleApplyClick = async () => {
    if (!selectedJob) return;
    if (!consentToShareResume) {
      setErrorMessage('Please consent to sharing this resume with the recruiter to apply.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onApply(selectedJob, attachedResume?.id ?? selectedResumeId, attachedResume || undefined, consentToShareResume);
      setHasApplied(true);
      setTimeout(() => {
        setSelectedJob(null);
        setHasApplied(false);
        setAttachedFile(null);
        setAttachedResume(null);
        setConsentToShareResume(false);
      }, 1500);
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ error?: string; message?: string }>(error)
        ? error.response?.data?.message || error.response?.data?.error || error.message
        : error instanceof Error ? error.message : 'Application submission failed.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      
      {/* Search Header (Facebook/YouTube clean white style with comfortable medium text) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold mb-2 border border-blue-100">
          <ShieldCheck className="w-4 h-4 text-blue-600" /> Verified Opportunities
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Explore Job Vacancies
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
          Browse open positions across top engineering companies. Apply directly with your uploaded resume and automated AI matching.
        </p>

        {/* Search Input */}
        <div className="mt-5 relative max-w-2xl">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by job title, skill (Java, Spring Boot, React), location..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white placeholder-slate-400 transition-all shadow-sm"
          />
        </div>

        {/* Skill Pills (YouTube style filter pills) */}
        <div className="mt-4 flex flex-wrap gap-2">
          {ALL_SKILLS.map((sk) => (
            <button
              key={sk}
              onClick={() => setSelectedSkill(sk)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                selectedSkill === sk
                  ? 'bg-[#4338CA] text-white shadow-sm shadow-[#4338CA]/30'
                  : 'bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-[#4338CA]'
              }`}
            >
              {sk}
            </button>
          ))}
        </div>

        {/* Multi-Criteria Filters + Candidate View Tabs / Recruiter Status Tabs */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {currentUserRole === 'CANDIDATE' && (
            <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1 self-start">
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Jobs ({approvedJobs.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('recommended')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'recommended' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Recommended
              </button>
              <button
                type="button"
                onClick={() => setViewMode('saved')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  viewMode === 'saved' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Saved ({savedJobIds.length})
              </button>
            </div>
          )}

          {currentUserRole === 'RECRUITER' && (
            <div className="inline-flex flex-wrap p-1 bg-slate-100 rounded-xl gap-1 self-start">
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CLOSED'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRecruiterStatusTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    recruiterStatusTab === tab ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500 font-semibold mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
            </span>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by location"
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableLocations.map((loc) => (
                <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>
              ))}
            </select>
            <select
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
              aria-label="Filter by experience"
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">Any Experience</option>
              <option value="Fresher">Fresher / Entry</option>
              <option value="Junior">Junior (1-3 yrs)</option>
              <option value="Mid">Mid-Level</option>
              <option value="Senior">Senior</option>
            </select>
            <select
              value={employmentTypeFilter}
              onChange={(e) => setEmploymentTypeFilter(e.target.value)}
              aria-label="Filter by job type"
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>
            <select
              value={minSalaryLpa}
              onChange={(e) => setMinSalaryLpa(Number(e.target.value))}
              aria-label="Filter by minimum salary"
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={0}>Any Salary</option>
              <option value={3}>₹3+ LPA</option>
              <option value={6}>₹6+ LPA</option>
              <option value={10}>₹10+ LPA</option>
              <option value={15}>₹15+ LPA</option>
              <option value={25}>₹25+ LPA</option>
            </select>
            {(locationFilter !== 'All' || experienceFilter !== 'All' || employmentTypeFilter !== 'All' || minSalaryLpa > 0 || selectedSkill !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSkill('All');
                  setLocationFilter('All');
                  setExperienceFilter('All');
                  setEmploymentTypeFilter('All');
                  setMinSalaryLpa(0);
                  setViewMode('all');
                }}
                className="px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 font-bold"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-2 text-xs sm:text-sm text-slate-600">
        <div>
          Showing <strong className="text-slate-900">{filteredJobs.length}</strong> active job vacancies
          {selectedSkill !== 'All' && <span> for <strong>{selectedSkill}</strong></span>}
        </div>
        <span className="text-[11px] sm:text-xs text-slate-500 font-medium">All Compensation in Indian Rupee (₹ INR)</span>
      </div>

      {/* Jobs Feed Grid */}
      {filteredJobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900">No Job Postings Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or skill filter to discover matching opportunities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              onClick={() => {
                setSelectedJob(job);
                setErrorMessage('');
                setConsentToShareResume(false);
              }}
              className="bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-sm font-bold text-blue-600 flex items-center gap-1.5 mb-1">
                      <Building className="w-4 h-4 text-blue-600 shrink-0" />
                      {job.companyName || 'Hiring Organization'}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {job.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    {job.vacanciesCount && (
                      <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">
                        {job.vacanciesCount} Openings
                      </span>
                    )}
                    {(currentUserRole === 'RECRUITER' || currentUserRole === 'ADMIN') && (
                      job.status === 'SUSPENDED' ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold border border-rose-200">
                          Suspended
                        </span>
                      ) : job.status === 'CLOSED' ? (
                        <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300">
                          Closed
                        </span>
                      ) : (job.approvalStatus === 'REJECTED' || job.status === 'REJECTED') ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
                          ✕ Rejected
                        </span>
                      ) : (job.approvalStatus === 'APPROVED' && job.status === 'ACTIVE') ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                          ✓ Live
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                          ⏳ Pending Approval
                        </span>
                      )
                    )}
                    {currentUserRole === 'CANDIDATE' && onToggleSaveJob && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void onToggleSaveJob(job);
                        }}
                        title={savedJobIds.includes(job.id) ? 'Remove from saved jobs' : 'Save job'}
                        aria-label={savedJobIds.includes(job.id) ? 'Unsave job' : 'Save job'}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          savedJobIds.includes(job.id)
                            ? 'bg-purple-50 border-purple-200 text-[#4338CA]'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-[#4338CA] hover:border-purple-200'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${savedJobIds.includes(job.id) ? 'fill-current' : ''}`} />
                      </button>
                    )}
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold whitespace-nowrap">
                      {job.employmentType.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Location, Department, and Salary (Indian Rupee ₹) */}
                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 mt-3 font-medium">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" /> {job.location}
                  </span>
                  {job.department && (
                    <span className="flex items-center gap-1 text-slate-600 text-xs bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                      🎓 {job.department}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                    <IndianRupee className="w-3.5 h-3.5 shrink-0" /> {formatSalaryInr(job.minSalary, job.maxSalary)}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                {job.rejectionReason && (job.approvalStatus === 'REJECTED' || job.status === 'REJECTED' || job.status === 'SUSPENDED') && (
                  <div className="mt-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <strong>Admin Note:</strong> {job.rejectionReason}
                  </div>
                )}

                {/* Skills Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-sm">
                <span className="text-slate-500 font-medium">{job.experienceLevel}</span>
                {currentUserRole === 'RECRUITER' ? (
                  <div className="flex items-center gap-2">
                    {onEditJob && job.status !== 'CLOSED' && job.status !== 'SUSPENDED' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditJob(job);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                    )}
                    {onCloseJob && job.status !== 'CLOSED' && job.status !== 'SUSPENDED' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void onCloseJob(job);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1"
                      >
                        <PowerOff className="w-3.5 h-3.5" /> Close
                      </button>
                    )}
                    <span className="font-bold text-blue-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Details <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                ) : (
                  <span className="font-bold text-blue-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    View Details & Apply <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Details & Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setSelectedJob(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-sm font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-4 h-4" /> {selectedJob.companyName}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {selectedJob.title}
              </h2>
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600 font-medium items-center">
                <span>📍 {selectedJob.location}</span>
                <span>💼 {selectedJob.employmentType.replace('_', ' ')}</span>
                {selectedJob.vacanciesCount && (
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">
                    {selectedJob.vacanciesCount} Openings
                  </span>
                )}
                {selectedJob.department && (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                    🎓 {selectedJob.department}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                  {selectedJob.experienceLevel}
                </span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5" /> {formatSalaryInr(selectedJob.minSalary, selectedJob.maxSalary)}
                </span>
              </div>
            </div>

            {/* Verification Banner */}
            <div className="mt-4 p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> Verified Employer
              </span>
              <span className="text-xs text-slate-500">Applications dispatched directly to hiring manager</span>
            </div>

            <div className="mt-6 space-y-5 text-sm text-slate-700">
              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs mb-2">
                  Job Description & Scope:
                </h4>
                <p className="leading-relaxed whitespace-pre-line text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {selectedJob.description}
                </p>
              </div>

              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs mb-2">
                  Target Technical & Core Skills:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.requiredSkills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs font-semibold"
                    >
                      ✓ {sk}
                    </span>
                  ))}
                </div>
              </div>

              {currentUserRole === 'CANDIDATE' && resumes.length > 0 && (
                <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4338CA] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Job Match Score
                    </span>
                    {isMatchingJob ? (
                      <span className="text-xs text-slate-500">Calculating match...</span>
                    ) : jobMatch ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-purple-200 text-[#4338CA] font-extrabold text-sm">
                        {Math.round(jobMatch.overallScore)} / 100
                      </span>
                    ) : null}
                  </div>
                  {jobMatch && (
                    <>
                      <div className="grid grid-cols-4 gap-2 text-[11px] text-center">
                        <div className="bg-white rounded-lg p-1.5 border border-purple-100">
                          <span className="text-slate-400 block">Skills</span>
                          <strong className="text-slate-800">{Math.round(jobMatch.skillsScore)}%</strong>
                        </div>
                        <div className="bg-white rounded-lg p-1.5 border border-purple-100">
                          <span className="text-slate-400 block">Exp</span>
                          <strong className="text-slate-800">{Math.round(jobMatch.experienceScore)}%</strong>
                        </div>
                        <div className="bg-white rounded-lg p-1.5 border border-purple-100">
                          <span className="text-slate-400 block">Projects</span>
                          <strong className="text-slate-800">{Math.round(jobMatch.projectsScore)}%</strong>
                        </div>
                        <div className="bg-white rounded-lg p-1.5 border border-purple-100">
                          <span className="text-slate-400 block">Edu</span>
                          <strong className="text-slate-800">{Math.round(jobMatch.educationScore)}%</strong>
                        </div>
                      </div>
                      {jobMatch.matchedSkills && jobMatch.matchedSkills.length > 0 && (
                        <p className="text-xs text-emerald-700">
                          <strong>Matched Skills:</strong> {jobMatch.matchedSkills.join(', ')}
                        </p>
                      )}
                      {jobMatch.missingSkills && jobMatch.missingSkills.length > 0 && (
                        <p className="text-xs text-amber-700">
                          <strong>Missing Skills:</strong> {jobMatch.missingSkills.join(', ')}
                        </p>
                      )}
                      {jobMatch.recommendation && (
                        <p className="text-xs text-slate-600">{jobMatch.recommendation}</p>
                      )}
                    </>
                  )}
                </div>
              )}

              {currentUserRole === 'CANDIDATE' && (
                <>
              {/* Resume Selector & Direct Resume Upload */}
              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs">
                    Attach or Select PDF Resume:
                  </h4>
                  <label className="cursor-pointer text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors">
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>+ Upload New Resume File</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                {isAttaching ? (
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin text-blue-600" />
                    <span>Uploading and analyzing resume securely...</span>
                  </div>
                ) : attachedFile ? (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                        RESUME
                      </div>
                      <div>
                        <span className="font-bold text-sm text-slate-900 block">{attachedFile.name}</span>
                        <span className="text-xs text-slate-500">{(attachedFile.size / 1024).toFixed(1)} KB • Saved securely and attached</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Attached
                      </span>
                      <label className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
                        Change
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : resumes.length > 0 ? (
                  <div className="space-y-2">
                    {resumes.map((res) => (
                      <label
                        key={res.id}
                        className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                          selectedResumeId === res.id
                            ? 'border-blue-500 bg-blue-50/50 text-blue-900'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="resumeSelection"
                            checked={selectedResumeId === res.id}
                            onChange={() => {
                              setSelectedResumeId(res.id);
                              setAttachedFile(null);
                              setAttachedResume(null);
                            }}
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <div>
                            <span className="font-bold text-sm block">{res.originalFilename}</span>
                            <span className="text-xs text-slate-500">{(res.fileSize / 1024).toFixed(1)} KB • Saved securely</span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-600">✓ Ready</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <label className="p-6 border-2 border-dashed border-blue-200 hover:border-blue-400 bg-blue-50/40 rounded-2xl cursor-pointer flex flex-col items-center justify-center text-center transition-all group">
                    <UploadCloud className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform mb-2" />
                    <span className="text-sm font-bold text-slate-900">Choose a resume to apply</span>
                    <span className="text-xs text-slate-500 mt-1">Supports PDF, DOC, DOCX up to 15 MB</span>
                    <span className="mt-3 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm">
                      Browse PDF File
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

            <label className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={consentToShareResume}
                onChange={(event) => {
                  setConsentToShareResume(event.target.checked);
                  setErrorMessage('');
                }}
                className="mt-0.5 text-blue-600 focus:ring-blue-500"
              />
              <span>I consent to sharing this resume with the recruiter for this job application.</span>
            </label>

            {errorMessage && (
              <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}
                </>
              )}
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSelectedJob(null);
                  setAttachedFile(null);
                  setAttachedResume(null);
                  setConsentToShareResume(false);
                  setErrorMessage('');
                }}
                disabled={isSubmitting || isAttaching}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-bold transition-colors"
              >
                Close
              </button>

              {currentUserRole === 'CANDIDATE' && (
                <>
                  {onToggleSaveJob && (
                    <button
                      type="button"
                      onClick={() => void onToggleSaveJob(selectedJob)}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition-colors flex items-center gap-1.5 ${
                        savedJobIds.includes(selectedJob.id)
                          ? 'bg-purple-50 border-purple-200 text-[#4338CA]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${savedJobIds.includes(selectedJob.id) ? 'fill-current' : ''}`} />
                      {savedJobIds.includes(selectedJob.id) ? 'Saved' : 'Save Job'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleApplyClick}
                    disabled={(!attachedFile && resumes.length === 0) || hasApplied || isSubmitting || isAttaching || !consentToShareResume}
                    className="px-6 py-2.5 bg-gradient-to-r from-[#4338CA] to-[#7C3AED] hover:from-[#3730a3] hover:to-[#6d28d9] text-white font-bold text-sm rounded-xl shadow-md shadow-[#4338CA]/25 transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                  {hasApplied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Application Submitted!
                    </>
                  ) : isSubmitting ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#EC4899]" /> Submit Application with Resume
                    </>
                  )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
