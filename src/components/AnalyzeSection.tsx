import React from 'react';
import { Sparkles, ArrowRight, Loader2, AlertCircle, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';

interface AnalyzeSectionProps {
  onAnalyze: () => void;
  isLoading: boolean;
  loadingStep: number;
  loadingMessage?: string;
  hasResume: boolean;
  hasJobDescription: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

const LOADING_STEPS = [
  'Extracting candidate technical profile & coursework from resume...',
  'Parsing target job requirements, qualifications & key deliverables...',
  'Evaluating semantic skill alignment & scoring real keyword overlap with Gemini...',
  'Synthesizing strengths, missing skills & prioritized action plan...'
];

export const AnalyzeSection: React.FC<AnalyzeSectionProps> = ({
  onAnalyze,
  isLoading,
  loadingStep,
  loadingMessage = 'Comparing your resume with the job description...',
  hasResume,
  hasJobDescription,
  errorMessage,
  onRetry
}) => {
  const isFormIncomplete = !hasResume || !hasJobDescription;

  return (
    <div id="analyze-section" className="mt-6">
      
      {/* Loading State */}
      {isLoading ? (
        <div
          id="analysis-loading-card"
          className="p-6 sm:p-8 rounded-2xl bg-indigo-900 dark:bg-indigo-950 text-white shadow-xl border border-indigo-700 dark:border-indigo-800 animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="max-w-xl mx-auto text-center">
            
            {/* Animated Spinner Icon */}
            <div className="w-14 h-14 rounded-2xl bg-indigo-800/80 dark:bg-indigo-900/80 border border-indigo-500/50 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Loader2 className="w-7 h-7 text-indigo-300 animate-spin" />
            </div>

            <h3 className="text-xl font-bold text-white tracking-tight">
              {loadingMessage || 'Comparing your resume with the job description...'}
            </h3>
            <p className="text-sm text-indigo-200 mt-1 mb-6">
              Gemini AI is analyzing real technical alignment, skill gaps, and ATS suitability
            </p>

            {/* Progress bar */}
            <div className="w-full bg-indigo-950 rounded-full h-2.5 mb-5 overflow-hidden p-0.5 border border-indigo-800">
              <div
                id="analysis-progress-bar"
                className="bg-gradient-to-r from-indigo-400 to-emerald-400 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (loadingStep + 1) * 25)}%` }}
              />
            </div>

            {/* Step sequence indicator */}
            <div className="text-left space-y-2 bg-indigo-950/60 p-4 rounded-xl border border-indigo-800/80 text-xs">
              {LOADING_STEPS.map((step, idx) => {
                const isCurrent = idx === loadingStep;
                const isPassed = idx < loadingStep;
                return (
                  <div
                    key={idx}
                    className={`flex items-center space-x-2.5 transition-colors ${
                      isCurrent
                        ? 'text-white font-semibold'
                        : isPassed
                        ? 'text-emerald-400'
                        : 'text-indigo-400/60'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-indigo-300 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-indigo-700/60 flex items-center justify-center text-[10px] text-indigo-400 shrink-0">
                        {idx + 1}
                      </div>
                    )}
                    <span className="truncate">{step}</span>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      ) : (
        /* Action Button Container */
        <div className="flex flex-col items-center">
          
          {/* Error Message with Retry */}
          {errorMessage && (
            <div
              id="analyze-error-banner"
              className="w-full max-w-xl mb-4 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-in fade-in"
            >
              <div className="flex items-start space-x-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    Analysis Notice
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed text-rose-700 dark:text-rose-300">
                    {errorMessage}
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="btn-retry-job-match"
                onClick={onRetry || onAnalyze}
                className="self-end sm:self-auto shrink-0 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Analysis</span>
              </button>
            </div>
          )}

          {/* Main Analyze Button */}
          <button
            id="btn-analyze-profile"
            type="button"
            onClick={onAnalyze}
            className={`w-full sm:w-auto min-w-[280px] px-8 py-4 rounded-xl font-bold text-base shadow-md transition-all duration-200 flex items-center justify-center space-x-3 group ${
              isFormIncomplete
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer border border-slate-300 dark:border-slate-700'
                : 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white shadow-indigo-200 dark:shadow-none hover:shadow-indigo-300 hover:-translate-y-0.5'
            }`}
          >
            <Sparkles className={`w-5 h-5 ${isFormIncomplete ? 'text-slate-400 dark:text-slate-500' : 'text-indigo-200 group-hover:rotate-12 transition-transform'}`} />
            <span>Analyze My Profile</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Validation Notice Helper */}
          {isFormIncomplete && (
            <div id="analyze-validation-warning" className="mt-3 flex items-center space-x-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/80">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                Please provide both a <strong>Resume PDF</strong> and <strong>Job Description</strong> to run analysis.
              </span>
            </div>
          )}

          <div className="mt-3 flex items-center space-x-2 text-xs text-slate-400 dark:text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>Phase 5 Real AI Matching • Gemini 3.7 Flash Evaluation</span>
          </div>

        </div>
      )}

    </div>
  );
};

