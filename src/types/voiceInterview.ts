export type InterviewType =
  | 'hr'
  | 'technical'
  | 'behavioral'
  | 'mixed'
  | 'managerial'
  | 'company-specific';

export type ExperienceLevel = 'fresher' | 'junior' | 'mid' | 'senior';

export type InterviewDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'easy'
  | 'moderate'
  | 'challenging';

export interface InterviewSetupConfig {
  interviewType: InterviewType;
  targetRole: string;
  targetCompany: string;
  experienceLevel: ExperienceLevel;
  difficulty: InterviewDifficulty;
  questionCount: 5 | 10 | 15;
  topic?: string; // e.g. Python, Java, DSA, SQL, DBMS, OS, Networking, Communication, etc.
  jobDescription?: string;
  skills?: string[];
}

export interface InterviewQuestion {
  id: string;
  questionNumber: number;
  category: string;
  questionText: string;
  intentWhyAsked: string;
  evaluationCriteria: string[];
  isFollowUp?: boolean;
  parentQuestionId?: string;
  suggestedStructure?: string; // e.g. STAR, Problem-Approach-Tradeoffs
  source: 'gemini_ai' | 'fallback_bank';
}

export interface CandidateAnswer {
  questionId: string;
  transcript: string;
  inputMethod: 'speech' | 'typed';
  timeSpentSeconds: number;
  submittedAt: string;
}

export type AnswerJudgment = 'correct' | 'partially_correct' | 'incorrect';

export interface ConversationalTurnEvaluation {
  judgment: AnswerJudgment;
  conversationalFeedback: string; // Brief verbal response: e.g. "Nice! That's correct..."
  conciseExplanation: string; // Clear conceptual explanation
  improvementTip: string; // One practical interview delivery tip
  score: number; // 0 - 100 derived from actual evaluation
  suggestedFollowUp?: string | null;
  evaluationSource: 'gemini_ai' | 'rule_based_heuristic';
}

export interface MockInterviewMessage {
  id: string;
  sender: 'ai' | 'candidate';
  text: string;
  spokenAudioText?: string;
  timestamp: string;
  questionNumber?: number; // 1 to 5 for primary questions
  isPrimaryQuestion?: boolean;
  isFollowUp?: boolean;
  evaluation?: ConversationalTurnEvaluation;
  isGreeting?: boolean;
}

export interface AnswerEvaluation {
  questionId: string;
  score: number; // 0 - 100
  relevanceScore: number; // 0 - 100
  completenessScore: number; // 0 - 100
  clarityScore: number; // 0 - 100
  strengths: string[];
  improvementAreas: string[];
  suggestedImprovedAnswer: string;
  keyTakeaway: string;
  evaluationSource: 'gemini_ai' | 'rule_based_heuristic';
}

export interface CategoryScores {
  relevance: number;
  completeness: number;
  technicalAccuracy?: number;
  clarity: number;
  structure: number;
}

export interface RecommendedNextStep {
  topic: string;
  action: string;
  page?: 'practice-arena' | 'preparation-plan' | 'readiness-roadmap' | 'resume-builder';
}

export interface InterviewSessionReport {
  id: string;
  userId?: string;
  candidateName?: string;
  config: InterviewSetupConfig;
  startTime: string;
  endTime: string;
  totalDurationSeconds: number;
  overallScore: number; // 0 - 100
  categoryScores: CategoryScores;
  questions: InterviewQuestion[];
  answers: CandidateAnswer[];
  evaluations: AnswerEvaluation[];
  overallStrengths: string[];
  criticalImprovementAreas: string[];
  recommendedNextSteps: RecommendedNextStep[];
  disclaimer: string;
  aiEvaluationUsed: boolean;
}

export type AudioPermissionStatus = 'prompt' | 'granted' | 'denied' | 'unsupported';

export type InterviewerState =
  | 'idle'
  | 'speaking'
  | 'listening'
  | 'evaluating'
  | 'paused'
  | 'completed';

// ==================== MODE 2: DOUBT SOLVING TYPES ====================

export interface DoubtSolveMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  spokenSummary?: string; // Concise spoken version for SpeechSynthesis
  codeSnippet?: string;
  analogy?: string;
  suggestedFollowUps?: string[];
  timestamp: string;
  source?: 'gemini_ai' | 'fallback_tutor';
  isError?: boolean;
  canRetry?: boolean;
  retryQuery?: string;
}

export interface DoubtSolveResponse {
  textResponse: string;
  spokenSummary: string;
  codeSnippet?: string;
  analogy?: string;
  suggestedFollowUps: string[];
  source: 'gemini_ai' | 'fallback_tutor';
}

export interface DoubtSessionRecord {
  id: string;
  userId?: string;
  title: string;
  topic?: string;
  createdAt: string;
  updatedAt: string;
  messages: DoubtSolveMessage[];
}

// ==================== REAL-TIME CONVERSATIONAL ASSISTANT TYPES ====================

export type ConversationMode = 'mock-interview' | 'doubt-solving' | 'conversation-practice';

export type PracticeScenarioId =
  | 'self-introduction'
  | 'recruiter-screening'
  | 'project-explanation'
  | 'salary-negotiation'
  | 'group-discussion';

export interface PracticeScenario {
  id: PracticeScenarioId;
  title: string;
  subtitle: string;
  personaName: string;
  personaRole: string;
  description: string;
  learningObjectives: string[];
  suggestedOpeningPrompt: string;
  recommendedDurationMinutes: number;
}

export interface ConversationalTurnMetrics {
  relevanceScore: number;
  clarityScore: number;
  confidenceLevel: 'High' | 'Moderate' | 'Developing' | 'Needs Practice';
  keyStrengths: string[];
  improvementTip: string;
}

export interface ConversationalTurnRequest {
  conversationMode: ConversationMode;
  userUtterance: string;
  conversationHistory: {
    role: 'assistant' | 'user';
    content: string;
    spokenText?: string;
    timestamp?: string;
  }[];
  interruptedPreviousTurn?: boolean;
  config?: {
    targetCompany?: string;
    targetRole?: string;
    interviewType?: InterviewType;
    difficulty?: InterviewDifficulty;
    experienceLevel?: ExperienceLevel;
    topic?: string;
    practiceScenario?: string;
    candidateName?: string;
    jobDescription?: string;
    skills?: string[];
  };
}

export interface ConversationalTurnResponse {
  spokenReply: string;
  displayMarkdown: string;
  emotionalTone?: 'encouraging' | 'probing' | 'reassuring' | 'impressed' | 'explanatory';
  suggestedPrompts: string[];
  turnMetrics?: ConversationalTurnMetrics;
  sessionProgress?: {
    turnsCount: number;
    estimatedQuestionsCovered: number;
    readyForReport: boolean;
  };
  source: 'gemini_ai' | 'fallback_assistant';
}
