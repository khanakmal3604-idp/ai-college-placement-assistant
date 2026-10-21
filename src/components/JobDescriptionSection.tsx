import React from 'react';
import { Trash2, AlertCircle } from 'lucide-react';

interface JobDescriptionSectionProps {
  jobDescription: string;
  onJobDescriptionChange: (val: string) => void;
  onLoadSampleJD: (type: 'sde' | 'da' | 'fe') => void;
  error?: string | null;
}

export const JobDescriptionSection: React.FC<JobDescriptionSectionProps> = ({
  jobDescription,
  onJobDescriptionChange,
  onLoadSampleJD,
  error
}) => {
  const wordCount = jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0;
  const charCount = jobDescription.length;

  return (
    <div id="job-description-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/80 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-sm">
            3
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Target Job Description</span>
              <span className="text-xs font-normal text-rose-500 font-medium">*Required</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paste the hiring requirements, responsibilities, and expected technical stack
            </p>
          </div>
        </div>

        {/* Sample JD load shortcuts */}
        <div className="flex items-center space-x-1.5 self-start sm:self-auto">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden md:inline">Quick Samples:</span>
          <button
            type="button"
            id="btn-sample-jd-sde"
            onClick={() => onLoadSampleJD('sde')}
            className="text-xs px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-medium transition-colors border border-blue-200/70 dark:border-blue-800/80 cursor-pointer"
          >
            Google SDE JD
          </button>
          <button
            type="button"
            id="btn-sample-jd-da"
            onClick={() => onLoadSampleJD('da')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium transition-colors border border-transparent dark:border-slate-700 cursor-pointer"
          >
            Deloitte Analyst JD
          </button>
          <button
            type="button"
            id="btn-sample-jd-fe"
            onClick={() => onLoadSampleJD('fe')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium transition-colors border border-transparent dark:border-slate-700 cursor-pointer"
          >
            Microsoft UI JD
          </button>
        </div>
      </div>

      {/* Large Textarea */}
      <div className="relative">
        <textarea
          id="job-description-textarea"
          rows={7}
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder={`Paste the job description here... Example:
- Strong problem-solving skills and mastery of Data Structures & Algorithms
- Proficiency in C++, Java, or Python with object-oriented software engineering
- Experience with full-stack web applications, databases, REST APIs, or cloud platforms...`}
          className={`w-full p-4 text-sm rounded-xl border bg-slate-50/40 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 transition-all font-mono sm:font-sans resize-y leading-relaxed ${
            error
              ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-200 dark:focus:ring-rose-900/40'
              : 'border-slate-300 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-100 dark:focus:ring-blue-900/40'
          }`}
        />

        {/* Clear button if text exists */}
        {jobDescription && (
          <button
            type="button"
            id="btn-clear-jd"
            onClick={() => onJobDescriptionChange('')}
            className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 bg-white/80 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-700 rounded-md shadow-2xs transition-colors"
            title="Clear job description"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Footer Info & Word Counter */}
      <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div>
          {error ? (
            <span id="jd-error-msg" className="text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 inline" /> {error}
            </span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500">
              Tip: Include required skills, tech stack, responsibilities & qualifications
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3 text-slate-400 dark:text-slate-500 font-mono text-[11px]">
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{charCount} chars</span>
        </div>
      </div>

    </div>
  );
};
