import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Send,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  X,
  ArrowRight,
  Award,
  Check,
  Info
} from 'lucide-react';
import {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  InterviewerState,
  ConversationalTurnEvaluation,
  MockInterviewMessage
} from '../../types/voiceInterview';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakQuestion,
  stopSpeaking,
  isEnvironmentIframe,
  parseSpeechRecognitionError,
  checkMicrophonePermissionWithoutPrompt,
  getCachedMicrophoneStatus,
  safeStopSpeechRecognizer,
  isSpeechRecognitionBlocked,
  setSpeechRecognitionBlocked,
  fetchTurnEvaluation
} from '../../services/voiceInterviewService';

interface VoiceInterviewRoomProps {
  config: InterviewSetupConfig;
  questions: InterviewQuestion[];
  candidateName?: string;
  onComplete: (answers: CandidateAnswer[], totalDurationSeconds: number) => void;
  onExit: () => void;
}

export const VoiceInterviewRoom: React.FC<VoiceInterviewRoomProps> = ({
  config,
  questions,
  candidateName = 'Candidate',
  onComplete,
  onExit
}) => {
  // Ensure we have 5 questions
  const interviewQuestions = questions.slice(0, 5);

  // 1. Session Progression State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<CandidateAnswer[]>([]);
  const [activeInputText, setActiveInputText] = useState('');
  const [provisionalTranscript, setProvisionalTranscript] = useState('');
  const [interviewerState, setInterviewerState] = useState<InterviewerState>('idle');
  const [isAwaitingNextQuestion, setIsAwaitingNextQuestion] = useState(false);

  // 2. Conversation Message Transcript
  const [conversationMessages, setConversationMessages] = useState<MockInterviewMessage[]>([]);

  // 3. Timers
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [questionElapsedTime, setQuestionElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // 4. Audio & Speech Settings
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingAi, setIsSpeakingAi] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [speechRecBlocked, setSpeechRecBlocked] = useState<boolean>(() => isSpeechRecognitionBlocked());
  const [showIntent, setShowIntent] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isSubmittingTurn, setIsSubmittingTurn] = useState(false);

  // 5. Follow-Up tracking
  const [isFollowUpActive, setIsFollowUpActive] = useState(false);
  const [activeFollowUpQuestion, setActiveFollowUpQuestion] = useState<InterviewQuestion | null>(null);

  // 6. Speech Recognizer & Hardware Refs
  const recognizerRef = useRef<any>(null);
  const isStartingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [micHardwareGranted, setMicHardwareGranted] = useState(() => getCachedMicrophoneStatus() === 'granted');

  const hasSpeechRec = isSpeechRecognitionSupported();
  const hasSpeechSynth = isSpeechSynthesisSupported();
  const inIframe = isEnvironmentIframe();

  const currentPrimaryQ = interviewQuestions[currentQuestionIndex] || interviewQuestions[0];
  const activeQ = isFollowUpActive && activeFollowUpQuestion ? activeFollowUpQuestion : currentPrimaryQ;

  // Auto-scroll chat
  useEffect(() => {
    chatScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages, provisionalTranscript, isSubmittingTurn]);

  // Check hardware and initialize first question on mount
  useEffect(() => {
    isMountedRef.current = true;
    const cached = getCachedMicrophoneStatus();
    if (cached === 'granted') {
      setMicHardwareGranted(true);
    } else {
      checkMicrophonePermissionWithoutPrompt().then((status) => {
        if (isMountedRef.current) {
          setMicHardwareGranted(status === 'granted');
        }
      });
    }

    if (isSpeechRecognitionBlocked()) {
      setSpeechRecBlocked(true);
    }

    // Initialize the conversation with a greeting and Question 1
    if (interviewQuestions.length > 0) {
      const q1 = interviewQuestions[0];
      const greetingText = `Hello ${candidateName}! Welcome to your ${config.interviewType.toUpperCase()} mock interview for the role of ${config.targetRole} at ${config.targetCompany}. We will go through exactly 5 targeted questions. Take your time, speak or type naturally, and I will give you immediate feedback after each answer.`;
      const q1Text = `Question 1 of 5: "${q1.questionText}"`;

      const initialMsgs: MockInterviewMessage[] = [
        {
          id: `greet-${Date.now()}`,
          sender: 'ai',
          text: greetingText,
          spokenAudioText: greetingText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isGreeting: true
        },
        {
          id: `q-msg-${q1.id}`,
          sender: 'ai',
          text: q1Text,
          spokenAudioText: q1.questionText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          questionNumber: 1,
          isPrimaryQuestion: true
        }
      ];

      setConversationMessages(initialMsgs);

      // Speak greeting and question 1 aloud if unmuted
      if (!isAudioMuted && hasSpeechSynth) {
        setInterviewerState('speaking');
        setIsSpeakingAi(true);
        speakQuestion(`${greetingText} Here is Question 1: ${q1.questionText}`, {
          onEnd: () => {
            if (isMountedRef.current) {
              setInterviewerState('idle');
              setIsSpeakingAi(false);
            }
          },
          onError: () => {
            if (isMountedRef.current) {
              setInterviewerState('idle');
              setIsSpeakingAi(false);
            }
          }
        });
      }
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

  // 1. Session Timer
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setTotalElapsedTime((prev) => prev + 1);
      setQuestionElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Cleanly terminate active speech recognition session
  const stopListeningSession = () => {
    isStartingRef.current = false;
    if (recognizerRef.current) {
      safeStopSpeechRecognizer(recognizerRef.current);
      recognizerRef.current = null;
    }
    if (isMountedRef.current) {
      setIsListening(false);
      setProvisionalTranscript('');
      setInterviewerState((prev) => (prev === 'listening' ? 'idle' : prev));
    }
  };

  // Start speech recognition with progressive transcript display
  const startListeningSession = () => {
    if (!hasSpeechRec) {
      setSpeechError('Speech recognition is not supported in this browser. You can type your answers directly below.');
      return;
    }

    if (speechRecBlocked) {
      setSpeechError(
        'Browser speech-to-text recognition is restricted inside preview iframes by browser security policies. You can type your answers directly in the box below; interviewer spoken questions remain fully active.'
      );
      return;
    }

    if (isStartingRef.current || isListening) {
      return;
    }

    stopSpeaking(); // stop audio readout before listening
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
        setInterviewerState('listening');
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
          setActiveInputText((prev) => {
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
        setInterviewerState('idle');

        if (errType === 'not-allowed') {
          setSpeechRecognitionBlocked(true);
          setSpeechRecBlocked(true);
          console.info('[Mock Interview] Speech recognition restricted (not-allowed) in preview iframe. Typed answers active.');
          const parsed = parseSpeechRecognitionError('not-allowed', micHardwareGranted);
          setSpeechError(parsed.userMessage);
          return;
        }

        console.warn('[Mock Interview] Speech recognition error event:', errType);
        const parsed = parseSpeechRecognitionError(errType, micHardwareGranted);
        setSpeechError(parsed.userMessage);
      };

      recognizer.onend = () => {
        isStartingRef.current = false;
        if (!isMountedRef.current) return;
        setIsListening(false);
        setProvisionalTranscript('');
        setInterviewerState((prev) => (prev === 'listening' ? 'idle' : prev));
        recognizerRef.current = null;
      };

      recognizerRef.current = recognizer;
      recognizer.start();
    } catch (err: any) {
      isStartingRef.current = false;
      setIsListening(false);
      setInterviewerState('idle');
      console.warn('[Mock Interview] Failed to start SpeechRecognition:', err);

      if (inIframe) {
        setSpeechRecognitionBlocked(true);
        setSpeechRecBlocked(true);
        setSpeechError(
          'Browser speech-to-text recognition is restricted inside preview iframes by browser security policies. You can type your answers directly in the box below; interviewer spoken questions remain fully active.'
        );
      } else {
        setSpeechError('Could not start speech recognition. You can type your answer directly in the box below.');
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

  // Replay voice for any speech
  const handlePlayVoice = (text: string) => {
    if (!text || isAudioMuted || !hasSpeechSynth) return;
    stopSpeaking();
    setIsSpeakingAi(true);
    setInterviewerState('speaking');

    speakQuestion(text, {
      onEnd: () => {
        if (isMountedRef.current) {
          setIsSpeakingAi(false);
          setInterviewerState('idle');
        }
      },
      onError: () => {
        if (isMountedRef.current) {
          setIsSpeakingAi(false);
          setInterviewerState('idle');
        }
      }
    });
  };

  // Toggle Pause
  const handleTogglePause = () => {
    if (!isPaused) {
      stopSpeaking();
      setIsSpeakingAi(false);
      stopListeningSession();
      setIsPaused(true);
      setInterviewerState('paused');
    } else {
      setIsPaused(false);
      setInterviewerState('idle');
    }
  };

  // Submit current answer and evaluate immediately
  const handleSubmitAnswer = async () => {
    const finalAnswer = activeInputText.trim();
    if (!finalAnswer || isSubmittingTurn) return;

    stopListeningSession();
    stopSpeaking();
    setIsSpeakingAi(false);

    setIsSubmittingTurn(true);
    setInterviewerState('evaluating');

    // 1. Record candidate answer in session answers
    const candidateAnswerRecord: CandidateAnswer = {
      questionId: activeQ.id,
      transcript: finalAnswer,
      inputMethod: finalAnswer.length > 25 && !speechRecBlocked ? 'speech' : 'typed',
      timeSpentSeconds: questionElapsedTime,
      submittedAt: new Date().toISOString()
    };

    const updatedAnswers = [...answers, candidateAnswerRecord];
    setAnswers(updatedAnswers);

    // 2. Add Candidate Message to transcript
    const userMessage: MockInterviewMessage = {
      id: `ans-${Date.now()}`,
      sender: 'candidate',
      text: finalAnswer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      questionNumber: currentQuestionIndex + 1
    };

    setConversationMessages((prev) => [...prev, userMessage]);
    setActiveInputText('');
    setProvisionalTranscript('');

    // 3. Evaluate this turn with AI
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const evaluation: ConversationalTurnEvaluation = await fetchTurnEvaluation(
        {
          question: activeQ,
          candidateAnswer: finalAnswer,
          config,
          questionIndex: currentQuestionIndex + 1,
          isFollowUp: isFollowUpActive
        },
        controller.signal
      );

      if (controller.signal.aborted || !isMountedRef.current) return;

      // 4. Add AI Feedback message to transcript
      const feedbackMessageText = `${evaluation.conversationalFeedback}\n\n**Conceptual Overview:** ${evaluation.conciseExplanation}\n\n💡 **Improvement Tip:** ${evaluation.improvementTip}`;

      const aiFeedbackMsg: MockInterviewMessage = {
        id: `eval-${Date.now()}`,
        sender: 'ai',
        text: feedbackMessageText,
        spokenAudioText: evaluation.conversationalFeedback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        questionNumber: currentQuestionIndex + 1,
        evaluation
      };

      setConversationMessages((prev) => [...prev, aiFeedbackMsg]);

      // Speak conversational reaction aloud asynchronously
      if (!isAudioMuted && hasSpeechSynth) {
        window.setTimeout(() => {
          if (isMountedRef.current) {
            handlePlayVoice(evaluation.conversationalFeedback);
          }
        }, 80);
      }

      // Check if there is an interesting follow-up probe and we haven't followed up on this question yet
      if (!isFollowUpActive && evaluation.suggestedFollowUp && currentQuestionIndex < 4) {
        const followUpQ: InterviewQuestion = {
          id: `followup-${activeQ.id}`,
          questionNumber: currentQuestionIndex + 1,
          category: 'Follow-Up Probe',
          questionText: evaluation.suggestedFollowUp,
          intentWhyAsked: 'Probing deeper into technical choices made in your response.',
          evaluationCriteria: activeQ.evaluationCriteria,
          suggestedStructure: 'Clarify rationale -> Explain tradeoffs',
          isFollowUp: true,
          parentQuestionId: activeQ.id,
          source: 'gemini_ai'
        };

        setIsFollowUpActive(true);
        setActiveFollowUpQuestion(followUpQ);

        // Add follow-up question message
        setTimeout(() => {
          if (!isMountedRef.current) return;
          const followUpMsg: MockInterviewMessage = {
            id: `q-followup-${Date.now()}`,
            sender: 'ai',
            text: `Follow-Up Probe on Question ${currentQuestionIndex + 1}: "${evaluation.suggestedFollowUp}"`,
            spokenAudioText: evaluation.suggestedFollowUp,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            questionNumber: currentQuestionIndex + 1,
            isFollowUp: true
          };
          setConversationMessages((prev) => [...prev, followUpMsg]);
          if (!isAudioMuted && hasSpeechSynth) {
            handlePlayVoice(`Quick follow-up: ${evaluation.suggestedFollowUp}`);
          }
        }, 1200);

      } else {
        // Ready to proceed to next primary question or complete
        setIsFollowUpActive(false);
        setActiveFollowUpQuestion(null);
        setIsAwaitingNextQuestion(true);
      }

    } catch (err: any) {
      if (err.name === 'AbortError' || controller.signal.aborted) {
        console.info('[Mock Interview] User cancelled evaluation.');
        return;
      }
      console.error('Turn evaluation failed:', err);
      setIsAwaitingNextQuestion(true);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (isMountedRef.current) {
        setIsSubmittingTurn(false);
        setInterviewerState('idle');
      }
    }
  };

  const handleCancelTurnEvaluation = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsSubmittingTurn(false);
    setInterviewerState('idle');
    setIsAwaitingNextQuestion(true);
  };

  // Advance to next primary question (Question 2 to 5) or finish round
  const handleProceedToNextQuestion = () => {
    stopSpeaking();
    stopListeningSession();
    setIsSpeakingAi(false);
    setIsAwaitingNextQuestion(false);
    setIsFollowUpActive(false);
    setActiveFollowUpQuestion(null);
    setActiveInputText('');
    setProvisionalTranscript('');
    setQuestionElapsedTime(0);

    const nextIndex = currentQuestionIndex + 1;

    if (nextIndex < interviewQuestions.length) {
      setCurrentQuestionIndex(nextIndex);
      const nextQ = interviewQuestions[nextIndex];

      const qMsg: MockInterviewMessage = {
        id: `q-msg-${nextQ.id}`,
        sender: 'ai',
        text: `Question ${nextIndex + 1} of 5: "${nextQ.questionText}"`,
        spokenAudioText: nextQ.questionText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        questionNumber: nextIndex + 1,
        isPrimaryQuestion: true
      };

      setConversationMessages((prev) => [...prev, qMsg]);

      // Speak next question
      if (!isAudioMuted && hasSpeechSynth) {
        handlePlayVoice(`Question ${nextIndex + 1} of 5: ${nextQ.questionText}`);
      }
    } else {
      // Completed all 5 questions!
      setInterviewerState('completed');
      onComplete(answers, totalElapsedTime);
    }
  };

  // Skip Question
  const handleSkipQuestion = () => {
    stopListeningSession();
    stopSpeaking();
    setIsSpeakingAi(false);

    const candidateAnswerRecord: CandidateAnswer = {
      questionId: activeQ.id,
      transcript: '[Question Skipped by Candidate]',
      inputMethod: 'typed',
      timeSpentSeconds: questionElapsedTime,
      submittedAt: new Date().toISOString()
    };

    const updatedAnswers = [...answers, candidateAnswerRecord];
    setAnswers(updatedAnswers);

    const skipMsg: MockInterviewMessage = {
      id: `skip-${Date.now()}`,
      sender: 'candidate',
      text: '[Question Skipped]',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      questionNumber: currentQuestionIndex + 1
    };

    setConversationMessages((prev) => [...prev, skipMsg]);

    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < interviewQuestions.length) {
      setCurrentQuestionIndex(nextIndex);
      setIsFollowUpActive(false);
      setActiveFollowUpQuestion(null);
      setIsAwaitingNextQuestion(false);
      setActiveInputText('');
      setProvisionalTranscript('');
      setQuestionElapsedTime(0);

      const nextQ = interviewQuestions[nextIndex];
      const qMsg: MockInterviewMessage = {
        id: `q-msg-${nextQ.id}`,
        sender: 'ai',
        text: `Question ${nextIndex + 1} of 5: "${nextQ.questionText}"`,
        spokenAudioText: nextQ.questionText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        questionNumber: nextIndex + 1,
        isPrimaryQuestion: true
      };

      setConversationMessages((prev) => [...prev, qMsg]);
      if (!isAudioMuted && hasSpeechSynth) {
        handlePlayVoice(`Moving to Question ${nextIndex + 1} of 5: ${nextQ.questionText}`);
      }
    } else {
      setInterviewerState('completed');
      onComplete(updatedAnswers, totalElapsedTime);
    }
  };

  // Format seconds to mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const wordCount = activeInputText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* 1. Header Bar: Progress (Question X of 5), Timer, State */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-blue-600 text-white shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                {config.targetCompany} • {config.targetRole}
              </span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {config.interviewType} Round
              </span>
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Question {currentQuestionIndex + 1} of 5</span>
              {isFollowUpActive && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Follow-up Probe
                </span>
              )}
            </h2>
          </div>
        </div>

        {/* Timers & Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          {/* Elapsed Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-semibold">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Time: {formatTime(totalElapsedTime)}</span>
          </div>

          {/* Pause / Resume */}
          <button
            type="button"
            onClick={handleTogglePause}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title={isPaused ? 'Resume interview' : 'Pause interview'}
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-600" /> : <Pause className="w-4 h-4" />}
          </button>

          {/* Audio Mute / Unmute */}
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
            title={isAudioMuted ? 'Unmute interviewer voice' : 'Mute interviewer voice'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
          </button>

          {/* Stop Voice button if currently speaking */}
          {isSpeakingAi && (
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setIsSpeakingAi(false);
                setInterviewerState('idle');
              }}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 text-xs font-semibold cursor-pointer"
            >
              Stop Voice
            </button>
          )}

          {/* End Interview Early */}
          <button
            type="button"
            onClick={() => setShowEndModal(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer"
          >
            End Early
          </button>
        </div>
      </div>

      {/* 2. 5-Question Step Progression Indicators */}
      <div className="flex items-center justify-between gap-2 px-2">
        {[0, 1, 2, 3, 4].map((idx) => {
          const isDone = idx < currentQuestionIndex;
          const isCurrent = idx === currentQuestionIndex;
          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
              <div
                className={`w-full h-2 rounded-full transition-all duration-300 ${
                  isDone
                    ? 'bg-emerald-500'
                    : isCurrent
                    ? 'bg-blue-600 ring-2 ring-blue-500/20'
                    : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
              <span className={`text-[10px] font-bold ${isCurrent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>
                Q{idx + 1}
              </span>
            </div>
          );
        })}
      </div>

      {/* 3. Conversational Message Transcript Area */}
      <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 min-h-[380px] max-h-[580px] overflow-y-auto">
        {conversationMessages.map((msg) => {
          const isAi = msg.sender === 'ai';
          const evalData = msg.evaluation;

          return (
            <div
              key={msg.id}
              className={`flex gap-3 sm:gap-4 ${isAi ? 'items-start' : 'items-start flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-2xl shrink-0 flex items-center justify-center text-white shadow-xs ${
                  isAi ? 'bg-gradient-to-tr from-blue-600 to-indigo-600' : 'bg-slate-700 dark:bg-slate-600'
                }`}
              >
                {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`space-y-3 max-w-[88%] sm:max-w-[80%] ${
                  isAi
                    ? 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 rounded-3xl rounded-tl-sm text-slate-900 dark:text-white shadow-2xs'
                    : 'bg-blue-600 text-white p-4 sm:p-5 rounded-3xl rounded-tr-sm shadow-xs'
                }`}
              >
                {/* Header row */}
                <div className="flex items-center justify-between gap-3 text-[11px] pb-1 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${isAi ? 'text-blue-700 dark:text-blue-300' : 'text-blue-100'}`}>
                      {isAi ? 'AI Interviewer' : candidateName}
                    </span>
                    {msg.questionNumber && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-black/5 dark:bg-white/10 opacity-80">
                        {msg.isFollowUp ? `Follow-up ${msg.questionNumber}` : `Q${msg.questionNumber} of 5`}
                      </span>
                    )}
                  </div>
                  <span className="opacity-75">{msg.timestamp}</span>
                </div>

                {/* If this is an Evaluation Message, render evaluation card */}
                {evalData && (
                  <div className="space-y-3">
                    {/* Judgment Badge & Score */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          evalData.judgment === 'correct'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : evalData.judgment === 'partially_correct'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                            : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                        }`}
                      >
                        {evalData.judgment === 'correct' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        {evalData.judgment === 'partially_correct' && <Sparkles className="w-3.5 h-3.5 text-amber-600" />}
                        {evalData.judgment === 'incorrect' && <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
                        <span>
                          {evalData.judgment === 'correct'
                            ? 'Correct & Well Explained'
                            : evalData.judgment === 'partially_correct'
                            ? 'Partially Correct'
                            : 'Needs Improvement'}
                        </span>
                      </span>

                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                        Score: {evalData.score}/100
                      </span>
                    </div>

                    {/* Spoken conversational feedback */}
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                      "{evalData.conversationalFeedback}"
                    </p>

                    {/* Conceptual explanation */}
                    <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
                      <strong className="text-blue-600 dark:text-blue-400 font-bold block">
                        Correct Concept & Framework:
                      </strong>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {evalData.conciseExplanation}
                      </p>
                    </div>

                    {/* Improvement Tip */}
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Interview Delivery Tip: </strong>
                        <span>{evalData.improvementTip}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Standard Message Text */}
                {!evalData && (
                  <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-normal">
                    {msg.text}
                  </div>
                )}

                {/* Spoken Audio Replay Control for AI message */}
                {isAi && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handlePlayVoice(msg.spokenAudioText || msg.text)}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                      title="Listen to this question/feedback again"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Replay Voice</span>
                    </button>
                    {msg.isPrimaryQuestion && (
                      <span className="text-[10px] text-slate-400">
                        Spoken automatically
                      </span>
                    )}
                  </div>
                )}

              </div>
            </div>
          );
        })}

        {/* Loading / Evaluating state */}
        {isSubmittingTurn && (
          <div className="flex gap-3 items-start animate-fade-in">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-3xl rounded-tl-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-4 flex-1">
              <div className="flex items-center gap-2.5">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="font-medium">Evaluating your answer against {activeQ.category} criteria...</span>
              </div>
              <button
                type="button"
                onClick={handleCancelTurnEvaluation}
                className="px-2.5 py-1 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                title="Cancel evaluation and proceed"
              >
                <X className="w-3 h-3" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        )}

        {/* Proceed to Next Question Prompt Banner when evaluated */}
        {isAwaitingNextQuestion && !isSubmittingTurn && (
          <div className="p-4 rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-900 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm animate-fade-in">
            <div className="flex items-center gap-2 text-xs text-blue-900 dark:text-blue-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Feedback recorded for Question {currentQuestionIndex + 1} of 5. Ready for Question {currentQuestionIndex + 2} of 5?
              </span>
            </div>

            <button
              type="button"
              onClick={handleProceedToNextQuestion}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
            >
              <span>
                {currentQuestionIndex + 1 < 5 ? `Ask Question ${currentQuestionIndex + 2} of 5` : 'Complete & View Report'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div ref={chatScrollRef} />
      </div>

      {/* 4. Candidate Response Studio: Voice, Progressive Transcript, Typed Fallback */}
      {!isAwaitingNextQuestion && (
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                <User className="w-3.5 h-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Your Answer to Question {currentQuestionIndex + 1}</span>
                  {isListening && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" />
                      Listening... Speak now
                    </span>
                  )}
                </h3>
              </div>
            </div>

            {/* Word Count Gauge */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400">
                {wordCount} words
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                wordCount >= 50
                  ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  : wordCount >= 20
                  ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                {wordCount >= 50 ? 'Comprehensive' : wordCount >= 20 ? 'Developing' : 'Brief'}
              </span>
            </div>
          </div>

          {/* Speech Error Warning Banner */}
          {speechError && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{speechError}</span>
              </div>
              <button
                type="button"
                onClick={() => setSpeechError(null)}
                className="p-0.5 text-amber-700 hover:text-amber-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Live Provisional Transcript Banner */}
          {isListening && provisionalTranscript && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs italic text-slate-500 dark:text-slate-400">
              "{provisionalTranscript}..."
            </div>
          )}

          {/* Transcript / Typed Answer Area */}
          <div className="relative">
            <textarea
              value={activeInputText}
              onChange={(e) => setActiveInputText(e.target.value)}
              rows={4}
              placeholder={
                isListening
                  ? 'Listening... Speak your answer now. When finished, click "Stop Speaking" or "Submit Answer"...'
                  : speechRecBlocked
                  ? 'Type your answer here directly. Spoken questions from the interviewer are active above.'
                  : 'Click "Start Speaking" to answer aloud, or type your response here directly...'
              }
              className={`w-full p-4 rounded-2xl border text-sm focus:outline-hidden focus:ring-2 leading-relaxed transition-all ${
                isListening
                  ? 'border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 focus:ring-rose-500'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-blue-500'
              }`}
            />
          </div>

          {/* Primary Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            
            {/* Left: Speech Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              {speechRecBlocked ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
                    title="Speech recognition is restricted in preview iframes. Spoken questions and typed answers are active."
                  >
                    <MicOff className="w-3.5 h-3.5 text-slate-400" />
                    <span>Voice Input Blocked in Preview (Type Below)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSpeechRecBlocked(false);
                      setSpeechRecognitionBlocked(false);
                      startListeningSession();
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors cursor-pointer"
                  >
                    Retry Voice
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isListening
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 animate-pulse'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>Stop Speaking</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Start Speaking</span>
                    </>
                  )}
                </button>
              )}

              {activeInputText.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveInputText('')}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Right: Skip and Submit Actions */}
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={handleSkipQuestion}
                disabled={isSubmittingTurn}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <SkipForward className="w-4 h-4" />
                <span>Skip</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={!activeInputText.trim() || isSubmittingTurn}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmittingTurn ? (
                  <span>Evaluating...</span>
                ) : (
                  <>
                    <span>Submit Answer</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </div>

        </div>
      )}

      {/* 5. End Session Early Confirmation Modal */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                End Interview Early?
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              You have completed {answers.length} of 5 questions. Ending now will generate an evaluation report based on your answered questions.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Resume Interview
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowEndModal(false);
                  stopSpeaking();
                  stopListeningSession();
                  onComplete(answers, totalElapsedTime);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                End & View Report
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
