import React from 'react';
import {
  Sparkles,
  User,
  GraduationCap,
  Award,
  Briefcase,
  Code2,
  FolderGit2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  FileText,
  BadgeCheck,
  Building2,
  Calendar,
  Layers
} from 'lucide-react';
import { ResumeAiAnalysis } from '../types';

interface AiResumeAnalysisProps {
  analysis: ResumeAiAnalysis | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  extractedTextLength: number;
}

export const AiResumeAnalysis: React.FC<AiResumeAnalysisProps> = ({
  analysis,
  isLoading,
  error,
  onRetry,
  extractedTextLength
}) => {
  // Helper to check if a value is "Not found" or empty
  const isNotFound = (val?: string | null): boolean => {
    if (!val) return true;
    const lower = val.trim().toLowerCase();
    return lower === 'not found' || lower === 'n/a' || lower === 'none' || lower === '';
  };

  const isListEmptyOrNotFound = (list?: any[] | null): boolean => {
    if (!list || list.length === 0) return true;
    if (list.length === 1) {
      if (typeof list[0] === 'string' && isNotFound(list[0])) return true;
      if (typeof list[0] === 'object' && list[0] !== null) {
        if (list[0].degree && isNotFound(list[0].degree) && isNotFound(list[0].institution)) return true;
        if (list[0].title && isNotFound(list[0].title)) return true;
        if (list[0].role && isNotFound(list[0].role) && isNotFound(list[0].organization)) return true;
      }
    }
    return false;
  };

  return (
    <div
      id="ai-resume-analysis-section"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-colors duration-200"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                AI Resume Analysis
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                Gemini 3.7 Flash
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Structured candidate profile extracted directly from your resume text without hallucinations
            </p>
          </div>
        </div>

        {/* Action / Status info */}
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          {!isLoading && analysis && (
            <button
              type="button"
              id="btn-reanalyze-gemini"
              onClick={onRetry}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
              title="Re-run Gemini resume analysis"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Re-analyze</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Loading State */}
      {isLoading && (
        <div
          id="ai-analysis-loading-state"
          className="p-8 sm:p-12 text-center flex flex-col items-center justify-center rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 animate-in fade-in duration-200"
        >
          <div className="relative mb-4">
            <div className="w-14 h-14 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center">
              <Sparkles className="w-3 h-3" />
            </div>
          </div>
          <h3 id="ai-loading-title" className="text-base font-bold text-slate-900 dark:text-white">
            AI is analyzing your resume...
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-1.5">
            Sending extracted resume text ({extractedTextLength} characters) to Gemini to extract candidate name, skills, education, CGPA, projects, experience, and certifications.
          </p>
          <div className="flex items-center gap-2 mt-4 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            <span>Strict zero-hallucination verification active</span>
          </div>
        </div>
      )}

      {/* 2. Error State */}
      {!isLoading && error && (
        <div
          id="ai-analysis-error-state"
          className="p-5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in duration-200"
        >
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-900 dark:text-rose-200">
                Gemini Resume Analysis Failed
              </p>
              <p className="text-xs text-rose-700 dark:text-rose-300/90 mt-0.5">
                {error}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Your extracted resume text remains safely available above. You can retry the request anytime.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="btn-retry-ai-analysis"
            onClick={onRetry}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Analysis</span>
          </button>
        </div>
      )}

      {/* 3. Successful Structured Results */}
      {!isLoading && !error && analysis && (
        <div id="ai-analysis-results-content" className="space-y-5 animate-in fade-in duration-300">
          
          {/* Candidate Profile Bar */}
          <div
            id="ai-candidate-profile-bar"
            className="p-4 rounded-xl bg-gradient-to-r from-indigo-50/70 via-slate-50 to-purple-50/50 dark:from-indigo-950/40 dark:via-slate-900/60 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                {isNotFound(analysis.candidateName) ? (
                  <User className="w-5 h-5" />
                ) : (
                  analysis.candidateName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Candidate:</span>
                  <span
                    id="ai-candidate-name-display"
                    className={`text-sm sm:text-base font-bold ${
                      isNotFound(analysis.candidateName)
                        ? 'text-slate-400 dark:text-slate-500 italic'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {isNotFound(analysis.candidateName) ? 'Not found' : analysis.candidateName}
                  </span>
                </div>
                {analysis.summary && !isNotFound(analysis.summary) && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                    {analysis.summary}
                  </p>
                )}
              </div>
            </div>

            {/* Quick CGPA Highlight Pill in Profile Bar */}
            <div className="flex items-center space-x-2 shrink-0">
              <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-right shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block leading-tight">
                  Academic Grade
                </span>
                <span
                  id="ai-cgpa-quick-badge"
                  className={`text-xs font-bold ${
                    isNotFound(analysis.cgpa)
                      ? 'text-slate-400 dark:text-slate-500 italic'
                      : 'text-emerald-600 dark:text-emerald-400 font-mono'
                  }`}
                >
                  {isNotFound(analysis.cgpa) ? 'Not found' : analysis.cgpa}
                </span>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Card 1: Skills */}
            <div
              id="ai-card-skills"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Code2 className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Skills</h3>
                </div>
                {!isListEmptyOrNotFound(analysis.skills) && (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {analysis.skills.filter(s => !isNotFound(s)).length} skills
                  </span>
                )}
              </div>

              {isListEmptyOrNotFound(analysis.skills) ? (
                <div className="p-4 text-center rounded-lg bg-slate-100/50 dark:bg-slate-900/50 text-xs text-slate-400 dark:text-slate-500 italic">
                  Not found in resume text
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.skills
                    .filter(s => !isNotFound(s))
                    .map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
              )}
            </div>

            {/* Card 2: Education */}
            <div
              id="ai-card-education"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Education</h3>
                </div>
              </div>

              {isListEmptyOrNotFound(analysis.education) ? (
                <div className="p-4 text-center rounded-lg bg-slate-100/50 dark:bg-slate-900/50 text-xs text-slate-400 dark:text-slate-500 italic">
                  Not found in resume text
                </div>
              ) : (
                <div className="space-y-3">
                  {analysis.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {isNotFound(edu.degree) ? 'Degree Not found' : edu.degree}
                        </p>
                        {edu.year && !isNotFound(edu.year) && (
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {edu.year}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{isNotFound(edu.institution) ? 'Institution Not found' : edu.institution}</span>
                      </p>
                      {edu.details && !isNotFound(edu.details) && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-700/60 leading-relaxed">
                          {edu.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Card 3: CGPA / Academic Score */}
            <div
              id="ai-card-cgpa"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">CGPA / Grades</h3>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">Reported Academic Score</span>
                  <span
                    id="ai-cgpa-value-text"
                    className={`text-lg font-extrabold ${
                      isNotFound(analysis.cgpa)
                        ? 'text-slate-400 dark:text-slate-500 italic text-sm'
                        : 'text-indigo-600 dark:text-indigo-400 font-mono'
                    }`}
                  >
                    {isNotFound(analysis.cgpa) ? 'Not found' : analysis.cgpa}
                  </span>
                </div>
                <div className="text-[11px] text-right text-slate-400 dark:text-slate-500">
                  {isNotFound(analysis.cgpa)
                    ? 'No GPA/CGPA listed in resume'
                    : 'Extracted from education section'}
                </div>
              </div>
            </div>

            {/* Card 4: Certifications */}
            <div
              id="ai-card-certifications"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <BadgeCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Certifications</h3>
                </div>
              </div>

              {isListEmptyOrNotFound(analysis.certifications) ? (
                <div className="p-4 text-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
                  Not found
                </div>
              ) : (
                <ul className="space-y-2">
                  {analysis.certifications
                    .filter(c => !isNotFound(c))
                    .map((cert, idx) => (
                      <li
                        key={idx}
                        className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-start space-x-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                        <span>{cert}</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            {/* Card 5: Projects */}
            <div
              id="ai-card-projects"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 md:col-span-2 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <FolderGit2 className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Projects</h3>
                </div>
                {!isListEmptyOrNotFound(analysis.projects) && (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {analysis.projects.filter(p => !isNotFound(p.title)).length} projects found
                  </span>
                )}
              </div>

              {isListEmptyOrNotFound(analysis.projects) ? (
                <div className="p-4 text-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
                  Not found
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {analysis.projects
                    .filter(p => !isNotFound(p.title))
                    .map((proj, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {proj.title}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                            {proj.description}
                          </p>
                        </div>
                        {proj.technologies && proj.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                            {proj.technologies.map((t, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/50 dark:border-teal-800/50"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Card 6: Work Experience */}
            <div
              id="ai-card-experience"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 md:col-span-2 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Work Experience</h3>
                </div>
              </div>

              {isListEmptyOrNotFound(analysis.workExperience) ? (
                <div className="p-4 text-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
                  Not found
                </div>
              ) : (
                <div className="space-y-3">
                  {analysis.workExperience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {exp.role}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                            {exp.organization}
                          </p>
                        </div>
                        {exp.duration && !isNotFound(exp.duration) && (
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {exp.duration}
                          </span>
                        )}
                      </div>

                      {exp.highlights && exp.highlights.length > 0 && !isNotFound(exp.highlights[0]) && (
                        <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
                          {exp.highlights.map((h, hIdx) => (
                            <li key={hIdx} className="leading-relaxed">
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
