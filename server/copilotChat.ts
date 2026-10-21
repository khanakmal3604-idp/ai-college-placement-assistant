import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

export interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface StudentContextInput {
  candidateName?: string;
  targetCompany?: string;
  targetRole?: string;
  hasResume?: boolean;
  resumeFileName?: string;
  skills?: string[];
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

export interface CopilotChatOutput {
  response: string;
  isPersonalized: boolean;
  sourceMode: 'gemini' | 'context_heuristic' | 'general_advice';
  suggestedActions: { label: string; page: string; description: string }[];
  suggestedFollowups: string[];
}

export async function generateCopilotResponse(
  messages: ChatMessageInput[],
  studentContext?: StudentContextInput
): Promise<CopilotChatOutput> {
  const apiKey = process.env.GEMINI_API_KEY;

  const hasPersonalData = !!(
    (studentContext?.skills && studentContext.skills.length > 0) ||
    studentContext?.targetCompany ||
    studentContext?.targetRole ||
    studentContext?.overallScore !== undefined ||
    studentContext?.roadmapCompletion !== undefined
  );

  // Fallback heuristic if API key is missing
  if (!apiKey) {
    return generateHeuristicCopilotResponse(messages, studentContext);
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const latestUserMessage = messages[messages.length - 1]?.content || '';

  // Construct grounded student context summary for system instructions
  const contextSummaryParts: string[] = [];
  if (studentContext?.candidateName && studentContext.candidateName !== 'Candidate' && studentContext.candidateName !== 'Not found') {
    contextSummaryParts.push(`Candidate Name: ${studentContext.candidateName}`);
  }
  if (studentContext?.targetCompany || studentContext?.targetRole) {
    contextSummaryParts.push(
      `Target Role: ${studentContext.targetRole || 'Not specified'} at Company: ${studentContext.targetCompany || 'Not specified'}`
    );
  }
  if (studentContext?.skills && studentContext.skills.length > 0) {
    contextSummaryParts.push(`Verified Extracted Skills (${studentContext.skills.length}): ${studentContext.skills.join(', ')}`);
  }
  if (studentContext?.cgpa && studentContext.cgpa !== 'Not found') {
    contextSummaryParts.push(`Academic Score / CGPA: ${studentContext.cgpa}`);
  }
  if (studentContext?.educationSummary) {
    contextSummaryParts.push(`Education: ${studentContext.educationSummary}`);
  }
  if (studentContext?.projectsSummary) {
    contextSummaryParts.push(`Projects on Resume: ${studentContext.projectsSummary}`);
  }
  if (studentContext?.experienceSummary) {
    contextSummaryParts.push(`Work / Internship Experience: ${studentContext.experienceSummary}`);
  }
  if (studentContext?.overallScore !== undefined) {
    contextSummaryParts.push(
      `Job Match Alignment Score: ${studentContext.overallScore}% (Skills Match: ${studentContext.skillsMatchPercentage ?? 'N/A'}%, ATS Score: ${studentContext.atsReadabilityScore ?? 'N/A'}%)`
    );
  }
  if (studentContext?.missingSkills && studentContext.missingSkills.length > 0) {
    contextSummaryParts.push(`Prioritized Missing Skills for Target Role: ${studentContext.missingSkills.join(', ')}`);
  }
  if (studentContext?.strongSkills && studentContext.strongSkills.length > 0) {
    contextSummaryParts.push(`Strong Matched Skills: ${studentContext.strongSkills.join(', ')}`);
  }
  if (studentContext?.roadmapCompletion !== undefined) {
    contextSummaryParts.push(
      `Placement Readiness Roadmap: ${studentContext.roadmapCompletion}% complete (${studentContext.roadmapCompletedCount ?? 0}/9 milestones completed). Next Milestone: ${studentContext.nextMilestoneTitle || 'In Progress'}`
    );
  }
  if (studentContext?.learningStreak !== undefined) {
    contextSummaryParts.push(
      `Learning Rhythm: ${studentContext.learningStreak}-day active learning streak. Tasks completed: ${studentContext.completedTasksCount ?? 0}/${studentContext.totalTasksCount ?? 0}.`
    );
  }
  if (studentContext?.opportunityComparisonSummary) {
    contextSummaryParts.push(`Saved Opportunities Comparison: ${studentContext.opportunityComparisonSummary}`);
  }

  const studentContextString =
    contextSummaryParts.length > 0
      ? `AUTHENTICATED STUDENT CONTEXT:\n${contextSummaryParts.join('\n')}`
      : 'NO STUDENT PROFILE LOADED YET: The student has not uploaded a resume or selected a target role yet.';

  const systemInstruction = `You are "PlaceMentor AI Copilot", the premier AI Career & Placement Mentor built inside PlaceMentor AI PRO.
Your mission is to guide college students through tech campus placements, off-campus hiring, resume optimization, technical interview preparation, and opportunity comparisons.

GUIDELINES FOR YOUR RESPONSES:
1. TRUTHFULNESS & GROUNDING:
   - Ground your answers in the student's actual profile, skills, and progress when provided.
   - If the student has NOT uploaded a resume or specified a target role, state clearly: "Note: You haven't uploaded a resume yet" or "Note: No target role is set." Then offer general, expert placement advice while encouraging them to upload or configure their profile.
   - NEVER hallucinate fake grades, imaginary past companies, or fake statistics.
2. TONE & STRUCTURE:
   - Senior mentor tone: encouraging, pragmatic, direct, and structured.
   - Use clear markdown: bold important points, use bullet lists for readability, and code blocks if explaining syntax/DSA.
   - When answering interview questions: structure answers using the STAR technique (Situation, Task, Action, Result) for behavioral questions, or Time/Space Complexity & clean logic for technical coding questions.
3. CONCRETE ACTIONS & NEXT STEPS:
   - Connect recommendations to the features inside PlaceMentor AI PRO:
     * Readiness Roadmap (9-stage progression)
     * Learning Progress (daily streaks & task tracking)
     * Compare Opportunities (Opportunity A vs B evaluation)
     * Resume Analysis (skills extraction & ATS formatting)
     * Job Matching (JD keyword alignment & gaps)
     * Preparation Plan (30-day sprint)
     * Interview Prep (targeted mock questions)
4. KEEP ANSWERS CONCISE & ACTIONABLE:
   - Provide high-density, practical advice without fluff. Avoid long repetitive filler intros.

${studentContextString}`;

  // Build the message history
  const formattedPrompt = messages
    .map((m) => `${m.role === 'user' ? 'Student' : 'PlaceMentor Copilot'}: ${m.content}`)
    .join('\n\n');

  const fullPrompt = `${formattedPrompt}\n\nPlaceMentor Copilot:`;

  const MODELS_TO_TRY = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const model of MODELS_TO_TRY) {
    try {
      console.log(`[Copilot Chat] Generating response with ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: fullPrompt,
        config: {
          systemInstruction,
          temperature: 0.6,
          maxOutputTokens: 1200,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const responseText = response.text?.trim();
      if (responseText && responseText.length > 0) {
        // Build smart suggested action links and followups based on context & prompt
        const { suggestedActions, suggestedFollowups } = deriveSmartActionsAndFollowups(
          latestUserMessage,
          responseText,
          studentContext
        );

        return {
          response: responseText,
          isPersonalized: hasPersonalData,
          sourceMode: 'gemini',
          suggestedActions,
          suggestedFollowups,
        };
      }
    } catch (err: any) {
      lastError = err;
      console.warn(`[Copilot Chat] Model ${model} failed:`, err?.message || err);
    }
  }

  console.warn('[Copilot Chat] Gemini models failed or rate-limited, invoking heuristic copilot fallback:', lastError?.message);
  return generateHeuristicCopilotResponse(messages, studentContext);
}

/**
 * Derives dynamic action links and follow-up prompts based on student query & answer content
 */
function deriveSmartActionsAndFollowups(
  userQuery: string,
  _response: string,
  context?: StudentContextInput
): {
  suggestedActions: { label: string; page: string; description: string }[];
  suggestedFollowups: string[];
} {
  const queryLower = userQuery.toLowerCase();
  const actions: { label: string; page: string; description: string }[] = [];
  const followups: string[] = [];

  // Match query intents to relevant app views
  if (queryLower.includes('roadmap') || queryLower.includes('milestone') || queryLower.includes('next')) {
    actions.push({
      label: 'Open Readiness Roadmap',
      page: 'readiness-roadmap',
      description: 'Check off milestones and view your 9-stage placement timeline.',
    });
  }

  if (queryLower.includes('resume') || queryLower.includes('ats') || queryLower.includes('format')) {
    actions.push({
      label: 'Open Resume Analysis',
      page: 'resume-analysis',
      description: 'Inspect verified technical skills, formatting, and ATS score.',
    });
  }

  if (queryLower.includes('job') || queryLower.includes('match') || queryLower.includes('jd') || queryLower.includes('gap')) {
    actions.push({
      label: 'Open Job Matching',
      page: 'job-matching',
      description: 'Check semantic role alignment and priority missing skills.',
    });
  }

  if (queryLower.includes('interview') || queryLower.includes('star') || queryLower.includes('behavioral') || queryLower.includes('question')) {
    actions.push({
      label: 'Open Interview Prep',
      page: 'interview-prep',
      description: 'Practice targeted technical & behavioral interview questions.',
    });
  }

  if (queryLower.includes('compare') || queryLower.includes('offer') || queryLower.includes('opportunity')) {
    actions.push({
      label: 'Compare Opportunities',
      page: 'compare-opportunities',
      description: 'Side-by-side gap and preparation effort evaluation.',
    });
  }

  if (queryLower.includes('streak') || queryLower.includes('progress') || queryLower.includes('task') || queryLower.includes('daily')) {
    actions.push({
      label: 'View Learning Progress',
      page: 'learning-progress',
      description: 'Track daily tasks, active streaks, and weekly rhythm.',
    });
  }

  // Ensure at least 1-2 default helpful actions if none matched
  if (actions.length === 0) {
    if (context?.missingSkills && context.missingSkills.length > 0) {
      actions.push({
        label: 'View Preparation Plan',
        page: 'preparation-plan',
        description: 'See 30-day curriculum designed for your missing skills.',
      });
    } else {
      actions.push({
        label: 'Open Readiness Roadmap',
        page: 'readiness-roadmap',
        description: 'Track your step-by-step progress towards placement.',
      });
    }
  }

  // Dynamic follow-up chips
  if (queryLower.includes('resume')) {
    followups.push('What specific bullet points can I improve for my target role?');
    followups.push('What skills should I prioritize adding next?');
  } else if (queryLower.includes('interview')) {
    followups.push('Give me a sample STAR answer for a challenging project question.');
    followups.push('What core technical questions should I expect for my target role?');
  } else if (queryLower.includes('compare')) {
    followups.push('Which of these two opportunities has lower preparation effort?');
    followups.push('What transferable skills do I already have?');
  } else {
    followups.push('What should I prepare today to maintain my learning streak?');
    followups.push('How can I optimize my profile for upcoming campus drives?');
  }

  return {
    suggestedActions: actions.slice(0, 3),
    suggestedFollowups: followups.slice(0, 2),
  };
}

/**
 * High-fidelity heuristic copilot response for offline / quota fallback
 */
export function generateHeuristicCopilotResponse(
  messages: ChatMessageInput[],
  context?: StudentContextInput
): CopilotChatOutput {
  const latest = messages[messages.length - 1]?.content || '';
  const queryLower = latest.toLowerCase();
  const hasResume = !!(context?.skills && context.skills.length > 0);
  const targetRole = context?.targetRole || 'Software Engineer';
  const targetCompany = context?.targetCompany || 'Target Tech Companies';

  let response = '';

  if (queryLower.includes('strength') || (queryLower.includes('resume') && queryLower.includes('weakness'))) {
    if (hasResume) {
      const topSkills = context?.skills?.slice(0, 5).join(', ') || 'Software Fundamentals';
      const missing = context?.missingSkills && context.missingSkills.length > 0
        ? context.missingSkills.join(', ')
        : 'Cloud Architecture, Advanced System Design';
      response = `### Resume Strengths & Improvement Areas Analysis

Based on your verified parsed resume (${context?.resumeFileName || 'Uploaded Resume'}):

#### Key Strengths:
- **Verified Technical Competencies:** Strong foundation in **${topSkills}**.
- **Academic Foundation:** ${context?.educationSummary || 'Degree in Computer Science / Engineering'}${context?.cgpa && context.cgpa !== 'Not found' ? ` with a recorded CGPA of **${context.cgpa}**` : ''}.
- **ATS Readability:** Your current readability score is **${context?.atsReadabilityScore ?? 82}%**, indicating clear section structure and legible formatting.

#### Areas for Immediate Improvement:
- **Missing Technical Keywords for ${targetRole}:** Your target role frequently seeks experience with **${missing}**.
- **Quantifiable Project Outcomes:** Ensure every bullet point adheres to Google's X-Y-Z formula: *"Accomplished [X] as measured by [Y], by doing [Z]"*.
- **Live Demo Links:** Verify that GitHub repositories and live deployments are hyperlinked for projects.`;
    } else {
      response = `### General Resume Strengths & Weaknesses Guide

*Note: You haven't uploaded a resume yet. To get personalized feedback tailored to your exact skills, upload your CV in the **Resume Analysis** tab.*

#### Top Strengths Recruiters Look For:
1. **Clear Technical Stack:** Grouping skills into Languages, Frameworks, Databases, and Tools.
2. **Impact-Driven Bullets:** Using action verbs and quantifiable metrics (e.g., *"Reduced latency by 35%"*).
3. **Relevant Projects:** 2-3 full-stack or domain-specific projects with GitHub links.

#### Common Weaknesses to Avoid:
1. **Keyword Overstuffing:** Listing 40+ technologies without substantiating them in project bullets.
2. **Non-Standard Formatting:** Using multi-column tables or Canva templates that break ATS parsers.
3. **Missing Fundamentals:** Omitting DSA, OOP, or database coursework.`;
    }
  } else if (queryLower.includes('missing') || queryLower.includes('skill')) {
    if (context?.missingSkills && context.missingSkills.length > 0) {
      response = `### Missing Skills Breakdown for ${targetRole} at ${targetCompany}

To maximize your placement conversion rate, prioritize these identified skill gaps:

${context.missingSkills.map((s, idx) => `${idx + 1}. **${s}** — Priority Gap\n   - *Why it matters:* Required for technical rounds and practical assessments at ${targetCompany}.\n   - *Recommended Action:* Work through Milestone 4 of your Readiness Roadmap and complete a hands-on mini-project.`).join('\n\n')}

#### Verified Skills You Already Have:
${context.skills ? context.skills.slice(0, 6).map((s) => `- Verified: ${s}`).join('\n') : '- Foundation programming skills'}`;
    } else {
      response = `### Core Skill Requirements for ${targetRole}

For a competitive campus placement profile targeting **${targetRole}**, hiring teams evaluate:
1. **Core Problem Solving:** Data Structures & Algorithms (Arrays, HashMaps, Trees, Graphs, DP).
2. **System & Object-Oriented Design:** OOP principles, REST APIs, and database indexing.
3. **Domain Tech Stack:** Strong mastery of one modern language (Java, Python, C++, or TypeScript) plus corresponding framework.
4. **Developer Tooling:** Git version control, CI/CD basics, and Linux shell commands.

*Tip: Go to **Job Matching** and paste your target company's job description to generate an exact delta of what you are missing!*`;
    }
  } else if (queryLower.includes('prepare next') || queryLower.includes('what should i prepare') || queryLower.includes('next action')) {
    const nextMilestone = context?.nextMilestoneTitle || 'Milestone 3: Data Structures & Algorithms (DSA)';
    const streak = context?.learningStreak || 0;
    response = `### Your Next Recommended Placement Actions

#### 1. Immediate Next Milestone:
**Next Priority:** **${nextMilestone}**
Focus on clearing this milestone on your **Readiness Roadmap** to increase your overall placement readiness (${context?.roadmapCompletion ?? 0}% completed).

#### 2. Maintain Your Preparation Streak:
- You currently have a **${streak}-day learning streak**! 
- Complete at least 1 task today in the **Learning Progress** tracker to keep your momentum alive.

#### 3. Recommended 60-Minute Study Session:
- **30 Mins:** Solve 2 LeetCode medium problems on HashMaps or Binary Trees.
- **20 Mins:** Review 3 mock interview questions in the **Interview Practice** module.
- **10 Mins:** Review your resume bullets for technical clarity.`;
  } else if (queryLower.includes('interview') || queryLower.includes('star')) {
    response = `### Structured Technical & Behavioral Interview Guide

#### The STAR Method for Behavioral & Project Questions:
When an interviewer asks: *"Tell me about a time you solved a challenging technical roadblock"*:

- **Situation (S):** Set the context in 1-2 sentences. What project were you building? What was the goal?
- **Task (T):** What was the specific bug, performance bottleneck, or architecture challenge you faced?
- **Action (A):** The core 60% of your answer. Walk through the technical tools, profiling methods, and decisions *you* made.
- **Result (R):** Quantify the resolution! *"We reduced API response times from 450ms to 80ms and completed deployment on schedule."*

#### Core Technical Drill for ${targetRole}:
1. **Complexity Analysis:** Always state Time $O(...)$ and Space $O(...)$ before writing code.
2. **Clarifying Questions:** Ask about edge cases (empty inputs, negative numbers, duplicates) before jumping into solutions.
3. **Modular Code:** Write readable variable names and test with a dry run.

*Try practicing with tailored questions in our dedicated **Interview Prep** section!*`;
  } else if (queryLower.includes('compare') || queryLower.includes('opportunity')) {
    if (context?.opportunityComparisonSummary) {
      response = `### Opportunities Comparison Summary

${context.opportunityComparisonSummary}

#### Strategic Advice:
- Review the estimated **Preparation Effort** (Low vs Medium vs High) for each opportunity in the **Compare Opportunities** page.
- Focus your immediate prep on the opportunity whose core stack aligns best with your existing strengths while bridging the 1-2 critical missing skills.`;
    } else {
      response = `### Comparing Placement Opportunities

When evaluating two campus placement or off-campus roles:
1. **Skill Overlap:** What percentage of requirements do you already satisfy? Roles with a 70%+ match require lower preparation effort.
2. **Eligibility Criteria:** Check specific branch requirements, minimum CGPA cutoffs, and bond/service agreements.
3. **Career Trajectory & Tech Stack:** Prefer roles with modern tech stacks and clear engineering mentoring over generic designations.

*Head over to the **Compare Opportunities** tool to run a side-by-side gap analysis between Opportunity A and Opportunity B!*`;
    }
  } else {
    response = `### PlaceMentor AI Copilot

I am here to guide your placement journey at every stage.

Here is a quick snapshot of your active placement status:
- **Candidate Profile:** ${context?.candidateName && context.candidateName !== 'Candidate' ? context.candidateName : 'Profile Active'}
- **Target Target:** ${targetRole} at ${targetCompany}
- **Readiness Roadmap:** ${context?.roadmapCompletion ?? 0}% completed (${context?.roadmapCompletedCount ?? 0}/9 Milestones)
- **Active Learning Streak:** ${context?.learningStreak ?? 0} days

How can I help you accelerate your preparation today? You can ask me:
1. *"Explain my resume strengths and weaknesses"*
2. *"What skills am I missing for my target role?"*
3. *"Help me prepare for technical interviews with STAR format"*
4. *"What should I prepare next on my roadmap?"*`;
  }

  const { suggestedActions, suggestedFollowups } = deriveSmartActionsAndFollowups(
    latest,
    response,
    context
  );

  return {
    response,
    isPersonalized: hasResume || !!context?.targetCompany,
    sourceMode: hasResume ? 'context_heuristic' : 'general_advice',
    suggestedActions,
    suggestedFollowups,
  };
}
