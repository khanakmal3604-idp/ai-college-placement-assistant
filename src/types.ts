export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: 'google';
  createdAt: string;
}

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
  weekNumber?: number;
  theme?: string;
  tasks?: string[];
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
  branch?: string;
  year?: string;
  details?: string;
}

export interface ProjectRecord {
  title: string;
  description: string;
  technologies?: string[];
  functionality?: string;
  contribution?: string;
  achievements?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface CertificationRecord {
  name: string;
  issuer?: string;
  date?: string;
  credentialId?: string;
  credentialUrl?: string;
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
  engineeringBranch?: string;
  skills: string[];
  education: EducationRecord[];
  projects: ProjectRecord[];
  workExperience: ExperienceRecord[];
  certifications: (string | CertificationRecord)[];
  achievements?: string[];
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
export type NavigationPage =
  | 'dashboard'
  | 'company-hub'
  | 'project-builder'
  | 'ai-copilot'
  | 'readiness-roadmap'
  | 'learning-progress'
  | 'compare-opportunities'
  | 'resume-analysis'
  | 'resume-builder'
  | 'job-matching'
  | 'preparation-plan'
  | 'interview-prep'
  | 'voice-interview'
  | 'practice-arena'
  | 'profile';

export type ResumeTemplateType = 'modern' | 'classic' | 'minimal';
export type ResumeSpacingType = 'compact' | 'standard' | 'relaxed';
export type ResumeFontType = 'sans' | 'serif' | 'mono';

export interface ResumeContactInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startYear?: string;
  endYear: string;
  cgpaOrPercentage?: string;
  location?: string;
  highlights?: string[];
}

export interface ResumeProject {
  id: string;
  title: string;
  technologies: string[];
  role?: string;
  liveUrl?: string;
  githubUrl?: string;
  bullets: string[];
}

export interface ResumeExperience {
  id: string;
  company: string;
  role: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  bullets: string[];
}

export interface ResumeSkillCategory {
  category: string;
  skills: string[];
}

export interface ResumeCertification {
  id: string;
  name: string;
  issuer: string;
  date?: string;
  credentialUrl?: string;
}

export interface ResumeAchievement {
  id: string;
  title: string;
  description?: string;
  year?: string;
}

export interface GeneratedResumeData {
  id: string;
  title: string;
  targetRole: string;
  targetCompany?: string;
  summary: string;
  contact: ResumeContactInfo;
  education: ResumeEducation[];
  skills: ResumeSkillCategory[];
  projects: ResumeProject[];
  experience: ResumeExperience[];
  certifications: ResumeCertification[];
  achievements: ResumeAchievement[];
  atsScoreEstimate?: number;
  atsFeedback?: string[];
  lastModified: string;
  generatedWithAi?: boolean;
  improvementNotes?: string[];
}

export interface CopilotActionLink {
  label: string;
  page: NavigationPage;
  description?: string;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isPersonalized?: boolean;
  sourceMode?: 'gemini' | 'context_heuristic' | 'general_advice';
  suggestedActions?: CopilotActionLink[];
  suggestedFollowups?: string[];
}

export interface CopilotStudentContext {
  candidateName?: string;
  targetCompany?: string;
  targetRole?: string;
  hasResume: boolean;
  resumeFileName?: string;
  skills: string[];
  educationSummary?: string;
  projectsSummary?: string;
  experienceSummary?: string;
  cgpa?: string;
  overallScore?: number;
  skillsMatchPercentage?: number;
  atsReadabilityScore?: number;
  missingSkills?: string[];
  strongSkills?: string[];
  roadmapCompletion?: number;
  roadmapCompletedCount?: number;
  nextMilestoneTitle?: string;
  learningStreak?: number;
  completedTasksCount?: number;
  totalTasksCount?: number;
  opportunityComparisonSummary?: string;
}

export type LearningTaskCategory =
  | 'Programming'
  | 'DSA'
  | 'Core Technical Skills'
  | 'Projects'
  | 'Resume'
  | 'Interview Practice';

export interface LearningTaskItem {
  id: string;
  title: string;
  category: LearningTaskCategory;
  isCompleted: boolean;
  completedAt?: string;
  dueDate?: string;
  source: 'roadmap' | 'prep_plan' | 'custom';
  sourceTitle?: string;
  actionPage?: NavigationPage;
  actionLabel?: string;
}

export interface LearningActivityLogEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  category: LearningTaskCategory;
  timestamp: string;
  localDate: string; // YYYY-MM-DD in user local timezone
}

export interface LearningProgressState {
  tasks: LearningTaskItem[];
  activityHistory: LearningActivityLogEntry[];
  lastUpdated: string;
}

export interface OpportunityInput {
  id: 'A' | 'B';
  company: string;
  role: string;
  jobDescription: string;
  requiredSkills: string[];
  eligibleBranches: string; // e.g. "Computer Science, IT", or "All Engineering Branches", or "" (not specified)
  location: string; // e.g. "Bengaluru (Hybrid)", "Remote", or "" (not specified)
  experienceRequired: string; // e.g. "0-1 years (Fresher)", "2+ years", or "" (not specified)
  salary: string; // e.g. "₹12-15 LPA", or "" (not specified)
  sourceType: 'user_entered' | 'active_match' | 'sample_preset' | 'campus_verified';
  sourceDetails?: string;
}

export type PreparationEffortLevel = 'Low' | 'Medium' | 'High';
export type BranchEligibilityStatus = 'Eligible' | 'Not eligible' | 'Unknown';

export interface OpportunityComparisonMetric {
  matchedSkills: string[];
  missingSkills: { name: string; impact: 'High' | 'Medium' | 'Low'; reason?: string }[];
  transferableSkills: string[];
  branchEligibility: BranchEligibilityStatus;
  branchReason: string;
  preparationEffort: PreparationEffortLevel;
  effortRationale: string;
  keyAttentionSkill: string;
  unknownFields: string[];
  fitScoreEstimate: number; // percentage 0-100 based on verified skills match
}

export interface OpportunityComparisonResult {
  opportunityA: OpportunityInput;
  opportunityB: OpportunityInput;
  metricA: OpportunityComparisonMetric;
  metricB: OpportunityComparisonMetric;
  recommendationHeadline: string;
  recommendationAnalysis: string;
  isBalancedTradeoff: boolean;
  recommendedOpportunity?: 'A' | 'B';
  tradeoffs: string[];
  disclaimer: string;
  comparedAt: string;
}

export type MilestoneStatus = 'not_started' | 'in_progress' | 'completed';

export interface MilestoneTask {
  id: string;
  label: string;
  isCompleted: boolean;
  autoDetected?: boolean;
}

export interface ReadinessMilestoneItem {
  id: number;
  title: string;
  description: string;
  status: MilestoneStatus;
  completionCriteria: string;
  actionLabel: string;
  actionPage?: NavigationPage;
  tasks: MilestoneTask[];
  category: 'Foundation' | 'Technical' | 'Portfolio & Alignment' | 'Interviews & Launch';
  roleRelevance?: string;
}

export interface RoadmapProgressState {
  milestoneStatuses: Record<number, MilestoneStatus>;
  taskCompletions: Record<string, boolean>;
  lastUpdated: string;
}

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

