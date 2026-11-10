import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  FileCode2,
  Terminal,
  Cpu,
  ShieldCheck,
  BookOpen,
  Sparkles,
  Bot,
  Send,
  Play,
  RotateCcw,
  Layers,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Download,
  Share2,
  AlertCircle,
  CheckCheck,
  FolderTree,
  FileText,
  HelpCircle,
  Wrench,
} from 'lucide-react';
import {
  ActiveProjectState,
  ProjectMentorMessage,
  ProjectTemplate,
  ResumePortfolioOutput,
  StudentProfileContext,
} from '../../types/projectBuilder';
import { ProjectBuilderService } from '../../services/projectBuilderService';

interface ProjectWorkspaceViewProps {
  template: ProjectTemplate;
  profileContext: StudentProfileContext;
  onBack: () => void;
  onNavigateToResumeBuilder?: () => void;
}

type WorkspaceTab = 'architecture' | 'roadmap' | 'mentor' | 'code' | 'testing' | 'portfolio';

export const ProjectWorkspaceView: React.FC<ProjectWorkspaceViewProps> = ({
  template,
  profileContext,
  onBack,
  onNavigateToResumeBuilder,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('roadmap');
  const [activeState, setActiveState] = useState<ActiveProjectState>(() =>
    ProjectBuilderService.startProject(template.id)
  );

  // Roadmap phase accordions
  const [openPhases, setOpenPhases] = useState<Record<number, boolean>>({ 1: true, 2: true });

  // Code Help state
  const [selectedSnippetIdx, setSelectedSnippetIdx] = useState<number>(0);
  const [codeEditorValue, setCodeEditorValue] = useState<string>(
    template.starterSnippets[0]?.code || ''
  );
  const [codeLanguage, setCodeLanguage] = useState<string>(
    template.starterSnippets[0]?.language || 'typescript'
  );
  const [codeReviewResult, setCodeReviewResult] = useState<string | null>(null);
  const [isReviewingCode, setIsReviewingCode] = useState<boolean>(false);
  const [isExecutingCode, setIsExecutingCode] = useState<boolean>(false);
  const [codeExecutionOutput, setCodeExecutionOutput] = useState<string | null>(null);

  // AI Mentor Chat state
  const [chatMessages, setChatMessages] = useState<ProjectMentorMessage[]>(() =>
    ProjectBuilderService.getChatHistory(template.id)
  );
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Resume / Portfolio generator state
  const [portfolioOutput, setPortfolioOutput] = useState<ResumePortfolioOutput | null>(() =>
    ProjectBuilderService.getSavedPortfolio(template.id)
  );
  const [isGeneratingPortfolio, setIsGeneratingPortfolio] = useState<boolean>(false);

  // Copy helpers
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Sync snippets on selection change
  useEffect(() => {
    if (template.starterSnippets[selectedSnippetIdx]) {
      setCodeEditorValue(template.starterSnippets[selectedSnippetIdx].code);
      setCodeLanguage(template.starterSnippets[selectedSnippetIdx].language);
    }
  }, [selectedSnippetIdx, template.starterSnippets]);

  // Initial welcome message in mentor chat if empty
  useEffect(() => {
    if (chatMessages.length === 0) {
      const welcome: ProjectMentorMessage = {
        id: 'welcome',
        sender: 'assistant',
        timestamp: new Date().toISOString(),
        content: `👋 Welcome to the **${template.title}** workspace! I am your AI Project Mentor.\n\nI can help you review system architecture, write clean boilerplate code, design database schemas, debug tricky race conditions, or prepare interview talking points.\n\nWhat would you like to build or clarify first?`,
        suggestedNextStep: 'Check Phase 1 tasks to lock down your data contracts.',
      };
      setChatMessages([welcome]);
      ProjectBuilderService.addChatMessage(template.id, welcome);
    }
  }, [template.id]);

  // Total task count and completed calculation
  const totalTasks = template.phases.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasksCount = activeState.completedTaskIds.length;
  const progressPercent = Math.round((completedTasksCount / (totalTasks || 1)) * 100);

  const handleToggleTask = (taskId: string) => {
    ProjectBuilderService.toggleTask(template.id, taskId);
    const updated = ProjectBuilderService.getActiveProject(template.id);
    if (updated) setActiveState({ ...updated });
  };

  const togglePhase = (phaseNum: number) => {
    setOpenPhases((prev) => ({ ...prev, [phaseNum]: !prev[phaseNum] }));
  };

  // Handle Mentor Query
  const handleSendMentorMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const query = chatInput.trim();
    setChatInput('');

    const userMsg: ProjectMentorMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toISOString(),
      content: query,
    };

    const updated = [...chatMessages, userMsg];
    setChatMessages(updated);
    ProjectBuilderService.addChatMessage(template.id, userMsg);
    setIsChatLoading(true);

    try {
      const reply = await ProjectBuilderService.queryMentor(template.id, query, {
        template,
        completedTaskCount: completedTasksCount,
        totalTaskCount: totalTasks,
        currentPhase: `Phase ${Math.min(10, Math.floor((completedTasksCount / totalTasks) * 10) + 1)}`,
      });

      const assistantMsg: ProjectMentorMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: new Date().toISOString(),
        content: reply,
      };

      setChatMessages((prev) => [...prev, assistantMsg]);
      ProjectBuilderService.addChatMessage(template.id, assistantMsg);
    } catch {
      // Handled in service fallback
    } finally {
      setIsChatLoading(false);
    }
  };

  // Handle Code Review
  const handleReviewCode = async (mode: 'review' | 'debug' | 'optimize' | 'tests') => {
    if (!codeEditorValue.trim() || isReviewingCode) return;
    setIsReviewingCode(true);
    setCodeReviewResult(null);

    try {
      const result = await ProjectBuilderService.reviewCode({
        projectId: template.id,
        code: codeEditorValue,
        language: codeLanguage,
        context: `${template.title} - ${template.domain}`,
        mode,
      });

      setCodeReviewResult(result.analysis);
      if (result.improvedCode && mode === 'debug') {
        setCodeEditorValue(result.improvedCode);
      }
    } finally {
      setIsReviewingCode(false);
    }
  };

  // Run Code via backend judge (/api/execute-code)
  const handleRunCode = async () => {
    if (!codeEditorValue.trim() || isExecutingCode) return;
    setIsExecutingCode(true);
    setCodeExecutionOutput('Executing in isolated sandbox...');

    try {
      const res = await fetch('/api/execute-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: codeLanguage === 'typescript' ? 'javascript' : codeLanguage,
          code: codeEditorValue,
          input: '',
          testCases: [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        setCodeExecutionOutput(
          data.output ||
            (data.status ? `Status: ${data.status} (Execution completed)` : 'Code executed successfully without output.')
        );
      } else {
        setCodeExecutionOutput(`Execution Error: ${data.error || 'Failed to execute code'}`);
      }
    } catch (e: any) {
      setCodeExecutionOutput(`Client Connection Note: ${e?.message || 'Execution unavailable in this environment'}`);
    } finally {
      setIsExecutingCode(false);
    }
  };

  // Handle Portfolio Generation
  const handleGeneratePortfolio = async () => {
    setIsGeneratingPortfolio(true);
    try {
      const output = await ProjectBuilderService.generatePortfolio({
        template,
        activeState,
        profile: profileContext,
      });
      setPortfolioOutput(output);
    } finally {
      setIsGeneratingPortfolio(false);
    }
  };

  // Test Case status toggle
  const handleToggleTestCase = (testId: string, status: 'passed' | 'failed' | 'pending') => {
    ProjectBuilderService.updateTestCaseResult(template.id, testId, status);
    const updated = ProjectBuilderService.getActiveProject(template.id);
    if (updated) setActiveState({ ...updated });
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation & Workspace Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              onClick={onBack}
              className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0"
              title="Return to Project Discovery"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-medium">
                  {template.domain}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  {template.difficulty}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  ~{template.estimatedHours} hours total
                </span>
              </div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                {template.title}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {template.shortTagline}
              </p>
            </div>
          </div>

          {/* Progress gauge & action */}
          <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Roadmap Progress:</span>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {completedTasksCount} / {totalTasks} ({progressPercent}%)
              </span>
            </div>
            <div className="w-48 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-1 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`text-xs px-3.5 py-2 rounded-md font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'roadmap'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>10-Phase Roadmap ({completedTasksCount}/{totalTasks})</span>
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`text-xs px-3.5 py-2 rounded-md font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'architecture'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Architecture & Modules</span>
          </button>

          <button
            onClick={() => setActiveTab('mentor')}
            className={`text-xs px-3.5 py-2 rounded-md font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'mentor'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Project Mentor</span>
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`text-xs px-3.5 py-2 rounded-md font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'code'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Code Review & Run</span>
          </button>

          <button
            onClick={() => setActiveTab('testing')}
            className={`text-xs px-3.5 py-2 rounded-md font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'testing'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Testing Checklist ({template.testSuite.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`text-xs px-3.5 py-2 rounded-md font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'portfolio'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ATS Resume & Portfolio</span>
          </button>
        </div>
      </div>

      {/* TAB 1: 10-PHASE ROADMAP & TASKS */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <span>
              Follow the systematic 10-phase engineering roadmap below. Check off deliverables as you build them.
            </span>
            <button
              onClick={() => {
                const allOpen = Object.keys(openPhases).length === template.phases.length;
                if (allOpen) {
                  setOpenPhases({});
                } else {
                  const o: Record<number, boolean> = {};
                  template.phases.forEach((p) => (o[p.number] = true));
                  setOpenPhases(o);
                }
              }}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium shrink-0"
            >
              Toggle All Phases
            </button>
          </div>

          <div className="space-y-3">
            {template.phases.map((phase) => {
              const isOpen = !!openPhases[phase.number];
              const phaseCompletedTasks = phase.tasks.filter((t) =>
                activeState.completedTaskIds.includes(t.id)
              ).length;
              const isPhaseComplete = phaseCompletedTasks === phase.tasks.length;

              return (
                <div
                  key={phase.number}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden transition-all shadow-sm"
                >
                  {/* Phase Accordion Header */}
                  <div
                    onClick={() => togglePhase(phase.number)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold ${
                          isPhaseComplete
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                        }`}
                      >
                        {isPhaseComplete ? <Check className="w-4 h-4" /> : phase.number}
                      </div>
                      <div>
                        <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{phase.name}</span>
                          {isPhaseComplete && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-normal">
                              Completed
                            </span>
                          )}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {phase.shortDesc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 font-mono">
                        {phaseCompletedTasks}/{phase.tasks.length}
                      </span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Tasks List */}
                  {isOpen && (
                    <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 space-y-3">
                      {phase.tasks.map((task) => {
                        const isDone = activeState.completedTaskIds.includes(task.id);
                        return (
                          <div
                            key={task.id}
                            className={`p-3 rounded-lg border transition-all ${
                              isDone
                                ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                onClick={() => handleToggleTask(task.id)}
                                className="mt-0.5 text-slate-400 hover:text-indigo-600 transition-colors"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Circle className="w-5 h-5" />
                                )}
                              </button>
                              <div className="flex-1">
                                <div className="flex items-baseline justify-between gap-2">
                                  <h4
                                    className={`text-xs font-semibold ${
                                      isDone
                                        ? 'line-through text-slate-400 dark:text-slate-500'
                                        : 'text-slate-900 dark:text-white'
                                    }`}
                                  >
                                    {task.title}
                                  </h4>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                  {task.description}
                                </p>
                                <div className="mt-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 p-2 rounded flex items-center justify-between">
                                  <span>Deliverable: {task.deliverable}</span>
                                  <button
                                    onClick={() => {
                                      setActiveTab('mentor');
                                      setChatInput(`How do I implement deliverable: "${task.deliverable}" for task "${task.title}"?`);
                                    }}
                                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-sans ml-2 shrink-0 font-medium"
                                  >
                                    Ask Mentor →
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: OVERVIEW & ARCHITECTURE */}
      {activeTab === 'architecture' && (
        <div className="space-y-6">
          {/* Problem & Objectives */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
              Problem Statement & Target Audience
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {template.problemStatement}
            </p>
            <div className="mt-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-3 rounded border border-slate-200 dark:border-slate-700">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Target Audience: </span>
              <span className="text-slate-600 dark:text-slate-400">{template.targetAudience}</span>
            </div>
          </section>

          {/* Architecture Breakdown */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              System Architecture & Layer Responsibilities
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {template.architecture.overview}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-1">
                  Client / Presentation Layer
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {template.architecture.frontendLayer}
                </p>
              </div>

              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                  API & Business Services
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {template.architecture.backendLayer}
                </p>
              </div>

              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <span className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider block mb-1">
                  Persistence & Storage Layer
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {template.architecture.databaseLayer}
                </p>
              </div>
            </div>

            {/* Folder Structure */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FolderTree className="w-3.5 h-3.5" />
                  Recommended Monorepo Folder Structure
                </span>
                <button
                  onClick={() => copyToClipboard(template.architecture.folderStructure, 'folder-tree')}
                  className="text-[11px] text-slate-500 hover:text-indigo-600 flex items-center gap-1"
                >
                  {copiedKey === 'folder-tree' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'folder-tree' ? 'Copied' : 'Copy Structure'}</span>
                </button>
              </div>
              <pre className="text-xs font-mono bg-slate-900 text-slate-200 p-3.5 rounded-lg overflow-x-auto">
                {template.architecture.folderStructure}
              </pre>
            </div>
          </section>

          {/* Modular Breakdown Cards */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Independent Project Modules
            </h2>
            <div className="space-y-3">
              {template.modules.map((mod, i) => (
                <div
                  key={i}
                  className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                      {mod.name}
                    </h3>
                    <div className="flex flex-wrap gap-1">
                      {mod.technologies.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {mod.purpose}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Key Components:</span>
                    <span>{mod.keyComponents.join(', ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: AI PROJECT MENTOR */}
      {activeTab === 'mentor' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden flex flex-col h-[650px] shadow-sm">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  PlaceMentor AI Senior Project Architect
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Context-aware mentor for {template.title}
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-mono">
              Phase {Math.min(10, Math.floor((completedTasksCount / totalTasks) * 10) + 1)} / 10
            </div>
          </div>

          {/* Messages scroll area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {msg.suggestedNextStep && (
                    <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-indigo-600 dark:text-indigo-300 font-medium">
                      💡 Next Step: {msg.suggestedNextStep}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                <Bot className="w-4 h-4 animate-spin text-indigo-500" />
                <span>Mentor is drafting architecture guidance...</span>
              </div>
            )}
          </div>

          {/* Quick prompt prompts */}
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[11px] text-slate-400 shrink-0">Suggestions:</span>
            {[
              'Explain how to design the database schema',
              'What edge cases should I test for this project?',
              'Show me a production Dockerfile for this service',
              'How should I discuss this in an interview?',
            ].map((sug, i) => (
              <button
                key={i}
                onClick={() => {
                  setChatInput(sug);
                }}
                className="text-[11px] px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-500 whitespace-nowrap shrink-0 transition-colors"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSendMentorMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask for architecture guidance, debugging advice, or implementation steps..."
              className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || isChatLoading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: CODE REVIEW & EXECUTION */}
      {activeTab === 'code' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Starter Templates:
                </span>
                <div className="flex items-center gap-1.5">
                  {template.starterSnippets.map((snip, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSnippetIdx(idx)}
                      className={`text-xs px-2.5 py-1 rounded font-mono transition-colors ${
                        selectedSnippetIdx === idx
                          ? 'bg-indigo-600 text-white font-semibold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      {snip.fileName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleReviewCode('review')}
                  disabled={isReviewingCode}
                  className="text-xs px-3 py-1.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>AI Review</span>
                </button>
                <button
                  onClick={() => handleReviewCode('debug')}
                  disabled={isReviewingCode}
                  className="text-xs px-3 py-1.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Wrench className="w-3 h-3" />
                  <span>Debug & Fix</span>
                </button>
                <button
                  onClick={handleRunCode}
                  disabled={isExecutingCode}
                  className="text-xs px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3 h-3" />
                  <span>{isExecutingCode ? 'Running...' : 'Run in Sandbox'}</span>
                </button>
              </div>
            </div>

            {/* Editor Area */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
                <span>{template.starterSnippets[selectedSnippetIdx]?.description}</span>
                <button
                  onClick={() => copyToClipboard(codeEditorValue, 'editor-code')}
                  className="hover:text-slate-200 flex items-center gap-1 text-slate-500"
                >
                  {copiedKey === 'editor-code' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'editor-code' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <textarea
                value={codeEditorValue}
                onChange={(e) => setCodeEditorValue(e.target.value)}
                rows={14}
                className="w-full p-3 text-xs font-mono bg-slate-900 text-slate-100 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                spellCheck={false}
              />
            </div>

            {/* Run Sandbox Output */}
            {codeExecutionOutput && (
              <div className="mt-3 p-3 bg-slate-950 text-emerald-400 font-mono text-xs rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-slate-500 text-[10px] uppercase mb-1">
                  <span>Execution Output</span>
                  <button onClick={() => setCodeExecutionOutput(null)} className="hover:text-white">Clear</button>
                </div>
                <pre className="whitespace-pre-wrap">{codeExecutionOutput}</pre>
              </div>
            )}

            {/* AI Review Result Drawer */}
            {codeReviewResult && (
              <div className="mt-3 p-4 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    AI Code Quality & Optimization Insights
                  </span>
                  <button onClick={() => setCodeReviewResult(null)} className="text-slate-400 hover:text-slate-600 text-xs">
                    Dismiss
                  </button>
                </div>
                <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed">
                  {codeReviewResult}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: TESTING CHECKLIST */}
      {activeTab === 'testing' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Comprehensive Test & Edge Case Suite
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verifying functional scenarios, security invariants, and edge conditions demonstrates high engineering maturity to placement interviewers.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {template.testSuite.map((test) => {
              const testState = activeState.testCaseResults[test.id] || { status: test.status };

              return (
                <div
                  key={test.id}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${
                          test.category === 'Security'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : test.category === 'Edge Case'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {test.category}
                      </span>
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                        {test.name}
                      </h3>
                    </div>

                    {/* Status Pill Buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleTestCase(test.id, 'passed')}
                        className={`text-[11px] px-2 py-0.5 rounded font-medium transition-colors ${
                          testState.status === 'passed'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Passed
                      </button>
                      <button
                        onClick={() => handleToggleTestCase(test.id, 'failed')}
                        className={`text-[11px] px-2 py-0.5 rounded font-medium transition-colors ${
                          testState.status === 'failed'
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Failed
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {test.description}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-200 dark:border-slate-800">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Input / Action:</span>
                      <span className="text-slate-700 dark:text-slate-300">{test.input}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Expected Behavior:</span>
                      <span className="text-slate-700 dark:text-slate-300">{test.expectedOutput}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: ATS RESUME & PORTFOLIO GENERATOR */}
      {activeTab === 'portfolio' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Truthful ATS Resume & Portfolio Generator
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Converts your completed tasks and architecture into verified ATS-optimized bullet points and GitHub documentation.
                </p>
              </div>

              <button
                onClick={handleGeneratePortfolio}
                disabled={isGeneratingPortfolio}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-md text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGeneratingPortfolio ? 'Synthesizing...' : 'Generate / Refresh Bullets'}</span>
              </button>
            </div>

            {portfolioOutput ? (
              <div className="space-y-5 pt-4">
                {/* ATS Resume Bullets Section */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      ATS-Optimized Resume Bullet Points (Google X-Y-Z Format)
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(portfolioOutput.resumeAtsBullets.join('\n'), 'all-bullets')
                      }
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      {copiedKey === 'all-bullets' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'all-bullets' ? 'Copied All' : 'Copy All Bullets'}</span>
                    </button>
                  </div>

                  <div className="space-y-2 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    {portfolioOutput.resumeAtsBullets.map((bullet, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200">
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                        <span className="flex-1 leading-relaxed">{bullet}</span>
                        <button
                          onClick={() => copyToClipboard(bullet, `bullet-${idx}`)}
                          className="text-slate-400 hover:text-slate-600 shrink-0"
                          title="Copy single bullet"
                        >
                          {copiedKey === `bullet-${idx}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>

                  {onNavigateToResumeBuilder && (
                    <div className="mt-2.5 flex justify-end">
                      <button
                        onClick={onNavigateToResumeBuilder}
                        className="text-xs px-3 py-1.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 flex items-center gap-1.5 font-medium transition-colors"
                      >
                        <span>Send directly to AI Resume Builder</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Interview Talking Points */}
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                    Interview Discussion Anchors & Tradeoffs
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {portfolioOutput.interviewTalkingPoints.map((tp, i) => (
                      <div
                        key={i}
                        className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                      >
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">
                          {tp.topic}
                        </span>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          {tp.talkingPoint}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* GitHub README Snippet */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      GitHub README Header & Setup Section
                    </span>
                    <button
                      onClick={() => copyToClipboard(portfolioOutput.githubReadmeSnippet, 'readme-snip')}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      {copiedKey === 'readme-snip' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'readme-snip' ? 'Copied' : 'Copy Markdown'}</span>
                    </button>
                  </div>
                  <pre className="text-xs font-mono bg-slate-900 text-slate-200 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
                    {portfolioOutput.githubReadmeSnippet}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/30 rounded-lg mt-4 border border-dashed border-slate-200 dark:border-slate-800">
                <Sparkles className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Ready to package your project for recruiters
                </h3>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-1">
                  Click &quot;Generate / Refresh Bullets&quot; to synthesize your completed tasks and architecture into high-yield ATS resume bullet points.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
