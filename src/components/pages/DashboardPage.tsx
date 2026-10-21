import React from 'react';
import {
  FileText,
  Target,
  Compass,
  Milestone,
  GitCompare,
  MessageSquareCode,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  TrendingUp,
  Award,
  Clock,
  ShieldCheck,
  Code2,
  UploadCloud,
  AlertTriangle,
  ChevronRight,
  Info,
  Bot,
  Sparkles,
  Terminal,
  Mic
} from 'lucide-react';
import {
  NavigationPage,
  PlacementAnalysisResult,
  ResumeAiAnalysis,
  UploadedFileMeta,
  SampleProfilePreset
} from '../../types';
import { useAuth } from '../../context/AuthContext';

interface DashboardPageProps {
  onNavigate: (page: NavigationPage) => void;
  result: PlacementAnalysisResult | null;
  aiAnalysis: ResumeAiAnalysis | null;
  uploadedFile: UploadedFileMeta | null;
  targetCompany: string;
  targetRole: string;
  presets: SampleProfilePreset[];
  onSelectPreset: (preset: SampleProfilePreset) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  result,
  aiAnalysis,
  uploadedFile,
  targetCompany,
  targetRole,
  presets,
  onSelectPreset
}) => {
  const { user, isDemoMode, setIsDemoMode } = useAuth();

  const candidateName = isDemoMode
    ? aiAnalysis?.candidateName || 'Sample Candidate'
    : user?.name || aiAnalysis?.candidateName || 'Student Candidate';

  const company = targetCompany || result?.targetCompany || '';
  const role = targetRole || result?.targetRole || '';
  
  const hasResume = !!uploadedFile || (isDemoMode && !!aiAnalysis);
  const hasAnalysis = result !== null;
  const overallScore = result?.overallScore ?? 0;
  const skillsMatch = result?.skillsMatchPercentage ?? 0;
  const atsScore = result?.atsReadabilityScore ?? 0;
  const matchStatus = result?.matchStatus || 'Pending Analysis';
  const missingSkills = result?.missingSkills || [];
  const strongSkills = result?.strongSkills || [];

  // Determine Recommended Next Action
  let nextAction = {
    stepNumber: '1',
    title: 'Upload Your Placement Resume',
    description: 'Upload your student resume in PDF format to extract candidate technical skills, education, and coursework.',
    cta: 'Upload Resume',
    targetPage: 'resume-analysis' as NavigationPage
  };

  if (hasResume && !hasAnalysis) {
    nextAction = {
      stepNumber: '2',
      title: 'Run Job Matching Analysis',
      description: 'Enter your target company and job description to evaluate semantic alignment and identify skill gaps.',
      cta: 'Match with Job Description',
      targetPage: 'job-matching' as NavigationPage
    };
  } else if (hasResume && hasAnalysis) {
    nextAction = {
      stepNumber: '3',
      title: 'Start 30-Day Preparation Plan',
      description: `Follow your customized 4-week roadmap to bridge ${missingSkills.length} identified skill gaps for ${role || 'your target role'}.`,
      cta: 'Open 30-Day Plan',
      targetPage: 'preparation-plan' as NavigationPage
    };
  }

  return (
    <div id="dashboard-page" className="space-y-6">
      
      {/* 1. Candidate Welcome Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                PlaceMentor AI PRO
              </span>
              {isDemoMode ? (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Sample Track Mode (Opt-in)</span>
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Authenticated Session</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome, {candidateName}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              {hasAnalysis ? (
                <>
                  Placement readiness review for <strong className="text-slate-800 dark:text-slate-200">{role || 'Target Role'}</strong> at <strong className="text-slate-800 dark:text-slate-200">{company || 'Target Company'}</strong>. Review semantic alignment, address critical skill gaps, and execute your preparation sprint.
                </>
              ) : hasResume ? (
                <>
                  Your resume text is parsed and ready. Proceed to <strong className="text-slate-800 dark:text-slate-200">Job Matching</strong> to benchmark against your target company's job description.
                </>
              ) : (
                <>
                  Begin by uploading your resume in PDF format to extract technical proficiencies, or test the platform using sample tracks below.
                </>
              )}
            </p>
          </div>

          {/* Target Role & Quick Action Box */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 min-w-[240px] shrink-0 space-y-2">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Target Alignment
              </span>
              {hasAnalysis && (
                <span className="font-mono font-bold text-blue-700 dark:text-blue-300 text-[10px]">
                  {overallScore}% Match
                </span>
              )}
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {company || (hasAnalysis ? result?.targetCompany : 'No Company Selected')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {role || (hasAnalysis ? result?.targetRole : 'Configure in Job Matching')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="w-full mt-1 py-1.5 px-3 rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{hasAnalysis ? 'Update Target Job' : 'Configure Target Job'}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Recommended Next Action Banner */}
      <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
            {nextAction.stepNumber}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                Recommended Next Action
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
              {nextAction.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
              {nextAction.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(nextAction.targetPage)}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-2 shrink-0 cursor-pointer transition-colors"
        >
          <span>{nextAction.cta}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3. Primary Metrics & Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Resume Status */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Resume Status
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="my-3">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate font-mono">
              {uploadedFile?.name || (isDemoMode ? 'Sample_Resume.pdf' : 'No Resume Uploaded')}
            </p>
            <p className={`text-[11px] font-medium flex items-center gap-1 mt-1 ${
              hasResume
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}>
              {hasResume ? (
                <>
                  <CheckCircle2 className="w-3 h-3 shrink-0" /> Text Extracted & Ready
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3 shrink-0" /> Awaiting PDF Upload
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('resume-analysis')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{hasResume ? 'View Extracted Skills' : 'Upload Resume Now'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Metric 2: Semantic Match Score */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Semantic Match
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="my-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {hasAnalysis ? `${overallScore}%` : '--'}
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
              hasAnalysis
                ? 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800'
                : 'text-slate-500 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}>
              {matchStatus}
            </span>
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            {hasAnalysis ? 'AI contextual skill alignment' : 'Run job match to calculate'}
          </p>
        </div>

        {/* Metric 3: Skills Match Coverage */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Skills Coverage
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="my-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {hasAnalysis ? `${skillsMatch}%` : '--'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {hasAnalysis ? `${strongSkills.length} Verified` : 'Pending Match'}
            </span>
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            {hasAnalysis ? `${missingSkills.length} missing skills identified` : 'Awaiting job description'}
          </p>
        </div>

        {/* Metric 4: ATS Structure Readability */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              ATS Readability
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="my-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {hasAnalysis ? atsScore : '--'}
              {hasAnalysis && <span className="text-sm font-normal text-slate-400">/100</span>}
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
              hasAnalysis
                ? 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                : 'text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
            }`}>
              {hasAnalysis ? 'Format Audited' : 'Not Tested'}
            </span>
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            {hasAnalysis ? 'Structure & parse hygiene' : 'Requires job analysis'}
          </p>
        </div>

      </div>

      {/* 4. Match Disclaimer Note */}
      {hasAnalysis && (
        <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 flex items-start space-x-2.5 text-xs text-slate-600 dark:text-slate-400">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Honest Assessment Note:</strong> AI match percentages measure semantic keyword and contextual alignment between your resume text and the job description for preparation guidance. They do not represent an official employer ATS verdict or guarantee interview selection.
          </p>
        </div>
      )}

      {/* 5. Gaps vs Strengths Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Missing Skills Priority List */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-md bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center text-xs font-bold">
                !
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Identified Skill Gaps ({missingSkills.length})
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('preparation-plan')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>30-Day Plan</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {missingSkills.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                <p>No missing skills data available.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('job-matching')}
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                >
                  Run Job Matching Analysis →
                </button>
              </div>
            ) : (
              missingSkills.slice(0, 3).map((skill, sIdx) => (
                <div
                  key={sIdx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {skill.name}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                          skill.impact === 'High'
                            ? 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {skill.impact} Priority
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {skill.reason}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" /> {skill.learningTime}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Verified Strengths List */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Verified Candidate Strengths ({strongSkills.length})
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Full Match Report</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {strongSkills.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 w-full space-y-2">
                <p>Run job matching to detect verified candidate strengths.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('job-matching')}
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                >
                  Configure Target Job →
                </button>
              </div>
            ) : (
              strongSkills.slice(0, 6).map((s, idx) => (
                <div
                  key={idx}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center space-x-2"
                >
                  <Code2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {s.name}
                  </span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold font-mono flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{s.proficiency}</span>
                  </span>
                </div>
              ))
            )}
          </div>

          {strongSkills.length > 0 && (
            <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <strong>Takeaway:</strong> Verified technical proficiencies match core expectations for {role || 'the target role'}.
            </div>
          )}
        </div>

      </div>

      {/* 6. Functional Placement Modules Shortcuts */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Core Placement Modules
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          
          {/* Module: AI Copilot */}
          <button
            type="button"
            onClick={() => onNavigate('ai-copilot')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-3 shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  AI Copilot
                </h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  PRO
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Context-aware placement advisor answering queries on your resume, missing skills, roadmap, and interview prep.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Chat with Copilot</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 1: Readiness Roadmap */}
          <button
            type="button"
            onClick={() => onNavigate('readiness-roadmap')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <Milestone className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Readiness Roadmap
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                9-stage progressive timeline from resume foundation to offer readiness.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>View Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 2: Learning Progress & Streaks */}
          <button
            type="button"
            onClick={() => onNavigate('learning-progress')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Learning Progress
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Track daily task completions, weekly preparation rhythm, and learning streaks.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>View Progress</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 3: Compare Opportunities */}
          <button
            type="button"
            onClick={() => onNavigate('compare-opportunities')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <GitCompare className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Compare Opportunities
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Side-by-side technical evaluation contrasting requirements and preparation effort.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Compare Roles</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module: AI Resume Builder */}
          <button
            type="button"
            onClick={() => onNavigate('resume-builder')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  AI Resume Builder
                </h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  NEW
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Build ATS-tailored resumes from scratch, prompts, or enhance your existing resume with live PDF export.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Launch Builder</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 3: Resume Analysis */}
          <button
            type="button"
            onClick={() => onNavigate('resume-analysis')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <FileText className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Resume Analysis
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Upload resumes, inspect extracted skills, CGPA, and coursework details.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Inspect Profile</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 2: Job Matching */}
          <button
            type="button"
            onClick={() => onNavigate('job-matching')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <Target className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Job Matching
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Run semantic matching against job descriptions and inspect ATS formatting.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>View Match</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 3: Preparation Plan */}
          <button
            type="button"
            onClick={() => onNavigate('preparation-plan')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                <Compass className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Preparation Plan
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Access your 30-day placement sprint, task checklists, and bridge projects.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Open Plan</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module 4: Interview Prep */}
          <button
            type="button"
            onClick={() => onNavigate('interview-prep')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <MessageSquareCode className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Interview Practice
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Practice technical questions across Python, SQL, ML, DSA, and HR rounds.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Start Practice</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module: Voice Interview Simulator */}
          <button
            type="button"
            onClick={() => onNavigate('voice-interview')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <Mic className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  Voice Interview Simulator
                </h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  NEW
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Spoken live mock interviews with speech recognition, question audio, and detailed AI performance review.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Launch Simulator</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Module: Coding & Aptitude Practice Arena */}
          <button
            type="button"
            onClick={() => onNavigate('practice-arena')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <Terminal className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  Practice Arena
                </h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  NEW
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Coding in Python, Java, C, SQL queries, Quantitative Aptitude, and Timed Mock Tests.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 w-full">
              <span>Enter Arena</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

        </div>
      </div>

      {/* 7. Opt-In Sample Tracks Selector */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
            Explore With Sample Tracks (Opt-In)
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Review pre-configured student benchmark tracks for Software Engineering, Data Analytics, or Frontend Development.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setIsDemoMode(true);
                onSelectPreset(preset);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-2xs cursor-pointer"
            >
              {preset.title.split(' - ')[0]} ({preset.company})
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
