import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Briefcase, 
  GraduationCap, 
  TrendingUp, 
  FileText,
  Lightbulb,
  Download,
  Trash2,
  RefreshCw,
  Eye,
  X,
  ShieldCheck
} from 'lucide-react';
import { Resume, ResumeAnalysis } from '../../types';
import { api } from '../../services/api';

interface AiResumeAnalysisViewProps {
  analysis: ResumeAnalysis | null;
  resumes?: Resume[];
  onSelectResumeAnalysis?: (resume: Resume) => Promise<void>;
  onReplaceResume?: (resumeId: number, file: File) => Promise<void>;
  onDeleteResume?: (resumeId: number) => Promise<void>;
  onOpenImprovementModal: () => void;
  onOpenUpload: () => void;
}

export const AiResumeAnalysisView: React.FC<AiResumeAnalysisViewProps> = ({
  analysis,
  resumes = [],
  onSelectResumeAnalysis,
  onReplaceResume,
  onDeleteResume,
  onOpenImprovementModal,
  onOpenUpload
}) => {
  const [busyResumeId, setBusyResumeId] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [previewTitle, setPreviewTitle] = useState<string>('');
  const [previewText, setPreviewText] = useState<string>('');
  const [previewIsPdf, setPreviewIsPdf] = useState(false);

  const handleDownload = async (res: Resume) => {
    setBusyResumeId(res.id);
    try {
      const { data } = await api.downloadResume(res.id, false);
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.originalFilename || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setBusyResumeId(null);
    }
  };

  const handlePreview = async (res: Resume) => {
    setBusyResumeId(res.id);
    try {
      setPreviewTitle(res.originalFilename);
      setPreviewText(res.extractedText || '');
      const isPdf = (res.contentType || '').toLowerCase().includes('pdf') ||
        (res.originalFilename || '').toLowerCase().endsWith('.pdf');
      setPreviewIsPdf(isPdf);
      if (isPdf) {
        const { data } = await api.downloadResume(res.id, true);
        const blob = new Blob([data], { type: 'application/pdf' });
        setPreviewUrl(URL.createObjectURL(blob));
      } else {
        setPreviewUrl('');
      }
    } catch {
      setPreviewIsPdf(false);
      setPreviewUrl('');
    } finally {
      setBusyResumeId(null);
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setPreviewTitle('');
    setPreviewText('');
    setPreviewIsPdf(false);
  };

  const renderResumesManager = () => {
    if (!resumes || resumes.length === 0) return null;
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#4338CA]" /> My Uploaded Resumes ({resumes.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Stored privately with authenticated access. Preview, replace, download, or inspect ATS scoring for any resume.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="px-3.5 py-2 rounded-xl bg-[#4338CA] hover:bg-[#3730a3] text-white text-xs font-bold self-start sm:self-auto"
          >
            + Upload New Resume
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {resumes.map((res, index) => (
            <div key={res.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#4338CA] flex items-center justify-center shrink-0 font-bold text-xs border border-purple-100">
                  PDF
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-slate-900">{res.originalFilename}</span>
                    {index === 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        Active Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {(res.fileSize / 1024).toFixed(1)} KB • Uploaded {res.uploadTimestamp ? new Date(res.uploadTimestamp).toLocaleDateString() : 'recently'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onSelectResumeAnalysis && (
                  <button
                    type="button"
                    disabled={busyResumeId === res.id}
                    onClick={() => void onSelectResumeAnalysis(res)}
                    className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#4338CA] text-xs font-bold flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> ATS Score
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyResumeId === res.id}
                  onClick={() => void handlePreview(res)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                <button
                  type="button"
                  disabled={busyResumeId === res.id}
                  onClick={() => void handleDownload(res)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                {onReplaceResume && (
                  <label className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" /> Replace
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) {
                          setBusyResumeId(res.id);
                          try {
                            await onReplaceResume(res.id, f);
                          } finally {
                            setBusyResumeId(null);
                          }
                        }
                      }}
                    />
                  </label>
                )}
                {onDeleteResume && (
                  <button
                    type="button"
                    disabled={busyResumeId === res.id}
                    onClick={async () => {
                      setBusyResumeId(res.id);
                      try {
                        await onDeleteResume(res.id);
                      } finally {
                        setBusyResumeId(null);
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!analysis) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        {renderResumesManager()}
        <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm max-w-2xl mx-auto">
          <Sparkles className="w-12 h-12 text-blue-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900">No AI Resume Analysis Selected</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
            Upload a PDF/DOCX resume or click &ldquo;ATS Score&rdquo; on an uploaded resume above to view technical competencies, ATS readiness breakdown, and role recommendations.
          </p>
          <button
            onClick={onOpenUpload}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
          >
            Upload Resume PDF / DOCX
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      {renderResumesManager()}

      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2 border border-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Explainable AI Intelligence
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Resume Analysis: {analysis.candidateName}
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            {analysis.contactInfo} • Parsed via Java Apache PDFBox/POI &amp; HireSmart AI Engine.
          </p>
        </div>

        <button
          onClick={onOpenImprovementModal}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-colors active:scale-95"
        >
          <Lightbulb className="w-4 h-4" /> View AI Optimization Recommendations
        </button>
      </div>

      {/* ATS Compatibility Score Card */}
      {typeof analysis.atsScore === 'number' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4338CA] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> HireSmart AI ATS Compatibility Score
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Resume Structure &amp; Extractability Assessment
              </h2>
            </div>
            <div className="flex items-baseline gap-1.5 bg-purple-50 border border-purple-200 rounded-2xl px-4 py-2">
              <span className={`text-3xl font-extrabold ${
                analysis.atsScore >= 75 ? 'text-emerald-600' : analysis.atsScore >= 50 ? 'text-[#4338CA]' : 'text-amber-600'
              }`}>
                {analysis.atsScore}
              </span>
              <span className="text-xs font-bold text-slate-500">/ 100</span>
            </div>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                analysis.atsScore >= 75 ? 'bg-emerald-500' : analysis.atsScore >= 50 ? 'bg-[#4338CA]' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, analysis.atsScore))}%` }}
            />
          </div>

          {analysis.atsScoreBreakdown && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Contact Info</span>
                <strong className="text-slate-900 text-sm">{analysis.atsScoreBreakdown.contactAndHeader ?? 0} / 20</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Section Completeness</span>
                <strong className="text-slate-900 text-sm">{analysis.atsScoreBreakdown.sectionCompleteness ?? 0} / 30</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Extracted Skills</span>
                <strong className="text-slate-900 text-sm">{analysis.atsScoreBreakdown.skillsDensity ?? 0} / 30</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Readability &amp; Metrics</span>
                <strong className="text-slate-900 text-sm">{analysis.atsScoreBreakdown.impactAndReadability ?? 0} / 20</strong>
              </div>
            </div>
          )}

          {analysis.missingSections && analysis.missingSections.length > 0 && (
            <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <strong>Missing Recommended Sections:</strong> {analysis.missingSections.join(', ')}
            </div>
          )}

          {analysis.atsDisclaimer && (
            <p className="text-[11px] text-slate-500 italic">{analysis.atsDisclaimer}</p>
          )}
        </div>
      )}

      {/* Summary Box */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Professional Executive Profile
        </h3>
        <p className="text-sm text-slate-800 leading-relaxed">
          {analysis.summary}
        </p>
      </div>

      {/* 2-Column Grid: Technical Skills & Soft Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Briefcase className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Extracted Technical Skills</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.technicalSkills.map((sk, i) => (
              <span key={i} className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
                {sk}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Soft Skills & Leadership</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.softSkills.map((sk, i) => (
              <span key={i} className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Strengths & Missing Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Demonstrated Strengths</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-600">
            {analysis.strengths.map((str, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Identified Gaps & Missing Info</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-600">
            {analysis.gapsMissingInfo.map((gap, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-500 font-bold">⚡</span>
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Matched Roles */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">Recommended Job Roles</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {analysis.potentialJobRoles.map((role, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center font-bold text-xs text-slate-800">
              {role}
            </div>
          ))}
        </div>
      </div>

      {/* Authenticated Resume Preview Modal */}
      {previewTitle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 truncate">{previewTitle}</h3>
              <button type="button" onClick={closePreview} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-auto bg-slate-50">
              {previewIsPdf && previewUrl ? (
                <iframe src={previewUrl} title={previewTitle} className="w-full h-[65vh] rounded-xl border border-slate-200 bg-white" />
              ) : (
                <pre className="text-xs text-slate-700 whitespace-pre-wrap bg-white p-4 rounded-xl border border-slate-200 leading-relaxed">
                  {previewText || 'No extracted text preview available for this document.'}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
