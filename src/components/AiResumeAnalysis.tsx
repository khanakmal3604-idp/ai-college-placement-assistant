import React, { useState } from 'react';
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
  BadgeCheck,
  Building2,
  Calendar,
  ExternalLink,
  Edit3,
  X,
  Plus,
  Trash2,
  Github,
  Globe,
  Compass,
  Check
} from 'lucide-react';
import { ResumeAiAnalysis, ProjectRecord, CertificationRecord, EducationRecord } from '../types';

interface AiResumeAnalysisProps {
  analysis: ResumeAiAnalysis | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  extractedTextLength: number;
  onUpdateAnalysis?: (updated: ResumeAiAnalysis) => void;
}

const COMMON_BRANCH_OPTIONS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Machine Learning',
  'Data Science',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Aerospace Engineering',
  'Biotechnology',
  'Mechatronics Engineering',
  'Automobile Engineering',
  'Other / Interdisciplinary',
];

export const AiResumeAnalysis: React.FC<AiResumeAnalysisProps> = ({
  analysis,
  isLoading,
  error,
  onRetry,
  extractedTextLength,
  onUpdateAnalysis
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<ResumeAiAnalysis | null>(null);

  // Helper to check if a value is "Not found" or empty
  const isNotFound = (val?: string | null): boolean => {
    if (!val) return true;
    const lower = val.trim().toLowerCase();
    return lower === 'not found' || lower === 'not specified' || lower === 'n/a' || lower === 'none' || lower === '';
  };

  const isListEmptyOrNotFound = (list?: any[] | null): boolean => {
    if (!list || list.length === 0) return true;
    if (list.length === 1) {
      if (typeof list[0] === 'string' && isNotFound(list[0])) return true;
      if (typeof list[0] === 'object' && list[0] !== null) {
        if (list[0].degree && isNotFound(list[0].degree) && isNotFound(list[0].institution)) return true;
        if (list[0].title && isNotFound(list[0].title)) return true;
        if (list[0].role && isNotFound(list[0].role) && isNotFound(list[0].organization)) return true;
        if (list[0].name && isNotFound(list[0].name)) return true;
      }
    }
    return false;
  };

  const openEditModal = () => {
    if (!analysis) return;
    setEditForm(JSON.parse(JSON.stringify(analysis)));
    setIsEditModalOpen(true);
  };

  const handleSaveEdits = () => {
    if (editForm && onUpdateAnalysis) {
      onUpdateAnalysis(editForm);
    }
    setIsEditModalOpen(false);
  };

  const displayBranch = analysis?.engineeringBranch && !isNotFound(analysis.engineeringBranch)
    ? analysis.engineeringBranch
    : analysis?.education?.[0]?.branch && !isNotFound(analysis.education[0].branch)
    ? analysis.education[0].branch
    : 'Not specified';

  return (
    <div
      id="ai-resume-analysis-section"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-colors duration-200"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                AI Resume Analysis
              </h2>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                PlaceMentor AI Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              High-accuracy extraction from your resume with zero-hallucination branch & project verification
            </p>
          </div>
        </div>

        {/* Action / Status info */}
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          {!isLoading && analysis && (
            <>
              {onUpdateAnalysis && (
                <button
                  type="button"
                  id="btn-edit-resume-details"
                  onClick={openEditModal}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition-colors"
                  title="Correct extracted details (Branch, Projects, Certifications)"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Correct Details</span>
                </button>
              )}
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
            </>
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
            Extracting candidate branch, education history, all technical projects, certifications, and skills from your resume text ({extractedTextLength} characters).
          </p>
          <div className="flex items-center gap-2 mt-4 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            <span>Strict zero-hallucination branch & project verification active</span>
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
            className="p-4 rounded-xl bg-gradient-to-r from-blue-50/70 via-slate-50 to-indigo-50/50 dark:from-blue-950/40 dark:via-slate-900/60 dark:to-indigo-950/30 border border-blue-100 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
                {isNotFound(analysis.candidateName) ? (
                  <User className="w-5 h-5" />
                ) : (
                  analysis.candidateName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    id="ai-candidate-name-display"
                    className={`text-sm sm:text-base font-bold ${
                      isNotFound(analysis.candidateName)
                        ? 'text-slate-400 dark:text-slate-500 italic'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {isNotFound(analysis.candidateName) ? 'Candidate (Name Not Found)' : analysis.candidateName}
                  </span>
                  
                  {/* Verified Branch Badge */}
                  <span
                    id="ai-candidate-branch-badge"
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      displayBranch === 'Not specified'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                    }`}
                  >
                    <Compass className="w-3 h-3" />
                    <span>Branch: {displayBranch}</span>
                  </span>
                </div>

                {analysis.summary && !isNotFound(analysis.summary) && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                    {analysis.summary}
                  </p>
                )}
              </div>
            </div>

            {/* Quick CGPA Highlight Pill */}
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
                      : 'text-blue-600 dark:text-blue-400 font-mono'
                  }`}
                >
                  {isNotFound(analysis.cgpa) ? 'Not specified' : analysis.cgpa}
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
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Technical Skills</h3>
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
                        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-2xs hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
              )}
            </div>

            {/* Card 2: Education & Specialization */}
            <div
              id="ai-card-education"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Education & Degree</h3>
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
                      className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {isNotFound(edu.degree) ? 'Degree Not Found' : edu.degree}
                        </p>
                        {edu.year && !isNotFound(edu.year) && (
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono">
                            {edu.year}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{isNotFound(edu.institution) ? 'Institution Not specified' : edu.institution}</span>
                      </p>

                      {edu.branch && !isNotFound(edu.branch) && (
                        <div className="pt-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            <Compass className="w-3 h-3" />
                            Specialization: {edu.branch}
                          </span>
                        </div>
                      )}

                      {edu.details && !isNotFound(edu.details) && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-700/60 leading-relaxed">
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
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Academic Score / CGPA</h3>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">Reported Academic Performance</span>
                  <span
                    id="ai-cgpa-value-text"
                    className={`text-lg font-extrabold ${
                      isNotFound(analysis.cgpa)
                        ? 'text-slate-400 dark:text-slate-500 italic text-sm'
                        : 'text-blue-600 dark:text-blue-400 font-mono'
                    }`}
                  >
                    {isNotFound(analysis.cgpa) ? 'Not specified' : analysis.cgpa}
                  </span>
                </div>
                <div className="text-[11px] text-right text-slate-400 dark:text-slate-500">
                  {isNotFound(analysis.cgpa)
                    ? 'No score explicitly stated in resume'
                    : 'Extracted from education section'}
                </div>
              </div>
            </div>

            {/* Card 4: Certifications & Licenses */}
            <div
              id="ai-card-certifications"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <BadgeCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Certifications & Licenses</h3>
                </div>
                {!isListEmptyOrNotFound(analysis.certifications) && (
                  <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                    {analysis.certifications.length} verified
                  </span>
                )}
              </div>

              {isListEmptyOrNotFound(analysis.certifications) ? (
                <div className="p-4 text-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
                  No certifications explicitly found in resume
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {analysis.certifications.map((cert, idx) => {
                    if (typeof cert === 'string') {
                      return (
                        <li
                          key={idx}
                          className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-start space-x-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                          <span>{cert}</span>
                        </li>
                      );
                    }
                    return (
                      <li
                        key={idx}
                        className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start space-x-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                            <div>
                              <p className="text-xs font-bold text-slate-900 dark:text-white">
                                {cert.name}
                              </p>
                              {cert.issuer && (
                                <p className="text-[11px] text-purple-700 dark:text-purple-300 font-medium">
                                  Issued by {cert.issuer}
                                </p>
                              )}
                            </div>
                          </div>
                          {cert.date && (
                            <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
                              {cert.date}
                            </span>
                          )}
                        </div>

                        {(cert.credentialId || cert.credentialUrl) && (
                          <div className="pl-5.5 flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 pt-0.5">
                            {cert.credentialId && (
                              <span>ID: <code className="font-mono">{cert.credentialId}</code></span>
                            )}
                            {cert.credentialUrl && (
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                <span>Verify</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Card 5: All Extracted Projects */}
            <div
              id="ai-card-projects"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 md:col-span-2 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <FolderGit2 className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Extracted Projects Portfolio
                  </h3>
                </div>
                {!isListEmptyOrNotFound(analysis.projects) && (
                  <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                    {analysis.projects.filter(p => !isNotFound(p.title)).length} projects found
                  </span>
                )}
              </div>

              {isListEmptyOrNotFound(analysis.projects) ? (
                <div className="p-4 text-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
                  No projects explicitly found in resume
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {analysis.projects
                    .filter(p => !isNotFound(p.title))
                    .map((proj, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {proj.title}
                            </h4>
                            <div className="flex items-center space-x-1 shrink-0">
                              {proj.githubUrl && (
                                <a
                                  href={proj.githubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                                  title="View on GitHub"
                                >
                                  <Github className="w-3.5 h-3.5" />
                                </a>
                              )}
                              {proj.liveUrl && (
                                <a
                                  href={proj.liveUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1 rounded text-blue-500 hover:text-blue-700 transition-colors"
                                  title="View Live Application"
                                >
                                  <Globe className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {proj.description}
                          </p>

                          {/* Functionality & Personal Contribution */}
                          {proj.functionality && !isNotFound(proj.functionality) && (
                            <div className="p-2 rounded bg-slate-50 dark:bg-slate-900/60 text-[11px] text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">Key Features: </span>
                              {proj.functionality}
                            </div>
                          )}

                          {proj.contribution && !isNotFound(proj.contribution) && (
                            <div className="p-2 rounded bg-blue-50/50 dark:bg-blue-950/30 text-[11px] text-blue-900 dark:text-blue-200 border border-blue-100 dark:border-blue-900/50">
                              <span className="font-semibold">Candidate Role: </span>
                              {proj.contribution}
                            </div>
                          )}

                          {proj.achievements && !isNotFound(proj.achievements) && (
                            <div className="p-2 rounded bg-emerald-50/50 dark:bg-emerald-950/30 text-[11px] text-emerald-900 dark:text-emerald-200 border border-emerald-100 dark:border-emerald-900/50">
                              <span className="font-semibold">Impact: </span>
                              {proj.achievements}
                            </div>
                          )}
                        </div>

                        {proj.technologies && proj.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-100 dark:border-slate-700/60">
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

            {/* Card 6: Work Experience & Internships */}
            <div
              id="ai-card-experience"
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 md:col-span-2 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Internships & Work Experience</h3>
                </div>
              </div>

              {isListEmptyOrNotFound(analysis.workExperience) ? (
                <div className="p-4 text-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
                  No work experience or internships explicitly stated in resume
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
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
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

      {/* Manual Correction Modal */}
      {isEditModalOpen && editForm && (
        <div
          id="modal-edit-resume-details"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-3xl my-8 p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Manual Correction & Accuracy Verification
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verify or refine the extracted candidate information. Any adjustments will immediately update your dashboard, readiness roadmap, and job-matching profile.
            </p>

            {/* Basic Info Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Candidate Name
                </label>
                <input
                  type="text"
                  value={editForm.candidateName || ''}
                  onChange={(e) => setEditForm({ ...editForm, candidateName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Rahul Sharma"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Engineering Branch / Specialization
                </label>
                <select
                  value={COMMON_BRANCH_OPTIONS.includes(editForm.engineeringBranch || '') ? editForm.engineeringBranch : 'Other'}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEditForm({ ...editForm, engineeringBranch: val === 'Other' ? '' : val });
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Engineering Branch</option>
                  {COMMON_BRANCH_OPTIONS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                  <option value="Other">Other / Custom Branch</option>
                </select>
                {(!COMMON_BRANCH_OPTIONS.includes(editForm.engineeringBranch || '') || editForm.engineeringBranch === '') && (
                  <input
                    type="text"
                    value={editForm.engineeringBranch || ''}
                    onChange={(e) => setEditForm({ ...editForm, engineeringBranch: e.target.value })}
                    className="w-full mt-2 px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter custom branch title..."
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  CGPA / Percentage
                </label>
                <input
                  type="text"
                  value={editForm.cgpa || ''}
                  onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. 8.65 / 10"
                />
              </div>
            </div>

            {/* Projects Section */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FolderGit2 className="w-4 h-4 text-teal-600" />
                  <span>Projects ({editForm.projects?.length || 0})</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    const newProj: ProjectRecord = {
                      title: 'New Project',
                      description: 'Project description and architecture overview.',
                      technologies: ['Python', 'SQL'],
                    };
                    setEditForm({ ...editForm, projects: [...(editForm.projects || []), newProj] });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {(editForm.projects || []).map((proj, pIdx) => (
                  <div key={pIdx} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => {
                          const updated = [...(editForm.projects || [])];
                          updated[pIdx] = { ...updated[pIdx], title: e.target.value };
                          setEditForm({ ...editForm, projects: updated });
                        }}
                        className="w-2/3 px-2.5 py-1 rounded text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        placeholder="Project title"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (editForm.projects || []).filter((_, i) => i !== pIdx);
                          setEditForm({ ...editForm, projects: updated });
                        }}
                        className="text-rose-500 hover:text-rose-700 p-1"
                        title="Remove project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) => {
                        const updated = [...(editForm.projects || [])];
                        updated[pIdx] = { ...updated[pIdx], description: e.target.value };
                        setEditForm({ ...editForm, projects: updated });
                      }}
                      className="w-full px-2.5 py-1 rounded text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      placeholder="Project description"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={proj.technologies?.join(', ') || ''}
                        onChange={(e) => {
                          const updated = [...(editForm.projects || [])];
                          updated[pIdx] = {
                            ...updated[pIdx],
                            technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                          };
                          setEditForm({ ...editForm, projects: updated });
                        }}
                        className="w-full px-2.5 py-1 rounded text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        placeholder="Technologies (comma separated)"
                      />
                      <input
                        type="text"
                        value={proj.functionality || ''}
                        onChange={(e) => {
                          const updated = [...(editForm.projects || [])];
                          updated[pIdx] = { ...updated[pIdx], functionality: e.target.value };
                          setEditForm({ ...editForm, projects: updated });
                        }}
                        className="w-full px-2.5 py-1 rounded text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        placeholder="Key features / functionality"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications Section */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-purple-600" />
                  <span>Certifications & Licenses ({editForm.certifications?.length || 0})</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    const newCert: CertificationRecord = {
                      name: 'Professional Certification Title',
                      issuer: 'Issuing Organization',
                    };
                    setEditForm({ ...editForm, certifications: [...(editForm.certifications || []), newCert] });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950 dark:text-purple-300 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Certification</span>
                </button>
              </div>

              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {(editForm.certifications || []).map((cert, cIdx) => {
                  const certObj: CertificationRecord = typeof cert === 'string'
                    ? { name: cert }
                    : cert;

                  return (
                    <div key={cIdx} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-2">
                      <input
                        type="text"
                        value={certObj.name}
                        onChange={(e) => {
                          const updated = [...(editForm.certifications || [])];
                          updated[cIdx] = { ...certObj, name: e.target.value };
                          setEditForm({ ...editForm, certifications: updated });
                        }}
                        className="flex-1 px-2.5 py-1 rounded text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        placeholder="Certification Name"
                      />
                      <input
                        type="text"
                        value={certObj.issuer || ''}
                        onChange={(e) => {
                          const updated = [...(editForm.certifications || [])];
                          updated[cIdx] = { ...certObj, issuer: e.target.value };
                          setEditForm({ ...editForm, certifications: updated });
                        }}
                        className="w-1/3 px-2.5 py-1 rounded text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        placeholder="Issuer (e.g. AWS)"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (editForm.certifications || []).filter((_, i) => i !== cIdx);
                          setEditForm({ ...editForm, certifications: updated });
                        }}
                        className="text-rose-500 hover:text-rose-700 p-1"
                        title="Remove certification"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-save-resume-corrections"
                onClick={handleSaveEdits}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Save Corrections</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
