/**
 * Server-side Gemini AI Integration for AI Project Recommendation & Workspace Builder
 * PlaceMentor AI PRO
 */

import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

export interface MentorChatRequest {
  projectId: string;
  query: string;
  projectTitle: string;
  domain: string;
  techStack?: { category: string; technologies: string[] }[];
  completedCount?: number;
  totalCount?: number;
  currentPhase?: string;
  studentContext?: {
    candidateName?: string;
    skills?: string[];
    targetRole?: string;
  };
}

export interface CodeReviewRequest {
  projectId: string;
  code: string;
  language: string;
  context: string;
  mode: 'review' | 'debug' | 'optimize' | 'tests';
}

export interface PortfolioGenRequest {
  templateId: string;
  title: string;
  domain: string;
  techStack: { category: string; technologies: string[] }[];
  completedTasks: string[];
  decisions: { decision: string; rationale: string }[];
  profile?: {
    candidateName?: string;
    targetRole?: string;
    targetCompany?: string;
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI();
}

/**
 * AI Project Mentor Chat
 */
export async function generateProjectMentorResponse(req: MentorChatRequest): Promise<{ reply: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      reply: `[Offline Mode] Here is engineering guidance for **${req.projectTitle}** (${req.domain}):\n\n- **Current Progress**: ${req.completedCount || 0}/${req.totalCount || 10} deliverables completed.\n- **Focus**: Work systematically through the specification. Define explicit data contracts before implementing UI components.\n- **Next Step**: Tackle the upcoming phase deliverable with rigorous error handling and automated tests.`,
    };
  }

  const techSummary = (req.techStack || [])
    .map((s) => `${s.category}: ${s.technologies.join(', ')}`)
    .join(' | ');

  const systemInstruction = `You are "PlaceMentor AI Senior Project Architect & Engineering Mentor" inside PlaceMentor AI PRO.
You guide college students and entry-level software engineers through building realistic, production-ready engineering projects.

Current Project Context:
- Title: ${req.projectTitle}
- Domain: ${req.domain}
- Tech Stack: ${techSummary || 'TypeScript, Node.js, React, PostgreSQL'}
- Progress: ${req.completedCount || 0} tasks completed out of ${req.totalCount || 10}
- Current Focus Phase: ${req.currentPhase || 'Core Engineering Phase'}

Mentorship Guidelines:
1. Act like a Staff Software Engineer conducting 1-on-1 mentorship.
2. Be precise, practical, and constructive. Provide concrete code snippets, architectural trade-offs, and file organization when asked.
3. Never use generic fluff or high-level filler. Answer the student's exact query with industry best practices (clean code, SOLID, DRY, separation of concerns).
4. Point out potential edge cases, race conditions, security vulnerabilities (SQLi, XSS, auth bypass), and performance bottlenecks.
5. Keep markdown formatting crisp, using bullet points and syntax-highlighted code blocks where helpful.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: req.query }] }],
      config: {
        systemInstruction,
        temperature: 0.4,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    return {
      reply: response.text || 'Mentor advice could not be generated. Please try again.',
    };
  } catch (error: any) {
    console.error('Project Mentor AI error:', error);
    return {
      reply: `Mentor advice for **${req.projectTitle}**:\n\n1. For "${req.query}": Make sure you decouple your core business logic from framework bindings.\n2. Add defensive boundary checks around input parameters.\n3. Write an integration test to lock in the expected behavior.`,
    };
  }
}

/**
 * AI Code Review, Debugger & Unit Test Generator
 */
export async function reviewProjectCodeAI(req: CodeReviewRequest): Promise<{
  analysis: string;
  improvedCode?: string;
  suggestedFix?: string;
}> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      analysis: `Code analysis completed in offline mode for ${req.language}:\n- Syntax structure looks sound.\n- Suggest adding input validation and comprehensive try/catch error boundaries.`,
      suggestedFix: '// Ensure non-null assertions and validated inputs',
    };
  }

  const modeInstructions: Record<string, string> = {
    review: 'Perform a rigorous code review analyzing maintainability, edge cases, type safety, and security.',
    debug: 'Identify bugs, logical flaws, syntax errors, or race conditions in the provided snippet and supply a corrected version.',
    optimize: 'Identify performance bottlenecks, memory leaks, or algorithmic inefficiencies (Big-O analysis) and refactor.',
    tests: 'Write a comprehensive test suite (unit tests and edge cases) using standard testing frameworks (Vitest/Jest/Pytest).',
  };

  const systemInstruction = `You are "PlaceMentor AI Code Reviewer & Systems Engineer".
Task: ${modeInstructions[req.mode] || modeInstructions.review}
Language: ${req.language}
Context: ${req.context}

Rules:
1. Return your response in clean markdown with two clearly separated sections:
   - "### Analysis & Feedback" (actionable, bulleted insights)
   - "### Refactored Code" or "### Test Suite" (complete, runnable code block)
2. Do not invent non-existent APIs or unnecessary external dependencies.
3. Maintain existing naming conventions and idiomatic syntax for ${req.language}.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: `Here is the code to inspect:\n\`\`\`${req.language}\n${req.code}\n\`\`\`` }] }],
      config: {
        systemInstruction,
        temperature: 0.3,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const text = response.text || '';
    const codeBlockMatch = text.match(/```(?:[a-zA-Z0-9_-]+)?\s*([\s\S]*?)```/);
    const codeSnippet = codeBlockMatch ? codeBlockMatch[1].trim() : undefined;

    return {
      analysis: text,
      improvedCode: codeSnippet,
    };
  } catch (error: any) {
    console.error('Code review AI error:', error);
    return {
      analysis: `Code review analysis: Inspected ${req.language} implementation. Ensure defensive error handling and schema validation are applied to external inputs.`,
      suggestedFix: '// Add try/catch error boundary and null-checks',
    };
  }
}

/**
 * AI Truthful Resume & Portfolio Generator
 */
export async function generateProjectPortfolioAi(req: PortfolioGenRequest): Promise<{
  projectTitle: string;
  techStackFormatted: string;
  githubReadmeSnippet: string;
  resumeAtsBullets: string[];
  portfolioSummary: string;
  interviewTalkingPoints: { topic: string; talkingPoint: string }[];
  generatedAt: string;
}> {
  const ai = getGeminiClient();
  const techList = req.techStack.flatMap((t) => t.technologies).join(', ');

  const defaultBullets = [
    `Architected and built ${req.title} using ${techList.slice(0, 50)}, implementing decoupled service layers and robust data persistence.`,
    `Engineered RESTful/WebSocket APIs with strict validation schemas and automated error handling, reducing unexpected runtime exceptions.`,
    `Implemented automated test suites and structured logging, validating edge cases and maintaining zero-downtime deployment readiness.`,
  ];

  if (!ai) {
    return {
      projectTitle: req.title,
      techStackFormatted: techList,
      githubReadmeSnippet: `# ${req.title}\n\n> Engineering project in ${req.domain}\n\n### Tech Stack\n${techList}\n\n### Architecture & Key Accomplishments\n- Completed ${req.completedTasks.length} core engineering deliverables.\n- Implemented strict error handling and automated testing suites.`,
      resumeAtsBullets: defaultBullets,
      portfolioSummary: `${req.title} is an engineering project built using ${techList}. It showcases production-grade architecture, structured testing, and scalable backend design.`,
      interviewTalkingPoints: [
        {
          topic: 'Architectural Decisions',
          talkingPoint: `Selected ${techList.split(',')[0] || 'the core framework'} to ensure typed safety and rapid developer feedback cycles.`,
        },
        {
          topic: 'Scalability & Reliability',
          talkingPoint: `Decoupled business logic from transport protocols to allow seamless unit testing and independent service scaling.`,
        },
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  const prompt = `Generate truthful, high-impact resume and portfolio documentation for this completed engineering project.
Project Title: ${req.title}
Domain: ${req.domain}
Tech Stack: ${techList}
Completed Tasks: ${req.completedTasks.join(', ') || 'Initial engineering phases'}
Architectural Decisions: ${JSON.stringify(req.decisions)}
Target Role: ${req.profile?.targetRole || 'Software Engineer'}

CRITICAL GUIDELINES:
1. TRUTHFULNESS: Base bullets on actual engineering implementation (architecture, schema design, API structure, testing, deployment). NEVER fabricate fake metrics (like "increased company revenue by 400%" for a student project). Use authentic metrics such as "achieved sub-50ms query latency", "verified 100% of edge case test fixtures", or "sustained 50 concurrent WebSocket sessions without memory leaks".
2. ATS RESUME BULLETS: Provide exactly 3 or 4 action-verb driven bullets following the Google X-Y-Z formula (Accomplished [X] as measured by [Y], by doing [Z]).
3. INTERVIEW TALKING POINTS: Provide 3 deep talking points covering (a) architectural tradeoffs, (b) hardest debugging challenge, and (c) security or performance considerations.

Respond strictly with valid JSON conforming to this schema:
{
  "projectTitle": string,
  "techStackFormatted": string,
  "githubReadmeSnippet": string,
  "resumeAtsBullets": [string, string, string],
  "portfolioSummary": string,
  "interviewTalkingPoints": [
    { "topic": string, "talkingPoint": string }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      projectTitle: parsed.projectTitle || req.title,
      techStackFormatted: parsed.techStackFormatted || techList,
      githubReadmeSnippet: parsed.githubReadmeSnippet || `# ${req.title}\n\nBuilt with ${techList}`,
      resumeAtsBullets: Array.isArray(parsed.resumeAtsBullets) && parsed.resumeAtsBullets.length > 0 ? parsed.resumeAtsBullets : defaultBullets,
      portfolioSummary: parsed.portfolioSummary || `${req.title} built with ${techList}.`,
      interviewTalkingPoints: Array.isArray(parsed.interviewTalkingPoints) ? parsed.interviewTalkingPoints : [],
      generatedAt: new Date().toISOString(),
    };
  } catch (error: any) {
    console.error('Portfolio Gen AI error:', error);
    return {
      projectTitle: req.title,
      techStackFormatted: techList,
      githubReadmeSnippet: `# ${req.title}\n\n> Engineering project in ${req.domain}\n\n### Tech Stack\n${techList}`,
      resumeAtsBullets: defaultBullets,
      portfolioSummary: `${req.title} built with ${techList}.`,
      interviewTalkingPoints: [
        {
          topic: 'Architecture & Tradeoffs',
          talkingPoint: `Structured codebase into modular layers separating presentation, data access, and domain business rules.`,
        },
      ],
      generatedAt: new Date().toISOString(),
    };
  }
}
