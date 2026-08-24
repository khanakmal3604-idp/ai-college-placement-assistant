export interface UploadedFileMeta {
  name: string;
  size: number;
  type: string;
  lastModified?: number;
  previewUrl?: string;
  pageCount?: number;
  extractedText?: string;
}

export interface SkillCategoryBreakdown {
  category: string;
  matched: string[];
  missing: string[];
  score: number; // percentage 0 - 100
}

export interface StrongSkill {
  name: string;
  context: string;
  proficiency: 'Advanced' | 'Proficient' | 'Working Knowledge';
  matchLevel: 'Direct Match' | 'Transferable';
}

export interface MissingSkill {
  name: string;
  impact: 'High' | 'Medium' | 'Low';
  reason: string;
  learningTime: string;
  recommendedResource: string;
}

export interface KeyStrength {
  title: string;
  description: string;
  evidence: string;
}

export interface ActionableSuggestion {
  id: string;
  priority: 'P1' | 'P2' | 'P3';
  area: 'Resume Impact' | 'Project Enhancement' | 'Keywords / ATS' | 'Interview Alignment';
  currentObservation: string;
  suggestion: string;
  exampleSnippet?: string;
}

export interface PrepRoadmapItem {
  period: string;
  focus: string;
  milestones: string[];
}

export interface MockInterviewQuestion {
  question: string;
  category: 'Python' | 'SQL' | 'Machine Learning' | 'DSA' | 'HR' | 'Technical' | 'System Design & Problem Solving' | 'Behavioral / HR';
  reasonForAsking: string;
  idealAnswerTip: string;
}

export interface PlacementAnalysisResult {
  overallScore: number;
  matchStatus: 'High Match' | 'Competitive' | 'Moderate Gap' | 'Needs Significant Preparation';
  summaryHeadline: string;
  summaryText: string;
  analyzedAt: string;
  targetCompany: string;
  targetRole: string;
  resumeFileName: string;
  skillsMatchPercentage: number;
  atsReadabilityScore: number;
  isDemoPreview?: boolean;
  recommendedKeywords?: string[];
  skillBreakdown: SkillCategoryBreakdown[];
  strongSkills: StrongSkill[];
  missingSkills: MissingSkill[];
  keyStrengths: KeyStrength[];
  actionableSuggestions: ActionableSuggestion[];
  preparationRoadmap: PrepRoadmapItem[];
  mockInterviewQuestions: MockInterviewQuestion[];
}

export interface EducationRecord {
  degree: string;
  institution: string;
  year?: string;
  details?: string;
}

export interface ProjectRecord {
  title: string;
  description: string;
  technologies?: string[];
}

export interface ExperienceRecord {
  role: string;
  organization: string;
  duration?: string;
  highlights?: string[];
}

export interface ResumeAiAnalysis {
  candidateName: string;
  cgpa: string;
  skills: string[];
  education: EducationRecord[];
  projects: ProjectRecord[];
  workExperience: ExperienceRecord[];
  certifications: string[];
  summary?: string;
  analyzedAt?: string;
}

export interface SampleProfilePreset {
  id: string;
  title: string;
  company: string;
  role: string;
  resumeFileName: string;
  resumeFileSize: number;
  extractedText?: string;
  aiAnalysis?: ResumeAiAnalysis;
  jobDescription: string;
  result: PlacementAnalysisResult;
}

// Phase 6: AI Preparation Plan & Recommendations
export interface PrioritySkillGap {
  id: string;
  name: string;
  priority: 'High' | 'Medium' | 'Low';
  whyItMatters: string;
  estimatedLearningTime: string;
  category?: string;
  recommendedResources?: string[];
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  isCompleted?: boolean;
  estimatedHours?: number;
  type?: 'learning' | 'coding' | 'project' | 'revision' | 'interview';
}

export interface RoadmapWeek {
  id: string;
  weekNumber: 1 | 2 | 3 | 4;
  title: string;
  period: string; // e.g. "Week 1: Core Fundamentals & Primary Gap"
  focus: string;
  mainSkills: string[];
  topics: string[];
  practiceTasks: RoadmapTask[];
}

export interface PersonalizedRecommendations {
  resumeImprovements: {
    id: string;
    area: string;
    observation: string;
    recommendation: string;
    exampleBeforeAfter?: { before: string; after: string };
  }[];
  skillsToLearn: {
    skill: string;
    category: string;
    importance: 'Must Have' | 'Good to Have' | 'Bonus';
    targetProficiency: string;
    actionPlan: string;
  }[];
  projectRecommendations: {
    id: string;
    title: string;
    tagline: string;
    description: string;
    technologies: string[];
    relevanceToTargetRole: string;
    expectedOutcome: string;
  }[];
  practiceRecommendations: {
    id: string;
    title: string;
    platform: string;
    targetCount: string;
    focusAreas: string[];
    description: string;
  }[];
  interviewSuggestions: {
    id: string;
    roundType: string;
    coreAdvice: string;
    suggestedFocus: string[];
    dosAndDonts: { do: string; dont: string };
  }[];
}

export interface PriorityActionItem {
  id: string;
  title: string;
  tag: string;
  reason: string;
  timeCommitment: string;
  actionText: string;
}

export interface LearningPriorities {
  learnFirst: PriorityActionItem[];
  practiceNext: PriorityActionItem[];
  improveBeforeInterview: PriorityActionItem[];
}

export interface CandidateRecommendationInput {
  candidateName?: string;
  skills: string[];
  education?: EducationRecord[];
  projects?: ProjectRecord[];
  workExperience?: ExperienceRecord[];
  certifications?: string[];
  extractedResumeText?: string;
}

export interface JobRecommendationInput {
  targetCompany: string;
  targetRole: string;
  jobDescription: string;
  missingSkills?: MissingSkill[];
  strongSkills?: StrongSkill[];
  overallMatchScore?: number;
}

export interface AiPreparationPlan {
  id: string;
  isDemoPreview?: boolean;
  generatedAt: string;
  targetCompany: string;
  targetRole: string;
  prioritySkillGaps: PrioritySkillGap[];
  roadmapWeeks: RoadmapWeek[];
  personalizedRecommendations: PersonalizedRecommendations;
  learningPriorities: LearningPriorities;
}

// Phase 7: Interview Question Generator Types
export type InterviewQuestionCategory =
  | 'Python'
  | 'SQL'
  | 'Machine Learning'
  | 'Data Structures & Algorithms'
  | 'HR / Behavioral';

export type InterviewDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface InterviewQuestionItem {
  id: string;
  question: string;
  category: InterviewQuestionCategory;
  difficulty: InterviewDifficulty;
  whyTheyAskThis: string;
  sampleAnswer: string;
  keyConcepts: string[];
  practiceTips?: string;
  roleRelevance?: string;
  exampleFollowUp?: string;
}

export interface CandidateInterviewInput {
  candidateName?: string;
  skills: string[];
  projects?: ProjectRecord[];
  education?: EducationRecord[];
  workExperience?: ExperienceRecord[];
  extractedResumeText?: string;
}

export interface JobInterviewInput {
  targetCompany: string;
  targetRole: string;
  jobDescription: string;
}

export interface InterviewQuestionSet {
  id: string;
  targetCompany: string;
  targetRole: string;
  isDemoPreview?: boolean;
  generatedAt: string;
  questions: InterviewQuestionItem[];
}

