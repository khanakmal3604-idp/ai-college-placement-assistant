import {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  InterviewSessionReport,
  AudioPermissionStatus,
  ConversationalTurnEvaluation,
  DoubtSolveResponse,
  DoubtSessionRecord,
  ConversationalTurnRequest,
  ConversationalTurnResponse,
  PracticeScenario
} from '../types/voiceInterview';

const STORAGE_KEY_PREFIX = 'placementor_voice_sessions_';
const DOUBT_STORAGE_KEY_PREFIX = 'placementor_doubt_sessions_';

/**
 * Speech Recognition interface augmentation for Webkit and W3C standard
 */
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

/**
 * Detect whether the application is running inside an embedded iframe (e.g. AI Studio preview)
 */
export function isEnvironmentIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

/**
 * Check if the current browser environment supports the Speech Recognition API
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Check if the browser environment supports the Speech Synthesis API
 */
export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

/**
 * Cleanly stop all tracks in a MediaStream to avoid lingering mic locks or battery drain
 */
export function stopMediaStream(stream?: MediaStream | null): void {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch (e) {
        // ignore track stop error
      }
    });
  } catch (e) {
    // ignore
  }
}

let cachedMicrophoneStatus: AudioPermissionStatus | null = null;
let speechRecognitionBlockedInEnvironment = false;

/**
 * Returns whether speech recognition was detected as blocked in the current environment
 */
export function isSpeechRecognitionBlocked(): boolean {
  return speechRecognitionBlockedInEnvironment;
}

/**
 * Sets speech recognition blocked status
 */
export function setSpeechRecognitionBlocked(blocked: boolean): void {
  speechRecognitionBlockedInEnvironment = blocked;
}

/**
 * Get cached microphone status
 */
export function getCachedMicrophoneStatus(): AudioPermissionStatus | null {
  return cachedMicrophoneStatus;
}

/**
 * Set cached microphone status
 */
export function setCachedMicrophoneStatus(status: AudioPermissionStatus): void {
  cachedMicrophoneStatus = status;
}

/**
 * Non-intrusive permission check using navigator.permissions without prompting user
 */
export async function checkMicrophonePermissionWithoutPrompt(): Promise<AudioPermissionStatus> {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return cachedMicrophoneStatus || 'prompt';
  }
  try {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    if (result.state === 'granted') {
      cachedMicrophoneStatus = 'granted';
      return 'granted';
    } else if (result.state === 'denied') {
      cachedMicrophoneStatus = 'denied';
      return 'denied';
    }
    return cachedMicrophoneStatus || 'prompt';
  } catch {
    return cachedMicrophoneStatus || 'prompt';
  }
}

/**
 * Test microphone permission and audio input hardware using getUserMedia
 */
export async function testMicrophoneAccess(): Promise<{
  status: AudioPermissionStatus;
  stream?: MediaStream;
  error?: string;
}> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return { status: 'unsupported', error: 'Media devices API not supported in this browser context.' };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    cachedMicrophoneStatus = 'granted';
    return { status: 'granted', stream };
  } catch (err: any) {
    console.warn('[Voice Interview] Microphone getUserMedia check:', err?.name, err?.message);
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      cachedMicrophoneStatus = 'denied';
      return {
        status: 'denied',
        error: 'Microphone hardware permission was denied. You can participate using typed answers.'
      };
    }
    if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
      return {
        status: 'unsupported',
        error: 'No physical microphone hardware detected on this machine. Typed answer mode is enabled.'
      };
    }
    return {
      status: 'denied',
      error: err?.message || 'Unable to access microphone. Typed answer mode is enabled.'
    };
  }
}

/**
 * Speak text using Web Speech Synthesis API
 */
let currentUtterance: SpeechSynthesisUtterance | null = null;

export function speakQuestion(
  text: string,
  options: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: any) => void;
  } = {}
): boolean {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.(new Error('Speech Synthesis not supported'));
    return false;
  }

  try {
    window.speechSynthesis.cancel(); // Stop any pending speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options.rate || 0.95; // Slightly measured pace for clarity
    utterance.pitch = options.pitch || 1.0;
    utterance.lang = 'en-US';

    // Prioritize natural sounding English voices if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel'))) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      options.onStart?.();
    };

    utterance.onend = () => {
      currentUtterance = null;
      options.onEnd?.();
    };

    utterance.onerror = (e) => {
      currentUtterance = null;
      // 'interrupted' or 'canceled' happens naturally when user submits or pauses
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        options.onError?.(e);
      } else {
        options.onEnd?.();
      }
    };

    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    console.warn('[Voice Interview] Speech synthesis failed:', e);
    options.onError?.(e);
    return false;
  }
}

/**
 * Stop any currently playing speech synthesis
 */
export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
      currentUtterance = null;
    } catch (e) {
      // Ignore cleanup error
    }
  }
}

/**
 * Safely stops and cleans up a SpeechRecognition instance without firing stale event handlers
 */
export function safeStopSpeechRecognizer(recognizer: any): void {
  if (!recognizer) return;
  try {
    recognizer.onstart = null;
    recognizer.onresult = null;
    recognizer.onerror = null;
    recognizer.onend = null;
    recognizer.abort();
  } catch (e) {
    // ignore
  }
}

/**
 * Create a managed speech recognition listener
 */
export interface SpeechRecognitionCallbacks {
  onInterimResult?: (interim: string) => void;
  onFinalResult?: (final: string) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export function createSpeechRecognizer(callbacks: SpeechRecognitionCallbacks) {
  if (!isSpeechRecognitionSupported()) {
    return null;
  }

  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognizer = new SpeechRecognitionClass();

  recognizer.continuous = true;
  recognizer.interimResults = true;
  recognizer.lang = 'en-US';
  recognizer.maxAlternatives = 1;

  recognizer.onstart = () => {
    callbacks.onStart?.();
  };

  recognizer.onresult = (event: any) => {
    let interim = '';
    let finalChunk = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript || '';
      if (result.isFinal) {
        finalChunk += ' ' + text;
      } else {
        interim += ' ' + text;
      }
    }

    if (finalChunk.trim()) {
      callbacks.onFinalResult?.(finalChunk.trim());
    }
    if (interim.trim()) {
      callbacks.onInterimResult?.(interim.trim());
    }
  };

  recognizer.onerror = (event: any) => {
    const errorType = event.error;
    // 'no-speech' is routine when candidate pauses to think, 'aborted' is routine on stop
    if (errorType === 'no-speech' || errorType === 'aborted') {
      return;
    }
    if (errorType === 'not-allowed') {
      setSpeechRecognitionBlocked(true);
      console.info(
        '[Voice Interview] Speech recognition service restricted (not-allowed) in this iframe/preview context. Using typed answer fallback.'
      );
      callbacks.onError?.('not-allowed');
      return;
    }
    console.warn('[Voice Interview] Speech recognition error:', errorType);
    callbacks.onError?.(errorType);
  };

  recognizer.onend = () => {
    callbacks.onEnd?.();
  };

  return recognizer;
}

export interface SpeechErrorInfo {
  type:
    | 'not-allowed'
    | 'service-not-allowed'
    | 'audio-capture'
    | 'network'
    | 'no-speech'
    | 'aborted'
    | 'other';
  userMessage: string;
  isIframeRestriction: boolean;
  canUseMicrophone: boolean;
}

/**
 * Distinguishes browser microphone hardware permission errors from
 * SpeechRecognition service / iframe security policy restrictions.
 */
export function parseSpeechRecognitionError(
  errorType: string,
  hasMicrophoneHardwareAccess: boolean = false
): SpeechErrorInfo {
  const inIframe = isEnvironmentIframe();

  if (errorType === 'not-allowed') {
    return {
      type: 'not-allowed',
      userMessage: inIframe
        ? 'Browser speech-to-text recognition is restricted inside preview iframes by browser security policies. You can type your answers directly in the box below; interviewer spoken questions (voice output) remain fully active.'
        : hasMicrophoneHardwareAccess
        ? 'Speech recognition service was restricted by the browser security policy (despite microphone access). You can type your answers directly in the box below.'
        : 'Microphone or speech-recognition access was not granted. You can participate using typed answers in the box below.',
      isIframeRestriction: inIframe,
      canUseMicrophone: hasMicrophoneHardwareAccess
    };
  }

  if (errorType === 'service-not-allowed') {
    return {
      type: 'service-not-allowed',
      userMessage:
        'The speech recognition service is unavailable in this browser environment. Typed answers are fully functional.',
      isIframeRestriction: inIframe,
      canUseMicrophone: hasMicrophoneHardwareAccess
    };
  }

  if (errorType === 'audio-capture') {
    return {
      type: 'audio-capture',
      userMessage:
        'Unable to capture audio from your microphone. Please check that another application is not using it, or type your answer.',
      isIframeRestriction: false,
      canUseMicrophone: false
    };
  }

  if (errorType === 'network') {
    return {
      type: 'network',
      userMessage:
        'Speech recognition network service could not be reached. You can type your answer directly.',
      isIframeRestriction: false,
      canUseMicrophone: hasMicrophoneHardwareAccess
    };
  }

  return {
    type: 'other',
    userMessage: `Speech recognition notice (${errorType}). Typed answers are fully functional.`,
    isIframeRestriction: inIframe,
    canUseMicrophone: hasMicrophoneHardwareAccess
  };
}

/**
 * Fetch interview questions from server (Gemini AI or Curated Benchmark Bank)
 */
export async function fetchInterviewQuestions(
  config: InterviewSetupConfig
): Promise<InterviewQuestion[]> {
  try {
    const res = await fetch('/api/voice-interview/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.questions) && data.questions.length > 0) {
        return data.questions;
      }
    }
  } catch (err) {
    console.warn('[Voice Interview] Network error calling /api/voice-interview/questions:', err);
  }

  // Client-side fallback if server is unreachable
  return getClientFallbackQuestions(config);
}

/**
 * Request an intelligent follow-up question based on the candidate's last answer
 */
export async function fetchFollowUpQuestion(
  previousQuestion: InterviewQuestion,
  candidateAnswer: string,
  config: InterviewSetupConfig
): Promise<InterviewQuestion | null> {
  if (!candidateAnswer || candidateAnswer.trim().length < 25) {
    return null;
  }

  try {
    const res = await fetch('/api/voice-interview/follow-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ previousQuestion, candidateAnswer, config })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.followUp) {
        return data.followUp;
      }
    }
  } catch (err) {
    console.warn('[Voice Interview] Follow-up request failed:', err);
  }

  return null;
}

/**
 * Submit full interview session for AI or Heuristic Evaluation
 */
export async function submitInterviewEvaluation(
  config: InterviewSetupConfig,
  questions: InterviewQuestion[],
  answers: CandidateAnswer[],
  candidateName: string = 'Candidate',
  totalDurationSeconds: number = 0
): Promise<InterviewSessionReport> {
  try {
    const res = await fetch('/api/voice-interview/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        config,
        questions,
        answers,
        candidateName,
        totalDurationSeconds
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.report) {
        return data.report;
      }
    }
  } catch (err) {
    console.warn('[Voice Interview] Evaluation call failed, using client-side fallback:', err);
  }

  // Client-side heuristic report if server endpoint is unavailable
  return generateClientHeuristicReport(config, questions, answers, candidateName, totalDurationSeconds);
}

/**
 * Real-time conversational answer evaluation for Question X of 5 with timeout and cancellation
 */
export async function fetchTurnEvaluation(
  payload: {
    question: InterviewQuestion;
    candidateAnswer: string;
    config: InterviewSetupConfig;
    questionIndex: number;
    isFollowUp?: boolean;
    signal?: AbortSignal;
  },
  explicitSignal?: AbortSignal
): Promise<ConversationalTurnEvaluation> {
  const activeSignal = explicitSignal || payload.signal;
  const timeoutController = new AbortController();
  const timer = setTimeout(() => {
    timeoutController.abort(new Error('Turn evaluation timed out after 25 seconds.'));
  }, 25000);

  const onAbort = () => timeoutController.abort(activeSignal?.reason);
  if (activeSignal) {
    if (activeSignal.aborted) {
      clearTimeout(timer);
      throw new Error('Evaluation cancelled by user.');
    }
    activeSignal.addEventListener('abort', onAbort);
  }

  try {
    const res = await fetch('/api/voice-interview/evaluate-turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: payload.question,
        candidateAnswer: payload.candidateAnswer,
        config: payload.config,
        questionIndex: payload.questionIndex,
        isFollowUp: payload.isFollowUp
      }),
      signal: timeoutController.signal
    });

    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.evaluation) {
        return data.evaluation;
      }
    }
  } catch (err: any) {
    clearTimeout(timer);
    if (activeSignal?.aborted) {
      throw new Error('Evaluation cancelled by user.');
    }
    console.warn('[Voice Interview] Turn evaluation request failed, using client fallback:', err?.message || err);
  } finally {
    clearTimeout(timer);
    if (activeSignal) {
      activeSignal.removeEventListener('abort', onAbort);
    }
  }

  // Client-side fallback if server unreachable
  return getClientFallbackTurnEvaluation(payload.question, payload.candidateAnswer);
}

/**
 * Ask a doubt or conversational follow-up to the Voice Doubt Solving Assistant with timeout and cancellation
 */
export async function fetchDoubtSolution(
  payload: {
    history: { role: 'user' | 'assistant'; content: string }[];
    userQuery: string;
    topicContext?: string;
    signal?: AbortSignal;
  },
  explicitSignal?: AbortSignal
): Promise<DoubtSolveResponse> {
  const activeSignal = explicitSignal || payload.signal;
  const timeoutController = new AbortController();
  const timer = setTimeout(() => {
    timeoutController.abort(new Error('Doubt solving timed out after 25 seconds.'));
  }, 25000);

  const onAbort = () => timeoutController.abort(activeSignal?.reason);
  if (activeSignal) {
    if (activeSignal.aborted) {
      clearTimeout(timer);
      throw new Error('Request was cancelled.');
    }
    activeSignal.addEventListener('abort', onAbort);
  }

  try {
    const res = await fetch('/api/voice-interview/doubt-solve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        history: payload.history,
        userQuery: payload.userQuery,
        topicContext: payload.topicContext
      }),
      signal: timeoutController.signal
    });

    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.doubtResponse) {
        return data.doubtResponse;
      }
    }

    if (res.status === 429) {
      throw new Error('Gemini API quota/rate limit reached. Please click Retry in a moment.');
    } else if (res.status === 503) {
      throw new Error('AI Coach service is temporarily experiencing high demand. Please click Retry.');
    }

    const errData = await res.json().catch(() => null);
    throw new Error(errData?.error || `Server responded with status ${res.status}`);
  } catch (err: any) {
    clearTimeout(timer);
    if (activeSignal?.aborted || err?.name === 'AbortError') {
      if (timeoutController.signal.aborted && !activeSignal?.aborted) {
        throw new Error('Assistant response timed out after 25 seconds. Click Retry to try again.');
      }
      throw new Error('Request was cancelled.');
    }
    console.warn('[Voice Interview] Doubt solution request failed:', err?.message || err);
    throw err;
  } finally {
    clearTimeout(timer);
    if (activeSignal) {
      activeSignal.removeEventListener('abort', onAbort);
    }
  }
}

/**
 * Save Doubt Solving conversation thread
 */
export function saveDoubtSession(record: DoubtSessionRecord, userId?: string): void {
  try {
    const storageKey = `${DOUBT_STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    const existing = getDoubtSessions(userId);
    const updated = [record, ...existing.filter((s) => s.id !== record.id)].slice(0, 20);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch (err) {
    console.error('[Voice Interview] Failed to save doubt session:', err);
  }
}

/**
 * Retrieve saved doubt solving threads
 */
export function getDoubtSessions(userId?: string): DoubtSessionRecord[] {
  try {
    const storageKey = `${DOUBT_STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('[Voice Interview] Error loading doubt sessions:', err);
    return [];
  }
}

/**
 * Delete a saved doubt session
 */
export function deleteDoubtSession(sessionId: string, userId?: string): void {
  try {
    const storageKey = `${DOUBT_STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    const existing = getDoubtSessions(userId);
    const filtered = existing.filter((s) => s.id !== sessionId);
    localStorage.setItem(storageKey, JSON.stringify(filtered));
  } catch (err) {
    console.error('[Voice Interview] Error deleting doubt session:', err);
  }
}

/**
 * Clear all doubt sessions
 */
export function clearAllDoubtSessions(userId?: string): void {
  try {
    const storageKey = `${DOUBT_STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    localStorage.removeItem(storageKey);
  } catch (err) {
    console.error('[Voice Interview] Error clearing doubt sessions:', err);
  }
}

/**
 * Save completed interview session to localStorage
 */
export function saveInterviewSession(
  report: InterviewSessionReport,
  userId?: string
): void {
  try {
    const storageKey = `${STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    const existing = getInterviewSessions(userId);
    const updated = [report, ...existing.filter((s) => s.id !== report.id)].slice(0, 30);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch (err) {
    console.error('[Voice Interview] Failed to save session to localStorage:', err);
  }
}

/**
 * Retrieve saved interview sessions for current user
 */
export function getInterviewSessions(userId?: string): InterviewSessionReport[] {
  try {
    const storageKey = `${STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('[Voice Interview] Error loading sessions:', err);
    return [];
  }
}

/**
 * Delete a single session from history
 */
export function deleteInterviewSession(sessionId: string, userId?: string): void {
  try {
    const storageKey = `${STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    const existing = getInterviewSessions(userId);
    const filtered = existing.filter((s) => s.id !== sessionId);
    localStorage.setItem(storageKey, JSON.stringify(filtered));
  } catch (err) {
    console.error('[Voice Interview] Error deleting session:', err);
  }
}

/**
 * Clear all sessions from history
 */
export function clearAllInterviewSessions(userId?: string): void {
  try {
    const storageKey = `${STORAGE_KEY_PREFIX}${userId || 'guest'}`;
    localStorage.removeItem(storageKey);
  } catch (err) {
    console.error('[Voice Interview] Error clearing sessions:', err);
  }
}

// ---------------------------------------------------------------------------
// Client Fallbacks (Guarantees zero downtime even when offline)
// ---------------------------------------------------------------------------

function getClientFallbackQuestions(config: InterviewSetupConfig): InterviewQuestion[] {
  const fallbacks: Record<string, { text: string; category: string; why: string; criteria: string[]; structure: string }[]> = {
    hr: [
      {
        text: `Tell me about yourself, your educational background, and why you are interested in joining ${config.targetCompany || 'our company'}.`,
        category: 'Introduction & Fit',
        why: 'Evaluates your communication elevator pitch and passion for the target role.',
        criteria: ['Conciseness', 'Relevance of background to target role', 'Clear career narrative'],
        structure: 'Past academic background -> Present skills/projects -> Future goal at company'
      },
      {
        text: `What do you consider your greatest technical strength, and what is one area you are actively working to improve?`,
        category: 'Strengths & Self-Awareness',
        why: 'Measures honesty, self-awareness, and constructive growth mindset.',
        criteria: ['Authenticity', 'Constructive weakness with action plan', 'Relevant strength with proof'],
        structure: 'Strength with example -> Genuine weakness -> Concrete improvement steps'
      },
      {
        text: `Describe a situation where you had a disagreement with a team member during a project. How did you resolve it?`,
        category: 'Teamwork & Conflict',
        why: 'Evaluates emotional intelligence, constructive communication, and collaborative problem solving.',
        criteria: ['Focus on resolution rather than blame', 'Professional demeanor', 'Positive project outcome'],
        structure: 'STAR framework: Situation -> Task -> Action taken -> Positive Result'
      },
      {
        text: `Where do you see yourself professionally in the next 3 to 5 years in your engineering journey?`,
        category: 'Career Vision',
        why: 'Checks alignment between candidate aspirations and organizational growth pathways.',
        criteria: ['Realistic growth goals', 'Commitment to technical mastery', 'Leadership potential'],
        structure: 'Short-term technical depth -> Mid-term ownership/mentorship -> Continuous learning'
      },
      {
        text: `Why should ${config.targetCompany || 'our team'} hire you over other qualified candidates applying for this ${config.targetRole || 'engineering'} role?`,
        category: 'Value Proposition',
        why: 'Assesses confidence, unique value proposition, and role understanding.',
        criteria: ['Clear differentiators', 'Knowledge of company needs', 'Enthusiasm and poise'],
        structure: 'Key skill alignment -> Proven execution in projects -> Drive to contribute immediately'
      }
    ],
    technical: [
      {
        text: `Walk me through how a client request travels across the web: from the moment a user types a URL in their browser until the webpage renders on screen.`,
        category: 'Web Architecture & Networking',
        why: 'Tests comprehensive foundational knowledge across DNS, TCP/IP handshakes, TLS, HTTP, reverse proxies, and browser DOM rendering.',
        criteria: ['DNS resolution steps', 'TCP three-way handshake and TLS', 'Server processing and HTTP response', 'Critical rendering path (DOM/CSSOM)'],
        structure: 'DNS lookup -> Connection establishment -> HTTP exchange -> Client-side rendering'
      },
      {
        text: `How would you choose between a Hash Table and a Balanced Binary Search Tree for storing high-frequency data? Discuss the time and space complexity tradeoffs.`,
        category: 'Data Structures & Algorithms',
        why: 'Evaluates algorithmic discernment and knowing when amortized O(1) lookups fail or when order preservation (O(log N)) is required.',
        criteria: ['Average vs worst-case complexities', 'Hash collision handling', 'Range queries and sorted iteration', 'Memory overhead'],
        structure: 'Complexity comparison -> Key tradeoffs (ordering vs raw speed) -> Edge cases'
      },
      {
        text: `If your backend service is experiencing high latency under peak traffic, what progressive caching and database scaling strategies would you employ?`,
        category: 'System Design & Scalability',
        why: 'Tests practical system engineering instincts: caching layers (Redis/Memcached), read replicas, database indexing, and cache invalidation.',
        criteria: ['Query optimization and indexing first', 'Caching strategies (Cache-Aside, Write-Through)', 'Read replication', 'Cache invalidation pitfalls'],
        structure: 'Database diagnostics -> Application caching -> Architectural scaling'
      },
      {
        text: `Explain the core differences between process-level concurrency and thread-level concurrency. How do you prevent race conditions and deadlocks in shared-memory environments?`,
        category: 'Operating Systems & Concurrency',
        why: 'Tests OS internals, memory spaces, synchronization primitives (mutexes, semaphores), and deadlock avoidance.',
        criteria: ['Memory space isolation vs shared heap', 'Context switching overhead', 'Race condition prevention mechanisms', 'Deadlock four conditions'],
        structure: 'Processes vs Threads -> Synchronization mechanisms -> Deadlock conditions and avoidance'
      },
      {
        text: `Imagine a production service you deployed suddenly starts throwing 500 Internal Server Errors for 15% of users. Walk me through your step-by-step incident response and triage process.`,
        category: 'Production Reliability & Debugging',
        why: 'Measures production maturity, log analysis instincts, metric correlation, rollback capability, and blameless post-mortem discipline.',
        criteria: ['Immediate mitigation (rollback/canary)', 'Observability inspection (logs, APM, traces)', 'Root cause identification', 'Preventative post-mortem'],
        structure: 'Mitigate first -> Investigate logs & metrics -> Identify root cause -> Permanent fix & post-mortem'
      }
    ]
  };

  const pool = fallbacks[config.interviewType] || fallbacks.technical;
  const count = config.questionCount || 5;
  const questions: InterviewQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const item = pool[i % pool.length];
    questions.push({
      id: `fallback-q-${i + 1}`,
      questionNumber: i + 1,
      category: item.category,
      questionText: item.text,
      intentWhyAsked: item.why,
      evaluationCriteria: item.criteria,
      suggestedStructure: item.structure,
      source: 'fallback_bank'
    });
  }

  return questions;
}

function generateClientHeuristicReport(
  config: InterviewSetupConfig,
  questions: InterviewQuestion[],
  answers: CandidateAnswer[],
  candidateName: string,
  totalDurationSeconds: number
): InterviewSessionReport {
  let totalScoreSum = 0;
  const evaluations = questions.map((q) => {
    const a = answers.find((ans) => ans.questionId === q.id);
    const transcript = a ? a.transcript.trim() : '';
    const wordCount = transcript.split(/\s+/).filter(Boolean).length;

    let score = 50;
    if (wordCount >= 80) score = 86;
    else if (wordCount >= 40) score = 76;
    else if (wordCount >= 15) score = 65;
    else if (wordCount === 0) score = 25;

    totalScoreSum += score;

    return {
      questionId: q.id,
      score,
      relevanceScore: Math.min(100, score + 4),
      completenessScore: Math.max(30, score - 6),
      clarityScore: score,
      strengths: [
        wordCount > 30 ? 'Provided a substantive spoken response' : 'Attempted response within allotted time',
        'Directly addressed key elements of the question'
      ],
      improvementAreas: [
        wordCount < 40 ? 'Elaborate on architectural tradeoffs and concrete examples' : 'Structure delivery more concisely using frameworks',
        'Incorporate measurable outcomes (e.g., latency reduction, metrics)'
      ],
      suggestedImprovedAnswer: `When asked "${q.questionText}", start with a direct thesis statement, walk through 2-3 specific technical details or decisions, and conclude with the tangible outcome.`,
      keyTakeaway: 'Focus on depth, trade-offs, and measurable outcomes in technical and behavioral rounds.',
      evaluationSource: 'rule_based_heuristic' as const
    };
  });

  const overallScore = questions.length > 0 ? Math.round(totalScoreSum / questions.length) : 60;

  return {
    id: `session-${Date.now()}`,
    candidateName,
    config,
    startTime: answers[0]?.submittedAt || new Date().toISOString(),
    endTime: new Date().toISOString(),
    totalDurationSeconds,
    overallScore,
    categoryScores: {
      relevance: Math.min(100, overallScore + 3),
      completeness: Math.max(40, overallScore - 4),
      technicalAccuracy: overallScore,
      clarity: Math.min(100, overallScore + 2),
      structure: Math.max(40, overallScore - 5)
    },
    questions,
    answers,
    evaluations,
    overallStrengths: [
      'Successfully completed full interview simulation under realistic timed conditions',
      'Demonstrated foundational familiarity with required role concepts'
    ],
    criticalImprovementAreas: [
      'Incorporate quantitative metrics and specific outcomes into every response',
      'Use the STAR method (Situation, Task, Action, Result) for structured behavioral delivery'
    ],
    recommendedNextSteps: [
      {
        topic: 'Quantitative & Core Technical Mastery',
        action: 'Practice timed problems in the Coding & Aptitude Arena',
        page: 'practice-arena'
      },
      {
        topic: 'Structured Interview Preparation',
        action: 'Review domain questions and company roadmaps in Preparation Plan',
        page: 'preparation-plan'
      }
    ],
    disclaimer:
      'Notice: This assessment was evaluated using PlaceMentor’s transparent heuristic benchmark because live AI evaluation was unavailable. Evaluation is strictly based on the text transcript of your answers. Pitch, emotions, and facial expressions were not analyzed.',
    aiEvaluationUsed: false
  };
}

function getClientFallbackTurnEvaluation(
  question: InterviewQuestion,
  answer: string
): ConversationalTurnEvaluation {
  const trimmed = answer?.trim() || '';
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  if (wordCount === 0 || trimmed.includes('[Skipped') || trimmed.includes('[No Answer')) {
    return {
      judgment: 'incorrect',
      conversationalFeedback: "It looks like this question was skipped. Let's make sure you review this key concept.",
      conciseExplanation: `For "${question.questionText}", a strong response clearly addresses ${question.evaluationCriteria.slice(0, 2).join(' and ')}.`,
      improvementTip: "Even if you are uncertain, attempt to explain your initial reasoning or fundamental definitions.",
      score: 15,
      suggestedFollowUp: null,
      evaluationSource: 'rule_based_heuristic'
    };
  }

  let judgment: 'correct' | 'partially_correct' | 'incorrect' = 'partially_correct';
  let score = 70;
  let conversationalFeedback = "Good start! You covered key parts of the concept.";
  let improvementTip = "Structure your answer with an opening summary followed by 2 specific supporting points.";

  if (wordCount >= 45) {
    judgment = 'correct';
    score = 85;
    conversationalFeedback = "Nice! That's correct. You explained the main concept thoroughly with good technical context.";
    improvementTip = "To make it even stronger, mention real-world scalability or performance tradeoffs.";
  } else if (wordCount >= 18) {
    judgment = 'partially_correct';
    score = 70;
    conversationalFeedback = "You're on the right track! You touched upon the core idea, though you can expand with a concrete example.";
    improvementTip = "Provide a step-by-step example or mention how this operates under the hood.";
  } else {
    judgment = 'partially_correct';
    score = 50;
    conversationalFeedback = "A bit concise! In placement rounds, aim to provide more context and depth.";
    improvementTip = "Aim for at least 3-4 sentences explaining the what, why, and how.";
  }

  return {
    judgment,
    conversationalFeedback,
    conciseExplanation: `The ideal response to "${question.questionText}" highlights: ${question.evaluationCriteria.join(', ')}.`,
    improvementTip,
    score,
    suggestedFollowUp: null,
    evaluationSource: 'rule_based_heuristic'
  };
}

function getClientFallbackDoubtResponse(
  userQuery: string,
  topicContext?: string
): DoubtSolveResponse {
  const query = userQuery.toLowerCase();

  if (query.includes('decorator')) {
    return {
      textResponse: `### Python Decorators Explained Simply
A **decorator** is a function that takes another function as an argument, extends its behavior without modifying the original code, and returns a callable.

\`\`\`python
def my_decorator(func):
    def wrapper(*args, **kwargs):
        print("Before function execution...")
        result = func(*args, **kwargs)
        print("After function execution...")
        return result
    return wrapper

@my_decorator
def greet(name):
    print(f"Hello, {name}!")

greet("Alex")
\`\`\`

#### Why is this used in production?
- **Logging & Metrics:** Track function execution times and error rates.
- **Authentication:** Verify JWT tokens or permissions before executing API endpoints (e.g. in Flask/FastAPI).
- **Caching/Memoization:** Cache expensive database or compute calls (\`@lru_cache\`).`,
      spokenSummary: "A decorator in Python is a wrapper around a function that adds extra behavior—like timing or logging—without changing the original code.",
      codeSnippet: `@decorator\ndef function():\n    pass`,
      analogy: "Like gift wrapping a present without changing what is inside.",
      suggestedFollowUps: [
        'Can you explain it more simply?',
        'What is functools.wraps and why is it needed?',
        'Ask me a practice question on decorators',
        'Show me a real-world caching decorator'
      ],
      source: 'fallback_tutor'
    };
  }

  return {
    textResponse: `### Placement Coach Advice: "${userQuery}"

When addressing ${topicContext || 'technical concepts'} in placement interviews:
1. **Define clearly:** Start with a 1-sentence definition without unnecessary jargon.
2. **Explain the mechanism:** Describe what happens step-by-step under the hood.
3. **Discuss tradeoffs:** Compare time vs space, latency vs memory, or cost.
4. **Relate to production:** Share how real systems (e.g., Google, Amazon) leverage this pattern.

Feel free to ask for analogies, code snippets, or a quick check question!`,
    spokenSummary: `Great question regarding ${userQuery.slice(0, 35)}. The key is to define it cleanly, explain how it works under the hood, and highlight performance tradeoffs.`,
    suggestedFollowUps: [
      'Explain this in simple terms',
      'Give me a concrete code example',
      'Ask me an interview question on this topic',
      'What are common interview traps for this?'
    ],
    source: 'fallback_tutor'
  };
}

/**
 * Text cleaner for browser speech synthesis
 * Strips markdown symbols, asterisks, hashtags, bullet points, brackets, and raw URLs.
 */
export function cleanTextForSpeech(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/```[\s\S]*?```/g, 'as shown in the code reference.')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^#+\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[{}[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Real-world Professional Communication Roleplay Scenarios
 */
export const PRACTICE_SCENARIOS: PracticeScenario[] = [
  {
    id: 'self-introduction',
    title: 'Professional Self-Introduction',
    subtitle: 'The 90-Second "Tell Me About Yourself" Pitch',
    personaName: 'Sarah Jenkins',
    personaRole: 'Senior Technical Recruiter',
    description: 'Master your opening elevator pitch. Connect your academics, projects, and career passion into a compelling placement narrative.',
    learningObjectives: [
      'Structure: Past academic origin -> Present projects/skills -> Future target at company',
      'Keep pacing steady and confident within 60 to 90 seconds',
      'Avoid reciting your resume line-by-line; highlight what makes you unique'
    ],
    suggestedOpeningPrompt: "Hi there! Thanks for taking the time to speak with me today. To get started, could you walk me through your background and what you've been working on recently?",
    recommendedDurationMinutes: 5
  },
  {
    id: 'recruiter-screening',
    title: 'Recruiter Pre-Screening Call',
    subtitle: 'First-Round Phone Screening Simulation',
    personaName: 'David Chen',
    personaRole: 'Talent Acquisition Partner',
    description: 'Practice answering common first-round HR filter questions: graduation timeline, relocation readiness, expected tech stack fit, and work authorization.',
    learningObjectives: [
      'Demonstrate enthusiasm, cultural alignment, and corporate professionalism',
      'Answer logistical and salary/stipend questions tactfully and transparently',
      'Ask 1 sharp question back to the recruiter at the conclusion of the call'
    ],
    suggestedOpeningPrompt: "Hello! We reviewed your profile for our upcoming graduate intake and were impressed with your application. Tell me, what caught your attention about our engineering culture?",
    recommendedDurationMinutes: 6
  },
  {
    id: 'project-explanation',
    title: 'Explaining a Project to Non-Tech Stakeholders',
    subtitle: 'Simplifying Technical Architecture & Impact',
    personaName: 'Elena Rostova',
    personaRole: 'Associate Product Manager',
    description: 'In campus placement interviews, recruiters frequently evaluate whether you can articulate complex engineering without hiding behind jargon.',
    learningObjectives: [
      'Define the core customer pain point before detailing the architecture',
      'Use relatable everyday analogies to explain databases, APIs, or caching',
      'Conclude with quantifiable outcomes (e.g. latency, user engagement)'
    ],
    suggestedOpeningPrompt: "I see your featured full-stack project on your resume. Could you explain the core problem it solves as if I were a client without an engineering background?",
    recommendedDurationMinutes: 7
  },
  {
    id: 'salary-negotiation',
    title: 'Placement Offer & Query Discussion',
    subtitle: 'Professional Inquiry, Stipends & Role Fit',
    personaName: 'Marcus Vance',
    personaRole: 'University Relations Lead',
    description: 'Learn how to professionally ask about internship stipends, joining dates, training tracks, bond periods, and performance review cycles.',
    learningObjectives: [
      'Express genuine gratitude while asking clear, respectful clarifying questions',
      'Frame compensation or policy inquiries around long-term value delivery',
      'Maintain poise and avoid sounding entitled or confrontational'
    ],
    suggestedOpeningPrompt: "Congratulations on clearing all rounds! We'd love to discuss our offer package, joining timeline, and team placement. What initial questions do you have for us?",
    recommendedDurationMinutes: 5
  },
  {
    id: 'group-discussion',
    title: 'Group Discussion & Team Standup',
    subtitle: 'Collaborative Problem Solving & Opinion Pitching',
    personaName: 'Aarav Patel',
    personaRole: 'Senior Software Engineer & Team Lead',
    description: 'Practice taking an active stance in an engineering architectural debate or campus group discussion without interrupting aggressively.',
    learningObjectives: [
      'Build respectfully on others’ points ("I agree with your point on reliability, and building on that...")',
      'Propose trade-off matrices instead of dogmatic opinions',
      'Keep your contributions concise, actionable, and collaborative'
    ],
    suggestedOpeningPrompt: "Our team is debating whether to stick with a monolithic architecture or transition our new service to serverless functions. What are your thoughts on this trade-off?",
    recommendedDurationMinutes: 6
  }
];

/**
 * Real-time Conversational Turn API Caller
 */
export async function fetchConversationalTurn(
  payload: ConversationalTurnRequest
): Promise<ConversationalTurnResponse> {
  try {
    const res = await fetch('/api/voice-interview/conversational-turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        return {
          spokenReply: data.spokenReply,
          displayMarkdown: data.displayMarkdown,
          emotionalTone: data.emotionalTone,
          suggestedPrompts: data.suggestedPrompts || [],
          turnMetrics: data.turnMetrics,
          sessionProgress: data.sessionProgress,
          source: data.source || 'gemini_ai'
        };
      }
    }
  } catch (err) {
    console.warn('[Voice Interview Service] Server conversational turn call failed, using client fallback:', err);
  }

  // Client-side fallback if server fails
  const candidate = payload.config?.candidateName || 'there';
  const turnsCount = (payload.conversationHistory?.length || 0) + 1;
  const isInterrupted = payload.interruptedPreviousTurn;

  if (payload.conversationMode === 'mock-interview') {
    const spokenReply = isInterrupted
      ? `Go right ahead, ${candidate}, I am listening!`
      : turnsCount <= 1
      ? `Hello ${candidate}, welcome to your interview. Let us start naturally: could you walk me through your engineering background and your core technical strengths?`
      : `That is a very thoughtful explanation. You highlighted the key principles. Now, how would you design this to handle unexpected scale or system bottlenecks?`;

    return {
      spokenReply,
      displayMarkdown: `**Interviewer**: ${spokenReply}`,
      emotionalTone: 'encouraging',
      suggestedPrompts: ['Can you give me a hint?', 'Let me walk through an example', 'Next question please'],
      turnMetrics: {
        relevanceScore: 80,
        clarityScore: 78,
        confidenceLevel: 'Moderate',
        keyStrengths: ['Articulated core engineering concepts directly'],
        improvementTip: 'Highlight concrete metrics and trade-offs in your answers.'
      },
      sessionProgress: {
        turnsCount,
        estimatedQuestionsCovered: Math.min(5, Math.ceil(turnsCount / 2)),
        readyForReport: turnsCount >= 6
      },
      source: 'fallback_assistant'
    };
  }

  return {
    spokenReply: isInterrupted
      ? `Go right ahead, I am listening!`
      : `That is a great point. Connecting theoretical concepts to real-world software systems is key in placements. Would you like to see a quick code example?`,
    displayMarkdown: `### PlaceMentor Coach\n\nThat is a great point! Connecting theoretical concepts to real-world software systems is key in placements.\n\n- **Tip**: State the main principle first, followed by concrete performance trade-offs.`,
    emotionalTone: 'explanatory',
    suggestedPrompts: ['Show me a code snippet', 'Explain it more simply', 'Ask me a practice question'],
    turnMetrics: {
      relevanceScore: 85,
      clarityScore: 82,
      confidenceLevel: 'High',
      keyStrengths: ['Good curiosity and relevant inquiry'],
      improvementTip: 'Connecting theory to memory and caching makes a strong impression.'
    },
    sessionProgress: {
      turnsCount,
      estimatedQuestionsCovered: 1,
      readyForReport: false
    },
    source: 'fallback_assistant'
  };
}

