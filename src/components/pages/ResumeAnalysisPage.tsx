import React from 'react';
import {
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { ResumeUpload } from '../ResumeUpload';
import { AiResumeAnalysis } from '../AiResumeAnalysis';
import {
  UploadedFileMeta,
  ResumeAiAnalysis as ResumeAiAnalysisType,
  NavigationPage
} from '../../types';

interface ResumeAnalysisPageProps {
  uploadedFile: UploadedFileMeta | null;
  extractedText: string;
  onFileSelect: (file: UploadedFileMeta | null) => void;
  onExtractedTextChange: (text: string) => void;
  resumeError: string | null;
  aiAnalysis: ResumeAiAnalysisType | null;
  isAiAnalyzing: boolean;
  aiAnalysisError: string | null;
  onRetryAiAnalysis: () => void;
  onNavigate: (page: NavigationPage) => void;
  onUpdateAnalysis?: (updated: ResumeAiAnalysisType) => void;
}

import { PageHeader } from '../common/PageHeader';
import { ResumeScanIllustration } from '../illustrations/EdTechIllustrations';

export const ResumeAnalysisPage: React.FC<ResumeAnalysisPageProps> = ({
  uploadedFile,
  extractedText,
  onFileSelect,
  onExtractedTextChange,
  resumeError,
  aiAnalysis,
  isAiAnalyzing,
  aiAnalysisError,
  onRetryAiAnalysis,
  onNavigate,
  onUpdateAnalysis
}) => {
  return (
    <div id="resume-analysis-page" className="space-y-6">
      
      {/* 1. Page Header */}
      <PageHeader
        category="Career & Resume"
        title="Resume Analysis & Skill Extraction"
        subtitle="Upload your student resume (PDF) to audit structural ATS compliance, extract verified technical proficiencies, and build your baseline talent profile."
        badge={{ label: 'AI POWERED', variant: 'blue' }}
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate('resume-builder')}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-2xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>AI Resume Builder</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
            >
              <span>Proceed to Job Matching</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      {/* 1. Resume Upload Component */}
      <ResumeUpload
        uploadedFile={uploadedFile}
        extractedText={extractedText}
        onFileSelect={onFileSelect}
        onExtractedTextChange={onExtractedTextChange}
        error={resumeError}
      />

      {/* 2. AI Resume Structured Analysis Component */}
      {(uploadedFile || isAiAnalyzing || aiAnalysis || aiAnalysisError) && (
        <AiResumeAnalysis
          analysis={aiAnalysis}
          isLoading={isAiAnalyzing}
          error={aiAnalysisError}
          onRetry={onRetryAiAnalysis}
          extractedTextLength={extractedText.length}
          onUpdateAnalysis={onUpdateAnalysis}
        />
      )}

      {/* 3. Next Steps Callout */}
      <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              Ready to benchmark against a target job description?
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Run job matching to evaluate semantic alignment, uncover skill gaps, and view actionable resume recommendations.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('job-matching')}
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors shadow-2xs shrink-0 cursor-pointer"
        >
          <span>Open Job Matching</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
