/**
 * Company Preparation Hub Types & Data Models
 * PlaceMentor AI PRO
 */

export type CompanyId =
  | 'tcs'
  | 'infosys'
  | 'wipro'
  | 'accenture'
  | 'cognizant'
  | 'capgemini'
  | 'deloitte'
  | 'amazon'
  | 'microsoft'
  | 'google'
  | 'zoho'
  | 'cisco'
  | 'goldman-sachs'
  | 'atlassian'
  | 'hcltech'
  | string;

export type CompanyHiringCategory =
  | 'Tier-1 Global Tech'
  | 'IT Services & Solutions'
  | 'Product & Fintech'
  | 'Consulting & Analytics';

export type PreparationDifficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export type CompanyQuestionTopic =
  | 'Quantitative Aptitude'
  | 'Logical Reasoning'
  | 'Verbal Ability'
  | 'Programming Fundamentals'
  | 'Data Structures & Algorithms'
  | 'OOP'
  | 'DBMS and SQL'
  | 'Operating Systems'
  | 'Computer Networks'
  | 'Projects & Resume'
  | 'Technical Interview'
  | 'HR & Behavioral';

export interface EntryLevelRole {
  title: string;
  category: string;
  packageRange?: string; // e.g. "3.5 - 7.0 LPA" or "24 - 44 LPA"
  description: string;
  keyTechnologies: string[];
}

export interface EligibilityCriteria {
  typicalMinCgpaOrPercentage: string;
  allowedBacklogs: string;
  academicGapAllowed: string;
  eligibleBranches: string[];
  verificationStatus: 'Typical Historical Campus Pattern' | 'Officially Verified for Current Cycle';
  lastVerifiedDate: string;
  disclaimer: string;
}

export interface RecruitmentRound {
  roundNumber: number;
  roundName: string;
  durationMinutes: number;
  format: 'Online Test' | 'F2F / Virtual Interview' | 'Group Discussion / Presentation' | 'Panel Discussion';
  purpose: string;
  testedAreas: string[];
  tacticalPrepTips: string[];
  typicalEliminationRate?: string;
}

export interface CompanyInfo {
  id: CompanyId;
  name: string;
  slug: string;
  tagline: string;
  category: CompanyHiringCategory;
  difficulty: PreparationDifficulty;
  brandColor: string; // Tailwind color class or hex
  overview: string;
  headquarters: string;
  careersUrl: string;
  mainBusinessAreas: string[];
  entryLevelRoles: EntryLevelRole[];
  coreTechnologies: string[];
  eligibilityCriteria: EligibilityCriteria;
  hiringProcess: {
    rounds: RecruitmentRound[];
    disclaimer: string;
    lastVerified: string;
  };
  quickStats: {
    typicalAptitudeWeight: string;
    codingDifficulty: string;
    primaryInterviewFocus: string;
  };
}

export interface CompanyQuestionOption {
  id: string;
  text: string;
}

export interface CompanyQuestion {
  id: string;
  companyId: CompanyId;
  topic: CompanyQuestionTopic;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  codeSnippet?: string;
  options?: CompanyQuestionOption[];
  correctAnswer?: string; // option id for MCQs
  sampleAnswer?: string; // for interview / HR / STAR questions
  explanation: string;
  stepByStepSolution?: string[];
  tags: string[];
  isAiGenerated?: boolean;
  sourceDisclaimer: string;
}

export interface CompanyCodingTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface CompanyCodingProblem {
  id: string;
  companyId: CompanyId;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  starterCode: {
    python: string;
    java: string;
    c: string;
  };
  testCases: CompanyCodingTestCase[];
  expectedApproach: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface CompanyPrepProgress {
  companyId: string;
  savedCompany: boolean;
  attemptedQuestionIds: string[];
  correctQuestionIds: string[];
  solvedCodingProblemIds: string[];
  completedTopicIds: string[];
  bookmarkedQuestionIds: string[];
  personalNotes: string;
  lastAccessedAt: string;
}

export interface PersonalizedPlanTask {
  id: string;
  title: string;
  reason: string;
  category: string;
  completed: boolean;
}

export interface PersonalizedPlanWeek {
  weekNumber: number;
  title: string;
  focus: string;
  tasks: PersonalizedPlanTask[];
}

export interface PersonalizedCompanyPlan {
  companyId: string;
  companyName: string;
  targetRole: string;
  overallMatchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  domainProjectAlignment: {
    projectName: string;
    alignmentReason: string;
  }[];
  weeks: PersonalizedPlanWeek[];
}
