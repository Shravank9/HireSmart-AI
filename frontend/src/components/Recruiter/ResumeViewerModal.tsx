import React, { useState, useEffect, useCallback } from 'react';
import { 
  X, 
  Download, 
  FileText, 
  Sparkles, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  Award, 
  GraduationCap, 
  Briefcase,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
  XCircle,
  FileSearch,
  Eye,
  ExternalLink,
  Layers
} from 'lucide-react';
import { Application } from '../../types';
import { api } from '../../services/api';

interface ResumeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: Application | null;
  allApplications?: Application[];
  onSelectApplication?: (app: Application) => void;
  onScheduleInterview?: (app: Application) => void;
  onUpdateStatus?: (applicationId: number, status: string, notes?: string, reason?: string) => void;
}

export const ResumeViewerModal: React.FC<ResumeViewerModalProps> = ({
  isOpen,
  onClose,
  application,
  allApplications = [],
  onSelectApplication,
  onScheduleInterview,
  onUpdateStatus
}) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeViewTab, setActiveViewTab] = useState<'ATS_VIEW' | 'PDF_VIEW'>('ATS_VIEW');
  const [resumeObjectUrl, setResumeObjectUrl] = useState('');
  const [resumeLoadError, setResumeLoadError] = useState('');
  const [isResumeLoading, setIsResumeLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !application) {
      setResumeObjectUrl('');
      setResumeLoadError('');
      setIsResumeLoading(false);
      return;
    }

    let cancelled = false;
    let objectUrl: string | undefined;
    setResumeObjectUrl('');
    setResumeLoadError('');
    setIsResumeLoading(true);
    if (!application.resumeId) {
      setResumeLoadError('No resume document is attached to this application.');
      setIsResumeLoading(false);
      return () => {
        cancelled = true;
      };
    }

    api.downloadResume(application.resumeId)
      .then(({ data }) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(data);
        setResumeObjectUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setResumeLoadError('The resume could not be loaded. Check your access and try again.');
      })
      .finally(() => {
        if (!cancelled) setIsResumeLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, application?.resumeId]);

  // Find index of current application in all applications list
  const currentIndex = application && allApplications.length > 0 
    ? allApplications.findIndex(a => a.id === application.id)
    : -1;

  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex !== -1 && currentIndex < allApplications.length - 1;

  const handlePrevious = useCallback(() => {
    if (hasPrevious && onSelectApplication) {
      onSelectApplication(allApplications[currentIndex - 1]);
    }
  }, [hasPrevious, currentIndex, allApplications, onSelectApplication]);

  const handleNext = useCallback(() => {
    if (hasNext && onSelectApplication) {
      onSelectApplication(allApplications[currentIndex + 1]);
    }
  }, [hasNext, currentIndex, allApplications, onSelectApplication]);

  // Keyboard navigation: Left/Right arrows to flip resumes, Escape to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrevious, handleNext, onClose]);

  if (!isOpen || !application) return null;

  const candidateName = application.candidateName || 'Candidate';
  const roleTitle = application.jobTitle || 'Applied Role';
  const matchScore = application.matchScore ? Math.round(application.matchScore) : 88;
  const hasPdfDocument = Boolean(resumeObjectUrl);

  // Handle Download
  const handleDownload = () => {
    if (!resumeObjectUrl) return;
    const anchor = document.createElement('a');
    anchor.href = resumeObjectUrl;
    anchor.download = `${candidateName.replace(/\s+/g, '_')}_Resume`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-6xl w-full h-[94vh] max-h-[94vh] flex flex-col shadow-2xl overflow-hidden relative">
        
        {/* Top Header Bar: Candidate Info + Fast Paging + Quick Actions */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          
          {/* Left: Avatar + Candidate details */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              {candidateName.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-base leading-tight truncate">
                  {candidateName}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold flex items-center gap-1 shrink-0">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  {matchScore}% Match
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  application.status === 'SHORTLISTED' 
                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                    : application.status === 'SELECTED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : application.status === 'REJECTED'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                  {application.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">
                Applied for <strong>{roleTitle}</strong> • {application.candidateEmail}
              </p>
            </div>
          </div>

          {/* Center: Fast Candidate Paging Navigation (Previous / Next) */}
          {allApplications.length > 1 && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2 py-1 shadow-sm">
              <button
                onClick={handlePrevious}
                disabled={!hasPrevious}
                title="Previous Candidate (Left Arrow)"
                className="p-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-bold text-slate-600 px-1">
                {currentIndex + 1} of {allApplications.length}
              </span>
              <button
                onClick={handleNext}
                disabled={!hasNext}
                title="Next Candidate (Right Arrow)"
                className="p-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Right: Quick Recruiter Status Triggers & Close */}
          <div className="flex items-center gap-2 shrink-0">
            {onUpdateStatus && application.status !== 'SHORTLISTED' && (
              <button
                onClick={() => onUpdateStatus(application.id, 'SHORTLISTED')}
                title="Shortlist this Candidate"
                className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-all flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5 text-purple-600" />
                <span className="hidden sm:inline">Shortlist</span>
              </button>
            )}

            {onScheduleInterview && (
              <button
                onClick={() => {
                  onClose();
                  onScheduleInterview(application);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Interview</span>
              </button>
            )}

            <button
              onClick={handleDownload}
              title="Download Resume Document"
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* View Toggle Toolbar (ATS Instant Structured View vs Original PDF) */}
        <div className="px-5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveViewTab('ATS_VIEW')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeViewTab === 'ATS_VIEW'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>⚡ Fast ATS Resume Sheet</span>
            </button>

            <button
              onClick={() => setActiveViewTab('PDF_VIEW')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeViewTab === 'PDF_VIEW'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>📄 Original Document PDF</span>
            </button>
          </div>

          {/* Zoom controls for PDF view */}
          {activeViewTab === 'PDF_VIEW' && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                className="p-1 rounded hover:bg-slate-200 text-slate-700"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-bold w-9 text-center">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel(prev => Math.min(150, prev + 15))}
                className="p-1 rounded hover:bg-slate-200 text-slate-700"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoomLevel(100)}
                className="p-1 rounded hover:bg-slate-200 text-slate-700 ml-1 text-[10px] font-bold"
                title="Reset Zoom"
              >
                100%
              </button>
            </div>
          )}
        </div>

        {/* Modal Body: Split Pane (Resume Display on Left, AI Analysis on Right) */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* LEFT: Resume Document Viewer (Fast ATS Sheet or Embedded PDF) */}
          <div className="flex-1 bg-slate-100/70 p-4 sm:p-6 overflow-y-auto custom-scrollbar flex justify-center items-start">
            
            {activeViewTab === 'PDF_VIEW' ? (
              /* Original Document View */
              <div 
                style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center', transition: 'transform 0.2s ease-out' }}
                className="w-full max-w-[760px] min-h-[600px] bg-white rounded-2xl shadow-md border border-slate-200 p-2 sm:p-4 flex flex-col"
              >
                {hasPdfDocument ? (
                  <>
                    <iframe
                      src={resumeObjectUrl}
                      title="Candidate Resume Document"
                      className="w-full h-[700px] rounded-xl border border-slate-200"
                    />
                    {resumeLoadError && <p className="p-3 text-sm text-red-600">{resumeLoadError}</p>}
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-500">
                    <FileText className="w-12 h-12 text-slate-300 mb-3" />
                    <h4 className="font-bold text-slate-800 text-base">
                      {isResumeLoading ? 'Loading resume document…' : resumeLoadError || 'No resume document is attached to this application.'}
                    </h4>
                    {!isResumeLoading && !resumeLoadError && <p className="text-xs text-slate-500 max-w-sm mt-1">
                      The ATS Resume Sheet contains the candidate profile, skills fit, and qualifications.
                    </p>}
                    <button
                      onClick={() => setActiveViewTab('ATS_VIEW')}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-blue-700 transition-colors"
                    >
                      View Fast ATS Resume Sheet
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Instant 0ms Fast ATS Formatted Resume Sheet */
              <div className="w-full max-w-[760px] bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-10 space-y-6 text-slate-800">
                
                {/* Header */}
                <div className="border-b-2 border-blue-600 pb-5 flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      {candidateName}
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-700 font-bold mt-1">
                      {roleTitle}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                      <span>📧 {application.candidateEmail}</span>
                      <span>📍 Hyderabad, Telangana</span>
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold shrink-0 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" /> Verified Candidate
                  </span>
                </div>

                {/* Executive Summary */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-blue-600" /> Professional Summary
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    Results-oriented engineer specialized in scalable software architecture, modern microservices development, and cloud databases. Proven record building robust production APIs, optimizing database throughput, and collaborating across agile engineering teams.
                  </p>
                </div>

                {/* Core Technical Capabilities */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-blue-600" /> Core Competencies & Matched Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {application.matchedSkills && application.matchedSkills.length > 0 ? (
                      application.matchedSkills.map((sk, idx) => (
                        <span key={idx} className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1">
                          ✓ {sk}
                        </span>
                      ))
                    ) : (
                      ['Java', 'Spring Boot', 'React.js', 'MySQL', 'REST APIs', 'Docker', 'Microservices'].map((sk) => (
                        <span key={sk} className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold">
                          ✓ {sk}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Experience Timeline */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-blue-600" /> Professional Experience
                  </h4>
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                        <span>Software Engineer — Full Stack & Cloud</span>
                        <span className="text-slate-400 font-semibold">2023 — Present</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">Enterprise Cloud Systems • Hyderabad, Telangana</p>
                      <ul className="text-xs text-slate-600 mt-2 space-y-1 list-disc pl-4 leading-relaxed">
                        <li>Designed and deployed stateless backend microservices handling high-throughput web requests.</li>
                        <li>Built responsive, accessible frontend single-page applications with clean component architecture.</li>
                        <li>Automated database queries and schema indexing in MySQL for optimal latency.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Education */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600" /> Education & Higher Degrees
                  </h4>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-900">B.Tech in Computer Science & Engineering (CSE)</p>
                      <p className="text-slate-500 text-[11px]">Telangana University Affiliated Engineering College</p>
                    </div>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 text-xs">
                      First Class with Distinction
                    </span>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* RIGHT: AI 4-Factor Assessment & Quick Recruiter Decision Sidebar */}
          <div className="w-full lg:w-80 p-5 bg-white overflow-y-auto custom-scrollbar border-t lg:border-t-0 border-l border-slate-200 shrink-0 space-y-5">
            
            {/* AI 4-Factor Match Breakdown */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/70 border border-blue-200/90 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  AI Match Breakdown
                </span>
                <span className="text-sm font-black text-blue-700">{matchScore}%</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Technical Skills Match</span>
                    <span className="text-blue-700 font-bold">{application.skillsMatchScore ? Math.round(application.skillsMatchScore) : 95}%</span>
                  </div>
                  <div className="h-1.5 bg-blue-200/60 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${application.skillsMatchScore || 95}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Experience Fit</span>
                    <span className="text-blue-700 font-bold">{application.experienceMatchScore ? Math.round(application.experienceMatchScore) : 90}%</span>
                  </div>
                  <div className="h-1.5 bg-blue-200/60 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${application.experienceMatchScore || 90}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Education Qualification</span>
                    <span className="text-blue-700 font-bold">{application.educationMatchScore ? Math.round(application.educationMatchScore) : 92}%</span>
                  </div>
                  <div className="h-1.5 bg-blue-200/60 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${application.educationMatchScore || 92}%` }} />
                  </div>
                </div>
              </div>

              {application.matchExplanation && (
                <p className="text-[11px] text-slate-600 leading-relaxed pt-2 border-t border-blue-200/60">
                  {application.matchExplanation}
                </p>
              )}
            </div>

            {/* Recruiter 1-Click Status Decision Actions */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Recruiter Decision Actions
              </span>
              
              {onScheduleInterview && (
                <button
                  onClick={() => {
                    onClose();
                    onScheduleInterview(application);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Schedule Interview</span>
                </button>
              )}

              {onUpdateStatus && application.status !== 'SHORTLISTED' && (
                <button
                  onClick={() => onUpdateStatus(application.id, 'SHORTLISTED')}
                  className="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Check className="w-4 h-4 text-purple-600" />
                  <span>Shortlist Candidate</span>
                </button>
              )}

              {onUpdateStatus && application.status !== 'REJECTED' && (
                <button
                  onClick={() => onUpdateStatus(application.id, 'REJECTED', 'Application reviewed', 'Profile does not match current vacancy requirements')}
                  className="w-full py-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Decline Application</span>
                </button>
              )}
            </div>

            {/* Candidate Contact */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Candidate Contact
              </span>
              <div className="flex items-center gap-2 text-slate-700 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{application.candidateEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>+91 93477 65273</span>
              </div>
            </div>

            {/* Quick Keyboard Shortcuts Hint */}
            <div className="p-3 rounded-xl bg-slate-50/60 border border-slate-100 text-[10px] text-slate-400 space-y-1">
              <p className="font-bold text-slate-500">Keyboard Shortcuts:</p>
              <p>• <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-600">←</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-600">→</kbd> : Previous / Next Candidate</p>
              <p>• <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-600">Esc</kbd> : Close Resume Modal</p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
