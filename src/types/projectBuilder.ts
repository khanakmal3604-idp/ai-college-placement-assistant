export type ProjectDomain =
  | 'Artificial Intelligence & ML'
  | 'Full-Stack Web Development'
  | 'Frontend & Mobile App'
  | 'Data Science & Analytics'
  | 'Cloud, DevOps & Microservices'
  | 'Cybersecurity & Network Security'
  | 'Internet of Things & Embedded'
  | 'Systems & Backend Engineering';

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  deliverable: string;
  isCompleted: boolean;
  notes?: string;
  completedAt?: string;
}

export interface ProjectPhase {
  number: number;
  name: string;
  shortDesc: string;
  tasks: ProjectTask[];
}

export interface ProjectModule {
  name: string;
  purpose: string;
  technologies: string[];
  keyComponents: string[];
}

export interface ProjectArchitecture {
  overview: string;
  frontendLayer: string;
  backendLayer: string;
  databaseLayer: string;
  storageOrCacheLayer?: string;
  externalServices?: string[];
  securityConsiderations: string[];
  folderStructure: string;
}

export interface ProjectTestCase {
  id: string;
  name: string;
  category: 'Functional' | 'Edge Case' | 'Security' | 'Performance';
  description: string;
  input: string;
  expectedOutput: string;
  status: 'pending' | 'passed' | 'failed';
  actualResult?: string;
}

export interface StarterCodeSnippet {
  fileName: string;
  language: 'typescript' | 'javascript' | 'python' | 'sql' | 'dockerfile';
  code: string;
  description: string;
}

export interface ProjectTemplate {
  id: string;
  title: string;
  shortTagline: string;
  domain: ProjectDomain;
  difficulty: ProjectDifficulty;
  estimatedHours: number;
  targetRoles: string[];
  problemStatement: string;
  targetAudience: string;
  keyFeatures: string[];
  prerequisites: string[];
  techStack: {
    category: string;
    technologies: string[];
  }[];
  architecture: ProjectArchitecture;
  modules: ProjectModule[];
  phases: ProjectPhase[];
  testSuite: ProjectTestCase[];
  starterSnippets: StarterCodeSnippet[];
  interviewDiscussionPoints: {
    question: string;
    suggestedFocus: string;
  }[];
  portfolioHighlights: {
    challengeFaced: string;
    solutionApproach: string;
    measurableImpact: string;
  };
}

export interface ActiveProjectState {
  templateId: string;
  title: string;
  domain: ProjectDomain;
  difficulty: ProjectDifficulty;
  startedAt: string;
  lastActiveAt: string;
  completedTaskIds: string[];
  customNotes: { id: string; timestamp: string; title: string; content: string }[];
  architecturalDecisions: { id: string; timestamp: string; decision: string; rationale: string }[];
  testCaseResults: Record<string, { status: 'pending' | 'passed' | 'failed'; actualResult?: string }>;
  customSnippets: { id: string; fileName: string; language: string; code: string }[];
  isCustomGenerated?: boolean;
  customDetails?: Partial<ProjectTemplate>;
}

export interface ProjectMentorMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  content: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  suggestedNextStep?: string;
}

export interface ResumePortfolioOutput {
  projectTitle: string;
  techStackFormatted: string;
  githubReadmeSnippet: string;
  resumeAtsBullets: string[];
  portfolioSummary: string;
  interviewTalkingPoints: {
    topic: string;
    talkingPoint: string;
  }[];
  generatedAt: string;
}

export interface StudentProfileContext {
  fullName?: string;
  education?: string;
  branch?: string;
  technicalSkills?: string[];
  frameworks?: string[];
  languages?: string[];
  tools?: string[];
  experienceLevel?: string;
  targetRole?: string;
  targetCompany?: string;
  existingProjects?: string[];
  missingSkills?: string[];
}
