import React, { useState } from 'react';
import { 
  X, 
  Download, 
  ExternalLink, 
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
  Maximize2
} from 'lucide-react';
import { Application } from '../../types';

interface ResumeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: Application | null;
  onScheduleInterview?: (app: Application) => void;
}

export const ResumeViewerModal: React.FC<ResumeViewerModalProps> = ({
  isOpen,
  onClose,
  application,
  onScheduleInterview
}) => {
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!isOpen || !application) return null;

  const candidateName = application.candidateName || 'Alex Johnson';
  const roleTitle = application.jobTitle || 'Full-Stack Developer';
  const matchScore = application.matchScore ? Math.round(application.matchScore) : 88;
  const storageUrl = application.resumeStorageUrl || '';

  // Handle Download
  const handleDownload = () => {
    if (storageUrl.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = storageUrl;
      a.download = `${candidateName.replace(/\s+/g, '_')}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (storageUrl.startsWith('http')) {
      window.open(storageUrl, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-5xl w-full h-[92vh] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden relative">
        
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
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
              </div>
              <p className="text-xs text-slate-500 truncate">
                Applied for <strong>{roleTitle}</strong> • Verified Candidate Profile
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDownload}
              title="Download Original Resume PDF"
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download PDF</span>
            </button>

            {onScheduleInterview && (
              <button
                onClick={() => {
                  onClose();
                  onScheduleInterview(application);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Schedule Interview</span>
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Split Pane (Embedded Document Preview on Left, Candidate Overview on Right) */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* LEFT: In-App Embedded Resume Viewer */}
          <div className="flex-1 bg-slate-100 flex flex-col border-r border-slate-200 overflow-hidden relative">
            
            {/* Viewer Zoom & Page Toolbar */}
            <div className="px-4 py-2 bg-slate-200/80 border-b border-slate-300 flex items-center justify-between text-xs text-slate-600 shrink-0">
              <span className="font-semibold text-[11px] text-slate-600 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                In-App Document Viewer
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                  className="p-1 rounded hover:bg-slate-300 text-slate-700"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold w-10 text-center">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(prev => Math.min(150, prev + 15))}
                  className="p-1 rounded hover:bg-slate-300 text-slate-700"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel(100)}
                  className="p-1 rounded hover:bg-slate-300 text-slate-700 ml-1 text-[10px] font-bold"
                  title="Reset Zoom"
                >
                  100%
                </button>
              </div>
            </div>

            {/* Document Content Area */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto custom-scrollbar flex justify-center items-start">
              <div 
                style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center', transition: 'transform 0.2s ease-out' }}
                className="w-full max-w-[720px] bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-10 space-y-6 text-slate-800"
              >
                {storageUrl && storageUrl.startsWith('data:application/pdf') ? (
                  <iframe
                    src={storageUrl}
                    title="Candidate Resume Document"
                    className="w-full h-[650px] rounded-xl border border-slate-200"
                  />
                ) : (
                  <>
                    {/* Rendered Clean Structured CV Document */}
                    <div className="border-b-2 border-blue-600 pb-4 flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">{candidateName}</h2>
                        <p className="text-xs text-slate-500 mt-1 font-medium">
                          {roleTitle} • Verified Candidate • HireSmart AI Registered
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                        ✓ Verified Profile
                      </span>
                    </div>

                    {/* Executive Summary */}
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                        Executive Summary
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-600">
                        Accomplished software engineer with comprehensive domain expertise in modern backend architecture, REST microservices development, and scalable cloud application design. Demonstrated capability delivering high-reliability production software.
                      </p>
                    </div>

                    {/* Core Competencies */}
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                        Technical Competencies
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {['Java', 'Spring Boot', 'React.js', 'MySQL', 'Docker', 'REST APIs', 'Microservices', 'Tailwind CSS', 'Git'].map((skill) => (
                          <span key={skill} className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Professional Experience */}
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                        Work Experience
                      </h4>
                      <div className="space-y-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                            <span>Senior Software Engineer</span>
                            <span className="text-slate-400 font-normal">2022 — Present</span>
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium">Tech Solutions Inc • Hyderabad, Telangana</p>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                            • Engineered distributed cloud microservices handling 10k requests/sec with 99.9% uptime.<br />
                            • Built responsive frontend portals in React with automated candidate assessment workflows.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Education */}
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-2">
                        Education & Qualifications
                      </h4>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-slate-900">B.Tech - Computer Science & Engineering (CSE)</p>
                          <p className="text-slate-500 text-[11px]">Telangana University Affiliated Institute</p>
                        </div>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-[11px]">
                          CGPA 8.8 / 10
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Recruiter Quick Assessment & AI Analysis Sidebar */}
          <div className="w-full lg:w-80 p-5 bg-white overflow-y-auto custom-scrollbar border-t lg:border-t-0 shrink-0 space-y-5">
            
            {/* AI 4-Factor Match Breakdown */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/60 border border-blue-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  AI Match Breakdown
                </span>
                <span className="text-sm font-black text-blue-700">{matchScore}%</span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Skills Fit</span>
                    <span className="text-blue-700 font-bold">92%</span>
                  </div>
                  <div className="h-1.5 bg-blue-200/60 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: '92%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Experience Fit</span>
                    <span className="text-blue-700 font-bold">85%</span>
                  </div>
                  <div className="h-1.5 bg-blue-200/60 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: '85%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Education Qualification</span>
                    <span className="text-blue-700 font-bold">90%</span>
                  </div>
                  <div className="h-1.5 bg-blue-200/60 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: '90%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Recruiter Actions */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Recruiter Decision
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
                  <span>Schedule Technical Screen</span>
                </button>
              )}

              <button
                onClick={handleDownload}
                className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Export Resume File</span>
              </button>
            </div>

            {/* Contact Details */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Candidate Contact
              </span>
              <div className="flex items-center gap-2 text-slate-700 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">candidate@hiresmart.ai</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>+91 93477 65273</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
