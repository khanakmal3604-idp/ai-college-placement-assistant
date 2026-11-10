import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Send,
  Bot,
  User,
  RotateCcw,
  AlertTriangle,
  ArrowLeft,
  Copy,
  Check,
  Terminal,
  Lightbulb,
  HelpCircle,
  History,
  Trash2,
  BookOpen,
  Compass,
  CheckCircle2,
  MessageSquare,
  Zap,
  Info,
  X,
  ChevronRight
} from 'lucide-react';
import {
  DoubtSolveMessage,
  DoubtSolveResponse,
  DoubtSessionRecord
} from '../../types/voiceInterview';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakQuestion,
  stopSpeaking,
  isEnvironmentIframe,
  parseSpeechRecognitionError,
  safeStopSpeechRecognizer,
  isSpeechRecognitionBlocked,
  setSpeechRecognitionBlocked,
  getCachedMicrophoneStatus,
  fetchDoubtSolution,
  saveDoubtSession,
  getDoubtSessions,
  deleteDoubtSession,
  clearAllDoubtSessions
} from '../../services/voiceInterviewService';

interface VoiceDoubtSolvingRoomProps {
  onBackToMenu: () => void;
  userId?: string;
  candidateName?: string;
  initialTopic?: string;
}

const STARTER_PROMPTS = [
  {
    topic: 'Python',
    label: 'Python Decorators',
    prompt: 'Can you explain how Python decorators work under the hood with a simple example?'
  },
  {
    topic: 'DBMS',
    label: 'ACID Properties',
    prompt: 'Explain ACID properties in DBMS using a simple banking transfer example.'
  },
  {
    topic: 'Operating Systems',
    label: 'Process vs Thread',
    prompt: 'What is the fundamental difference between a Process and a Thread in OS?'
  },
  {
    topic: 'DSA',
    label: 'QuickSort vs MergeSort',
    prompt: 'Why is QuickSort preferred over MergeSort for arrays, and vice-versa for linked lists?'
  },
  {
    topic: 'SQL',
    label: 'Indexing & B-Trees',
    prompt: 'How does database B-Tree indexing speed up SELECT queries without scanning every row?'
  },
  {
    topic: 'HR Round',
    label: 'Tell Me About Yourself',
    prompt: 'What is the best 90-second framework to answer "Tell me about yourself" in campus interviews?'
  }
];

export const VoiceDoubtSolvingRoom: React.FC<VoiceDoubtSolvingRoomProps> = ({
  onBackToMenu,
  userId,
  candidateName = 'Candidate',
  initialTopic = 'General Placement Preparation'
}) => {
  // Session messages
  const [messages, setMessages] = useState<DoubtSolveMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: `Hello ${candidateName}! I am your **Voice Placement Coach & Doubt Assistant**. 

You can ask me anything about **Python, Java, DSA, SQL, DBMS, Operating Systems, Computer Networks, Aptitude, System Design, or HR Interviews**. 

Speak naturally or type your question below. You can also ask me to **"explain it more simply"**, **"give a real-world analogy"**, or **"quiz me to check my understanding"** anytime!`,
      spokenSummary: `Hello ${candidateName}! I'm your Voice Placement Coach. Ask me any placement topic or technical doubt by speaking or typing.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedFollowUps: [
        'How do Python decorators work?',
        'Explain ACID properties with an example',
        'Difference between Process and Thread',
        'How should I prepare for DSA rounds?'
      ],
      source: 'gemini_ai'
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [provisionalTranscript, setProvisionalTranscript] = useState('');
  const [activeTopic, setActiveTopic] = useState(initialTopic);
  const [isLoading, setIsLoading] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isSpeakingAi, setIsSpeakingAi] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [speechRecBlocked, setSpeechRecBlocked] = useState<boolean>(() => isSpeechRecognitionBlocked());
  const [micHardwareGranted, setMicHardwareGranted] = useState(() => getCachedMicrophoneStatus() === 'granted');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  // References
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const recognizerRef = useRef<any>(null);
  const isStartingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const sessionIdRef = useRef<string>(`doubt-${Date.now()}`);
  const abortControllerRef = useRef<AbortController | null>(null);

  const hasSpeechRec = isSpeechRecognitionSupported();
  const hasSpeechSynth = isSpeechSynthesisSupported();
  const inIframe = isEnvironmentIframe();

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, provisionalTranscript, isLoading]);

  // Check hardware status & blocked status on mount
  useEffect(() => {
    isMountedRef.current = true;
    if (getCachedMicrophoneStatus() === 'granted') {
      setMicHardwareGranted(true);
    }
    if (isSpeechRecognitionBlocked()) {
      setSpeechRecBlocked(true);
    }

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      stopListeningSession();
      stopSpeaking();
    };
  }, []);

  // Save session to history whenever messages update (if more than welcome)
  useEffect(() => {
    if (messages.length > 1) {
      const firstUserMessage = messages.find((m) => m.sender === 'user')?.text || activeTopic;
      const title = firstUserMessage.slice(0, 45) + (firstUserMessage.length > 45 ? '...' : '');
      const record: DoubtSessionRecord = {
        id: sessionIdRef.current,
        userId,
        title,
        topic: activeTopic,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages
      };
      saveDoubtSession(record, userId);
    }
  }, [messages, activeTopic, userId]);

  // Cleanly stop speech recognition
  const stopListeningSession = () => {
    isStartingRef.current = false;
    if (recognizerRef.current) {
      safeStopSpeechRecognizer(recognizerRef.current);
      recognizerRef.current = null;
    }
    if (isMountedRef.current) {
      setIsListening(false);
      setProvisionalTranscript('');
    }
  };

  // Start speech recognition with progressive transcript display
  const startListeningSession = () => {
    if (!hasSpeechRec) {
      setSpeechError('Speech recognition is not supported in this browser. You can type your doubt directly below.');
      return;
    }

    if (speechRecBlocked) {
      setSpeechError(
        'Browser speech-to-text is restricted in this preview iframe by browser security policies. Spoken coach audio is active, and you can type your doubts directly below.'
      );
      return;
    }

    if (isStartingRef.current || isListening) {
      return;
    }

    // Stop coach audio before student speaks
    stopSpeaking();
    setIsSpeakingAi(false);
    stopListeningSession();

    try {
      const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognizer = new SpeechRecognitionClass();

      recognizer.continuous = true;
      recognizer.interimResults = true;
      recognizer.lang = 'en-US';
      recognizer.maxAlternatives = 1;

      isStartingRef.current = true;

      recognizer.onstart = () => {
        isStartingRef.current = false;
        if (!isMountedRef.current) return;
        setIsListening(true);
        setSpeechError(null);
      };

      recognizer.onresult = (event: any) => {
        if (!isMountedRef.current) return;
        let interimText = '';
        let finalizedChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript || '';
          if (res.isFinal) {
            finalizedChunk += ' ' + text;
          } else {
            interimText += ' ' + text;
          }
        }

        if (finalizedChunk.trim()) {
          setInputQuery((prev) => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${finalizedChunk.trim()}` : finalizedChunk.trim();
          });
        }
        setProvisionalTranscript(interimText.trim());
      };

      recognizer.onerror = (event: any) => {
        isStartingRef.current = false;
        if (!isMountedRef.current) return;

        const errType = event.error;
        if (errType === 'no-speech' || errType === 'aborted') {
          return;
        }

        setIsListening(false);

        if (errType === 'not-allowed') {
          setSpeechRecognitionBlocked(true);
          setSpeechRecBlocked(true);
          console.info('[Doubt Solver] Speech recognition service restricted (not-allowed) in iframe. Using typed input.');
          const parsed = parseSpeechRecognitionError('not-allowed', micHardwareGranted);
          setSpeechError(parsed.userMessage);
          return;
        }

        console.warn('[Doubt Solver] Speech recognition error event:', errType);
        const parsed = parseSpeechRecognitionError(errType, micHardwareGranted);
        setSpeechError(parsed.userMessage);
      };

      recognizer.onend = () => {
        isStartingRef.current = false;
        if (!isMountedRef.current) return;
        setIsListening(false);
        setProvisionalTranscript('');
        recognizerRef.current = null;
      };

      recognizerRef.current = recognizer;
      recognizer.start();
    } catch (err: any) {
      isStartingRef.current = false;
      setIsListening(false);
      console.warn('[Doubt Solver] Failed to start SpeechRecognition:', err);

      if (inIframe) {
        setSpeechRecognitionBlocked(true);
        setSpeechRecBlocked(true);
        setSpeechError(
          'Browser speech-to-text recognition is restricted inside preview iframes. Spoken coach voice is active, and you can type your question directly below.'
        );
      } else {
        setSpeechError('Could not start speech recognition. You can type your doubt directly.');
      }
    }
  };

  const toggleListening = () => {
    if (isListening || isStartingRef.current) {
      stopListeningSession();
    } else {
      startListeningSession();
    }
  };

  // Speak AI response aloud
  const handleSpeakAiResponse = (textToSpeak: string) => {
    if (isAudioMuted || !hasSpeechSynth) return;

    stopSpeaking();
    setIsSpeakingAi(true);

    speakQuestion(textToSpeak, {
      onStart: () => {
        if (isMountedRef.current) setIsSpeakingAi(true);
      },
      onEnd: () => {
        if (isMountedRef.current) setIsSpeakingAi(false);
      },
      onError: () => {
        if (isMountedRef.current) setIsSpeakingAi(false);
      }
    });
  };

  // Cancel ongoing AI request
  const handleCancelDoubt = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  };

  // Send a doubt or follow-up
  const handleSendDoubt = async (queryText?: string) => {
    const textToSend = (queryText || inputQuery).trim();
    if (!textToSend || isLoading) return;

    // Abort previous request if in-flight
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Stop any listening session and stop AI speech
    stopListeningSession();
    stopSpeaking();
    setIsSpeakingAi(false);

    const userMessage: DoubtSolveMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setProvisionalTranscript('');
    setIsLoading(true);
    setSpeechError(null);

    // Format history for context memory (last 6 turns)
    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
      content: m.text
    }));

    try {
      const response: DoubtSolveResponse = await fetchDoubtSolution(
        {
          history: historyPayload,
          userQuery: textToSend,
          topicContext: activeTopic
        },
        controller.signal
      );

      if (controller.signal.aborted || !isMountedRef.current) return;

      const aiMessage: DoubtSolveMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.textResponse,
        spokenSummary: response.spokenSummary,
        codeSnippet: response.codeSnippet,
        analogy: response.analogy,
        suggestedFollowUps: response.suggestedFollowUps,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: response.source
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Speak the concise summary aloud asynchronously without blocking
      if (!isAudioMuted && hasSpeechSynth) {
        window.setTimeout(() => {
          if (isMountedRef.current) {
            handleSpeakAiResponse(response.spokenSummary || response.textResponse.slice(0, 180));
          }
        }, 80);
      }
    } catch (err: any) {
      if (err.name === 'AbortError' || controller.signal.aborted) {
        console.info('[Doubt Solver] User cancelled or request was superseded.');
        return;
      }
      console.error('Failed to solve doubt:', err);

      const isRateLimit = err?.message?.includes('Rate limit') || err?.message?.includes('429');
      const friendlyMessage = isRateLimit
        ? 'Gemini quota is currently under high load. Please click "Retry Question" in a moment.'
        : err?.message || 'Connection to the AI coach timed out. You can retry your question below.';

      const errorMessage: DoubtSolveMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: friendlyMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: ['Explain it more simply', 'Try a different topic'],
        isError: true,
        canRetry: true,
        retryQuery: textToSend
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippetId(id);
    setTimeout(() => setCopiedSnippetId(null), 2000);
  };

  const handleResetConversation = () => {
    stopSpeaking();
    stopListeningSession();
    setIsSpeakingAi(false);
    sessionIdRef.current = `doubt-${Date.now()}`;
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'ai',
        text: `Starting a fresh tutoring session! What topic or doubt would you like to explore?`,
        spokenSummary: 'Starting a fresh tutoring session. What placement concept would you like to explore?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: [
          'Explain Python Decorators',
          'ACID properties in DBMS',
          'Difference between Process & Thread',
          'QuickSort vs MergeSort tradeoffs'
        ],
        source: 'gemini_ai'
      }
    ]);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* 1. Header Bar: Coach Persona, Topic Context, Controls */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            {isSpeakingAi && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 animate-ping" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                Placement Tutor
              </span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                Voice Doubt Solver
              </span>
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Interactive Placement Coach</span>
              {isSpeakingAi && (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-pulse">
                  <Volume2 className="w-3.5 h-3.5" />
                  Speaking...
                </span>
              )}
            </h2>
          </div>
        </div>

        {/* Audio and session controls */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          {/* Mute/Unmute Audio */}
          <button
            type="button"
            onClick={() => {
              if (!isAudioMuted) {
                stopSpeaking();
                setIsSpeakingAi(false);
              }
              setIsAudioMuted(!isAudioMuted);
            }}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title={isAudioMuted ? 'Unmute Coach Audio' : 'Mute Coach Audio'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
          </button>

          {/* Stop Speaking button if active */}
          {isSpeakingAi && (
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setIsSpeakingAi(false);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Stop Voice</span>
            </button>
          )}

          {/* Reset session */}
          <button
            type="button"
            onClick={handleResetConversation}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title="Start new conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Return to setup */}
          <button
            type="button"
            onClick={onBackToMenu}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Modes</span>
          </button>
        </div>

      </div>

      {/* 2. Fast-Start Starter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-500" />
          Quick Topics:
        </span>
        {STARTER_PROMPTS.map((sp) => (
          <button
            key={sp.label}
            type="button"
            onClick={() => {
              setActiveTopic(sp.topic);
              handleSendDoubt(sp.prompt);
            }}
            className="px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-500 dark:hover:border-purple-500 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 shrink-0 transition-all cursor-pointer shadow-2xs"
          >
            {sp.label}
          </button>
        ))}
      </div>

      {/* 3. Conversational Message Studio */}
      <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 min-h-[420px] max-h-[600px] overflow-y-auto">
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 sm:gap-4 ${isAi ? 'items-start' : 'items-start flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-2xl shrink-0 flex items-center justify-center text-white shadow-xs ${
                  isAi
                    ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                    : 'bg-blue-600'
                }`}
              >
                {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Content Bubble */}
              <div
                className={`space-y-3 max-w-[85%] sm:max-w-[78%] ${
                  isAi
                    ? 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 rounded-3xl rounded-tl-sm text-slate-900 dark:text-white shadow-2xs'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 sm:p-5 rounded-3xl rounded-tr-sm shadow-xs'
                }`}
              >
                {/* Header row inside bubble */}
                <div className="flex items-center justify-between gap-3 text-[11px] pb-1 border-b border-black/5 dark:border-white/5">
                  <span className={`font-bold ${isAi ? 'text-purple-700 dark:text-purple-300' : 'text-blue-100'}`}>
                    {isAi ? 'Coach PlaceMentor' : candidateName}
                  </span>
                  <div className="flex items-center gap-2 opacity-80">
                    <span>{msg.timestamp}</span>
                    {isAi && msg.source === 'gemini_ai' && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-semibold flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" />
                        Gemini AI
                      </span>
                    )}
                  </div>
                </div>

                {/* Text Body */}
                <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-normal">
                  {msg.text}
                </div>

                {/* Real-World Analogy Highlight Box */}
                {msg.analogy && (
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">Real-World Analogy: </strong>
                      <span>{msg.analogy}</span>
                    </div>
                  </div>
                )}

                {/* Code Snippet Card */}
                {msg.codeSnippet && (
                  <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 text-slate-100 text-xs">
                    <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-blue-400" />
                        Code Example
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(msg.codeSnippet!, msg.id)}
                        className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        {copiedSnippetId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-3.5 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
                      <code>{msg.codeSnippet}</code>
                    </pre>
                  </div>
                )}

                {/* Error retry button if failed */}
                {isAi && msg.isError && msg.canRetry && msg.retryQuery && (
                  <div className="pt-2 border-t border-rose-200 dark:border-rose-900/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleSendDoubt(msg.retryQuery)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry Question</span>
                    </button>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Response timed out or service busy
                    </span>
                  </div>
                )}

                {/* Audio Replay & Follow-Up Suggestions for AI messages */}
                {isAi && !msg.isError && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleSpeakAiResponse(msg.spokenSummary || msg.text.slice(0, 180))}
                        className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                        title="Listen to this explanation"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Replay Voice</span>
                      </button>
                    </div>

                    {/* Interactive Follow-Up Chips */}
                    {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.suggestedFollowUps.map((chip, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendDoubt(chip)}
                            className="px-2.5 py-1 rounded-xl text-[11px] font-medium bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900/80 transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                          >
                            <span>{chip}</span>
                            <ChevronRight className="w-3 h-3 opacity-60" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>
          );
        })}

        {/* Loading Indicator with Cancel button */}
        {isLoading && (
          <div className="flex gap-3 items-start animate-fade-in">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-3xl rounded-tl-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-4 flex-1">
              <div className="flex items-center gap-2.5">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="font-medium">Coach is analyzing and structuring concise response...</span>
              </div>
              <button
                type="button"
                onClick={handleCancelDoubt}
                className="px-2.5 py-1 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                title="Cancel request"
              >
                <X className="w-3 h-3" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* 4. Speech & Input Studio */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        
        {/* Status notice when listening or error */}
        {isListening && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            <span className="font-bold">Listening to your question... Speak clearly into your microphone.</span>
          </div>
        )}

        {/* Provisional Live Words Preview */}
        {isListening && provisionalTranscript && (
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs italic text-slate-500 dark:text-slate-400">
            "{provisionalTranscript}..."
          </div>
        )}

        {/* Speech Recognition Iframe Error Notice */}
        {speechError && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{speechError}</span>
            </div>
            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="p-1 text-amber-700 dark:text-amber-400 hover:text-amber-900 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Text Input & Voice Controls */}
        <div className="flex items-end gap-2">
          
          <div className="relative flex-1">
            <textarea
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendDoubt();
                }
              }}
              rows={2}
              placeholder={
                isListening
                  ? 'Listening... Speak your placement doubt, or start typing directly...'
                  : speechRecBlocked
                  ? 'Type any question here (e.g., "Explain Python decorators", "ACID in DBMS", "STAR format for HR")...'
                  : 'Speak or type any technical or placement question... Press Enter to send'
              }
              className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-hidden focus:ring-2 leading-relaxed transition-all ${
                isListening
                  ? 'border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 focus:ring-rose-500'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-purple-500'
              }`}
            />
          </div>

          {/* Voice Mic Button */}
          {speechRecBlocked ? (
            <button
              type="button"
              onClick={() => {
                setSpeechRecBlocked(false);
                setSpeechRecognitionBlocked(false);
                startListeningSession();
              }}
              className="p-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
              title="Speech recognition restricted in iframe preview. Click to retry or use typed answers."
            >
              <MicOff className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleListening}
              className={`p-3.5 rounded-2xl text-white transition-all cursor-pointer shadow-sm ${
                isListening
                  ? 'bg-rose-600 hover:bg-rose-700 animate-pulse ring-4 ring-rose-500/20'
                  : 'bg-purple-600 hover:bg-purple-700'
              }`}
              title={isListening ? 'Stop Speaking' : 'Start Speaking your doubt'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}

          {/* Send Button */}
          <button
            type="button"
            onClick={() => handleSendDoubt()}
            disabled={!inputQuery.trim() || isLoading}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-md shadow-purple-600/20 transition-all cursor-pointer disabled:opacity-40"
            title="Send Question"
          >
            <Send className="w-5 h-5" />
          </button>

        </div>

        {/* Quick follow-up chip helpers */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold">Quick asks:</span>
            <button
              type="button"
              onClick={() => handleSendDoubt('Can you explain it more simply?')}
              className="hover:text-purple-600 dark:hover:text-purple-400 underline cursor-pointer"
            >
              "Explain simply"
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSendDoubt('Give me a real-world example.')}
              className="hover:text-purple-600 dark:hover:text-purple-400 underline cursor-pointer"
            >
              "Real example"
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSendDoubt('Ask me a practice question on this to check my understanding.')}
              className="hover:text-purple-600 dark:hover:text-purple-400 underline cursor-pointer"
            >
              "Quiz me"
            </button>
          </div>
          <span className="hidden sm:inline">Press Shift + Enter for new line</span>
        </div>

      </div>

    </div>
  );
};
