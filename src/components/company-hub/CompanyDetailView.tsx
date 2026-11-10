/**
 * Company Detail View - Dedicated Preparation Experience
 * PlaceMentor AI PRO - Company Preparation Hub
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Building2,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Code2,
  BookOpen,
  Calendar,
  Layers,
  Award,
  Terminal,
  Play,
  RotateCcw,
  Send,
  MessageSquare,
  Bot,
  User,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronRight,
  FileText,
  Star,
  Check
} from 'lucide-react';
import {
  CompanyInfo,
  CompanyQuestion,
  CompanyCodingProblem,
  CompanyQuestionTopic,
  CompanyPrepProgress,
  PersonalizedCompanyPlan
} from '../../types/companyHub';
import { COMPANY_QUESTIONS, COMPANY_CODING_PROBLEMS } from '../../data/companyHubData';
import { CompanyHubService } from '../../services/companyHubService';
import { CodeExecutionService } from '../../services/codeExecutionService';
import { CodeEditor } from '../practice/CodeEditor';
import { NavigationPage } from '../../types';

interface CompanyDetailViewProps {
  company: CompanyInfo;
  onBack: () => void;
  candidateSkills: string[];
  candidateProjects: any[];
  onNavigate: (page: NavigationPage) => void;
}

type TabType =
  | 'overview'
  | 'process'
  | 'questions'
  | 'coding'
  | 'personalized'
  | 'notes'
  | 'ai-coach';

export const CompanyDetailView: React.FC<CompanyDetailViewProps> = ({
  company,
  onBack,
  candidateSkills,
  candidateProjects,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Persistence State
  const [progress, setProgress] = useState<CompanyPrepProgress>(() =>
    CompanyHubService.getCompanyProgress(company.id)
  );
  const [isSaved, setIsSaved] = useState<boolean>(progress.savedCompany);

  // Question Bank State
  const [questions, setQuestions] = useState<CompanyQuestion[]>(() =>
    COMPANY_QUESTIONS.filter((q) => q.companyId === company.id)
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [showAnswerFor, setShowAnswerFor] = useState<Record<string, boolean>>({});
  const [isGeneratingAiQuestions, setIsGeneratingAiQuestions] = useState<boolean>(false);

  // Coding State
  const codingProblems = useMemo(() => {
    return COMPANY_CODING_PROBLEMS.filter((c) => c.companyId === company.id);
  }, [company.id]);
  const [selectedProblemIndex, setSelectedProblemIndex] = useState<number>(0);
  const activeProblem: CompanyCodingProblem | undefined = codingProblems[selectedProblemIndex];
  const [selectedLanguage, setSelectedLanguage] = useState<'python' | 'java' | 'c'>('python');
  const [codeContent, setCodeContent] = useState<string>('');
  const [isRunningCode, setIsRunningCode] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<any>(null);

  // Set initial starter code when problem or language changes
  useEffect(() => {
    if (activeProblem) {
      setCodeContent(activeProblem.starterCode[selectedLanguage] || '');
      setExecutionResult(null);
    }
  }, [activeProblem, selectedLanguage]);

  // Notes State
  const [personalNotes, setPersonalNotes] = useState<string>(progress.personalNotes || '');
  const [notesSaveStatus, setNotesSaveStatus] = useState<string>('');

  // Personalized Plan State
  const personalizedPlan: PersonalizedCompanyPlan = useMemo(() => {
    return CompanyHubService.generatePersonalizedPlan(company, candidateSkills, candidateProjects);
  }, [company, candidateSkills, candidateProjects]);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  // AI Coach Chat State
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    {
      role: 'assistant',
      content: `Hello! I am your **${company.name} Preparation Specialist**. Ask me about the recruitment rounds, optimal coding patterns, standard interview questions, or how to bridge your specific missing skills for ${company.name}.`
    }
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([
    `What should I focus on for ${company.name}?`,
    `Explain the typical Round 2 coding patterns`,
    `Conduct a rapid 3-question mock interview for ${company.name}`,
    `Explain my skill gaps for ${company.name}`
  ]);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (activeTab === 'ai-coach') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  // Handle bookmarking company
  const handleToggleSave = () => {
    const next = CompanyHubService.toggleSaveCompany(company.id);
    setIsSaved(next);
    setProgress(CompanyHubService.getCompanyProgress(company.id));
  };

  // Handle question answer choice
  const handleSelectOption = (question: CompanyQuestion, optionId: string) => {
    setUserAnswers((prev) => ({ ...prev, [question.id]: optionId }));
    const isCorrect = optionId === question.correctAnswer;
    const updated = CompanyHubService.recordQuestionAttempt(company.id, question.id, isCorrect);
    setProgress(updated);
  };

  // Toggle bookmark question
  const handleToggleBookmarkQuestion = (questionId: string) => {
    CompanyHubService.toggleBookmarkQuestion(company.id, questionId);
    setProgress(CompanyHubService.getCompanyProgress(company.id));
  };

  // Generate more AI questions
  const handleGenerateMoreQuestions = async () => {
    setIsGeneratingAiQuestions(true);
    try {
      const topicToGenerate = selectedTopic === 'All' ? 'Data Structures & Algorithms' : selectedTopic;
      const diffToGenerate = selectedDifficulty === 'All' ? 'Medium' : selectedDifficulty;
      const newQuestions = await CompanyHubService.generateAiQuestions(
        company.id,
        topicToGenerate,
        diffToGenerate
      );
      setQuestions((prev) => [...prev, ...newQuestions]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingAiQuestions(false);
    }
  };

  // Run Code against Judge
  const handleRunCode = async () => {
    if (!activeProblem) return;
    setIsRunningCode(true);
    setExecutionResult(null);

    try {
      const result = await CodeExecutionService.execute({
        language: selectedLanguage,
        code: codeContent,
        testCases: activeProblem.testCases.map((tc) => ({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: tc.isHidden
        }))
      });

      setExecutionResult(result);
      if (result.status === 'Accepted') {
        const updated = CompanyHubService.recordCodingSolve(company.id, activeProblem.id);
        setProgress(updated);
      }
    } catch (err: any) {
      setExecutionResult({
        success: false,
        status: 'Judge Error',
        message: err?.message || 'Error communicating with execution judge.'
      });
    } finally {
      setIsRunningCode(false);
    }
  };

  // Save notes
  const handleSaveNotes = () => {
    CompanyHubService.savePersonalNotes(company.id, personalNotes);
    setProgress(CompanyHubService.getCompanyProgress(company.id));
    setNotesSaveStatus('Notes saved successfully');
    setTimeout(() => setNotesSaveStatus(''), 2500);
  };

  // Toggle personalized task completion
  const handleToggleTask = (taskId: string) => {
    setCompletedTasks((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  // Send AI Chat Message
  const handleSendMessage = async (userPrompt?: string) => {
    const textToSend = userPrompt || inputMessage;
    if (!textToSend.trim() || isAiLoading) return;

    const newHistory = [...chatMessages, { role: 'user' as const, content: textToSend }];
    setChatMessages(newHistory);
    setInputMessage('');
    setIsAiLoading(true);

    try {
      const context = {
        candidateSkills,
        missingSkills: personalizedPlan.missingSkills,
        matchedSkills: personalizedPlan.matchedSkills,
        targetRole: company.entryLevelRoles[0]?.title
      };

      const result = await CompanyHubService.sendCompanyChat(
        company.id,
        company.name,
        newHistory,
        context
      );

      setChatMessages((prev) => [...prev, { role: 'assistant', content: result.response }]);
      if (result.suggestedQuestions && result.suggestedQuestions.length > 0) {
        setAiSuggestions(result.suggestedQuestions);
      }
    } catch (e: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'I encountered an error preparing your response. Please try again or check your network connection.'
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Topics list for Question Bank filter
  const topics: ('All' | CompanyQuestionTopic)[] = [
    'All',
    'Quantitative Aptitude',
    'Logical Reasoning',
    'Verbal Ability',
    'Programming Fundamentals',
    'Data Structures & Algorithms',
    'OOP',
    'DBMS and SQL',
    'Operating Systems',
    'Computer Networks',
    'Technical Interview',
    'HR & Behavioral'
  ];

  // Filtered Questions
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (selectedTopic !== 'All' && q.topic !== selectedTopic) return false;
      if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) return false;
      return true;
    });
  }, [questions, selectedTopic, selectedDifficulty]);

  // Overall progress stats
  const overallStats = CompanyHubService.calculateOverallProgress(company.id);

  return (
    <div className="space-y-6">
      {/* 1. Header Bar with Back Button, Title, Stats & Actions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Companies</span>
          </button>

          <div className="flex items-center space-x-2">
            {/* Careers Link */}
            {company.careersUrl && (
              <a
                href={company.careersUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-blue-600 transition-colors"
              >
                <span>Official Careers Portal</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            )}

            {/* Bookmark button */}
            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center space-x-1.5 text-xs font-semibold px-3 py-1 rounded-lg border transition-colors ${
                isSaved
                  ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4 text-amber-600" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? 'Saved Target' : 'Save Company'}</span>
            </button>
          </div>
        </div>

        {/* Title & Metadata */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {company.category}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  company.difficulty === 'Advanced'
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                    : company.difficulty === 'Intermediate'
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900'
                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                }`}
              >
                {company.difficulty} Preparation Level
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                HQ: {company.headquarters}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {company.name} Preparation Hub
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              {company.tagline}
            </p>
          </div>

          {/* Readiness Telemetry Pill */}
          <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 shrink-0 min-w-[240px] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Preparation Completion
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                {overallStats.percentage}%
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${overallStats.percentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{overallStats.attemptedCount}/{overallStats.totalQuestions} Questions</span>
              <span>{overallStats.solvedCoding}/{overallStats.totalCoding} Coding Solved</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800 no-scrollbar">
          {[
            { id: 'overview' as const, label: 'Overview & Roles', icon: Building2 },
            { id: 'process' as const, label: 'Hiring Process', icon: Layers },
            { id: 'questions' as const, label: 'Question Bank', icon: BookOpen, badge: questions.length },
            { id: 'coding' as const, label: 'Coding Arena', icon: Terminal, badge: codingProblems.length },
            { id: 'personalized' as const, label: 'Personalized Plan', icon: Award },
            { id: 'notes' as const, label: 'Notes & Bookmarks', icon: FileText },
            { id: 'ai-coach' as const, label: 'AI Company Coach', icon: Bot, badge: 'AI' }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                      isActive
                        ? 'bg-blue-700 text-blue-100'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. TAB CONTENT: Overview & Roles */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Company Summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Company Overview & Operations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.overview}
            </p>

            <div className="pt-2">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Primary Business Domains:
              </h3>
              <div className="flex flex-wrap gap-2">
                {company.mainBusinessAreas.map((area, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Entry Level Roles */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Common Entry-Level Campus Roles
              </h2>
              <span className="text-xs text-slate-500">
                {company.entryLevelRoles.length} Hiring Tracks
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {company.entryLevelRoles.map((role, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                        {role.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {role.title}
                      </h4>
                    </div>
                    {role.packageRange && (
                      <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 shrink-0">
                        {role.packageRange}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {role.description}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {role.keyTechnologies.map((t, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Eligibility Criteria */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Eligibility & Academic Criteria
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Cutoff Threshold:
                </span>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {company.eligibilityCriteria.typicalMinCgpaOrPercentage}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Active Backlog Policy:
                </span>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {company.eligibilityCriteria.allowedBacklogs}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Academic Gap Policy:
                </span>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {company.eligibilityCriteria.academicGapAllowed}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Eligible Academic Branches:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {company.eligibilityCriteria.eligibleBranches.map((branch, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {branch}
                  </span>
                ))}
              </div>
            </div>

            {/* Disclaimer & Verification Notice */}
            <div className="flex items-start space-x-2 text-xs text-slate-500 dark:text-slate-400 bg-amber-50/50 dark:bg-amber-950/20 p-3 rounded-lg border border-amber-200/60 dark:border-amber-900/40">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  Verification Status: {company.eligibilityCriteria.verificationStatus} ({company.eligibilityCriteria.lastVerifiedDate})
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  {company.eligibilityCriteria.disclaimer}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB CONTENT: Hiring Process */}
      {activeTab === 'process' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {company.name} Recruitment Rounds
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {company.hiringProcess.disclaimer}
                </p>
              </div>
              <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                Verified: {company.hiringProcess.lastVerified}
              </span>
            </div>
          </div>

          {/* Sequential Round Cards */}
          <div className="space-y-4">
            {company.hiringProcess.rounds.map((round) => (
              <div
                key={round.roundNumber}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-3.5 relative overflow-hidden"
              >
                {/* Round Number Indicator */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center space-x-3">
                    <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      R{round.roundNumber}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {round.roundName}
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>Format: {round.format}</span>
                        <span>•</span>
                        <span>Duration: {round.durationMinutes} mins</span>
                      </div>
                    </div>
                  </div>

                  {round.typicalEliminationRate && (
                    <span className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-md border border-amber-200 dark:border-amber-900 self-start sm:self-auto">
                      Typical Drop-off: {round.typicalEliminationRate}
                    </span>
                  )}
                </div>

                {/* Purpose */}
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Round Objective:
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {round.purpose}
                  </p>
                </div>

                {/* Tested Areas */}
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Evaluated Topics & Competencies:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {round.testedAreas.map((area, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tactical Prep Tips */}
                <div className="p-3.5 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-blue-700 dark:text-blue-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Tactical Preparation Tips</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
                    {round.tacticalPrepTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. TAB CONTENT: Question Bank */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          {/* Controls: Topic Selector & AI Question Generation */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {company.name} Question Bank
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Authentic practice questions categorized by aptitude, core CS, programming, and HR rounds.
                </p>
              </div>

              {/* On-demand AI question generator */}
              <button
                type="button"
                onClick={handleGenerateMoreQuestions}
                disabled={isGeneratingAiQuestions}
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 transition-colors shrink-0 disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAiQuestions ? 'animate-spin' : ''}`} />
                <span>{isGeneratingAiQuestions ? 'Generating Questions...' : 'Generate More with AI'}</span>
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500 mr-1">Topic:</span>
              {topics.map((top) => (
                <button
                  key={top}
                  type="button"
                  onClick={() => setSelectedTopic(top)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    selectedTopic === top
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {top}
                </button>
              ))}
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center space-x-2 text-xs pt-1">
              <span className="font-semibold text-slate-500">Difficulty:</span>
              {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-2 py-0.5 rounded text-xs transition-colors ${
                    selectedDifficulty === diff
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Question List */}
          {filteredQuestions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No questions found for the selected topic and difficulty.
              </p>
              <button
                type="button"
                onClick={handleGenerateMoreQuestions}
                disabled={isGeneratingAiQuestions}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate Questions for this Topic with AI</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) => {
                const isBookmarked = progress.bookmarkedQuestionIds.includes(q.id);
                const selectedOption = userAnswers[q.id];
                const isAnswered = selectedOption !== undefined;
                const isCorrect = selectedOption === q.correctAnswer;
                const isShowingAnswer = showAnswerFor[q.id];

                return (
                  <div
                    key={q.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-3.5"
                  >
                    {/* Header: Topic, Difficulty & Bookmark */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                          {q.topic}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            q.difficulty === 'Hard'
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : q.difficulty === 'Medium'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                        {q.isAiGenerated && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-semibold">
                            AI-Generated Practice
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleBookmarkQuestion(q.id)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isBookmarked
                            ? 'bg-amber-50 dark:bg-amber-950 border-amber-300 text-amber-600'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700'
                        }`}
                        title={isBookmarked ? 'Bookmarked' : 'Bookmark this question'}
                      >
                        <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
                      </button>
                    </div>

                    {/* Question text */}
                    <p className="text-sm font-semibold text-slate-900 dark:text-white whitespace-pre-wrap leading-relaxed">
                      {q.question}
                    </p>

                    {/* MCQ Options (if present) */}
                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {q.options.map((opt) => {
                          const isPicked = selectedOption === opt.id;
                          const isOptionCorrect = opt.id === q.correctAnswer;
                          let btnStyle = 'border-slate-200 dark:border-slate-700 hover:border-blue-400 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200';

                          if (isAnswered) {
                            if (isOptionCorrect) {
                              btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                            } else if (isPicked) {
                              btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                            }
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectOption(q, opt.id)}
                              className={`p-3 rounded-lg border text-left text-xs transition-colors flex items-center justify-between ${btnStyle}`}
                            >
                              <span>
                                <strong className="mr-1.5">{opt.id}.</strong> {opt.text}
                              </span>
                              {isAnswered && isOptionCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-1.5" />
                              )}
                              {isAnswered && isPicked && !isOptionCorrect && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0 ml-1.5" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Explanation toggle / Subjective answer toggle */}
                    <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400">
                        {q.sourceDisclaimer}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setShowAnswerFor((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center space-x-1"
                      >
                        <span>{isShowingAnswer ? 'Hide Explanation' : 'View Explanation & Solution'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isShowingAnswer ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {/* Expanded Explanation / Sample Answer */}
                    {isShowingAnswer && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-2.5">
                        {q.sampleAnswer && (
                          <div className="space-y-1">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              Sample Structured Response (STAR / Technical):
                            </span>
                            <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                              {q.sampleAnswer}
                            </p>
                          </div>
                        )}

                        <div className="space-y-1">
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            Explanation & Why This Matters:
                          </span>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>

                        {q.stepByStepSolution && q.stepByStepSolution.length > 0 && (
                          <div className="space-y-1">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              Step-by-Step Breakdown:
                            </span>
                            <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-300">
                              {q.stepByStepSolution.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. TAB CONTENT: Coding Arena */}
      {activeTab === 'coding' && (
        <div className="space-y-6">
          {codingProblems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
              <Terminal className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                Coding Problems for {company.name}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Take full coding tests in our general practice arena covering all algorithms and data structures.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('practice-arena')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"
              >
                Open Practice Arena
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Problem Details */}
              <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
                {/* Problem Selector Pills */}
                {codingProblems.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                    {codingProblems.map((prob, idx) => {
                      const isSolved = progress.solvedCodingProblemIds.includes(prob.id);
                      return (
                        <button
                          key={prob.id}
                          type="button"
                          onClick={() => setSelectedProblemIndex(idx)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1.5 ${
                            selectedProblemIndex === idx
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isSolved && <Check className="w-3 h-3 text-emerald-300" />}
                          <span>{prob.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeProblem && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          activeProblem.difficulty === 'Hard'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {activeProblem.difficulty}
                      </span>
                      <div className="text-[11px] font-mono text-slate-500">
                        Time: {activeProblem.timeComplexity} • Space: {activeProblem.spaceComplexity}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {activeProblem.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeProblem.problemStatement}
                    </p>

                    <div className="space-y-1 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Input Format:
                      </span>
                      <p className="text-slate-500">{activeProblem.inputFormat}</p>
                    </div>

                    <div className="space-y-1 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Output Format:
                      </span>
                      <p className="text-slate-500">{activeProblem.outputFormat}</p>
                    </div>

                    {/* Example */}
                    {activeProblem.examples.length > 0 && (
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          Sample Test Case:
                        </span>
                        <div className="font-mono text-[11px] bg-slate-100 dark:bg-slate-900 p-2 rounded text-slate-800 dark:text-slate-200">
                          <p><strong>Input:</strong><br />{activeProblem.examples[0].input}</p>
                          <p className="mt-1"><strong>Output:</strong><br />{activeProblem.examples[0].output}</p>
                        </div>
                        {activeProblem.examples[0].explanation && (
                          <p className="text-[11px] text-slate-500">
                            {activeProblem.examples[0].explanation}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Approach & Constraints */}
                    <div className="p-3 rounded-lg bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-900/40 text-xs space-y-1">
                      <span className="font-bold text-blue-700 dark:text-blue-300">
                        Optimal Strategy:
                      </span>
                      <p className="text-slate-600 dark:text-slate-300">
                        {activeProblem.expectedApproach}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Code Editor & Judge Execution */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-3.5">
                {/* Language Switcher & Run Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    {(['python', 'java', 'c'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setSelectedLanguage(lang)}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                          selectedLanguage === lang
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {lang === 'python' ? 'Python 3' : lang === 'java' ? 'Java 17' : 'C (GCC)'}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeProblem) setCodeContent(activeProblem.starterCode[selectedLanguage]);
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRunCode}
                      disabled={isRunningCode}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs disabled:opacity-50"
                    >
                      <Play className={`w-3.5 h-3.5 ${isRunningCode ? 'animate-spin' : ''}`} />
                      <span>{isRunningCode ? 'Running Judge...' : 'Run Code'}</span>
                    </button>
                  </div>
                </div>

                {/* Code Editor */}
                <CodeEditor
                  language={selectedLanguage}
                  value={codeContent}
                  onChange={setCodeContent}
                  rows={14}
                  placeholder={`Write your ${selectedLanguage.toUpperCase()} solution here...`}
                />

                {/* Execution Results View */}
                {executionResult && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {executionResult.status === 'Accepted' ? (
                          <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Accepted (All Test Cases Passed)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded border border-rose-300">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{executionResult.status}</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {executionResult.executionTimeMs} ms • {executionResult.passedTestCases}/{executionResult.totalTestCases} Tests
                      </span>
                    </div>

                    {executionResult.message && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {executionResult.message}
                      </p>
                    )}

                    {executionResult.compileOutput && (
                      <pre className="text-[11px] font-mono bg-rose-950/20 text-rose-300 p-2.5 rounded border border-rose-900/40 overflow-x-auto">
                        {executionResult.compileOutput}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. TAB CONTENT: Personalized Preparation Plan */}
      {activeTab === 'personalized' && (
        <div className="space-y-6">
          {/* Candidate Profile Alignment Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Target Role: {personalizedPlan.targetRole}
                </span>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Skill Alignment & Gap Matrix
                </h2>
              </div>
              <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-600 dark:text-slate-400">Profile Match:</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm">
                  {personalizedPlan.overallMatchScore}%
                </span>
              </div>
            </div>

            {/* Matched vs Missing Skills Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Matched Skills */}
              <div className="p-4 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verified Candidate Strengths ({personalizedPlan.matchedSkills.length})</span>
                </div>
                {personalizedPlan.matchedSkills.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No direct skill match yet. Upload your resume or review required tech stacks below.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {personalizedPlan.matchedSkills.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Skills */}
              <div className="p-4 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <AlertCircle className="w-4 h-4" />
                  <span>Priority Preparation Gaps ({personalizedPlan.missingSkills.length})</span>
                </div>
                {personalizedPlan.missingSkills.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    All core technologies for this company match your candidate profile!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {personalizedPlan.missingSkills.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Week Action Sprint */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                4-Week Targeted Preparation Sprint
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Actionable milestones crafted to bridge your specific gaps for {company.name}.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalizedPlan.weeks.map((week) => (
                <div
                  key={week.weekNumber}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                      Week {week.weekNumber} Milestone
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {week.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {week.focus}
                  </p>

                  <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-700">
                    {week.tasks.map((task) => {
                      const isDone = !!completedTasks[task.id];
                      return (
                        <div
                          key={task.id}
                          onClick={() => handleToggleTask(task.id)}
                          className="flex items-start space-x-2 text-xs cursor-pointer group"
                        >
                          <div
                            className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                              isDone
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                            }`}
                          >
                            {isDone && <Check className="w-3 h-3" />}
                          </div>
                          <div>
                            <span
                              className={`font-medium transition-colors ${
                                isDone
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-800 dark:text-slate-200 group-hover:text-blue-600'
                              }`}
                            >
                              {task.title}
                            </span>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {task.reason}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. TAB CONTENT: Personal Notes & Bookmarks */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          {/* Notes Editor */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Personal Preparation Notes for {company.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Write customized reminders, mock test key takeaways, or company-specific notes.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveNotes}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors shadow-2xs"
              >
                Save Notes
              </button>
            </div>

            <textarea
              rows={8}
              value={personalNotes}
              onChange={(e) => setPersonalNotes(e.target.value)}
              placeholder="e.g. Focus on Java memory model and OS Deadlocks for Round 2. Re-read Amazon Leadership Principles on Customer Obsession..."
              className="w-full text-xs p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />

            {notesSaveStatus && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {notesSaveStatus}
              </span>
            )}
          </div>

          {/* Bookmarked Questions List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Bookmarked Questions ({progress.bookmarkedQuestionIds.length})
              </h2>
            </div>

            {progress.bookmarkedQuestionIds.length === 0 ? (
              <p className="text-xs text-slate-500">
                You haven't bookmarked any questions for {company.name} yet. Click the star icon on any question in the Question Bank to save it here for quick revision!
              </p>
            ) : (
              <div className="space-y-3">
                {questions
                  .filter((q) => progress.bookmarkedQuestionIds.includes(q.id))
                  .map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {q.topic} ({q.difficulty})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleBookmarkQuestion(q.id)}
                          className="text-xs text-rose-500 hover:underline"
                        >
                          Remove Bookmark
                        </button>
                      </div>
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {q.question}
                      </p>
                      {q.explanation && (
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                          <strong>Key Takeaway:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. TAB CONTENT: AI Company Coach */}
      {activeTab === 'ai-coach' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {company.name} AI Preparation Specialist
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ask targeted interview questions, request mock simulations, or explore missing skill bridging.
                </p>
              </div>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="h-[420px] overflow-y-auto space-y-3.5 pr-2 no-scrollbar">
            {chatMessages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={idx}
                  className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div
                    className={`p-3.5 rounded-xl max-w-2xl text-xs leading-relaxed ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                </div>
              );
            })}

            {isAiLoading && (
              <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 italic py-2">
                <Bot className="w-4 h-4 animate-spin text-blue-600" />
                <span>Formulating personalized {company.name} preparation guidance...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Suggestion Prompt Pills */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              Suggested Questions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {aiSuggestions.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="flex items-center space-x-2 pt-1">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
              placeholder={`Ask anything about ${company.name}'s recruitment rounds, DSA questions, or HR strategies...`}
              className="flex-1 px-4 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isAiLoading}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 inline-flex items-center space-x-1.5 shadow-2xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
