import React, { useMemo } from 'react';
import {
  FileText,
  Target,
  Compass,
  ArrowRight,
  CheckCircle2,
  Building2,
  Award,
  Clock,
  Terminal,
  Mic,
  CalendarCheck,
  ChevronRight,
  Bot,
  Sparkles,
  BookOpen,
  Code2,
  Briefcase,
  Check,
  Zap,
  TrendingUp,
  Activity,
  Layers,
  ChevronLeft,
  AlertCircle
} from 'lucide-react';
import {
  NavigationPage,
  PlacementAnalysisResult,
  ResumeAiAnalysis,
  UploadedFileMeta,
  SampleProfilePreset
} from '../../types';
import { useAuth } from '../../context/AuthContext';
import { HeroPlacementIllustration } from '../illustrations/EdTechIllustrations';
import {
  DsaThumbnail,
  AptitudeThumbnail,
  MachineLearningThumbnail,
  InterviewMasteryThumbnail,
  RobotAssistantAvatar
} from '../illustrations/CourseThumbnails';
import { MetricCard } from '../common/MetricCard';
import { WeeklyActivityChart } from '../common/WeeklyActivityChart';
import { CompanyLogo } from '../common/CompanyLogo';
import { COMPANIES_DATA } from '../../data/companyHubData';
import { PracticeService } from '../../services/practiceService';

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

  const isSampleResume =
    uploadedFile?.name === 'Sample_SDE_Resume.pdf' ||
    uploadedFile?.name === 'Sample_DA_Resume.pdf' ||
    uploadedFile?.name === 'Sample_FE_Resume.pdf';

  // Strictly prioritize actual logged-in user's profile information
  const candidateName =
    user?.name ||
    (uploadedFile && !isSampleResume
      ? aiAnalysis?.candidateName || uploadedFile.name.replace(/\.[^/.]+$/, '')
      : isDemoMode
      ? aiAnalysis?.candidateName || 'Sample Student'
      : 'Candidate');

  const company = targetCompany || result?.targetCompany || '';
  const role = targetRole || result?.targetRole || '';

  const hasResume = !!uploadedFile || (isDemoMode && !!aiAnalysis);
  const hasAnalysis = result !== null;

  // Real data scores (or null when unanalyzed)
  const overallScore = hasAnalysis ? result.overallScore : null;
  const skillsMatch = hasAnalysis ? result.skillsMatchPercentage : null;
  const atsScore = hasAnalysis ? result.atsReadabilityScore : null;
  const matchStatus = result?.matchStatus || null;
  const missingSkills = result?.missingSkills || [];
  const strongSkills = result?.strongSkills || [];

  // Real practice stats from user attempts
  const practiceStats = useMemo(() => {
    try {
      const stats = PracticeService.calculateStats();
      return {
        totalAttempted: stats.totalAttempted,
        overallAccuracy: stats.overallAccuracy,
        totalCorrect: stats.totalCorrect
      };
    } catch {
      return { totalAttempted: 0, overallAccuracy: 0, totalCorrect: 0 };
    }
  }, []);

  // Real stored practice activity
  const recentAttempts = useMemo(() => {
    try {
      const attempts = PracticeService.getAttempts();
      if (attempts.length > 0) return attempts.slice(-3).reverse();
    } catch {}
    return [];
  }, []);

  // Real companies from COMPANIES_DATA (TCS, Infosys, Amazon, Microsoft, Google, etc.)
  const recommendedCompanies = useMemo(() => {
    const featuredSlugs = ['google', 'microsoft', 'amazon', 'tcs'];
    const list = COMPANIES_DATA.filter((c) => featuredSlugs.includes(c.slug));
    return list.length >= 4 ? list.slice(0, 4) : COMPANIES_DATA.slice(0, 4);
  }, []);

  // Continue Learning Cards (DSA, Aptitude, ML Basics, Interview Mastery)
  const continueLearningModules = [
    {
      id: 'dsa',
      title: 'Data Structures & Algorithms',
      level: 'Beginner to Advanced',
      duration: 'Curated Problems',
      questions: '100+ Questions',
      thumbnail: DsaThumbnail,
      route: 'practice-arena' as NavigationPage
    },
    {
      id: 'aptitude',
      title: 'Aptitude Preparation for Placements',
      level: 'Campus Pattern',
      duration: 'Speed & Accuracy',
      questions: 'Quantitative & Logical',
      thumbnail: AptitudeThumbnail,
      route: 'practice-arena' as NavigationPage
    },
    {
      id: 'ml',
      title: 'Machine Learning & Full Stack Projects',
      level: 'Intermediate',
      duration: '10-Phase Blueprint',
      questions: 'Project Architecture',
      thumbnail: MachineLearningThumbnail,
      route: 'project-builder' as NavigationPage
    },
    {
      id: 'interview',
      title: 'Voice AI Spoken Mock Interview',
      level: 'Real-Time Coach',
      duration: '5-Question Session',
      questions: 'Voice Mock Simulator',
      thumbnail: InterviewMasteryThumbnail,
      route: 'voice-interview' as NavigationPage
    }
  ];

  return (
    <div id="dashboard-page" className="space-y-8 select-none">
      
      {/* =========================================================================
          HERO BANNER — High-Contrast Deep Navy to Ocean Blue Gradient
          Solid, readable white headings, white description text, clear action buttons,
          and crisp vector placement illustration on the right.
          ========================================================================= */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F1D38] via-[#142C54] to-[#1E4280] border border-[#1E3A6E] p-6 sm:p-8 lg:p-10 shadow-lg text-white">
        {/* Subtle decorative mesh overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(71,120,245,0.25),transparent_60%)] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          
          {/* Left Text Column: Strong, crisp white contrast */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-blue-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Campus Recruitment Track Active</span>
              {isDemoMode && (
                <span className="ml-1 px-1.5 py-0.2 rounded text-[10px] bg-amber-400/20 text-amber-200 border border-amber-300/30">
                  Demo
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Welcome back, {candidateName}! 👋
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 font-normal max-w-xl leading-relaxed">
              {hasAnalysis ? (
                <>
                  Target track: <span className="font-bold text-white">{role || 'Target Role'}</span> at <span className="font-bold text-white">{company || 'Target Company'}</span>. Continue your 30-day sprint, practice algorithmic problems, or test delivery with your AI voice mentor.
                </>
              ) : hasResume ? (
                <>
                  Your resume has been parsed. Connect your target company job description in <button type="button" onClick={() => onNavigate('job-matching')} className="font-bold text-blue-300 hover:text-white underline cursor-pointer">Job Matching</button> to unlock real-time semantic gap analysis.
                </>
              ) : (
                <>
                  Let's accelerate your placement preparation. Benchmark your profile against top tech recruiters, master campus coding questions, and practice realistic mock interviews.
                </>
              )}
            </p>

            {/* CTAs: High contrast & prominent */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(hasResume ? (hasAnalysis ? 'preparation-plan' : 'job-matching') : 'resume-analysis')}
                className="px-6 py-3 rounded-xl bg-[#4778F5] hover:bg-[#3865db] text-white font-bold text-xs shadow-md shadow-blue-950/40 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>{hasResume ? (hasAnalysis ? 'Open 30-Day Plan' : 'Run Job Matching') : 'Upload Resume PDF'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('practice-arena')}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs transition-all flex items-center gap-2 cursor-pointer backdrop-blur-md"
              >
                <Terminal className="w-4 h-4 text-emerald-300" />
                <span>Practice Arena</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('company-hub')}
                className="px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-blue-300" />
                <span>Company Hub</span>
              </button>
            </div>
          </div>

          {/* Right Hero Illustration */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md p-2 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
              <HeroPlacementIllustration className="w-full h-auto max-h-60 object-contain mx-auto" />
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          STATISTICS CARDS ROW — 4 High-Precision Visual Cards
          Connected to actual application state. Shows clean call-to-action if unanalyzed.
          ========================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Placement Readiness */}
        {overallScore !== null ? (
          <MetricCard
            label="Placement Readiness"
            value={`${overallScore}%`}
            trend={{ value: `${matchStatus || 'Evaluated'}`, isPositive: overallScore >= 65 }}
            subtext={company ? `Target: ${company}` : 'Across all rounds'}
            progress={overallScore}
            icon={Target}
            color="emerald"
            variant="circular"
            onClick={() => onNavigate('readiness-roadmap')}
          />
        ) : (
          <div
            onClick={() => onNavigate('job-matching')}
            className="p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm hover:border-[#4778F5]/40 transition-all cursor-pointer flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">
                  Placement Readiness
                </p>
                <p className="text-xl font-bold text-[#17233B] dark:text-white mt-1">
                  Pending Match
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#EAF1FF] text-[#4778F5] flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-[#718096]">
              Benchmark against a target role to calculate readiness.
            </p>
            <div className="flex items-center text-xs font-bold text-[#4778F5]">
              <span>Run Job Match →</span>
            </div>
          </div>
        )}

        {/* Metric 2: Resume ATS Score */}
        {atsScore !== null ? (
          <MetricCard
            label="Resume ATS Score"
            value={`${atsScore}/100`}
            subtext="Keyword density & format audit"
            trend={{ value: atsScore >= 80 ? '✓ High Screener Pass' : 'Needs Optimization', isPositive: atsScore >= 75 }}
            progress={atsScore}
            icon={FileText}
            color="amber"
            onClick={() => onNavigate('resume-analysis')}
          />
        ) : hasResume ? (
          <div
            onClick={() => onNavigate('resume-analysis')}
            className="p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm hover:border-[#4778F5]/40 transition-all cursor-pointer flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">
                  Resume ATS Score
                </p>
                <p className="text-xl font-bold text-emerald-600 mt-1">
                  Parsed & Verified
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-[#718096]">
              {uploadedFile?.name || 'Resume loaded'}. Complete job match to score.
            </p>
            <div className="flex items-center text-xs font-bold text-[#4778F5]">
              <span>Audit Score →</span>
            </div>
          </div>
        ) : (
          <div
            onClick={() => onNavigate('resume-analysis')}
            className="p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm hover:border-[#4778F5]/40 transition-all cursor-pointer flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">
                  Resume ATS Score
                </p>
                <p className="text-xl font-bold text-[#17233B] dark:text-white mt-1">
                  Not Uploaded
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-[#718096]">
              Upload your student resume in PDF to extract ATS hygiene score.
            </p>
            <div className="flex items-center text-xs font-bold text-[#4778F5]">
              <span>Upload PDF →</span>
            </div>
          </div>
        )}

        {/* Metric 3: Skill Match */}
        {skillsMatch !== null ? (
          <MetricCard
            label="Skill Match"
            value={`${skillsMatch}%`}
            trend={{ value: `${strongSkills.length} Verified · ${missingSkills.length} Gaps`, isPositive: skillsMatch >= 70 }}
            subtext={role ? `Matched for ${role}` : 'Required competencies'}
            progress={skillsMatch}
            icon={CheckCircle2}
            color="emerald"
            onClick={() => onNavigate('job-matching')}
          />
        ) : (
          <div
            onClick={() => onNavigate('job-matching')}
            className="p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm hover:border-[#4778F5]/40 transition-all cursor-pointer flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-[#718096] uppercase tracking-wider">
                  Skill Match
                </p>
                <p className="text-xl font-bold text-[#17233B] dark:text-white mt-1">
                  Awaiting Target
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-[#718096]">
              Paste a target job description to compute verified technical alignment.
            </p>
            <div className="flex items-center text-xs font-bold text-[#4778F5]">
              <span>Set Target Job →</span>
            </div>
          </div>
        )}

        {/* Metric 4: Coding Progress (From real PracticeService attempts) */}
        <MetricCard
          label="Coding Progress"
          value={`${practiceStats.totalAttempted} Solved`}
          trend={{ value: `${practiceStats.overallAccuracy}% Accuracy`, isPositive: practiceStats.overallAccuracy >= 60 }}
          subtext={practiceStats.totalAttempted > 0 ? `${practiceStats.totalCorrect} passed test cases` : 'Solve problems in Arena'}
          progress={practiceStats.totalAttempted > 0 ? Math.min(100, Math.round((practiceStats.totalAttempted / 20) * 100)) : 0}
          icon={Terminal}
          color="blue"
          onClick={() => onNavigate('practice-arena')}
        />

      </section>

      {/* =========================================================================
          ROW 2 — PREPARATION PROGRESS CHART & REAL RECOMMENDED COMPANIES & COPILOT
          3-Column Layout:
          Col A (6 cols): Smooth SVG Preparation Progress Chart
          Col B (3 cols): Real Company Branding from COMPANIES_DATA (Google, Microsoft, Amazon, TCS)
          Col C (3 cols): AI Placement Copilot Card with Robot Assistant & Direct Chat CTA
          ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Col A: Your Preparation Progress Chart (6 Columns) */}
        <div className="lg:col-span-6">
          <WeeklyActivityChart currentProgress={practiceStats.overallAccuracy || 75} />
        </div>

        {/* Col B: Real Recommended Companies from COMPANIES_DATA (3 Columns) */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF5] dark:border-slate-800">
              <h3 className="text-sm font-bold text-[#17233B] dark:text-white flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#4778F5]" />
                <span>Recommended Companies</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('company-hub')}
                className="text-[11px] font-bold text-[#4778F5] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-3">
              {recommendedCompanies.slice(0, 2).map((c) => {
                const entryRole = c.entryLevelRoles[0];
                return (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-2xl bg-[#F5F7FB] dark:bg-slate-800/50 border border-[#E8EDF5] dark:border-slate-700/60 text-center flex flex-col items-center justify-between space-y-2 hover:border-[#4778F5]/40 transition-colors"
                  >
                    <CompanyLogo slug={c.slug} name={c.name} size={36} />
                    <div className="min-w-0 w-full">
                      <p className="text-xs font-bold text-[#17233B] dark:text-white truncate">
                        {c.name}
                      </p>
                      <p className="text-[10px] text-[#718096] dark:text-slate-400 truncate">
                        {c.category}
                      </p>
                      <span className="text-[9px] font-mono text-emerald-600 block mt-0.5">
                        {entryRole?.packageRange || 'Competitive'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('company-hub')}
                      className="w-full py-1.5 px-2 rounded-xl bg-white dark:bg-slate-700 border border-[#E8EDF5] dark:border-slate-600 text-[10px] font-bold text-[#4778F5] hover:bg-[#EAF1FF] transition-colors cursor-pointer"
                    >
                      Prepare →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8EDF5] dark:border-slate-800 flex items-center justify-between text-[11px] text-[#718096]">
            <span>{COMPANIES_DATA.length} Verified Companies</span>
            <button
              type="button"
              onClick={() => onNavigate('company-hub')}
              className="font-bold text-[#4778F5] hover:underline cursor-pointer"
            >
              Explore Hub →
            </button>
          </div>
        </div>

        {/* Col C: AI Placement Copilot Card (3 Columns) */}
        <div className="lg:col-span-3 p-5 rounded-3xl bg-gradient-to-b from-[#EAF1FF] to-[#FFFFFF] dark:from-slate-850 dark:to-slate-900 border border-[#D5E3FC] dark:border-slate-800 shadow-sm flex flex-col items-center justify-between text-center space-y-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#4778F5] text-white">
              <Bot className="w-3 h-3" />
              <span>AI Placement Copilot</span>
            </span>
            <h4 className="text-sm font-bold text-[#17233B] dark:text-white pt-1">
              Your Placement Mentor
            </h4>
          </div>

          {/* 3D Robot Assistant Avatar */}
          <div className="p-2">
            <RobotAssistantAvatar size={68} />
          </div>

          <p className="text-[11px] text-[#718096] dark:text-slate-300 leading-snug max-w-xs">
            Ask me anything about your resume, interview questions, salary negotiations, or DSA topics!
          </p>

          <button
            type="button"
            onClick={() => onNavigate('ai-copilot')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#4778F5] hover:bg-[#3865db] text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Chat with Copilot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </section>

      {/* =========================================================================
          ROW 3 — CONTINUE LEARNING MODULES & RECENT ACTIVITY
          8 Columns: 4 Continue Learning Cards with Visual Thumbnails
          4 Columns: Real Recent Activity List (or clean encouraging state)
          ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Continue Learning Cards Grid (8 Cols) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#17233B] dark:text-white flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#4778F5]" />
              <span>Continue Learning</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('practice-arena')}
              className="text-xs font-bold text-[#4778F5] hover:underline cursor-pointer flex items-center gap-0.5"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {continueLearningModules.map((item) => {
              const ThumbComp = item.thumbnail;
              return (
                <div
                  key={item.id}
                  onClick={() => onNavigate(item.route)}
                  className="rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md hover:border-[#4778F5]/40 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  {/* Thumbnail area */}
                  <div className="w-full overflow-hidden bg-[#F5F7FB] dark:bg-slate-800">
                    <ThumbComp className="w-full h-28 object-cover group-hover:scale-102 transition-transform duration-300" />
                  </div>

                  {/* Body */}
                  <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#17233B] dark:text-white group-hover:text-[#4778F5] transition-colors leading-snug line-clamp-2">
                        {item.title}
                      </h4>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[10px] text-[#718096] dark:text-slate-400 font-medium">
                      <span>{item.level}</span>
                      <span>·</span>
                      <span>{item.duration}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Card (4 Cols) */}
        <div className="lg:col-span-4 p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF5] dark:border-slate-800">
              <h3 className="text-sm font-bold text-[#17233B] dark:text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#4778F5]" />
                <span>Recent Activity</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('practice-arena')}
                className="text-xs font-bold text-[#4778F5] hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>Arena</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3 pt-3">
              {recentAttempts.length > 0 ? (
                recentAttempts.map((item: any, idx: number) => (
                  <div
                    key={item.id || idx}
                    className="p-3 rounded-2xl bg-[#F5F7FB] dark:bg-slate-800/40 border border-[#E8EDF5] dark:border-slate-700/60 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.isCorrect ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {item.isCorrect ? <Check className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#17233B] dark:text-white truncate">
                          {item.topic || 'Coding Challenge'}
                        </p>
                        <p className="text-[10px] text-[#718096] dark:text-slate-400 truncate">
                          {item.difficulty} · {item.timeSpentSeconds || 45}s spent
                        </p>
                      </div>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${item.isCorrect ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                      {item.isCorrect ? 'Passed' : 'Attempted'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center space-y-2">
                  <p className="text-xs font-bold text-[#17233B] dark:text-slate-200">
                    No recent attempts recorded yet
                  </p>
                  <p className="text-[11px] text-[#718096] max-w-xs mx-auto">
                    Practice problems in the Coding Arena or benchmark your resume to build your activity history.
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('practice-arena')}
            className="w-full py-2.5 rounded-xl bg-[#F5F7FB] hover:bg-[#EAF1FF] text-[#4778F5] text-xs font-bold transition-colors cursor-pointer text-center"
          >
            Start Practice Session →
          </button>
        </div>

      </section>

      {/* Opt-In Benchmark Presets Quiet Drawer */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-bold text-[#17233B] dark:text-white">
            Pre-Configured Benchmark Tracks (Optional Demo)
          </h2>
          <p className="text-[11px] text-[#718096] dark:text-slate-400">
            Preview benchmark student resumes and job alignment reports for Software Engineering, Data Analytics, or Frontend tracks.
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
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EDF5] dark:border-slate-700 text-[#17233B] dark:text-slate-200 hover:border-[#4778F5] hover:text-[#4778F5] transition-colors cursor-pointer"
            >
              {preset.title.split(' - ')[0]} ({preset.company})
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
