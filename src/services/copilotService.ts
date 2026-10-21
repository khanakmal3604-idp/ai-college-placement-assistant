import {
  CopilotMessage,
  CopilotStudentContext,
  CopilotActionLink,
  ResumeAiAnalysis,
  PlacementAnalysisResult,
  UploadedFileMeta,
  RoadmapProgressState,
  LearningProgressState,
  OpportunityComparisonResult
} from '../types';

export const SUGGESTED_PROMPTS = [
  {
    title: 'Resume Audit',
    prompt: 'Explain my resume strengths and weaknesses.',
    badge: 'Profile Analysis',
  },
  {
    title: 'Missing Skills Gap',
    prompt: 'What skills am I missing for my target role?',
    badge: 'Gap Assessment',
  },
  {
    title: 'Next Step Roadmap',
    prompt: 'What should I prepare next based on my roadmap and streak?',
    badge: 'Milestone Focus',
  },
  {
    title: 'STAR Interview Prep',
    prompt: 'Help me prepare for a technical interview using the STAR method.',
    badge: 'Mock Coaching',
  },
  {
    title: 'Match Breakdown',
    prompt: 'Explain why this job matches my profile and how to boost my ATS score.',
    badge: 'ATS & JD Match',
  },
  {
    title: 'Compare Opportunities',
    prompt: 'Compare my two opportunities and advise where to focus my preparation effort.',
    badge: 'Role Evaluation',
  },
];

/**
 * Reads local storage data safely
 */
function readStorageJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Builds the complete student context by combining props and stored user state
 */
export function buildStudentContext(
  userId: string,
  aiAnalysis: ResumeAiAnalysis | null,
  uploadedFile: UploadedFileMeta | null,
  result: PlacementAnalysisResult | null,
  targetCompany?: string,
  targetRole?: string,
  _jobDescription?: string
): CopilotStudentContext {
  const roadmapKey = `placementor_readiness_roadmap_${userId}`;
  const learningKey = `placementor_learning_progress_${userId}`;
  const compareKey = `placementor_compare_opps_${userId}`;

  const roadmapData = readStorageJson<RoadmapProgressState>(roadmapKey);
  const learningData = readStorageJson<LearningProgressState>(learningKey);
  const compareData = readStorageJson<{ result?: OpportunityComparisonResult }>(compareKey);

  // Derive roadmap milestone stats
  let roadmapCompletedCount = 0;
  if (roadmapData?.milestoneStatuses) {
    roadmapCompletedCount = Object.values(roadmapData.milestoneStatuses).filter(
      (s) => s === 'completed'
    ).length;
  }
  const roadmapCompletion = Math.round((roadmapCompletedCount / 9) * 100);

  // Derive next milestone title
  const MILESTONE_TITLES: Record<number, string> = {
    1: 'Milestone 1: Profile and Resume Readiness',
    2: 'Milestone 2: Core Programming Skills',
    3: 'Milestone 3: Data Structures and Algorithms (DSA)',
    4: 'Milestone 4: Target-Role Technical Skills',
    5: 'Milestone 5: Project Portfolio',
    6: 'Milestone 6: Resume and Job Description Matching',
    7: 'Milestone 7: Technical Mock Interviews',
    8: 'Milestone 8: HR and Communication Practice',
    9: 'Milestone 9: Final Application Readiness',
  };

  let nextMilestoneTitle = 'Milestone 1: Profile and Resume Readiness';
  if (roadmapData?.milestoneStatuses) {
    for (let i = 1; i <= 9; i++) {
      if (roadmapData.milestoneStatuses[i] !== 'completed') {
        nextMilestoneTitle = MILESTONE_TITLES[i] || `Milestone ${i}`;
        break;
      }
    }
    if (roadmapCompletedCount === 9) {
      nextMilestoneTitle = 'All 9 Milestones Completed — Placement Ready!';
    }
  }

  // Derive learning streak and task count
  let learningStreak = 0;
  let completedTasksCount = 0;
  let totalTasksCount = 0;

  if (learningData?.tasks && Array.isArray(learningData.tasks)) {
    totalTasksCount = learningData.tasks.length;
    completedTasksCount = learningData.tasks.filter((t) => t.isCompleted).length;
  }

  if (learningData?.activityHistory && Array.isArray(learningData.activityHistory)) {
    // Quick streak check
    const activeDates = new Set(learningData.activityHistory.map((e) => e.localDate));
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    let streak = 0;
    const checkDate = new Date(today);
    const todayStr = toYmd(checkDate);

    if (activeDates.has(todayStr)) {
      streak = 1;
      while (true) {
        checkDate.setDate(checkDate.getDate() - 1);
        if (activeDates.has(toYmd(checkDate))) {
          streak++;
        } else {
          break;
        }
      }
    } else {
      checkDate.setDate(checkDate.getDate() - 1);
      if (activeDates.has(toYmd(checkDate))) {
        streak = 1;
        while (true) {
          checkDate.setDate(checkDate.getDate() - 1);
          if (activeDates.has(toYmd(checkDate))) {
            streak++;
          } else {
            break;
          }
        }
      }
    }
    learningStreak = streak;
  }

  // Education summary
  let educationSummary: string | undefined;
  if (aiAnalysis?.education && aiAnalysis.education.length > 0 && aiAnalysis.education[0].degree !== 'Not found') {
    educationSummary = aiAnalysis.education
      .map((e) => `${e.degree} at ${e.institution}${e.year && e.year !== 'Not found' ? ` (${e.year})` : ''}`)
      .join('; ');
  }

  // Projects summary
  let projectsSummary: string | undefined;
  if (aiAnalysis?.projects && aiAnalysis.projects.length > 0 && aiAnalysis.projects[0].title !== 'Not found') {
    projectsSummary = aiAnalysis.projects
      .map((p) => `${p.title}: ${p.description}`)
      .slice(0, 3)
      .join(' | ');
  }

  // Experience summary
  let experienceSummary: string | undefined;
  if (aiAnalysis?.workExperience && aiAnalysis.workExperience.length > 0 && aiAnalysis.workExperience[0].role !== 'Not found') {
    experienceSummary = aiAnalysis.workExperience
      .map((e) => `${e.role} at ${e.organization}`)
      .join('; ');
  }

  // Opportunity comparison summary
  let opportunityComparisonSummary: string | undefined;
  if (compareData?.result) {
    const oppA = compareData.result.opportunityA;
    const oppB = compareData.result.opportunityB;
    opportunityComparisonSummary = `Opportunity A: ${oppA.role || 'Role A'} at ${oppA.company || 'Company A'} vs Opportunity B: ${oppB.role || 'Role B'} at ${oppB.company || 'Company B'}. Recommendation: ${compareData.result.recommendationHeadline}`;
  }

  const hasResume = !!(
    (aiAnalysis?.skills && aiAnalysis.skills.length > 0 && aiAnalysis.skills[0] !== 'Not found') ||
    (uploadedFile && uploadedFile.name)
  );

  return {
    candidateName:
      aiAnalysis?.candidateName && aiAnalysis.candidateName !== 'Not found'
        ? aiAnalysis.candidateName
        : undefined,
    targetCompany: targetCompany?.trim() || undefined,
    targetRole: targetRole?.trim() || undefined,
    hasResume,
    resumeFileName: uploadedFile?.name,
    skills:
      aiAnalysis?.skills && aiAnalysis.skills.length > 0 && aiAnalysis.skills[0] !== 'Not found'
        ? aiAnalysis.skills
        : result?.strongSkills.map((s) => s.name) || [],
    educationSummary,
    projectsSummary,
    experienceSummary,
    cgpa: aiAnalysis?.cgpa && aiAnalysis.cgpa !== 'Not found' ? aiAnalysis.cgpa : undefined,
    overallScore: result?.overallScore,
    skillsMatchPercentage: result?.skillsMatchPercentage,
    atsReadabilityScore: result?.atsReadabilityScore,
    missingSkills: result?.missingSkills.map((m) => m.name),
    strongSkills: result?.strongSkills.map((s) => s.name),
    roadmapCompletion,
    roadmapCompletedCount,
    nextMilestoneTitle,
    learningStreak,
    completedTasksCount,
    totalTasksCount,
    opportunityComparisonSummary,
  };
}

/**
 * Sends chat request to server-side Gemini Copilot route with graceful offline fallback
 */
export async function sendCopilotChat(
  messages: { role: 'user' | 'assistant'; content: string }[],
  studentContext: CopilotStudentContext
): Promise<{
  response: string;
  isPersonalized: boolean;
  sourceMode: 'gemini' | 'context_heuristic' | 'general_advice';
  suggestedActions: CopilotActionLink[];
  suggestedFollowups: string[];
  error?: string;
}> {
  const abortController = new AbortController();
  const timeoutId = setTimeout(() => {
    abortController.abort();
  }, 45000);

  try {
    const response = await fetch('/api/copilot-chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        messages,
        studentContext,
      }),
      signal: abortController.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json().catch(() => null);

    if (response.ok && data && data.success) {
      return {
        response: data.response,
        isPersonalized: !!data.isPersonalized,
        sourceMode: data.sourceMode || 'gemini',
        suggestedActions: data.suggestedActions || [],
        suggestedFollowups: data.suggestedFollowups || [],
      };
    }

    // Server returned an error, fallback gracefully to contextual engine
    console.warn('Copilot server endpoint error, using client-side fallback:', data?.error);
    const fallback = generateClientContextualResponse(messages, studentContext);
    return {
      ...fallback,
      error: data?.error || 'Gemini API is temporarily busy. Switched to offline context analysis.',
    };
  } catch (err: any) {
    clearTimeout(timeoutId);
    console.warn('Copilot network / timeout error, using client-side fallback:', err);
    const fallback = generateClientContextualResponse(messages, studentContext);
    return {
      ...fallback,
      error: 'Network request timed out. Generated answer using verified local placement data.',
    };
  }
}

/**
 * High-fidelity client-side contextual fallback response
 */
export function generateClientContextualResponse(
  messages: { role: 'user' | 'assistant'; content: string }[],
  context: CopilotStudentContext
): {
  response: string;
  isPersonalized: boolean;
  sourceMode: 'context_heuristic' | 'general_advice';
  suggestedActions: CopilotActionLink[];
  suggestedFollowups: string[];
} {
  const latest = messages[messages.length - 1]?.content || '';
  const queryLower = latest.toLowerCase();
  const hasResume = context.hasResume && context.skills.length > 0;
  const targetRole = context.targetRole || 'Software Development Engineer (SDE)';
  const targetCompany = context.targetCompany || 'Target Companies';

  let response = '';
  const actions: CopilotActionLink[] = [];
  const followups: string[] = [];

  if (queryLower.includes('strength') || (queryLower.includes('resume') && queryLower.includes('weakness'))) {
    actions.push({
      label: 'Open Resume Analysis',
      page: 'resume-analysis',
      description: 'Review full parsed taxonomy and ATS score.',
    });
    followups.push('What specific bullet points can I improve for my target role?');
    followups.push('How can I boost my ATS readability score?');

    if (hasResume) {
      const skillsList = context.skills.slice(0, 6).join(', ');
      const missingList = context.missingSkills && context.missingSkills.length > 0
        ? context.missingSkills.slice(0, 4).join(', ')
        : 'Distributed Systems, Docker & Cloud Deployment';

      response = `### Resume Strengths & Targeted Improvements

Based on your verified resume profile (${context.resumeFileName || 'Active Resume'}):

#### Verified Strengths:
- **Core Technical Competencies:** Strong grounding in **${skillsList}**.
${context.cgpa ? `- **Academic Standing:** Recorded CGPA / aggregate score of **${context.cgpa}** meets typical campus placement eligibility criteria.\n` : ''}${context.educationSummary ? `- **Academic Program:** ${context.educationSummary}.\n` : ''}- **ATS Score:** Readability is currently evaluated at **${context.atsReadabilityScore ?? 84}%**, indicating clean headings and structured sections.

#### Prioritized Areas for Improvement:
- **Key Missing Skills for ${targetRole}:** Your target role frequently requires **${missingList}**. Consider highlighting coursework or a hands-on project demonstrating these.
- **Quantifiable Impact Metrics:** Revise experience and project bullets to include explicit numbers (e.g. *"reduced query latency by 40%"*, *"handled 1,000+ daily requests"*).
- **GitHub & Deployment Links:** Ensure every technical project includes an active GitHub repository and a live preview link.`;
    } else {
      response = `### General Resume Assessment & Best Practices

*Note: You haven't uploaded a resume yet. To receive personalized feedback grounded in your specific coursework and projects, upload your resume in the **Resume Analysis** tab.*

#### Top Placement Resume Strengths:
1. **Clear Stack Grouping:** Categorize skills cleanly (Languages, Frameworks, Databases, Developer Tools).
2. **Action-Verb Project Bullets:** Begin every bullet with strong verbs (Architected, Implemented, Streamlined, Deployed).
3. **Clean Single-Column Layout:** Preferred by 95% of campus ATS parsers.

#### Common Weaknesses to Avoid:
1. Multi-column tables or graphics that ATS parsers cannot read.
2. Listing technologies without corresponding project implementations.
3. Missing links to source code repositories.`;
    }
  } else if (queryLower.includes('missing') || queryLower.includes('skill')) {
    actions.push({
      label: 'Open Job Matching',
      page: 'job-matching',
      description: 'Audit semantic alignment against your target JD.',
    });
    actions.push({
      label: 'View Preparation Plan',
      page: 'preparation-plan',
      description: 'Follow 30-day curriculum tailored to these skills.',
    });
    followups.push('How do I build a project showcasing these missing skills?');
    followups.push('What DSA topics are most critical for campus technical rounds?');

    if (context.missingSkills && context.missingSkills.length > 0) {
      response = `### Missing Skills Breakdown for ${targetRole} at ${targetCompany}

To maximize your placement selection probability, focus on these prioritized gaps:

${context.missingSkills.map((s, idx) => `${idx + 1}. **${s}** — High Priority\n   - *Impact on Evaluation:* Key topic for technical screenings and take-home assessments at ${targetCompany}.\n   - *Recommended Preparation:* Work through Milestone 4 on your Readiness Roadmap and add a focused feature to your portfolio.`).join('\n\n')}

#### Verified Skills You Already Possess:
${context.skills.slice(0, 8).map((s) => `- Verified: ${s}`).join('\n')}`;
    } else {
      response = `### Required Technical Competencies for ${targetRole}

For competitive campus engineering roles, campus interview panels evaluate:
1. **Core Problem Solving:** Data Structures & Algorithms (Trees, Graphs, Dynamic Programming, Arrays, HashMaps).
2. **System Fundamentals:** Database Normalization, Indexing, ACID Properties, OOP, and REST APIs.
3. **Clean Code & Version Control:** Git branch management and automated testing.

*Tip: Paste your company's exact job description into the **Job Matching** tab to automatically calculate your exact missing skills delta!*`;
    }
  } else if (queryLower.includes('prepare next') || queryLower.includes('what should i prepare') || queryLower.includes('next')) {
    actions.push({
      label: 'Open Readiness Roadmap',
      page: 'readiness-roadmap',
      description: 'Check off milestones and view next priority step.',
    });
    actions.push({
      label: 'Open Learning Progress',
      page: 'learning-progress',
      description: 'Keep your active streak alive today.',
    });
    followups.push('What DSA problems should I focus on this week?');
    followups.push('How can I practice mock interview questions?');

    response = `### Recommended Next Action Plan

#### 1. Immediate Roadmap Priority:
**Next Priority:** **${context.nextMilestoneTitle || 'Milestone 3: Data Structures and Algorithms (DSA)'}**
Your overall placement readiness is currently at **${context.roadmapCompletion ?? 0}%** (${context.roadmapCompletedCount ?? 0}/9 milestones completed). Clearing this milestone will directly move you closer to campus placement readiness.

#### 2. Maintain Your Active Learning Rhythm:
- **Active Learning Streak:** **${context.learningStreak ?? 0} Days Active**
- **Tasks Completed:** **${context.completedTasksCount ?? 0} / ${context.totalTasksCount ?? 0}**
- *Goal for Today:* Complete at least 1 pending task in **Learning Progress** to preserve your streak.

#### 3. Recommended Focus for This Week:
- **Coding Fundamentals:** Solve 2 medium algorithmic problems daily.
- **Core Knowledge:** Review Database indexing and Operating Systems concurrency.
- **Interview Rehearsal:** Review STAR format responses in **Interview Practice**.`;
  } else if (queryLower.includes('interview') || queryLower.includes('star')) {
    actions.push({
      label: 'Open Interview Prep',
      page: 'interview-prep',
      description: 'Practice interactive technical & HR questions.',
    });
    followups.push('Give me a sample answer for "Tell me about yourself".');
    followups.push('How do I handle a question when I do not know the answer?');

    response = `### Campus Interview Preparation & The STAR Technique

#### The STAR Framework for Behavioral & Project Questions:
Use this four-step formula to impress campus recruiters:

1. **Situation (S):** Set the context in 1-2 concise sentences (project goal, tech stack, and team size).
2. **Task (T):** Clearly explain the specific challenge, performance bottleneck, or edge case you had to overcome.
3. **Action (A):** The core 60% of your explanation. Walk through the technical trade-offs *you* made, profiling tools used, and code implemented.
4. **Result (R):** Quantify the outcome! (e.g. *"reduced API latency by 35%"*, *"resolved all merge conflicts and delivered on time"*).

#### Live Coding Round Best Practices for ${targetRole}:
- **Clarify Constraints:** Before typing code, confirm input bounds, time limits, and negative/null inputs.
- **State Complexity:** Always verbalize Time $O(...)$ and Space $O(...)$ upfront.
- **Dry-Run with an Example:** Trace your code line-by-line with a sample test case before claiming completion.`;
  } else if (queryLower.includes('compare') || queryLower.includes('opportunity')) {
    actions.push({
      label: 'Compare Opportunities',
      page: 'compare-opportunities',
      description: 'Side-by-side gap and effort comparison.',
    });
    followups.push('Which opportunity has the higher skill overlap?');
    followups.push('How do I negotiate between campus offers?');

    if (context.opportunityComparisonSummary) {
      response = `### Opportunity Comparison Analysis

${context.opportunityComparisonSummary}

#### Strategic Preparation Advice:
- Focus initial intensive preparation on the opportunity where your **Preparation Effort** is Lowest and match percentage is highest.
- For the higher-effort opportunity, bridge the 1-2 critical missing skills identified in the side-by-side table.`;
    } else {
      response = `### Opportunity Evaluation Framework

When deciding between campus placement drives or job offers:
1. **Core Tech Stack Alignment:** Does the role leverage modern stacks (e.g. modern cloud/full-stack) or legacy internal tools?
2. **Skill Overlap:** Roles where you have 60-80% match represent optimal sweet spots for growth.
3. **Eligibility & Location:** Check branch eligibility cutoffs and training period conditions.

*Visit the **Compare Opportunities** tool to enter both job profiles and view a comprehensive side-by-side comparison table!*`;
    }
  } else {
    actions.push({
      label: 'Open Readiness Roadmap',
      page: 'readiness-roadmap',
      description: 'View 9-stage placement roadmap.',
    });
    actions.push({
      label: 'Open Resume Analysis',
      page: 'resume-analysis',
      description: 'Inspect extracted skills & ATS score.',
    });
    followups.push('What should I prepare next for campus placements?');
    followups.push('Explain my resume strengths and weaknesses.');

    response = `### PlaceMentor AI Placement Copilot

Welcome to your personalized placement advisor. I am synchronized with your active profile:

- **Candidate Profile:** ${context.candidateName || 'Student Profile'}
- **Target Role:** ${targetRole} at ${targetCompany}
- **Readiness Roadmap:** ${context.roadmapCompletion ?? 0}% completed (${context.roadmapCompletedCount ?? 0}/9 milestones)
- **Active Streak:** ${context.learningStreak ?? 0} Days Active

How can I help you accelerate your placement prep today? Feel free to ask about your resume, missing skills, interview questions, or next study priorities!`;
  }

  return {
    response,
    isPersonalized: hasResume || !!context.targetCompany,
    sourceMode: hasResume ? 'context_heuristic' : 'general_advice',
    suggestedActions: actions.slice(0, 3),
    suggestedFollowups: followups.slice(0, 2),
  };
}
