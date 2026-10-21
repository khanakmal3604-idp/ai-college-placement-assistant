export type InterviewType =
  | 'hr'
  | 'technical'
  | 'behavioral'
  | 'managerial'
  | 'company-specific';

export type ExperienceLevel = 'fresher' | 'junior' | 'mid' | 'senior';

export type InterviewDifficulty = 'easy' | 'moderate' | 'challenging';

export interface InterviewSetupConfig {
  interviewType: InterviewType;
  targetRole: string;
  targetCompany: string;
  experienceLevel: ExperienceLevel;
  difficulty: InterviewDifficulty;
  questionCount: 5 | 10 | 15;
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
