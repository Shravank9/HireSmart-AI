import React, { useState } from 'react';
import axios from 'axios';
import { X, Upload, FileText, Sparkles } from 'lucide-react';
import { Resume, ResumeAnalysis } from '../../types';
import { api } from '../../services/api';

interface ResumeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (resume: Resume, analysis: ResumeAnalysis) => void;
}

export const ResumeUploadModal: React.FC<ResumeUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setErrorMessage('');

    try {
      if (!localStorage.getItem('hiresmart_jwt')) {
        throw new Error('Sign in as a candidate before uploading a resume.');
      }

      setUploadStep('Uploading securely and analyzing your resume...');
      const { data } = await api.uploadResume(file);
      if (!data.resume?.id || !data.analysis) {
        throw new Error('The server response did not include the saved resume and its analysis.');
      }

      const analysis: ResumeAnalysis = {
        candidateName: data.analysis.candidateName ?? '',
        contactInfo: data.analysis.contactInfo ?? '',
        summary: data.analysis.summary ?? '',
        technicalSkills: data.analysis.technicalSkills ?? [],
        softSkills: data.analysis.softSkills ?? [],
        educationSummary: data.analysis.educationSummary ?? '',
        experienceSummary: data.analysis.experienceSummary ?? '',
        strengths: data.analysis.strengths ?? [],
        gapsMissingInfo: data.analysis.gapsMissingInfo ?? [],
        suggestedImprovements: data.analysis.suggestedImprovements ?? [],
        potentialJobRoles: data.analysis.potentialJobRoles ?? [],
        atsScore: data.analysis.atsScore,
        atsScoreBreakdown: data.analysis.atsScoreBreakdown,
        missingSections: data.analysis.missingSections ?? [],
        atsDisclaimer: data.analysis.atsDisclaimer
      };

      onUploadSuccess(data.resume, analysis);
      onClose();
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ error?: string; message?: string }>(error)
        ? error.response?.data?.message || error.response?.data?.error || error.message
        : error instanceof Error ? error.message : 'Resume upload failed.';
      setErrorMessage(message);
    } finally {
      setIsUploading(false);
      setUploadStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-bold uppercase tracking-wider mb-2 border border-blue-100">
            <Upload className="w-4 h-4 text-blue-600" /> Resume Parser
          </span>
          <h2 className="text-2xl font-bold text-slate-900">
            Upload Candidate Resume
          </h2>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            Upload a PDF, DOC, or DOCX resume. The server securely stores the file and analyzes its extracted text.
          </p>
        </div>

        {/* Drag & Drop Area */}
        <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/30 rounded-2xl p-8 text-center transition-all cursor-pointer relative group">
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-sm group-hover:scale-105 transition-transform">
            <FileText className="w-8 h-8" />
          </div>

          {file ? (
            <div>
              <p className="text-base font-bold text-slate-900">{file.name}</p>
              <p className="text-sm text-slate-500 mt-0.5">
                {(file.size / 1024).toFixed(1)} KB • Resume ready
              </p>
              <span className="inline-block mt-2 text-sm text-blue-600 font-bold">
                Click or drag to replace
              </span>
            </div>
          ) : (
            <div>
              <p className="text-base font-bold text-slate-800">
                Drag and drop your resume here
              </p>
              <p className="text-sm text-slate-500 mt-1">
                or click to browse from your computer (PDF, DOC, DOCX; max 15 MB)
              </p>
            </div>
          )}
        </div>

        {/* Upload & Processing Progress */}
        {isUploading && (
          <div className="mt-5 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-sm flex items-center gap-3 animate-pulse">
            <Sparkles className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
            <div>
              <p className="font-bold">AI Pipeline Processing:</p>
              <p className="text-xs text-blue-600 mt-0.5">{uploadStep}</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-bold transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isUploading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" /> Processing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" /> Upload & Analyze
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
