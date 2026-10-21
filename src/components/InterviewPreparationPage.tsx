import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  ArrowLeft,
  BookOpen,
  Code2,
  Database,
  BrainCircuit,
  Binary,
  Users2,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Edit3,
  HelpCircle,
  RotateCcw,
  Check,
  Zap,
  Building2,
  Briefcase,
  FileText,
  Filter,
  Layers,
  Award,
  Lightbulb,
  CornerDownRight,
  SlidersHorizontal,
  BookmarkCheck,
  RefreshCw
} from 'lucide-react';
import {
  InterviewQuestionCategory,
  InterviewDifficulty,
  InterviewQuestionItem,
  InterviewQuestionSet,
  CandidateInterviewInput,
  JobInterviewInput,
  UploadedFileMeta,
  ResumeAiAnalysis
} from '../types';
import { generateInterviewQuestions } from '../services/interviewQuestionService';

interface InterviewPreparationPageProps {
  onBackToDashboard: () => void;
  targetCompany: string;
  targetRole: string;
  jobDescription: string;
  uploadedFile: UploadedFileMeta | null;
  aiAnalysis: ResumeAiAnalysis | null;
  extractedText: string;
  onUpdateTargetInfo?: (company: string, role: string, jd: string) => void;
}

export const InterviewPreparationPage: React.FC<InterviewPreparationPageProps> = ({
  onBackToDashboard,
  targetCompany: initialCompany,
  targetRole: initialRole,
  jobDescription: initialJd,
  uploadedFile,
  aiAnalysis,
  extractedText,
  onUpdateTargetInfo
}) => {
  // Setup area states
  const [company, setCompany] = useState(initialCompany || 'Target Employer');
  const [role, setRole] = useState(initialRole || 'Software Development Engineer');
  const [jd, setJd] = useState(initialJd || '');
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Active question filter states
  const [selectedCategory, setSelectedCategory] = useState<InterviewQuestionCategory | 'All'>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<InterviewDifficulty | 'All'>('All');
  const [viewMode, setViewMode] = useState<'focus' | 'list'>('focus');

  // Focus mode question index
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  // Expanded answer states (questionId -> boolean)
  const [revealedAnswerIds, setRevealedAnswerIds] = useState<Record<string, boolean>>({});

  // Practiced / Mastered question states (questionId -> boolean)
  const [practicedQuestionIds, setPracticedQuestionIds] = useState<Record<string, boolean>>({});

  // Interactive scratchpad note state (questionId -> string)
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [activeNoteQuestionId, setActiveNoteQuestionId] = useState<string | null>(null);

  // Interview Questions state generated from service
  const [questionSet, setQuestionSet] = useState<InterviewQuestionSet>(() => {
    return generateInterviewQuestions(
      {
        candidateName: aiAnalysis?.candidateName || uploadedFile?.name || 'Candidate',
        skills: aiAnalysis?.skills || ['Python', 'SQL', 'React', 'Docker', 'Machine Learning', 'Data Structures & Algorithms'],
        projects: aiAnalysis?.projects,
        education: aiAnalysis?.education,
        workExperience: aiAnalysis?.workExperience,
        extractedResumeText: extractedText || uploadedFile?.extractedText
      },
      {
        targetCompany: initialCompany || 'Target Employer',
        targetRole: initialRole || 'Software Development Engineer',
        jobDescription: initialJd
      },
      !initialCompany && !uploadedFile
    );
  });

  // Handle re-generating interview questions
  const handleGenerateQuestions = () => {
    setIsGenerating(true);
    if (onUpdateTargetInfo) {
      onUpdateTargetInfo(company, role, jd);
    }

    setTimeout(() => {
      const newSet = generateInterviewQuestions(
        {
          candidateName: aiAnalysis?.candidateName || uploadedFile?.name || 'Candidate',
          skills: aiAnalysis?.skills || ['Python', 'SQL', 'FastAPI', 'DSA', 'Machine Learning'],
          projects: aiAnalysis?.projects,
          education: aiAnalysis?.education,
          workExperience: aiAnalysis?.workExperience,
          extractedResumeText: extractedText || uploadedFile?.extractedText
        },
        {
          targetCompany: company,
          targetRole: role,
          jobDescription: jd
        },
        true
      );
      setQuestionSet(newSet);
      setActiveQuestionIndex(0);
      setIsGenerating(false);
      setIsSetupOpen(false);
    }, 450);
  };

  // Toggle answer reveal
  const toggleAnswer = (questionId: string) => {
    setRevealedAnswerIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  // Toggle question practiced status
  const togglePracticed = (questionId: string) => {
    setPracticedQuestionIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  // Filtered question list based on category & difficulty
  const filteredQuestions = useMemo(() => {
    return questionSet.questions.filter((q) => {
      const matchesCategory = selectedCategory === 'All' || q.category === selectedCategory;
      const matchesDifficulty = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
      return matchesCategory && matchesDifficulty;
    });
  }, [questionSet.questions, selectedCategory, selectedDifficulty]);

  // Ensure active index is within bounds
  const safeIndex = Math.min(activeQuestionIndex, Math.max(0, filteredQuestions.length - 1));
  const currentFocusQuestion = filteredQuestions[safeIndex];

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: questionSet.questions.length,
      Python: 0,
      SQL: 0,
      'Machine Learning': 0,
      'Data Structures & Algorithms': 0,
      'HR / Behavioral': 0
    };
    questionSet.questions.forEach((q) => {
      if (counts[q.category] !== undefined) {
        counts[q.category] += 1;
      }
    });
    return counts;
  }, [questionSet.questions]);

  // Mastered progress stats
  const totalQuestions = questionSet.questions.length;
  const practicedCount = Object.values(practicedQuestionIds).filter(Boolean).length;
  const progressPercent = totalQuestions > 0 ? Math.round((practicedCount / totalQuestions) * 100) : 0;

  const getDifficultyBadge = (diff: InterviewDifficulty) => {
    if (diff === 'Easy') {
      return 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    }
    if (diff === 'Medium') {
      return 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    }
    return 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
  };

  const getCategoryIcon = (category: InterviewQuestionCategory) => {
    switch (category) {
      case 'Python':
        return <Code2 className="w-3.5 h-3.5 text-blue-500" />;
      case 'SQL':
        return <Database className="w-3.5 h-3.5 text-emerald-500" />;
      case 'Machine Learning':
        return <BrainCircuit className="w-3.5 h-3.5 text-purple-500" />;
      case 'Data Structures & Algorithms':
        return <Binary className="w-3.5 h-3.5 text-indigo-500" />;
      case 'HR / Behavioral':
        return <Users2 className="w-3.5 h-3.5 text-amber-500" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div id="interview-preparation-page" className="min-h-screen bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors pb-20">
      
      {/* Top Sticky Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            type="button"
            id="btn-back-to-dashboard"
            onClick={onBackToDashboard}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3.5 py-2 rounded-xl transition-colors border border-slate-200 dark:border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <Building2 className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">{company}</span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">{role}</span>
            </div>

            <button
              type="button"
              id="btn-toggle-setup"
              onClick={() => setIsSetupOpen(!isSetupOpen)}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/80 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isSetupOpen ? 'Hide Setup' : 'Target Setup'}</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Page Hero Title & Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-indigo-800/40 relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute right-1/4 -bottom-16 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  PlaceMentor AI PRO • Targeted Mock Interview Practice
                </span>
                {questionSet.isDemoPreview && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                    Sample Track
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
                AI Interview Preparation
              </h1>

              <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
                Practice questions tailored to your resume, skills, and target job for <span className="font-bold text-white">{role}</span> at <span className="font-bold text-white">{company}</span>.
              </p>
            </div>

            {/* Practice Progress Metric */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 min-w-[240px] shrink-0">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-indigo-200 flex items-center gap-1.5">
                  <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                  Practice Progress
                </span>
                <span className="font-mono font-bold text-white">{practicedCount} of {totalQuestions} practiced</span>
              </div>

              <div className="w-full bg-slate-900/60 rounded-full h-2.5 overflow-hidden border border-white/10 mb-2">
                <div
                  className="bg-gradient-to-r from-indigo-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-indigo-200/80">
                <span>{progressPercent}% Complete</span>
                {practicedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setPracticedQuestionIds({})}
                    className="hover:text-white flex items-center gap-1 underline transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Setup / Configuration Drawer Area */}
        {isSetupOpen && (
          <div id="interview-setup-area" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Interview Customization Setup
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                Adjust candidate parameters and re-generate
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Company
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Google, Microsoft, Amazon"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Job Role
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 absolute left-3 top-3 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Software Development Engineer"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Resume / Profile Summary Card */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span className="font-semibold text-slate-900 dark:text-white">Active Resume:</span>
                <span className="text-slate-600 dark:text-slate-300 font-mono">
                  {uploadedFile?.name || (aiAnalysis ? 'Analyzed_Resume.pdf' : 'No Resume Uploaded')}
                </span>
              </div>
              <div className="flex items-center space-x-3 text-slate-500 dark:text-slate-400">
                <span>{aiAnalysis?.skills?.length || 14} Skills Analyzed</span>
                <span>•</span>
                <span>{aiAnalysis?.projects?.length || 3} Projects Loaded</span>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Job Description Excerpt (Optional)
              </label>
              <textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                rows={2}
                placeholder="Paste key responsibilities or requirements..."
                className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                id="btn-generate-interview-questions"
                onClick={handleGenerateQuestions}
                disabled={isGenerating}
                className="inline-flex items-center space-x-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{isGenerating ? 'Generating...' : 'Generate Interview Questions'}</span>
              </button>
            </div>
          </div>
        )}

        {/* 5 Core Category Tabs & Difficulty Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
          
          {/* Top Row: Category Tabs */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                Question Categories
              </span>
              <span className="text-xs text-slate-400">
                {filteredQuestions.length} Questions in current view
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {/* All Categories */}
              <button
                type="button"
                id="tab-category-all"
                onClick={() => {
                  setSelectedCategory('All');
                  setActiveQuestionIndex(0);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedCategory === 'All'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="text-[11px] font-bold">All Questions</span>
                <span className={`text-[10px] mt-1 font-mono ${selectedCategory === 'All' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {categoryCounts.All} Total
                </span>
              </button>

              {/* 1. Python */}
              <button
                type="button"
                id="tab-category-python"
                onClick={() => {
                  setSelectedCategory('Python');
                  setActiveQuestionIndex(0);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedCategory === 'Python'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Code2 className={`w-3.5 h-3.5 ${selectedCategory === 'Python' ? 'text-white' : 'text-blue-500'}`} />
                  <span className="text-[11px] font-bold truncate">1. Python</span>
                </div>
                <span className={`text-[10px] mt-1 font-mono ${selectedCategory === 'Python' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {categoryCounts.Python || 0} Questions
                </span>
              </button>

              {/* 2. SQL */}
              <button
                type="button"
                id="tab-category-sql"
                onClick={() => {
                  setSelectedCategory('SQL');
                  setActiveQuestionIndex(0);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedCategory === 'SQL'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Database className={`w-3.5 h-3.5 ${selectedCategory === 'SQL' ? 'text-white' : 'text-emerald-500'}`} />
                  <span className="text-[11px] font-bold truncate">2. SQL</span>
                </div>
                <span className={`text-[10px] mt-1 font-mono ${selectedCategory === 'SQL' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {categoryCounts.SQL || 0} Questions
                </span>
              </button>

              {/* 3. Machine Learning */}
              <button
                type="button"
                id="tab-category-ml"
                onClick={() => {
                  setSelectedCategory('Machine Learning');
                  setActiveQuestionIndex(0);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedCategory === 'Machine Learning'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <BrainCircuit className={`w-3.5 h-3.5 ${selectedCategory === 'Machine Learning' ? 'text-white' : 'text-purple-500'}`} />
                  <span className="text-[11px] font-bold truncate">3. Machine Learning</span>
                </div>
                <span className={`text-[10px] mt-1 font-mono ${selectedCategory === 'Machine Learning' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {categoryCounts['Machine Learning'] || 0} Questions
                </span>
              </button>

              {/* 4. Data Structures & Algorithms */}
              <button
                type="button"
                id="tab-category-dsa"
                onClick={() => {
                  setSelectedCategory('Data Structures & Algorithms');
                  setActiveQuestionIndex(0);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedCategory === 'Data Structures & Algorithms'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Binary className={`w-3.5 h-3.5 ${selectedCategory === 'Data Structures & Algorithms' ? 'text-white' : 'text-indigo-400'}`} />
                  <span className="text-[11px] font-bold truncate">4. DSA</span>
                </div>
                <span className={`text-[10px] mt-1 font-mono ${selectedCategory === 'Data Structures & Algorithms' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {categoryCounts['Data Structures & Algorithms'] || 0} Questions
                </span>
              </button>

              {/* 5. HR / Behavioral */}
              <button
                type="button"
                id="tab-category-hr"
                onClick={() => {
                  setSelectedCategory('HR / Behavioral');
                  setActiveQuestionIndex(0);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedCategory === 'HR / Behavioral'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Users2 className={`w-3.5 h-3.5 ${selectedCategory === 'HR / Behavioral' ? 'text-white' : 'text-amber-500'}`} />
                  <span className="text-[11px] font-bold truncate">5. HR / Behavioral</span>
                </div>
                <span className={`text-[10px] mt-1 font-mono ${selectedCategory === 'HR / Behavioral' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {categoryCounts['HR / Behavioral'] || 0} Questions
                </span>
              </button>
            </div>
          </div>

          {/* Bottom Controls: Difficulty Filters & View Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-500 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Difficulty:
              </span>
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => {
                    setSelectedDifficulty(diff);
                    setActiveQuestionIndex(0);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                    selectedDifficulty === diff
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-500">View:</span>
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  viewMode === 'focus'
                    ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Focus Mode (1-by-1)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  viewMode === 'list'
                    ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                List All ({filteredQuestions.length})
              </button>
            </div>
          </div>

        </div>

        {/* --- View Mode 1: Focus Mode (Flashcard Style with Navigation) --- */}
        {viewMode === 'focus' && currentFocusQuestion && (
          <div id="focus-question-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
            
            {/* Header Navigation & Question Number */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
              <div className="flex items-center space-x-2.5">
                <span className="px-3 py-1 rounded-xl text-xs font-black bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-mono">
                  Question {safeIndex + 1} of {filteredQuestions.length}
                </span>
                <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${getDifficultyBadge(currentFocusQuestion.difficulty)}`}>
                  {currentFocusQuestion.difficulty}
                </span>
                <div className="flex items-center space-x-1 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg">
                  {getCategoryIcon(currentFocusQuestion.category)}
                  <span>{currentFocusQuestion.category}</span>
                </div>
              </div>

              {/* Mark Practiced Toggle */}
              <button
                type="button"
                onClick={() => togglePracticed(currentFocusQuestion.id)}
                className={`inline-flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                  practicedQuestionIds[currentFocusQuestion.id]
                    ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                {practicedQuestionIds[currentFocusQuestion.id] ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Practiced & Mastered</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Mark as Practiced</span>
                  </>
                )}
              </button>
            </div>

            {/* Question Text */}
            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {currentFocusQuestion.question}
              </h2>

              {currentFocusQuestion.roleRelevance && (
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                  {currentFocusQuestion.roleRelevance}
                </p>
              )}
            </div>

            {/* Why they ask this Box */}
            <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 text-xs space-y-1">
              <div className="flex items-center space-x-1.5 text-amber-800 dark:text-amber-300 font-bold uppercase tracking-wider text-[10px]">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Why Interviewers Ask This</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {currentFocusQuestion.whyTheyAskThis}
              </p>
            </div>

            {/* Key Concepts Tags */}
            {currentFocusQuestion.keyConcepts && currentFocusQuestion.keyConcepts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400 mr-1">Key concepts to mention:</span>
                {currentFocusQuestion.keyConcepts.map((concept, cIdx) => (
                  <span
                    key={cIdx}
                    className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                  >
                    {concept}
                  </span>
                ))}
              </div>
            )}

            {/* Expandable Model Answer */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                id={`btn-toggle-answer-${currentFocusQuestion.id}`}
                onClick={() => toggleAnswer(currentFocusQuestion.id)}
                className={`w-full text-center py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  revealedAnswerIds[currentFocusQuestion.id]
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                {revealedAnswerIds[currentFocusQuestion.id] ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>Hide Sample Answer</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Show Model Answer & Explanation</span>
                  </>
                )}
              </button>

              {revealedAnswerIds[currentFocusQuestion.id] && (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Ideal Structured Response</span>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed font-sans bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80">
                    {currentFocusQuestion.sampleAnswer}
                  </div>

                  {currentFocusQuestion.practiceTips && (
                    <div className="text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 p-3 rounded-xl border border-blue-200 dark:border-blue-900/50">
                      <span className="font-semibold inline-flex items-center gap-1.5 mr-1">
                        <Lightbulb className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        Practice Tip:
                      </span>
                      <span>{currentFocusQuestion.practiceTips}</span>
                    </div>
                  )}

                  {currentFocusQuestion.exampleFollowUp && (
                    <div className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5 pt-1">
                      <CornerDownRight className="w-3.5 h-3.5 mt-0.5 text-blue-500 shrink-0" />
                      <span><strong>Expected Follow-up:</strong> {currentFocusQuestion.exampleFollowUp}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Practice This Question Notepad Section */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveNoteQuestionId(activeNoteQuestionId === currentFocusQuestion.id ? null : currentFocusQuestion.id)}
                  className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{activeNoteQuestionId === currentFocusQuestion.id ? 'Close Practice Scratchpad' : 'Practice Answering (Scratchpad)'}</span>
                </button>

                {notes[currentFocusQuestion.id] && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Notes Saved
                  </span>
                )}
              </div>

              {activeNoteQuestionId === currentFocusQuestion.id && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                  <textarea
                    value={notes[currentFocusQuestion.id] || ''}
                    onChange={(e) => setNotes({ ...notes, [currentFocusQuestion.id]: e.target.value })}
                    rows={3}
                    placeholder="Type your bullet points, STAR outline, or pseudo-code here..."
                    className="w-full p-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span>Practice drafting your response before opening the model answer.</span>
                    <button
                      type="button"
                      onClick={() => togglePracticed(currentFocusQuestion.id)}
                      className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Done Practicing
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Nav Buttons: Previous, Jump, Next */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                id="btn-prev-question"
                onClick={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
                disabled={safeIndex === 0}
                className="inline-flex items-center space-x-1 text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="hidden sm:flex items-center space-x-1.5">
                {filteredQuestions.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => setActiveQuestionIndex(dotIdx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      dotIdx === safeIndex
                        ? 'bg-indigo-600 w-6'
                        : practicedQuestionIds[filteredQuestions[dotIdx].id]
                        ? 'bg-emerald-400'
                        : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300'
                    }`}
                    title={`Jump to Question ${dotIdx + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                id="btn-next-question"
                onClick={() => setActiveQuestionIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1))}
                disabled={safeIndex >= filteredQuestions.length - 1}
                className="inline-flex items-center space-x-1 text-xs font-bold px-3.5 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-xs"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* --- View Mode 2: List All Questions --- */}
        {viewMode === 'list' && (
          <div className="space-y-4">
            {filteredQuestions.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
                <p className="text-sm">No questions match the selected filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedDifficulty('All');
                  }}
                  className="mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredQuestions.map((q, qIdx) => {
                const isRevealed = !!revealedAnswerIds[q.id];
                const isPracticed = !!practicedQuestionIds[q.id];

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 sm:p-6 transition-all ${
                      isPracticed
                        ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-bold text-slate-400">
                          #{qIdx + 1}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${getDifficultyBadge(q.difficulty)}`}>
                          {q.difficulty}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                          {getCategoryIcon(q.category)}
                          {q.category}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => togglePracticed(q.id)}
                          className={`text-xs px-2.5 py-1 rounded-lg font-semibold border transition-colors cursor-pointer ${
                            isPracticed
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {isPracticed ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Practiced</span>
                            </span>
                          ) : (
                            'Mark Practiced'
                          )}
                        </button>
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-2">
                      {q.question}
                    </h3>

                    {/* Why they ask this */}
                    <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <strong className="text-slate-800 dark:text-slate-200">Why they ask: </strong>
                      {q.whyTheyAskThis}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => toggleAnswer(q.id)}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Hide Answer
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Show Answer
                          </>
                        )}
                      </button>

                      {q.keyConcepts && q.keyConcepts.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {q.keyConcepts.slice(0, 3).map((c, cIdx) => (
                            <span key={cIdx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Expanded Answer */}
                    {isRevealed && (
                      <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed font-sans animate-in fade-in duration-150">
                        {q.sampleAnswer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Back to Dashboard Footer Action */}
        <div className="pt-8 text-center">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center space-x-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Placement Dashboard</span>
          </button>
        </div>

      </main>
    </div>
  );
};
