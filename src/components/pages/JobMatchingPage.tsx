import React, { useRef } from 'react';
import {
  Target,
  ArrowRight,
  Compass,
  MessageSquareCode
} from 'lucide-react';
import { TargetJobSection } from '../TargetJobSection';
import { JobDescriptionSection } from '../JobDescriptionSection';
import { AnalyzeSection } from '../AnalyzeSection';
import { ResultsDashboard } from '../ResultsDashboard';
import { ErrorBoundary } from '../ErrorBoundary';
import {
  PlacementAnalysisResult,
  NavigationPage,
  UploadedFileMeta
} from '../../types';
import { PageHeader } from '../common/PageHeader';

interface JobMatchingPageProps {
  company: string;
  role: string;
  jobDescription: string;
  onCompanyChange: (company: string) => void;
  onRoleChange: (role: string) => void;
  onJobDescriptionChange: (jd: string) => void;
  onLoadSampleJD: (type: 'sde' | 'da' | 'fe') => void;
  jdError: string | null;
  onAnalyze: () => Promise<void>;
  isLoading: boolean;
  loadingStep: number;
  loadingMessage: string;
  hasResume: boolean;
  matchJobError: string | null;
  result: PlacementAnalysisResult | null;
  onNavigate: (page: NavigationPage) => void;
  uploadedFile: UploadedFileMeta | null;
}

export const JobMatchingPage: React.FC<JobMatchingPageProps> = ({
  company,
  role,
  jobDescription,
  onCompanyChange,
  onRoleChange,
  onJobDescriptionChange,
  onLoadSampleJD,
  jdError,
  onAnalyze,
  isLoading,
  loadingStep,
  loadingMessage,
  hasResume,
  matchJobError,
  result,
  onNavigate,
  uploadedFile
}) => {
  const formRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleReAnalyze = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="job-matching-page" className="space-y-6">
      
      {/* 1. Header with PageHeader component */}
      <PageHeader
        category="Career & Resume"
        title="Job Matching & Semantic Fit Benchmark"
        subtitle="Benchmark your extracted skills, coursework, and projects directly against target company job requirements. Computes matching %, ATS readability, and missing skills."
        badge={{ label: 'SEMANTIC MATCHER', variant: 'blue' }}
        actions={
          result ? (
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => onNavigate('preparation-plan')}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors shrink-0 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>30-Day Plan</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('interview-prep')}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                <MessageSquareCode className="w-3.5 h-3.5" />
                <span>Interview Prep</span>
              </button>
            </div>
          ) : undefined
        }
      />

      {/* Target Job Info Card */}
      <div ref={formRef} className="space-y-6">
        
        {/* Company & Role Inputs */}
        <TargetJobSection
          company={company}
          role={role}
          onCompanyChange={onCompanyChange}
          onRoleChange={onRoleChange}
        />

        {/* Job Description Textarea */}
        <JobDescriptionSection
          jobDescription={jobDescription}
          onJobDescriptionChange={onJobDescriptionChange}
          onLoadSampleJD={onLoadSampleJD}
          error={jdError}
        />

        {/* Analyze Action Button with Real Progress */}
        <AnalyzeSection
          onAnalyze={onAnalyze}
          isLoading={isLoading}
          loadingStep={loadingStep}
          loadingMessage={loadingMessage}
          hasResume={hasResume}
          hasJobDescription={!!jobDescription && jobDescription.trim().length >= 20}
          errorMessage={matchJobError}
          onRetry={onAnalyze}
        />

      </div>

      {/* Results Dashboard Section */}
      {result && (
        <div ref={resultsRef} className="pt-2 space-y-6">
          <ErrorBoundary
            fallbackTitle="Unable to display Match Analysis Dashboard"
            fallbackMessage="A temporary error occurred while rendering the assessment results. Your uploaded resume and matched criteria are safely preserved."
            resetKey={result.analyzedAt}
            onReset={handleReAnalyze}
          >
            <ResultsDashboard
              result={result}
              onReAnalyze={handleReAnalyze}
            />
          </ErrorBoundary>

          {/* Bottom Next Step Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <button
              type="button"
              onClick={() => onNavigate('preparation-plan')}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 shadow-xs hover:shadow-sm transition-all cursor-pointer flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    30-Day Preparation Plan
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Weekly milestones and gap-bridging tasks for {company || 'target role'}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('interview-prep')}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 shadow-xs hover:shadow-sm transition-all cursor-pointer flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <MessageSquareCode className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    Interview Question Practice
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Practice tailored Python, SQL, ML, DSA & HR questions
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-transform" />
            </button>

          </div>

        </div>
      )}

    </div>
  );
};
