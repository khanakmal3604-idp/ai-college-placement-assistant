export type PracticeSubjectId =
  | 'programming'
  | 'sql'
  | 'quant'
  | 'logical'
  | 'verbal'
  | 'dsa'
  | 'core-cs'
  | 'company-prep';

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionType =
  | 'multiple_choice'
  | 'coding'
  | 'sql_query'
  | 'numerical'
  | 'output_prediction';

export type ProgrammingLanguage = 'python' | 'java' | 'c';

export interface SqlTableSchema {
  tableName: string;
  columns: { name: string; type: string }[];
  rows: Record<string, any>[];
}

export interface CodingTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface PracticeQuestion {
  id: string;
  subjectId: PracticeSubjectId;
  subjectTitle: string;
  topic: string;
  difficulty: QuestionDifficulty;
  questionType: QuestionType;
  questionText: string;
  codeSnippet?: string;
  language?: ProgrammingLanguage;
  options?: {
    id: string;
    text: string;
  }[];
  correctAnswer: string; // Option ID for MCQ, expected numerical/string value, or reference query/code
  explanation: string;
  stepByStepSolution?: string[];
  hint?: string;
  relevantFormula?: string;
  tags: string[];
  sampleInput?: string;
  sampleOutput?: string;
  constraints?: string[];
  testCases?: CodingTestCase[];
  sqlSchema?: SqlTableSchema;
  expectedSqlOutput?: Record<string, any>[];
  companyTag?: string; // e.g. 'TCS NQT', 'Infosys', 'Wipro', etc.
  provenance?: 'Original Practice' | 'Company-Style Simulation' | 'Standard Academic Benchmark';
}

export interface UserQuestionAttempt {
  id: string;
  questionId: string;
  subjectId: PracticeSubjectId;
  topic: string;
  difficulty: QuestionDifficulty;
  userAnswer: string;
  isCorrect: boolean;
  timeSpentSeconds: number;
  attemptedAt: string;
  testId?: string; // Optional if part of timed test
}

export interface MockTestConfig {
  id: string;
  title: string;
  subjectId?: PracticeSubjectId | 'mixed';
  difficulty?: QuestionDifficulty | 'all';
  questionCount: number;
  durationMinutes: number;
  companyTag?: string;
}

export interface MockTestResult {
  id: string;
  config: MockTestConfig;
  completedAt: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  scorePercentage: number;
  timeTakenSeconds: number;
  userAnswers: Record<string, string>; // questionId -> answer
  topicBreakdown: Record<string, { total: number; correct: number }>;
}

export interface StudyWorkbookTopic {
  id: string;
  subjectId: PracticeSubjectId;
  subjectTitle: string;
  topicName: string;
  shortSummary: string;
  readTimeMinutes: number;
  learningObjectives: string[];
  concepts: {
    title: string;
    body: string;
    codeOrFormula?: string;
  }[];
  importantFormulasOrSyntax?: {
    label: string;
    formulaOrCode: string;
    notes?: string;
  }[];
  solvedExamples: {
    question: string;
    approach: string;
    solution: string;
    answer: string;
  }[];
  shortcutsAndPitfalls: {
    type: 'shortcut' | 'pitfall';
    title: string;
    description: string;
  }[];
  relatedTopics: string[];
}

export interface UserPracticeStats {
  totalAttempted: number;
  totalCorrect: number;
  overallAccuracy: number;
  categoryStats: Record<
    PracticeSubjectId,
    {
      attempted: number;
      correct: number;
      accuracy: number;
    }
  >;
  weakTopics: { topic: string; subject: string; accuracy: number; attempted: number }[];
  strongTopics: { topic: string; subject: string; accuracy: number; attempted: number }[];
  completedMockTestsCount: number;
  averageTestScore: number;
  bookmarkedQuestionIds: string[];
  lastStudiedTopic?: string;
}
