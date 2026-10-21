import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Bot,
  Send,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  User,
  AlertCircle,
  Clock,
  Briefcase,
  FileText,
  Target,
  Milestone,
  Flame,
  ChevronRight,
  HelpCircle,
  ExternalLink,
  Code2,
  RefreshCw,
  Eye,
  X,
  Layers,
  GraduationCap,
  MessageSquare
} from 'lucide-react';
import {
  NavigationPage,
  ResumeAiAnalysis,
  PlacementAnalysisResult,
  UploadedFileMeta,
  CopilotMessage,
  CopilotActionLink,
  CopilotStudentContext
} from '../../types';
import {
  SUGGESTED_PROMPTS,
  buildStudentContext,
  sendCopilotChat
} from '../../services/copilotService';
import { useAuth } from '../../context/AuthContext';

interface AiCopilotPageProps {
  onNavigate: (page: NavigationPage) => void;
  aiAnalysis: ResumeAiAnalysis | null;
  uploadedFile: UploadedFileMeta | null;
  result: PlacementAnalysisResult | null;
  targetCompany?: string;
  targetRole?: string;
  jobDescription?: string;
}

const STORAGE_KEY_PREFIX = 'placementor_copilot_chat_';

export const AiCopilotPage: React.FC<AiCopilotPageProps> = ({
  onNavigate,
  aiAnalysis,
  uploadedFile,
  result,
  targetCompany = '',
  targetRole = '',
  jobDescription = ''
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const STORAGE_KEY = `${STORAGE_KEY_PREFIX}${userId}`;

  // Assemble real student context
  const studentContext = useMemo<CopilotStudentContext>(() => {
    return buildStudentContext(
      userId,
      aiAnalysis,
      uploadedFile,
      result,
      targetCompany,
      targetRole,
      jobDescription
    );
  }, [userId, aiAnalysis, uploadedFile, result, targetCompany, targetRole, jobDescription]);

  // Initial greeting message tailored to student's profile status
  const defaultInitialMessage = useMemo<CopilotMessage>(() => {
    const hasName = studentContext.candidateName && studentContext.candidateName !== 'Candidate';
    const nameGreeting = hasName ? `, ${studentContext.candidateName}` : '';
    const hasResume = studentContext.hasResume;
    const hasTarget = studentContext.targetCompany || studentContext.targetRole;

    let greetingBody = '';
    if (hasResume && hasTarget) {
      greetingBody = `I've synchronized with your uploaded resume (**${studentContext.resumeFileName || 'Resume'}**) and your target role (**${studentContext.targetRole || 'Role'}** at **${studentContext.targetCompany || 'Company'}**). Your current Readiness Roadmap is **${studentContext.roadmapCompletion}%** complete with an active **${studentContext.learningStreak}-day** learning streak.\n\nHow can I help you accelerate your placement preparation today?`;
    } else if (hasResume) {
      greetingBody = `I've analyzed your uploaded resume (**${studentContext.resumeFileName || 'Resume'}**) and verified **${studentContext.skills.length} technical skills**. You haven't locked in a target company yet.\n\nFeel free to ask for a resume audit, missing skill gaps, or interview practice!`;
    } else {
      greetingBody = `Welcome! I'm your AI Placement Copilot. I can guide you through college placement strategy, DSA preparation, technical & HR interviews, and resume optimization.\n\n*Tip: To receive personalized advice grounded in your actual coursework and projects, upload your CV in the **Resume Analysis** tab.*`;
    }

    return {
      id: 'msg_welcome',
      role: 'assistant',
      content: `### Hello${nameGreeting}! I am your PlaceMentor AI Copilot.\n\n${greetingBody}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isPersonalized: hasResume || !!hasTarget,
      sourceMode: hasResume ? 'context_heuristic' : 'general_advice',
      suggestedActions: [
        {
          label: 'Open Readiness Roadmap',
          page: 'readiness-roadmap',
          description: 'View 9-stage placement progression.',
        },
        {
          label: hasResume ? 'Open Job Matching' : 'Open Resume Analysis',
          page: hasResume ? 'job-matching' : 'resume-analysis',
          description: hasResume ? 'Check role alignment' : 'Upload CV for personalized feedback',
        },
      ],
      suggestedFollowups: [
        'Explain my resume strengths and weaknesses.',
        'What skills am I missing for my target role?',
        'What should I prepare next based on my roadmap?',
      ],
    };
  }, [studentContext]);

  // Messages state with local storage persistence
  const [messages, setMessages] = useState<CopilotMessage[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback to initial message
    }
    return [defaultInitialMessage];
  });

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showContextModal, setShowContextModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn('Failed to save Copilot conversation to localStorage:', e);
    }
  }, [messages, STORAGE_KEY]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  };

  // Send message
  const handleSendMessage = useCallback(async (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    if (!text || isLoading) return;

    setErrorMessage(null);
    const userMsg: CopilotMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    setIsLoading(true);

    try {
      const chatPayload = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const resultData = await sendCopilotChat(chatPayload, studentContext);

      const assistantMsg: CopilotMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: resultData.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isPersonalized: resultData.isPersonalized,
        sourceMode: resultData.sourceMode,
        suggestedActions: resultData.suggestedActions,
        suggestedFollowups: resultData.suggestedFollowups,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      if (resultData.error) {
        setErrorMessage(resultData.error);
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Failed to generate response. Please try again or check network connection.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading, messages, studentContext]);

  // Handle Enter to send
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Reset / Clear chat
  const handleResetChat = () => {
    if (window.confirm('Start a new conversation? This will clear your current chat history.')) {
      setMessages([defaultInitialMessage]);
      setErrorMessage(null);
      setInputValue('');
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  };

  // Copy individual message
  const handleCopyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Copy full transcript
  const handleCopyTranscript = () => {
    const transcript = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.role === 'user' ? 'Student' : 'PlaceMentor AI Copilot'}:\n${m.content}\n`
      )
      .join('\n---\n\n');
    navigator.clipboard.writeText(transcript);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Simple Markdown renderer helper for clean display
  const renderMarkdown = (text: string) => {
    // Split into paragraphs / sections
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let inList = false;
    let listItems: React.ReactNode[] = [];
    let keyIdx = 0;

    const flushList = () => {
      if (inList && listItems.length > 0) {
        elements.push(
          <ul key={`ul_${keyIdx++}`} className="space-y-1.5 my-2.5 ml-1">
            {listItems}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    lines.forEach((line) => {
      const trimmed = line.trim();

      if (!trimmed) {
        flushList();
        return;
      }

      // Headers
      if (trimmed.startsWith('### ')) {
        flushList();
        elements.push(
          <h3
            key={`h3_${keyIdx++}`}
            className="text-base font-bold text-slate-900 dark:text-white mt-3.5 mb-2 flex items-center gap-2"
          >
            {formatInlineText(trimmed.replace(/^###\s+/, ''))}
          </h3>
        );
        return;
      }

      if (trimmed.startsWith('#### ')) {
        flushList();
        elements.push(
          <h4
            key={`h4_${keyIdx++}`}
            className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-3 mb-1.5"
          >
            {formatInlineText(trimmed.replace(/^####\s+/, ''))}
          </h4>
        );
        return;
      }

      // Bullet points
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        inList = true;
        const bulletText = trimmed.replace(/^[-*]\s+/, '');
        listItems.push(
          <li key={`li_${keyIdx++}`} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mt-2 shrink-0" />
            <span className="flex-1 leading-relaxed">{formatInlineText(bulletText)}</span>
          </li>
        );
        return;
      }

      // Numbered items
      if (/^\d+\.\s+/.test(trimmed)) {
        flushList();
        const numberMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numberMatch) {
          elements.push(
            <div key={`num_${keyIdx++}`} className="flex items-start gap-2.5 my-1.5 text-sm">
              <span className="w-5 h-5 rounded-md bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {numberMatch[1]}
              </span>
              <div className="flex-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                {formatInlineText(numberMatch[2])}
              </div>
            </div>
          );
          return;
        }
      }

      // Blockquotes or tips
      if (trimmed.startsWith('> ') || trimmed.startsWith('*Note:') || trimmed.startsWith('*Tip:')) {
        flushList();
        elements.push(
          <div
            key={`quote_${keyIdx++}`}
            className="my-2.5 p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border-l-4 border-blue-500 text-xs text-slate-700 dark:text-slate-300 italic"
          >
            {formatInlineText(trimmed.replace(/^[>*]\s*/, ''))}
          </div>
        );
        return;
      }

      // Regular paragraph
      flushList();
      elements.push(
        <p key={`p_${keyIdx++}`} className="text-sm text-slate-700 dark:text-slate-300 my-1.5 leading-relaxed">
          {formatInlineText(trimmed)}
        </p>
      );
    });

    flushList();
    return elements;
  };

  // Helper to parse bolding & code inline
  const formatInlineText = (text: string): React.ReactNode => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-xs"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner / Hero Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Placement AI Copilot
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                  PRO
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Context-aware career advice grounded in your uploaded resume, target role, roadmap milestones, and active streak.
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => setShowContextModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Inspect context data sent to AI Copilot"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect AI Context</span>
            </button>
            <button
              type="button"
              onClick={handleCopyTranscript}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Copy entire chat transcript"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Copied Transcript' : 'Copy Chat'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Start a fresh conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Conversation</span>
            </button>
          </div>
        </div>

        {/* Live Active Context Badges */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Active Context:
          </span>

          {studentContext.hasResume ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 shrink-0">
              <FileText className="w-3 h-3" />
              <span>{studentContext.candidateName ? studentContext.candidateName : 'Resume Uploaded'} ({studentContext.skills.length} skills)</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('resume-analysis')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 shrink-0 hover:underline cursor-pointer"
            >
              <AlertCircle className="w-3 h-3" />
              <span>No Resume Loaded (Click to Upload)</span>
            </button>
          )}

          {studentContext.targetRole || studentContext.targetCompany ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 shrink-0">
              <Briefcase className="w-3 h-3" />
              <span>{studentContext.targetRole || 'Target Role'} {studentContext.targetCompany ? `@ ${studentContext.targetCompany}` : ''}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0 hover:underline cursor-pointer"
            >
              <Target className="w-3 h-3" />
              <span>Target Role: General Tech</span>
            </button>
          )}

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 shrink-0">
            <Milestone className="w-3 h-3" />
            <span>Roadmap: {studentContext.roadmapCompletedCount}/9 ({studentContext.roadmapCompletion}%)</span>
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shrink-0">
            <Flame className="w-3 h-3 text-orange-500" />
            <span>Streak: {studentContext.learningStreak} Days</span>
          </span>
        </div>
      </div>

      {/* Suggested Prompts Shelf */}
      <div className="bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Suggested Placement Queries
          </span>
          <span className="text-xs text-slate-400">Click any prompt to ask immediately</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {SUGGESTED_PROMPTS.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(item.prompt)}
              disabled={isLoading}
              className="text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xs transition-all flex flex-col justify-between group cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {item.title}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                {item.prompt}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col min-h-[520px]">
        {/* Chat Thread */}
        <div className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto max-h-[640px]">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 sm:p-5 ${
                    isUser
                      ? 'bg-blue-600 text-white shadow-xs rounded-tr-xs'
                      : 'bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-tl-xs shadow-xs'
                  }`}
                >
                  {/* Message Meta Header */}
                  <div className="flex items-center justify-between gap-3 mb-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${isUser ? 'text-blue-100' : 'text-slate-900 dark:text-white'}`}>
                        {isUser ? 'You' : 'PlaceMentor AI Copilot'}
                      </span>
                      {!isUser && msg.isPersonalized && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-medium border border-blue-200 dark:border-blue-800/50">
                          Context-Personalized
                        </span>
                      )}
                      {!isUser && !msg.isPersonalized && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px]">
                          General Guidance
                        </span>
                      )}
                    </div>
                    <span className={`text-[11px] ${isUser ? 'text-blue-200' : 'text-slate-400'}`}>
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Message Body */}
                  <div className={isUser ? 'text-sm text-white leading-relaxed whitespace-pre-wrap' : ''}>
                    {isUser ? msg.content : renderMarkdown(msg.content)}
                  </div>

                  {/* Suggested App Actions (for Assistant) */}
                  {!isUser && msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-700/80">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                        Recommended Actions In PlaceMentor:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {msg.suggestedActions.map((action, aIdx) => (
                          <button
                            key={aIdx}
                            type="button"
                            onClick={() => onNavigate(action.page)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-xs font-semibold text-blue-700 dark:text-blue-300 transition-all cursor-pointer group shadow-2xs"
                          >
                            <span>{action.label}</span>
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggested Followups */}
                  {!isUser && msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                        Suggested follow-ups:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowups.map((followup, fIdx) => (
                          <button
                            key={fIdx}
                            type="button"
                            onClick={() => handleSendMessage(followup)}
                            disabled={isLoading}
                            className="text-left text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-700/50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                              <span>{followup}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Message Copy Tool */}
                  {!isUser && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        title="Copy message text"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy response</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 sm:gap-4 justify-start">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>Synthesizing placement advice using your profile context...</span>
                </div>
                <div className="flex gap-1.5 mt-2.5">
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error notification bar if API failed */}
        {errorMessage && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border-t border-amber-200 dark:border-amber-800/80 flex items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => handleSendMessage()}
              className="px-2.5 py-1 rounded bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 font-semibold hover:bg-amber-300 transition-colors shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 bg-slate-50/70 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2.5"
          >
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your resume, missing skills, roadmap, interview prep, or job match..."
                rows={1}
                disabled={isLoading}
                className="w-full resize-none px-4 py-3 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400 max-h-40"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 px-1">
                <span>Press <strong>Enter</strong> to send, <strong>Shift + Enter</strong> for new line</span>
                <span>{inputValue.length} chars</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-medium text-sm transition-all flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed shadow-xs"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Context Inspection Modal */}
      {showContextModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Active Student AI Context
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowContextModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-400">
                To guarantee truthful and personalized answers without hallucinations, the AI Copilot references this exact verified data payload during conversations:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Candidate Profile
                  </span>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {studentContext.candidateName || 'Not loaded'}
                  </div>
                  <div className="text-slate-500 mt-1">
                    File: {studentContext.resumeFileName || 'None'} {studentContext.cgpa ? `• CGPA: ${studentContext.cgpa}` : ''}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Target Placement Goal
                  </span>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {studentContext.targetRole || 'Software Engineer'}
                  </div>
                  <div className="text-slate-500 mt-1">
                    Company: {studentContext.targetCompany || 'Campus Placement'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Readiness Roadmap
                  </span>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {studentContext.roadmapCompletion}% Complete
                  </div>
                  <div className="text-slate-500 mt-1">
                    Milestones: {studentContext.roadmapCompletedCount}/9 • Next: {studentContext.nextMilestoneTitle}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Learning Streak & Tasks
                  </span>
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{studentContext.learningStreak} Days Active</span>
                  </div>
                  <div className="text-slate-500 mt-1">
                    Tasks: {studentContext.completedTasksCount} / {studentContext.totalTasksCount} completed
                  </div>
                </div>
              </div>

              {/* Skills list */}
              <div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Verified Skills Sent to AI ({studentContext.skills.length}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {studentContext.skills.length > 0 ? (
                    studentContext.skills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono text-[11px]"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 italic">No skills extracted yet</span>
                  )}
                </div>
              </div>

              {/* Missing skills */}
              {studentContext.missingSkills && studentContext.missingSkills.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Target Role Gaps ({studentContext.missingSkills.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {studentContext.missingSkills.map((gap, gIdx) => (
                      <span
                        key={gIdx}
                        className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[11px]"
                      >
                        {gap}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowContextModal(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium text-xs hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
