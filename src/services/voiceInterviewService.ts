import {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  InterviewSessionReport,
  AudioPermissionStatus
} from '../types/voiceInterview';

const STORAGE_KEY_PREFIX = 'placementor_voice_sessions_';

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
