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
  Terminal,
  FileText,
  Info
} from 'lucide-react';
import {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  InterviewerState
} from '../../types/voiceInterview';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakQuestion,
  stopSpeaking,
  fetchFollowUpQuestion,
  isEnvironmentIframe,
  parseSpeechRecognitionError,
  checkMicrophonePermissionWithoutPrompt,
  getCachedMicrophoneStatus,
  safeStopSpeechRecognizer,
  isSpeechRecognitionBlocked,
  setSpeechRecognitionBlocked
} from '../../services/voiceInterviewService';

interface VoiceInterviewRoomProps {
  config: InterviewSetupConfig;
  questions: InterviewQuestion[];
  onComplete: (answers: CandidateAnswer[], totalDurationSeconds: number) => void;
  onExit: () => void;
}

export const VoiceInterviewRoom: React.FC<VoiceInterviewRoomProps> = ({
  config,
  questions,
  onComplete,
  onExit
}) => {
  // Session progression state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<InterviewQuestion>(questions[0]);
  const [answers, setAnswers] = useState<CandidateAnswer[]>([]);
  const [transcript, setTranscript] = useState('');
  const [interviewerState, setInterviewerState] = useState<InterviewerState>('idle');

  // Timers
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [questionElapsedTime, setQuestionElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Audio & Speech Settings
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [speechRecBlocked, setSpeechRecBlocked] = useState<boolean>(() => isSpeechRecognitionBlocked());
  const [showIntent, setShowIntent] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dynamic Follow-Up tracking
  const [isFollowUpActive, setIsFollowUpActive] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState<InterviewQuestion | null>(null);

  // Speech Recognizer & Hardware Refs
  const recognizerRef = useRef<any>(null);
  const isStartingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  const [micHardwareGranted, setMicHardwareGranted] = useState(() => getCachedMicrophoneStatus() === 'granted');

  const hasSpeechRec = isSpeechRecognitionSupported();
  const hasSpeechSynth = isSpeechSynthesisSupported();
  const inIframe = isEnvironmentIframe();

  // Active question reference
  const currentQ = isFollowUpActive && followUpQuestion ? followUpQuestion : questions[currentQuestionIndex];

  // Check microphone hardware permission non-intrusively on mount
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

    return () => {
      isMountedRef.current = false;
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

  // 2. Play question audio when question changes
  useEffect(() => {
    if (!currentQ) return;

    setTranscript('');
    setQuestionElapsedTime(0);
    setShowIntent(false);
    setSpeechError(null);
    stopListeningSession();

    if (!isAudioMuted && hasSpeechSynth) {
      setInterviewerState('speaking');
      speakQuestion(currentQ.questionText, {
        onEnd: () => {
          if (isMountedRef.current) setInterviewerState('idle');
        },
        onError: () => {
          if (isMountedRef.current) setInterviewerState('idle');
        }
      });
    } else {
      setInterviewerState('idle');
    }

    return () => {
      stopSpeaking();
    };
  }, [currentQ?.id, isAudioMuted]);

  // Cleanly terminate active speech recognition session
  const stopListeningSession = () => {
    isStartingRef.current = false;
    if (recognizerRef.current) {
      safeStopSpeechRecognizer(recognizerRef.current);
      recognizerRef.current = null;
    }
    if (isMountedRef.current) {
      setIsListening(false);
      setInterviewerState((prev) => (prev === 'listening' ? 'idle' : prev));
    }
  };

  // Start speech recognition with clean single-session lifecycle
  const startListeningSession = () => {
    if (!hasSpeechRec) {
      setSpeechError('Speech recognition is not supported in this browser. You can type your answers directly below.');
      return;
    }

    if (speechRecBlocked) {
      setSpeechError(
        'Browser speech-to-text recognition is restricted inside preview iframes by browser security policies. You can type your answers directly in the box below; interviewer spoken questions (voice output) remain fully active.'
      );
      return;
    }

    if (isStartingRef.current || isListening) {
      return;
    }

    stopSpeaking(); // stop audio readout before listening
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
        let newFinalText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            newFinalText += ' ' + (res[0]?.transcript || '');
          }
        }
        if (newFinalText.trim()) {
          setTranscript((prev) => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${newFinalText.trim()}` : newFinalText.trim();
          });
        }
      };

      recognizer.onerror = (event: any) => {
        isStartingRef.current = false;
        if (!isMountedRef.current) return;

        const errType = event.error;
        if (errType === 'no-speech' || errType === 'aborted') {
          // Normal pause in speech or intentional teardown, don't show error
          return;
        }

        setIsListening(false);
        setInterviewerState('idle');

        if (errType === 'not-allowed') {
          setSpeechRecognitionBlocked(true);
          setSpeechRecBlocked(true);
          console.info(
            '[Voice Interview] Speech recognition service restricted (not-allowed) in iframe preview context. Using typed answers.'
          );
          const parsed = parseSpeechRecognitionError('not-allowed', micHardwareGranted);
          setSpeechError(parsed.userMessage);
          return;
        }

        console.warn('[Voice Interview] Speech recognition error event:', errType);
        const parsed = parseSpeechRecognitionError(errType, micHardwareGranted);
        setSpeechError(parsed.userMessage);
      };

      recognizer.onend = () => {
        isStartingRef.current = false;
        if (!isMountedRef.current) return;
        setIsListening(false);
        setInterviewerState((prev) => (prev === 'listening' ? 'idle' : prev));
        recognizerRef.current = null;
      };

      recognizerRef.current = recognizer;
      recognizer.start();
    } catch (err: any) {
      isStartingRef.current = false;
      setIsListening(false);
      setInterviewerState('idle');
      console.warn('[Voice Interview] Failed to start SpeechRecognition:', err);

      if (inIframe) {
        setSpeechRecognitionBlocked(true);
        setSpeechRecBlocked(true);
        setSpeechError(
          'Browser speech-to-text recognition is restricted inside preview iframes by browser security policies. You can type your answers directly in the box below; interviewer spoken questions (voice output) remain fully active.'
        );
      } else {
        setSpeechError('Could not start speech recognition. You can type your answer directly in the box below.');
      }
    }
  };

  // Toggle Microphone
  const toggleListening = () => {
    if (isListening || isStartingRef.current) {
      stopListeningSession();
    } else {
      startListeningSession();
    }
  };

  // Replay question voice
  const handleReplayQuestion = () => {
    if (!currentQ) return;
    if (isListening) {
      toggleListening();
    }
    setInterviewerState('speaking');
    speakQuestion(currentQ.questionText, {
      onEnd: () => setInterviewerState('idle'),
      onError: () => setInterviewerState('idle')
    });
  };

  // Toggle Pause
  const handleTogglePause = () => {
    if (!isPaused) {
      stopSpeaking();
      stopListeningSession();
      setIsPaused(true);
      setInterviewerState('paused');
    } else {
      setIsPaused(false);
      setInterviewerState('idle');
    }
  };

  // Submit Answer
  const handleSubmitAnswer = async () => {
    stopListeningSession();
    stopSpeaking();

    const finalAnswerText = transcript.trim();
    const candidateAnswer: CandidateAnswer = {
      questionId: currentQ.id,
      transcript: finalAnswerText || '[No Answer Provided / Skipped]',
      inputMethod: finalAnswerText ? (transcript.length > 30 ? 'speech' : 'typed') : 'typed',
      timeSpentSeconds: questionElapsedTime,
      submittedAt: new Date().toISOString()
    };

    const updatedAnswers = [...answers, candidateAnswer];
    setAnswers(updatedAnswers);

    // If candidate provided a substantive answer and we haven't asked a follow-up for this question yet:
    if (
      !isFollowUpActive &&
      finalAnswerText.length >= 40 &&
      currentQuestionIndex < questions.length - 1 &&
      Math.random() > 0.4 // Probe intelligently on deep answers
    ) {
      setIsSubmitting(true);
      setInterviewerState('evaluating');

      try {
        const followUp = await fetchFollowUpQuestion(currentQ, finalAnswerText, config);
        if (followUp) {
          setIsFollowUpActive(true);
          setFollowUpQuestion(followUp);
          setIsSubmitting(false);
          return;
        }
      } catch (e) {
        // continue to next question
      }
      setIsSubmitting(false);
    }

    // Reset follow-up state if active
    if (isFollowUpActive) {
      setIsFollowUpActive(false);
      setFollowUpQuestion(null);
    }

    // Advance to next question or complete session
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Completed all questions!
      setInterviewerState('completed');
      onComplete(updatedAnswers, totalElapsedTime);
    }
  };

  // Skip Question
  const handleSkipQuestion = () => {
    stopListeningSession();
    stopSpeaking();

    const candidateAnswer: CandidateAnswer = {
      questionId: currentQ.id,
      transcript: '[Question Skipped by Candidate]',
      inputMethod: 'typed',
      timeSpentSeconds: questionElapsedTime,
      submittedAt: new Date().toISOString()
    };

    const updatedAnswers = [...answers, candidateAnswer];
    setAnswers(updatedAnswers);

    if (isFollowUpActive) {
      setIsFollowUpActive(false);
      setFollowUpQuestion(null);
    }

    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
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

  const wordCount = transcript.trim().split(/\s+/).filter(Boolean).length;
  const progressPercent = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* 1. Header Bar: Progress, Timer, State */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                {config.targetCompany} • {config.targetRole}
              </span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {config.interviewType}
              </span>
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {isFollowUpActive ? (
                <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Follow-Up Probe
                </span>
              ) : (
                `Question ${currentQuestionIndex + 1} of ${questions.length}`
              )}
            </h2>
          </div>
        </div>

        {/* Status controls and timer */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          {/* Elapsed Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-semibold">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Session: {formatTime(totalElapsedTime)}</span>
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
              if (!isAudioMuted) stopSpeaking();
              setIsAudioMuted(!isAudioMuted);
            }}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title={isAudioMuted ? 'Unmute question voice' : 'Mute question voice'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
          </button>

          {/* End Interview Early */}
          <button
            type="button"
            onClick={() => setShowEndModal(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer"
          >
            End Interview
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 2. Interviewer Question Presentation Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        
        {/* Top Badges & Speaking Animation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                AI Interviewer
                {interviewerState === 'speaking' && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 animate-pulse">
                    <Volume2 className="w-3 h-3" />
                    Speaking...
                  </span>
                )}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {currentQ.category}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentQ.source === 'gemini_ai' ? (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Gemini AI Generated
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Curated Benchmark Question
              </span>
            )}

            <button
              type="button"
              onClick={handleReplayQuestion}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              title="Listen to question again"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Replay Voice</span>
            </button>
          </div>
        </div>

        {/* Question Text */}
        <div className="space-y-3">
          <h1 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
            "{currentQ.questionText}"
          </h1>

          {/* Suggested Structure Pill */}
          {currentQ.suggestedStructure && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs font-medium">
              <Lightbulb className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Recommended framework: <strong>{currentQ.suggestedStructure}</strong></span>
            </div>
          )}
        </div>

        {/* Why this question is asked accordion */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowIntent(!showIntent)}
            className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Why hiring managers ask this & evaluation criteria</span>
            {showIntent ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showIntent && (
            <div className="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2 text-xs">
              <div>
                <strong className="text-slate-900 dark:text-white">Interviewer Intent:</strong>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">{currentQ.intentWhyAsked}</p>
              </div>
              {currentQ.evaluationCriteria && currentQ.evaluationCriteria.length > 0 && (
                <div className="pt-1">
                  <strong className="text-slate-900 dark:text-white">What we look for:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-600 dark:text-slate-400">
                    {currentQ.evaluationCriteria.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* 3. Candidate Spoken & Typed Response Studio */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        
        {/* Response Area Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <User className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Your Answer</span>
                {isListening && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" />
                    Listening to Microphone...
                  </span>
                )}
              </h3>
            </div>
          </div>

          {/* Completeness & Word Count Gauge */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            {micHardwareGranted && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                Mic Hardware Verified
              </span>
            )}
            <span className="text-slate-500 dark:text-slate-400">
              {wordCount} words
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              wordCount >= 60
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                : wordCount >= 25
                ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              {wordCount >= 60 ? 'Comprehensive' : wordCount >= 25 ? 'Developing' : 'Brief'}
            </span>
          </div>
        </div>

        {/* Speech / Microphone Error Warning */}
        {speechError && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span className="leading-relaxed">{speechError}</span>
            </div>
            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 p-0.5 cursor-pointer shrink-0"
              title="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Live Transcript / Direct Typed Fallback Textarea */}
        <div className="relative">
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={5}
            placeholder={
              isListening
                ? 'Listening... Speak clearly into your microphone, or begin typing directly...'
                : speechRecBlocked
                ? 'Type your answer here directly. Spoken questions from the interviewer are active above.'
                : 'Click "Start Speaking" to answer by voice, or type your response here directly...'
            }
            className={`w-full p-4 rounded-2xl border text-sm focus:outline-hidden focus:ring-2 leading-relaxed transition-all ${
              isListening
                ? 'border-rose-400 dark:border-rose-600 bg-rose-50/20 dark:bg-rose-950/20 focus:ring-rose-500'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-blue-500'
            }`}
          />
        </div>

        {/* Primary Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          
          {/* Left: Speech Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            {speechRecBlocked ? (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
                  title="Browser Speech-to-Text is restricted in this preview iframe. Spoken interviewer questions and typed answers are active."
                >
                  <MicOff className="w-3.5 h-3.5 text-slate-400" />
                  <span>Voice Input Restricted (Type Below)</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSpeechRecBlocked(false);
                    setSpeechRecognitionBlocked(false);
                    startListeningSession();
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors cursor-pointer"
                  title="Attempt to reconnect Speech Recognition"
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

            {transcript.length > 0 && (
              <button
                type="button"
                onClick={() => setTranscript('')}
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
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span>Skip Question</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitAnswer}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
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

      {/* Confirmation Modal for Ending Interview Early */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  End Interview Session?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              You have completed <strong>{answers.length}</strong> of {questions.length} questions. Ending early will generate a performance audit based on the answers you have provided so far.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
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
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md cursor-pointer"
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
