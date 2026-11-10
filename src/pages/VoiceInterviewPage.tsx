import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Briefcase,
  Building2,
  CheckCircle2,
  AlertTriangle,
  History,
  ShieldCheck,
  Send,
  HelpCircle,
  Lightbulb,
  Bot,
  User,
  Clock,
  Layers,
  Users,
  Cpu,
  Compass,
  ArrowRight,
  Code2,
  Database,
  Terminal,
  Zap,
  Copy,
  Check,
  MessageSquare,
  MessageCircleQuestion,
  GraduationCap,
  ChevronRight,
  Info,
  Trash2,
  ExternalLink,
  Award,
  RefreshCw,
  X,
  Radio,
  Sliders,
  Flame,
  CornerDownLeft,
  Headphones,
  FileText
} from 'lucide-react';

import {
  NavigationPage,
  ResumeAiAnalysis,
  UploadedFileMeta
} from '../types';
import {
  InterviewSetupConfig,
  InterviewType,
  InterviewDifficulty,
  ExperienceLevel,
  InterviewQuestion,
  CandidateAnswer,
  ConversationalTurnEvaluation,
  InterviewSessionReport,
  DoubtSolveMessage,
  DoubtSessionRecord,
  AudioPermissionStatus,
  PracticeScenario,
  ConversationMode,
  PracticeScenarioId,
  ConversationalTurnMetrics
} from '../types/voiceInterview';
import { useAuth } from '../context/AuthContext';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  testMicrophoneAccess,
  speakQuestion,
  stopSpeaking,
  isEnvironmentIframe,
  parseSpeechRecognitionError,
  checkMicrophonePermissionWithoutPrompt,
  getCachedMicrophoneStatus,
  safeStopSpeechRecognizer,
  isSpeechRecognitionBlocked,
  setSpeechRecognitionBlocked,
  stopMediaStream,
  cleanTextForSpeech,
  PRACTICE_SCENARIOS,
  fetchConversationalTurn,
  submitInterviewEvaluation,
  saveInterviewSession,
  getInterviewSessions,
  deleteInterviewSession,
  clearAllInterviewSessions,
  saveDoubtSession,
  getDoubtSessions,
  deleteDoubtSession,
  clearAllDoubtSessions
} from '../services/voiceInterviewService';

export interface VoiceInterviewPageProps {
  onNavigate: (page: NavigationPage) => void;
  targetCompany?: string;
  targetRole?: string;
  candidateName?: string;
  aiAnalysis?: ResumeAiAnalysis | null;
  uploadedFile?: UploadedFileMeta | null;
  jobDescription?: string;
  initialTab?: 'mock-interview' | 'doubt-solving' | 'conversation-practice' | 'history';
}

type ActiveTab = 'mock-interview' | 'doubt-solving' | 'conversation-practice' | 'history';
type MockSessionPhase = 'setup' | 'in-progress' | 'report';

interface ChatBubble {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  spokenAudioText?: string;
  timestamp: string;
  emotionalTone?: string;
  metrics?: ConversationalTurnMetrics;
  interrupted?: boolean;
}

const STARTER_DOUBTS = [
  {
    topic: 'Python',
    label: 'Python GIL',
    prompt: 'Can you explain what the Global Interpreter Lock (GIL) is in Python and why it matters for multi-threading?'
  },
  {
    topic: 'DBMS',
    label: 'ACID Properties',
    prompt: 'Explain ACID properties in DBMS with a simple banking transaction example.'
  },
  {
    topic: 'OS',
    label: 'Process vs Thread',
    prompt: 'What is the fundamental difference between a Process and a Thread in operating systems?'
  },
  {
    topic: 'DSA',
    label: 'QuickSort vs MergeSort',
    prompt: 'Why is QuickSort preferred over MergeSort for arrays, and vice-versa for linked lists?'
  },
  {
    topic: 'SQL',
    label: 'B-Tree Indexing',
    prompt: 'How does database B-Tree indexing speed up SELECT queries without scanning every row?'
  },
  {
    topic: 'HR Round',
    label: 'STAR Framework',
    prompt: 'How should I structure a behavioral question answer using the STAR method for campus placements?'
  }
];

export const VoiceInterviewPage: React.FC<VoiceInterviewPageProps> = ({
  onNavigate,
  targetCompany = 'Google',
  targetRole = 'Software Development Engineer',
  candidateName,
  aiAnalysis,
  uploadedFile,
  jobDescription,
  initialTab = 'mock-interview'
}) => {
  const { user } = useAuth();
  const userId = user?.id || user?.email;
  const effectiveCandidateName = candidateName || aiAnalysis?.candidateName || user?.name || 'Candidate';

  // -------------------------------------------------------------
  // Top Level Navigation
  // -------------------------------------------------------------
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);

  // -------------------------------------------------------------
  // Shared Audio & Speech Engine State
  // -------------------------------------------------------------
  const [micStatus, setMicStatus] = useState<AudioPermissionStatus>(() => getCachedMicrophoneStatus() || 'prompt');
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [isSpeechBlocked, setIsSpeechBlocked] = useState<boolean>(() => isSpeechRecognitionBlocked());
  const [isGlobalMuted, setIsGlobalMuted] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(0.95);
  const [handsFreeMode, setHandsFreeMode] = useState<boolean>(true);

  // Conversational Assistant State Machine
  const [assistantState, setAssistantState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [liveInterimWords, setLiveInterimWords] = useState<string>('');
  const [finalizedTranscript, setFinalizedTranscript] = useState<string>('');
  const [interruptionNotice, setInterruptionNotice] = useState<string | null>(null);
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  // -------------------------------------------------------------
  // Mode 1: Realistic Mock Interview State
  // -------------------------------------------------------------
  const [mockPhase, setMockPhase] = useState<MockSessionPhase>('setup');
  const [mockConfig, setMockConfig] = useState<InterviewSetupConfig>({
    interviewType: 'mixed',
    targetRole: targetRole || 'Software Development Engineer',
    targetCompany: targetCompany || 'Google',
    experienceLevel: 'fresher',
    difficulty: 'intermediate',
    questionCount: 5,
    topic: 'DSA & Systems',
    jobDescription: jobDescription || undefined,
    skills: aiAnalysis?.skills || ['React', 'TypeScript', 'Data Structures', 'System Design']
  });

  const [mockChatHistory, setMockChatHistory] = useState<ChatBubble[]>([]);
  const [mockEstimatedQuestions, setMockEstimatedQuestions] = useState<number>(1);
  const [mockReport, setMockReport] = useState<InterviewSessionReport | null>(null);
  const [mockElapsedTime, setMockElapsedTime] = useState(0);
  const [isMockTimerRunning, setIsMockTimerRunning] = useState(false);

  // -------------------------------------------------------------
  // Mode 2: Free-Flow Doubt-Solving Tutor State
  // -------------------------------------------------------------
  const [doubtChatHistory, setDoubtChatHistory] = useState<ChatBubble[]>([
    {
      id: 'welcome-doubt-bubble',
      role: 'assistant',
      text: `Hello ${effectiveCandidateName}! I am your PlaceMentor AI Coach and Computer Science tutor. Ask me any concept doubt, system design question, or placement query. You can speak naturally or type below.`,
      spokenAudioText: `Hello ${effectiveCandidateName}! I am your PlaceMentor placement coach. Ask me any technical or interview doubt, and I'll explain it clearly.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [suggestedDoubtPrompts, setSuggestedDoubtPrompts] = useState<string[]>([
    'Explain how Python GIL works',
    'What are ACID properties in DBMS?',
    'How does B-Tree indexing speed up queries?'
  ]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // -------------------------------------------------------------
  // Mode 3: Professional Communication Practice State
  // -------------------------------------------------------------
  const [selectedScenarioId, setSelectedScenarioId] = useState<PracticeScenarioId>('self-introduction');
  const [practiceChatHistory, setPracticeChatHistory] = useState<ChatBubble[]>([]);
  const [isPracticeActive, setIsPracticeActive] = useState<boolean>(false);
  const [suggestedPracticePrompts, setSuggestedPracticePrompts] = useState<string[]>([
    'Give me feedback on my delivery',
    'How should I structure my answer?',
    'Ask me the next follow-up question'
  ]);

  // -------------------------------------------------------------
  // History State
  // -------------------------------------------------------------
  const [savedMockSessions, setSavedMockSessions] = useState<InterviewSessionReport[]>([]);
  const [savedDoubtSessions, setSavedDoubtSessions] = useState<DoubtSessionRecord[]>([]);
  const [selectedReportForView, setSelectedReportForView] = useState<InterviewSessionReport | null>(null);

  // Unified Text Fallback Input
  const [typedInputText, setTypedInputText] = useState<string>('');

  // -------------------------------------------------------------
  // Speech Recognition & Silence Detection Refs
  // -------------------------------------------------------------
  const recognitionRef = useRef<any>(null);
  const isRecognizingRef = useRef<boolean>(false);
  const isAiSpeakingRef = useRef<boolean>(false);
  const isProcessingTurnRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<any>(null);
  const wasInterruptedRef = useRef<boolean>(false);
  const accumulatedSpeechRef = useRef<string>('');
  const chatScrollContainerRef = useRef<HTMLDivElement | null>(null);

  // -------------------------------------------------------------
  // Lifecycle & Mic Checks
  // -------------------------------------------------------------
  useEffect(() => {
    checkMicrophonePermissionWithoutPrompt().then((status) => {
      setMicStatus(status);
    });

    setSavedMockSessions(getInterviewSessions(userId));
    setSavedDoubtSessions(getDoubtSessions(userId));

    return () => {
      stopSpeaking();
      safeStopSpeechRecognizer(recognitionRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, [userId]);

  // Scroll chat messages smoothly
  useEffect(() => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTo({
        top: chatScrollContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [mockChatHistory, doubtChatHistory, practiceChatHistory, assistantState]);

  // Mock interview timer
  useEffect(() => {
    let interval: any = null;
    if (isMockTimerRunning && mockPhase === 'in-progress') {
      interval = setInterval(() => {
        setMockElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMockTimerRunning, mockPhase]);

  // -------------------------------------------------------------
  // Natural Speech Synthesis Handler
  // -------------------------------------------------------------
  const handleSpeakAudio = useCallback((text: string) => {
    if (isGlobalMuted) return;

    const cleanedText = cleanTextForSpeech(text);
    if (!cleanedText) return;

    stopSpeaking();
    isAiSpeakingRef.current = true;
    setAssistantState('speaking');

    speakQuestion(cleanedText, {
      rate: speechRate,
      onStart: () => {
        isAiSpeakingRef.current = true;
        setAssistantState('speaking');
      },
      onEnd: () => {
        isAiSpeakingRef.current = false;
        // When AI finishes speaking, resume hands-free listening if enabled
        if (handsFreeMode && (mockPhase === 'in-progress' || activeTab === 'doubt-solving' || isPracticeActive)) {
          setAssistantState('listening');
          startRecognitionSafe();
        } else {
          setAssistantState('idle');
        }
      },
      onError: () => {
        isAiSpeakingRef.current = false;
        setAssistantState('idle');
      }
    });
  }, [isGlobalMuted, speechRate, handsFreeMode, mockPhase, activeTab, isPracticeActive]);

  // -------------------------------------------------------------
  // Continuous Speech Recognition Engine with Live Interruption
  // -------------------------------------------------------------
  const startRecognitionSafe = useCallback(() => {
    if (!isSpeechRecognitionSupported()) {
      setIsSpeechBlocked(true);
      return;
    }

    if (isRecognizingRef.current) return;

    try {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognizer = new SpeechRec();
      recognizer.continuous = true;
      recognizer.interimResults = true;
      recognizer.lang = 'en-US';

      recognizer.onstart = () => {
        isRecognizingRef.current = true;
        if (!isAiSpeakingRef.current && !isProcessingTurnRef.current) {
          setAssistantState('listening');
        }
      };

      recognizer.onresult = (event: any) => {
        // LIVE INTERRUPTION DETECTION:
        // If AI is currently speaking and user starts talking, interrupt immediately!
        if (isAiSpeakingRef.current) {
          stopSpeaking();
          isAiSpeakingRef.current = false;
          wasInterruptedRef.current = true;
          setAssistantState('listening');
          setInterruptionNotice('Interrupted AI • Listening to your answer...');
          setTimeout(() => setInterruptionNotice(null), 2500);
        }

        let interim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalChunk += piece + ' ';
          } else {
            interim += piece;
          }
        }

        if (finalChunk) {
          accumulatedSpeechRef.current = (accumulatedSpeechRef.current ? accumulatedSpeechRef.current + ' ' + finalChunk.trim() : finalChunk.trim());
          setFinalizedTranscript(accumulatedSpeechRef.current);
        }
        setLiveInterimWords(interim);

        // SILENCE DETECTION FOR HANDS-FREE AUTOMATIC TURN
        if (handsFreeMode && (finalChunk || interim.trim().length > 0)) {
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = setTimeout(() => {
            const completeUtterance = (accumulatedSpeechRef.current + ' ' + interim).trim();
            if (completeUtterance.length >= 3 && !isProcessingTurnRef.current && !isAiSpeakingRef.current) {
              handleSendUtterance(completeUtterance);
            }
          }, 1400); // 1.4s natural conversational pause buffer
        }
      };

      recognizer.onerror = (event: any) => {
        const parsed = parseSpeechRecognitionError(event.error);
        if (parsed.type === 'not-allowed' || parsed.isIframeRestriction) {
          setIsSpeechBlocked(true);
          setSpeechRecognitionBlocked(true);
        }
        isRecognizingRef.current = false;
        if (assistantState === 'listening') {
          setAssistantState('idle');
        }
      };

      recognizer.onend = () => {
        isRecognizingRef.current = false;
        // Automatically keep listening if session is ongoing and AI is not speaking
        if (!isAiSpeakingRef.current && !isProcessingTurnRef.current && assistantState === 'listening') {
          try {
            recognizer.start();
          } catch (e) {
            // Ignore
          }
        }
      };

      recognitionRef.current = recognizer;
      recognizer.start();
    } catch (err) {
      console.warn('Unable to initialize speech recognizer:', err);
      setIsSpeechBlocked(true);
    }
  }, [handsFreeMode, assistantState]);

  const stopRecognitionSafe = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    safeStopSpeechRecognizer(recognitionRef.current);
    isRecognizingRef.current = false;
  }, []);

  // Manual interrupt button
  const handleInterruptNow = () => {
    stopSpeaking();
    isAiSpeakingRef.current = false;
    wasInterruptedRef.current = true;
    setAssistantState('listening');
    setInterruptionNotice('Interrupted AI • Go ahead, I am listening!');
    setTimeout(() => setInterruptionNotice(null), 2500);
    startRecognitionSafe();
  };

  // -------------------------------------------------------------
  // Unified Turn Processing across Modes
  // -------------------------------------------------------------
  const handleSendUtterance = async (utteranceText?: string) => {
    const rawText = (utteranceText || typedInputText || accumulatedSpeechRef.current || liveInterimWords).trim();
    if (!rawText || isProcessingTurnRef.current) return;

    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    stopRecognitionSafe();
    stopSpeaking();
    isProcessingTurnRef.current = true;
    setAssistantState('thinking');

    const wasInterrupted = wasInterruptedRef.current;
    wasInterruptedRef.current = false; // reset
    accumulatedSpeechRef.current = '';
    setFinalizedTranscript('');
    setLiveInterimWords('');
    setTypedInputText('');

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Mode Dispatch
    if (activeTab === 'mock-interview') {
      const userBubble: ChatBubble = {
        id: `mock-user-${Date.now()}`,
        role: 'user',
        text: rawText,
        timestamp,
        interrupted: wasInterrupted
      };
      const updatedHistory = [...mockChatHistory, userBubble];
      setMockChatHistory(updatedHistory);

      try {
        const response = await fetchConversationalTurn({
          conversationMode: 'mock-interview',
          userUtterance: rawText,
          conversationHistory: updatedHistory.map((m) => ({
            role: m.role,
            content: m.text
          })),
          interruptedPreviousTurn: wasInterrupted,
          config: {
            ...mockConfig,
            candidateName: effectiveCandidateName
          }
        });

        const aiBubble: ChatBubble = {
          id: `mock-ai-${Date.now()}`,
          role: 'assistant',
          text: response.displayMarkdown,
          spokenAudioText: response.spokenReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          emotionalTone: response.emotionalTone,
          metrics: response.turnMetrics
        };

        setMockChatHistory((prev) => [...prev, aiBubble]);
        if (response.sessionProgress?.estimatedQuestionsCovered) {
          setMockEstimatedQuestions(response.sessionProgress.estimatedQuestionsCovered);
        }

        isProcessingTurnRef.current = false;
        handleSpeakAudio(response.spokenReply);
      } catch (err) {
        console.warn('Mock turn error:', err);
        isProcessingTurnRef.current = false;
        setAssistantState('idle');
      }
    } else if (activeTab === 'doubt-solving') {
      const userBubble: ChatBubble = {
        id: `doubt-user-${Date.now()}`,
        role: 'user',
        text: rawText,
        timestamp,
        interrupted: wasInterrupted
      };
      const updatedHistory = [...doubtChatHistory, userBubble];
      setDoubtChatHistory(updatedHistory);

      try {
        const response = await fetchConversationalTurn({
          conversationMode: 'doubt-solving',
          userUtterance: rawText,
          conversationHistory: updatedHistory.map((m) => ({
            role: m.role,
            content: m.text
          })),
          interruptedPreviousTurn: wasInterrupted,
          config: {
            topic: mockConfig.topic,
            candidateName: effectiveCandidateName
          }
        });

        const aiBubble: ChatBubble = {
          id: `doubt-ai-${Date.now()}`,
          role: 'assistant',
          text: response.displayMarkdown,
          spokenAudioText: response.spokenReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          emotionalTone: response.emotionalTone,
          metrics: response.turnMetrics
        };

        const finalDoubtHistory = [...updatedHistory, aiBubble];
        setDoubtChatHistory(finalDoubtHistory);
        setSuggestedDoubtPrompts(response.suggestedPrompts || []);

        // Save session record
        saveDoubtSession({
          id: `session-${Date.now()}`,
          userId,
          title: rawText.slice(0, 40) + '...',
          topic: mockConfig.topic,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: finalDoubtHistory.map((m) => ({
            id: m.id,
            sender: m.role === 'user' ? 'user' : 'ai',
            text: m.text,
            spokenSummary: m.spokenAudioText,
            timestamp: m.timestamp
          }))
        }, userId);
        setSavedDoubtSessions(getDoubtSessions(userId));

        isProcessingTurnRef.current = false;
        handleSpeakAudio(response.spokenReply);
      } catch (err) {
        console.warn('Doubt turn error:', err);
        isProcessingTurnRef.current = false;
        setAssistantState('idle');
      }
    } else if (activeTab === 'conversation-practice') {
      const userBubble: ChatBubble = {
        id: `practice-user-${Date.now()}`,
        role: 'user',
        text: rawText,
        timestamp,
        interrupted: wasInterrupted
      };
      const updatedHistory = [...practiceChatHistory, userBubble];
      setPracticeChatHistory(updatedHistory);

      try {
        const response = await fetchConversationalTurn({
          conversationMode: 'conversation-practice',
          userUtterance: rawText,
          conversationHistory: updatedHistory.map((m) => ({
            role: m.role,
            content: m.text
          })),
          interruptedPreviousTurn: wasInterrupted,
          config: {
            practiceScenario: selectedScenarioId,
            targetCompany: mockConfig.targetCompany,
            targetRole: mockConfig.targetRole,
            candidateName: effectiveCandidateName
          }
        });

        const aiBubble: ChatBubble = {
          id: `practice-ai-${Date.now()}`,
          role: 'assistant',
          text: response.displayMarkdown,
          spokenAudioText: response.spokenReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          emotionalTone: response.emotionalTone,
          metrics: response.turnMetrics
        };

        setPracticeChatHistory((prev) => [...prev, aiBubble]);
        setSuggestedPracticePrompts(response.suggestedPrompts || []);

        isProcessingTurnRef.current = false;
        handleSpeakAudio(response.spokenReply);
      } catch (err) {
        console.warn('Practice turn error:', err);
        isProcessingTurnRef.current = false;
        setAssistantState('idle');
      }
    }
  };

  // -------------------------------------------------------------
  // Mode 1: Start Mock Interview
  // -------------------------------------------------------------
  const handleStartMockInterview = () => {
    setMockPhase('in-progress');
    setIsMockTimerRunning(true);
    setMockElapsedTime(0);
    setMockEstimatedQuestions(1);

    const greetingSpoken = `Hello ${effectiveCandidateName}, welcome to your ${mockConfig.interviewType.toUpperCase()} interview for the ${mockConfig.targetRole} role at ${mockConfig.targetCompany}. Let's begin naturally: could you briefly introduce yourself, your core technical strengths, and what interests you about this role?`;
    const greetingMarkdown = `### ${mockConfig.targetCompany} • ${mockConfig.interviewType.toUpperCase()} Interview\n\nHello **${effectiveCandidateName}**! Welcome to your real-time 1-on-1 interview for the **${mockConfig.targetRole}** role at **${mockConfig.targetCompany}**.\n\n*Could you briefly introduce yourself, your core technical strengths, and what interests you about this role?*`;

    const initialAiBubble: ChatBubble = {
      id: `mock-greeting-${Date.now()}`,
      role: 'assistant',
      text: greetingMarkdown,
      spokenAudioText: greetingSpoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMockChatHistory([initialAiBubble]);
    handleSpeakAudio(greetingSpoken);
  };

  // End Interview & Generate Full Performance Report
  const handleEndMockInterview = async () => {
    setIsMockTimerRunning(false);
    stopSpeaking();
    stopRecognitionSafe();
    setAssistantState('thinking');
    setStatusNotification('Evaluating conversation transcripts and synthesizing your placement readiness report...');

    try {
      // Synthesize questions and answers from chat history
      const userUtterances = mockChatHistory.filter((m) => m.role === 'user');
      const aiUtterances = mockChatHistory.filter((m) => m.role === 'assistant');

      const syntheticQuestions: InterviewQuestion[] = aiUtterances.map((aiMsg, idx) => ({
        id: `q-${idx + 1}`,
        questionNumber: idx + 1,
        category: idx === 0 ? 'Introduction & Background' : 'Technical & Problem Solving',
        questionText: aiMsg.spokenAudioText || aiMsg.text.slice(0, 100),
        intentWhyAsked: 'Assesses role readiness and communication depth.',
        evaluationCriteria: ['Relevance', 'Technical accuracy', 'Clarity'],
        source: 'gemini_ai'
      }));

      const syntheticAnswers: CandidateAnswer[] = userUtterances.map((uMsg, idx) => ({
        questionId: syntheticQuestions[idx]?.id || `q-${idx + 1}`,
        transcript: uMsg.text,
        inputMethod: 'speech',
        timeSpentSeconds: 30,
        submittedAt: new Date().toISOString()
      }));

      const report = await submitInterviewEvaluation(
        mockConfig,
        syntheticQuestions.slice(0, Math.max(1, syntheticAnswers.length)),
        syntheticAnswers,
        effectiveCandidateName,
        mockElapsedTime
      );

      setMockReport(report);
      saveInterviewSession(report, userId);
      setSavedMockSessions(getInterviewSessions(userId));
      setMockPhase('report');
      setStatusNotification(null);
      setAssistantState('idle');

      const wrapupAnnouncement = `Interview complete! You achieved an overall placement readiness score of ${report.overallScore} percent.`;
      handleSpeakAudio(wrapupAnnouncement);
    } catch (err) {
      console.error('Failed to submit full evaluation:', err);
      setMockPhase('report');
      setStatusNotification('Report synthesized.');
      setAssistantState('idle');
    }
  };

  // -------------------------------------------------------------
  // Mode 3: Start Communication Practice Scenario
  // -------------------------------------------------------------
  const handleStartPracticeScenario = (scenario: PracticeScenario) => {
    setSelectedScenarioId(scenario.id);
    setIsPracticeActive(true);

    const spokenOpening = `Hello ${effectiveCandidateName}. ${scenario.suggestedOpeningPrompt}`;
    const initialBubble: ChatBubble = {
      id: `practice-open-${Date.now()}`,
      role: 'assistant',
      text: `### ${scenario.title}\n**Interviewer**: ${scenario.personaName} (${scenario.personaRole})\n\n> *"${scenario.suggestedOpeningPrompt}"*`,
      spokenAudioText: spokenOpening,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setPracticeChatHistory([initialBubble]);
    handleSpeakAudio(spokenOpening);
  };

  // -------------------------------------------------------------
  // Audio Testing Utility
  // -------------------------------------------------------------
  const handleTestMicHardware = async () => {
    setIsTestingMic(true);
    setStatusNotification('Checking microphone hardware permissions...');
    try {
      const res = await testMicrophoneAccess();
      setMicStatus(res.status);
      if (res.status === 'granted') {
        setStatusNotification('Microphone hardware is accessible and active!');
        if (res.stream) stopMediaStream(res.stream);
      } else {
        setStatusNotification(res.error || 'Microphone check did not succeed.');
      }
    } catch (e: any) {
      setStatusNotification('Error accessing microphone hardware.');
    } finally {
      setIsTestingMic(false);
      setTimeout(() => setStatusNotification(null), 3500);
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Active scenario details
  const activePracticeScenario = PRACTICE_SCENARIOS.find((s) => s.id === selectedScenarioId) || PRACTICE_SCENARIOS[0];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* ------------------------------------------------------------- */}
      {/* 1. Header & Navigation Tabs */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                PlaceMentor AI PRO
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Live Voice Mode
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Candidate: {effectiveCandidateName}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Real-Time Conversational Voice Assistant
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Natural, human-like voice conversations for mock placement interviews, technical doubt solving, and communication drills. Supports hands-free speaking and instant interruption.
            </p>
          </div>

          {/* Quick Context & Hardware State */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleTestMicHardware}
              disabled={isTestingMic}
              className={`p-3 border rounded-2xl flex items-center gap-2.5 text-xs font-semibold transition-all cursor-pointer ${
                micStatus === 'granted'
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
              title="Test Microphone Hardware"
            >
              <Mic className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isTestingMic ? 'Testing Mic...' : micStatus === 'granted' ? 'Mic Active' : 'Check Mic'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsGlobalMuted((prev) => !prev)}
              className={`p-3 border rounded-2xl flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                isGlobalMuted
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
              title={isGlobalMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
            >
              {isGlobalMuted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
              <span>{isGlobalMuted ? 'Muted' : 'Unmuted'}</span>
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('mock-interview')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'mock-interview'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>Mock Interview</span>
              <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold">
                Live Turn
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('doubt-solving')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'doubt-solving'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>CS Doubt Tutor</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('conversation-practice')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'conversation-practice'
                  ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Communication Practice</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>History & Reports</span>
              {savedMockSessions.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 font-bold">
                  {savedMockSessions.length}
                </span>
              )}
            </button>
          </div>

          {/* Hands-Free Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHandsFreeMode((prev) => !prev)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                handsFreeMode
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
              title="Hands-free automatically detects speech end and responds without pressing buttons"
            >
              <Radio className={`w-3.5 h-3.5 ${handsFreeMode ? 'text-emerald-600 animate-pulse' : 'text-slate-400'}`} />
              <span>Hands-Free Auto-Listen: {handsFreeMode ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Notification Toast */}
      {statusNotification && (
        <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs sm:text-sm font-medium text-blue-800 dark:text-blue-300 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{statusNotification}</span>
          </div>
          <button type="button" onClick={() => setStatusNotification(null)} className="text-blue-500 hover:text-blue-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. TAB 1: REALISTIC MOCK INTERVIEW */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'mock-interview' && (
        <div className="space-y-6">
          {mockPhase === 'setup' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Setup Your Conversational Mock Interview
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Choose role, target company, and round. The AI will speak with you naturally, adapt follow-ups to your answers, and generate a full placement report.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartMockInterview}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl text-sm font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Start Live Voice Interview</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Target Company */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-blue-600" />
                    Target Company
                  </label>
                  <input
                    type="text"
                    value={mockConfig.targetCompany}
                    onChange={(e) => setMockConfig({ ...mockConfig, targetCompany: e.target.value })}
                    placeholder="e.g. Google, Amazon, TCS, Infosys, Deloitte"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['Google', 'Amazon', 'TCS', 'Infosys', 'Deloitte', 'Microsoft'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setMockConfig({ ...mockConfig, targetCompany: c })}
                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Role */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={mockConfig.targetRole}
                    onChange={(e) => setMockConfig({ ...mockConfig, targetRole: e.target.value })}
                    placeholder="e.g. Software Development Engineer"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['SDE-1', 'Frontend Developer', 'Backend Engineer', 'Full Stack', 'Data Analyst'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setMockConfig({ ...mockConfig, targetRole: r })}
                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Round Type */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-purple-600" />
                    Interview Round
                  </label>
                  <select
                    value={mockConfig.interviewType}
                    onChange={(e) => setMockConfig({ ...mockConfig, interviewType: e.target.value as InterviewType })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer"
                  >
                    <option value="technical">Technical Round (Algorithms, Systems, Code)</option>
                    <option value="hr">HR & Cultural Fit Round</option>
                    <option value="behavioral">Behavioral Round (STAR Methodology)</option>
                    <option value="mixed">Mixed Comprehensive Round</option>
                    <option value="managerial">Managerial Round</option>
                    <option value="company-specific">Company-Specific Culture & Case Round</option>
                  </select>
                </div>

                {/* Focus Topic */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-emerald-600" />
                    Technical Focus Topic
                  </label>
                  <input
                    type="text"
                    value={mockConfig.topic || ''}
                    onChange={(e) => setMockConfig({ ...mockConfig, topic: e.target.value })}
                    placeholder="e.g. DSA, Python, SQL & DBMS, System Design, Operating Systems"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                {/* Difficulty */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-600" />
                    Difficulty Level
                  </label>
                  <select
                    value={mockConfig.difficulty}
                    onChange={(e) => setMockConfig({ ...mockConfig, difficulty: e.target.value as InterviewDifficulty })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none cursor-pointer"
                  >
                    <option value="beginner">Beginner (Campus Fresher / Foundation)</option>
                    <option value="intermediate">Intermediate (Standard Tier-1 Enterprise)</option>
                    <option value="advanced">Advanced (Deep Dive / High Bar)</option>
                  </select>
                </div>

                {/* Experience Level */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                    Candidate Level
                  </label>
                  <select
                    value={mockConfig.experienceLevel}
                    onChange={(e) => setMockConfig({ ...mockConfig, experienceLevel: e.target.value as ExperienceLevel })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                  >
                    <option value="fresher">Final Year Student / Fresh Graduate</option>
                    <option value="junior">Junior Engineer (0 - 1 years)</option>
                    <option value="mid">Mid-Level (1 - 3 years)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {mockPhase === 'in-progress' && (
            <div className="space-y-6">
              {/* Active Conversation Top Bar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{mockConfig.targetCompany} • {mockConfig.targetRole}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                        {mockConfig.interviewType.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Question Progress: ~{mockEstimatedQuestions} of 5 • Timer: {Math.floor(mockElapsedTime / 60)}:{(mockElapsedTime % 60).toString().padStart(2, '0')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleEndMockInterview}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>End Interview & View Report</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      stopRecognitionSafe();
                      setMockPhase('setup');
                    }}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Exit
                  </button>
                </div>
              </div>

              {/* Conversational Orb & Status */}
              <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl p-8 border border-slate-800 text-center relative overflow-hidden shadow-xl">
                {/* Visualizer Aura Orb */}
                <div className="relative mx-auto w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
                  {/* Outer Pulsing Wave Ring */}
                  <div
                    className={`absolute inset-0 rounded-full transition-all duration-700 ${
                      assistantState === 'speaking'
                        ? 'bg-blue-500/20 scale-125 animate-ping'
                        : assistantState === 'listening'
                        ? 'bg-emerald-500/20 scale-125 animate-pulse'
                        : assistantState === 'thinking'
                        ? 'bg-purple-500/20 scale-110 animate-pulse'
                        : 'bg-slate-700/10 scale-100'
                    }`}
                  />
                  {/* Secondary Glow */}
                  <div
                    className={`absolute inset-2 rounded-full transition-all duration-500 ${
                      assistantState === 'speaking'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 blur-xl opacity-75 animate-pulse'
                        : assistantState === 'listening'
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 blur-xl opacity-75'
                        : assistantState === 'thinking'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-75'
                        : 'bg-slate-800 blur-md opacity-40'
                    }`}
                  />
                  {/* Central Core Circle */}
                  <div
                    className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center text-white shadow-2xl transition-all duration-500 ${
                      assistantState === 'speaking'
                        ? 'bg-gradient-to-tr from-blue-600 to-violet-600'
                        : assistantState === 'listening'
                        ? 'bg-gradient-to-tr from-emerald-600 to-teal-600'
                        : assistantState === 'thinking'
                        ? 'bg-gradient-to-tr from-purple-700 to-indigo-800'
                        : 'bg-slate-800'
                    }`}
                  >
                    {assistantState === 'speaking' && <Volume2 className="w-8 h-8 text-white animate-bounce" />}
                    {assistantState === 'listening' && <Mic className="w-8 h-8 text-white animate-pulse" />}
                    {assistantState === 'thinking' && <Sparkles className="w-8 h-8 text-white animate-spin" />}
                    {assistantState === 'idle' && <Headphones className="w-8 h-8 text-slate-400" />}

                    <span className="text-[10px] font-extrabold uppercase tracking-widest mt-1">
                      {assistantState === 'speaking' && 'Speaking'}
                      {assistantState === 'listening' && 'Listening'}
                      {assistantState === 'thinking' && 'Thinking...'}
                      {assistantState === 'idle' && 'Ready'}
                    </span>
                  </div>
                </div>

                {/* State Label & Interruption Button */}
                <div className="mt-4 space-y-2">
                  {interruptionNotice ? (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <Zap className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
                      <span>{interruptionNotice}</span>
                    </div>
                  ) : (
                    <div className="text-xs sm:text-sm text-slate-300 font-medium">
                      {assistantState === 'speaking' && 'AI is speaking. Speak at any moment to interrupt.'}
                      {assistantState === 'listening' && 'Listening to your answer. Speak naturally—pauses are supported.'}
                      {assistantState === 'thinking' && 'Analyzing response and formulating next probe...'}
                      {assistantState === 'idle' && 'Session paused or awaiting speech.'}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {assistantState === 'speaking' && (
                      <button
                        type="button"
                        onClick={handleInterruptNow}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-amber-500/30 cursor-pointer transition-all"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Interrupt / Speak Now</span>
                      </button>
                    )}

                    {assistantState === 'idle' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAssistantState('listening');
                          startRecognitionSafe();
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>Start Speaking</span>
                      </button>
                    )}

                    {assistantState === 'listening' && (
                      <button
                        type="button"
                        onClick={() => {
                          const complete = (accumulatedSpeechRef.current + ' ' + liveInterimWords).trim();
                          if (complete) handleSendUtterance(complete);
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Done Speaking</span>
                      </button>
                    )}
                  </div>

                  {/* Live Recognized Interim Words Banner */}
                  {(liveInterimWords || finalizedTranscript) && (
                    <div className="max-w-xl mx-auto mt-4 px-4 py-2 rounded-2xl bg-slate-800/80 border border-slate-700 text-left text-xs text-slate-200">
                      <span className="font-bold text-emerald-400 mr-2">Mic Input:</span>
                      <span>{finalizedTranscript} </span>
                      <span className="italic text-slate-400">{liveInterimWords}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Log & Dialogue Progression */}
              <div
                ref={chatScrollContainerRef}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-h-[460px] overflow-y-auto space-y-4 shadow-sm"
              >
                <div className="text-xs uppercase font-bold tracking-wider text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                  Live Conversation Transcript ({mockChatHistory.length} Exchanges)
                </div>

                {mockChatHistory.map((item) => (
                  <div
                    key={item.id}
                    className={`flex gap-3 text-sm ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {item.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                        AI
                      </div>
                    )}

                    <div
                      className={`max-w-2xl rounded-2xl p-4 shadow-xs ${
                        item.role === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-tl-none'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-bold opacity-75">
                          {item.role === 'user' ? effectiveCandidateName : `${mockConfig.targetCompany} Interviewer`}
                        </span>
                        <span className="text-[10px] opacity-60">{item.timestamp}</span>
                      </div>

                      <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
                        {item.text}
                      </div>

                      {/* Conversational Turn Educational Feedback Chip */}
                      {item.metrics && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                              Relevance: {item.metrics.relevanceScore}%
                            </span>
                            <span className="font-semibold text-blue-600 dark:text-blue-400">
                              Clarity: {item.metrics.clarityScore}%
                            </span>
                          </div>
                          {item.metrics.improvementTip && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1">
                              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                              <span>{item.metrics.improvementTip}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {item.role === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                        {effectiveCandidateName[0] || 'U'}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Text Fallback & Speech Input Bar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex items-center gap-2 shadow-sm">
                <input
                  type="text"
                  value={typedInputText}
                  onChange={(e) => setTypedInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendUtterance();
                  }}
                  placeholder="Speak naturally above or type your response here..."
                  className="flex-1 px-4 py-2 text-sm bg-transparent border-none outline-none text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => handleSendUtterance()}
                  disabled={!typedInputText.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}

          {mockPhase === 'report' && mockReport && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Interview Completed Successfully</span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    Placement Readiness Performance Report
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Candidate: {mockReport.candidateName} • Role: {mockReport.config.targetRole} ({mockReport.config.targetCompany})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Overall Score</div>
                    <div className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                      {mockReport.overallScore}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMockPhase('setup');
                      setMockReport(null);
                    }}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Start New Interview
                  </button>
                </div>
              </div>

              {/* Category Breakdown Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500">Relevance</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {mockReport.categoryScores.relevance}%
                  </div>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500">Completeness</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {mockReport.categoryScores.completeness}%
                  </div>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500">Clarity</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {mockReport.categoryScores.clarity}%
                  </div>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500">Structure (STAR)</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {mockReport.categoryScores.structure}%
                  </div>
                </div>
              </div>

              {/* Strengths & Improvement Areas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Demonstrated Strengths</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {mockReport.overallStrengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-500">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300 text-sm">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Critical Improvement Areas</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {mockReport.criticalImprovementAreas.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-500">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Next Steps Links */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('practice-arena')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Practice Arena Coding</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('company-hub')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Company Preparation Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. TAB 2: FREE-FLOW CS DOUBT TUTOR */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'doubt-solving' && (
        <div className="space-y-6">
          {/* Starter Concepts Chips */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Popular Computer Science Doubt Topics
              </span>
              <span className="text-xs text-slate-500">Click any card to ask instantly</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {STARTER_DOUBTS.map((doubt) => (
                <button
                  key={doubt.label}
                  type="button"
                  onClick={() => handleSendUtterance(doubt.prompt)}
                  className="p-3 text-left rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 bg-slate-50 dark:bg-slate-800/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-all cursor-pointer group"
                >
                  <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                    {doubt.topic}
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-1">
                    {doubt.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Doubt Chat Window */}
          <div
            ref={chatScrollContainerRef}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 min-h-[380px] max-h-[520px] overflow-y-auto space-y-4 shadow-sm"
          >
            {doubtChatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 text-sm ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-4 shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-tl-none'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold opacity-75">
                      {msg.role === 'user' ? effectiveCandidateName : 'PlaceMentor AI Tutor'}
                    </span>
                    <span className="text-[10px] opacity-60">{msg.timestamp}</span>
                  </div>

                  <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </div>

                  {msg.spokenAudioText && (
                    <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-700/80 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSpeakAudio(msg.spokenAudioText!)}
                        className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen Aloud</span>
                      </button>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                    {effectiveCandidateName[0] || 'U'}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Suggested Follow-Ups */}
          {suggestedDoubtPrompts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Lightbulb className="w-3 h-3 text-amber-500" />
                Follow-ups:
              </span>
              {suggestedDoubtPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSendUtterance(p)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Unified Input Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex items-center gap-2 shadow-sm">
            <button
              type="button"
              onClick={() => {
                if (assistantState === 'listening') {
                  stopRecognitionSafe();
                  setAssistantState('idle');
                } else {
                  setAssistantState('listening');
                  startRecognitionSafe();
                }
              }}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                assistantState === 'listening'
                  ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border-emerald-300 dark:border-emerald-700'
              }`}
              title="Speak your doubt"
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={typedInputText}
              onChange={(e) => setTypedInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendUtterance();
              }}
              placeholder="Ask any technical doubt or conceptual query..."
              className="flex-1 px-4 py-2 text-sm bg-transparent border-none outline-none text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => handleSendUtterance()}
              disabled={!typedInputText.trim()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask Tutor</span>
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. TAB 3: PROFESSIONAL CONVERSATION PRACTICE */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'conversation-practice' && (
        <div className="space-y-6">
          {/* Scenario Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PRACTICE_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleStartPracticeScenario(scenario)}
                className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                  selectedScenarioId === scenario.id && isPracticeActive
                    ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-400 dark:border-purple-600 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-300'
                }`}
              >
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  {scenario.personaRole}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
                  {scenario.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {scenario.subtitle}
                </div>
              </button>
            ))}
          </div>

          {/* Active Roleplay Info Header */}
          <div className="bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/60 rounded-3xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Active Persona Simulation
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {activePracticeScenario.title} • Roleplay with {activePracticeScenario.personaName} ({activePracticeScenario.personaRole})
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {activePracticeScenario.description}
                </p>
              </div>

              {!isPracticeActive && (
                <button
                  type="button"
                  onClick={() => handleStartPracticeScenario(activePracticeScenario)}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Start Roleplay Session</span>
                </button>
              )}
            </div>

            {/* Learning Objectives */}
            <div className="mt-4 pt-4 border-t border-purple-200/60 dark:border-purple-900/40 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {activePracticeScenario.learningObjectives.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-1.5 text-xs text-purple-900 dark:text-purple-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Roleplay Chat Window */}
          {isPracticeActive && (
            <div
              ref={chatScrollContainerRef}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 min-h-[380px] max-h-[500px] overflow-y-auto space-y-4 shadow-sm"
            >
              {practiceChatHistory.map((bubble) => (
                <div
                  key={bubble.id}
                  className={`flex gap-3 text-sm ${bubble.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {bubble.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                      {activePracticeScenario.personaName[0]}
                    </div>
                  )}

                  <div
                    className={`max-w-2xl rounded-2xl p-4 shadow-xs ${
                      bubble.role === 'user'
                        ? 'bg-purple-600 text-white rounded-tr-none'
                        : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-bold opacity-75">
                        {bubble.role === 'user' ? effectiveCandidateName : activePracticeScenario.personaName}
                      </span>
                      <span className="text-[10px] opacity-60">{bubble.timestamp}</span>
                    </div>

                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
                      {bubble.text}
                    </div>

                    {bubble.metrics && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-purple-600 dark:text-purple-400">
                            Confidence: {bubble.metrics.confidenceLevel}
                          </span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Relevance: {bubble.metrics.relevanceScore}%
                          </span>
                        </div>
                        {bubble.metrics.improvementTip && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span>{bubble.metrics.improvementTip}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {bubble.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                      {effectiveCandidateName[0] || 'U'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Quick Practice Chips & Input */}
          {isPracticeActive && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400">Suggested:</span>
                {suggestedPracticePrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSendUtterance(p)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50 hover:text-purple-700 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex items-center gap-2 shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    if (assistantState === 'listening') {
                      stopRecognitionSafe();
                      setAssistantState('idle');
                    } else {
                      setAssistantState('listening');
                      startRecognitionSafe();
                    }
                  }}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    assistantState === 'listening'
                      ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                      : 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 border-purple-300 dark:border-purple-700'
                  }`}
                  title="Speak response"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={typedInputText}
                  onChange={(e) => setTypedInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendUtterance();
                  }}
                  placeholder="Speak your response or type here..."
                  className="flex-1 px-4 py-2 text-sm bg-transparent border-none outline-none text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => handleSendUtterance()}
                  disabled={!typedInputText.trim()}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. TAB 4: SESSION HISTORY & REPORTS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Saved Voice Interview Sessions & Reports
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Review historical performance scores, transcripts, and strengths over time.
                </p>
              </div>

              {savedMockSessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearAllInterviewSessions(userId);
                    setSavedMockSessions([]);
                  }}
                  className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </div>

            {savedMockSessions.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <History className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  No saved interview sessions yet
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Complete a live conversational mock interview to automatically generate and save your performance reports here.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('mock-interview')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Start Your First Interview
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedMockSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-4 hover:border-blue-300 dark:hover:border-blue-700 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                        {session.config.targetCompany}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(session.startTime).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                        {session.config.targetRole}
                      </div>
                      <div className="text-xs text-slate-500 capitalize">
                        {session.config.interviewType} Round • {session.config.difficulty}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Overall Score</div>
                        <div className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                          {session.overallScore}%
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setMockReport(session);
                          setActiveTab('mock-interview');
                          setMockPhase('report');
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>View Report</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
