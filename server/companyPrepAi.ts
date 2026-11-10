/**
 * Server-side Gemini AI Integration for Company Preparation Hub
 * PlaceMentor AI PRO
 */

import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

export interface CompanyChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface CompanyStudentContext {
  candidateName?: string;
  candidateSkills?: string[];
  missingSkills?: string[];
  matchedSkills?: string[];
  targetRole?: string;
  overallMatchScore?: number;
  preparationNotes?: string;
}

export async function generateCompanyAssistantResponse(
  companyId: string,
  companyName: string,
  messages: CompanyChatMessageInput[],
  studentContext?: CompanyStudentContext
): Promise<{ response: string; suggestedQuestions: string[] }> {
  const apiKey = process.env.GEMINI_API_KEY;

  const fallbackQuestions = [
    `What are the most tested coding patterns for ${companyName}?`,
    `How does ${companyName} evaluate the technical interview round?`,
    `Create a 2-week preparation schedule for ${companyName}.`,
    `Explain how to answer the "Why ${companyName}?" question.`
  ];

  if (!apiKey) {
    return {
      response: generateHeuristicResponse(companyName, messages, studentContext),
      suggestedQuestions: fallbackQuestions
    };
  }

  try {
    const ai = new GoogleGenAI();
    const model = 'gemini-2.5-flash';

    const systemInstruction = `You are "PlaceMentor AI Company Coach", an expert technical interview and campus recruitment preparation mentor specializing in ${companyName}.
Your objective is to help college students prepare with maximum efficiency, discipline, and realism.

CRITICAL RULES:
1. TRUTHFULNESS & GROUNDING:
   - Base your advice on standard historical campus recruitment patterns (e.g. online aptitude, coding tests, technical and HR interviews).
   - NEVER fabricate active hiring dates, current salary figures, or guaranteed selection processes.
   - If the student has uploaded their skills or resume, directly reference their specific strengths and missing skills.
2. TONE & STYLE:
   - Professional, structured, pragmatic, and encouraging.
   - Use clean Markdown with bolding, bullet points, and code snippets when discussing algorithms or SQL.
   - For interview questions, illustrate answers using the STAR method (Situation, Task, Action, Result) for behavioral questions, and optimal Big-O complexity for coding.`;

    const contextSnippet = studentContext
      ? `\nSTUDENT PROFILE FOR ${companyName.toUpperCase()}:
- Candidate Skills: ${studentContext.candidateSkills?.join(', ') || 'Not provided yet'}
- Missing Skills for this Company: ${studentContext.missingSkills?.join(', ') || 'None identified'}
- Matched Skills: ${studentContext.matchedSkills?.join(', ') || 'None identified'}
- Target Role: ${studentContext.targetRole || 'Software Engineer'}`
      : '\n(No specific student resume loaded; providing general company preparation advice)';

    const conversationHistory = messages
      .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
      .join('\n\n');

    const fullPrompt = `${contextSnippet}\n\nCONVERSATION:\n${conversationHistory}\n\nPlease provide a clear, structured response specifically tailored to preparing for ${companyName}. At the very end of your response, output exactly 3 suggested follow-up questions formatted as:
SUGGESTIONS:
- Question 1
- Question 2
- Question 3`;

    const response = await ai.models.generateContent({
      model,
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.6,
        maxOutputTokens: 1200,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW
        }
      }
    });

    const rawText = response.text?.trim() || '';
    if (!rawText) {
      throw new Error('Empty response from model');
    }

    // Parse suggestions if present
    let mainResponse = rawText;
    let suggestedQuestions = fallbackQuestions;

    if (rawText.includes('SUGGESTIONS:')) {
      const parts = rawText.split('SUGGESTIONS:');
      mainResponse = parts[0].trim();
      const suggestionsRaw = parts[1] || '';
      const parsed = suggestionsRaw
        .split('\n')
        .map((s) => s.replace(/^[-*•\d.]+\s*/, '').trim())
        .filter((s) => s.length > 5);
      if (parsed.length > 0) {
        suggestedQuestions = parsed.slice(0, 4);
      }
    }

    return {
      response: mainResponse,
      suggestedQuestions
    };
  } catch (error: any) {
    console.warn(`[Company Prep AI] Gemini generation error, using fallback:`, error?.message || error);
    return {
      response: generateHeuristicResponse(companyName, messages, studentContext),
      suggestedQuestions: fallbackQuestions
    };
  }
}

export async function generateCompanyPracticeQuestionsAI(
  companyId: string,
  topic: string,
  difficulty: string
): Promise<any[]> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return getHeuristicPracticeQuestions(companyId, topic, difficulty);
  }

  try {
    const ai = new GoogleGenAI();
    const model = 'gemini-2.5-flash';

    const prompt = `Generate exactly 2 high-quality campus recruitment practice questions for company "${companyId.toUpperCase()}" under topic "${topic}" with difficulty level "${difficulty}".
Output valid JSON array ONLY, matching this schema:
[
  {
    "id": "ai-q-1",
    "companyId": "${companyId}",
    "topic": "${topic}",
    "difficulty": "${difficulty}",
    "question": "Full question statement here",
    "options": [
      {"id": "A", "text": "Option A"},
      {"id": "B", "text": "Option B"},
      {"id": "C", "text": "Option C"},
      {"id": "D", "text": "Option D"}
    ],
    "correctAnswer": "A",
    "sampleAnswer": "Sample structured answer or dry-run",
    "explanation": "Clear explanation of why this answer is correct",
    "stepByStepSolution": [
      "Step 1: ...",
      "Step 2: ..."
    ],
    "tags": ["${topic}", "${companyId.toUpperCase()}", "${difficulty}"],
    "isAiGenerated": true,
    "sourceDisclaimer": "AI-Generated Practice Question (Generated for targeted preparation, not an official leaked paper)."
  }
]`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.4,
        responseMimeType: 'application/json'
      }
    });

    const text = response.text?.trim() || '[]';
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => ({
        ...item,
        id: `ai-gen-${companyId}-${Date.now()}-${idx}`,
        isAiGenerated: true,
        sourceDisclaimer: 'AI-Generated Practice Question (Generated for targeted preparation, not an official leaked paper).'
      }));
    }
  } catch (err) {
    console.warn('[Company Practice AI] Gemini generation error, using heuristic:', err);
  }

  return getHeuristicPracticeQuestions(companyId, topic, difficulty);
}

function generateHeuristicResponse(
  companyName: string,
  messages: CompanyChatMessageInput[],
  studentContext?: CompanyStudentContext
): string {
  const lastMsg = messages[messages.length - 1]?.content.toLowerCase() || '';

  if (lastMsg.includes('skill') || lastMsg.includes('gap') || lastMsg.includes('missing')) {
    const missing = studentContext?.missingSkills?.join(', ');
    return `### Strategic Skill Gap Analysis for ${companyName}\n\n` +
      (missing
        ? `Based on your profile, your highest priority missing skills for ${companyName} are: **${missing}**.\n\n`
        : `To maximize your selection probability at ${companyName}, focus on standard core competencies:\n\n`) +
      `1. **Data Structures:** Master Linked Lists, Binary Trees, and Hash Maps. Ensure you can explain space/time trade-offs live.\n` +
      `2. **DBMS & SQL:** Practice complex queries using INNER/LEFT JOIN, GROUP BY, and nested subqueries.\n` +
      `3. **Core Operating Systems:** Review CPU scheduling, deadlocks, and virtual memory paging.`;
  }

  if (lastMsg.includes('schedule') || lastMsg.includes('plan') || lastMsg.includes('week') || lastMsg.includes('day')) {
    return `### 14-Day Preparation Sprint for ${companyName}\n\n` +
      `- **Days 1 - 4 (Aptitude & Speed):** Focus on Quant (Time & Work, Percentages) and Reasoning (Syllogisms, Arrangements).\n` +
      `- **Days 5 - 9 (Coding & Algorithms):** Practice 10-15 company-specific problems on strings, arrays, and two-pointer logic.\n` +
      `- **Days 10 - 12 (Core CS & Projects):** Prepare your resume project walkthroughs; review OOP, DBMS, and OS.\n` +
      `- **Days 13 - 14 (Mock Rounds & HR):** Complete full-length simulated mock interviews and prepare STAR behavioral answers.`;
  }

  return `### Targeted Preparation Guide for ${companyName}\n\n` +
    `Preparing for **${companyName}** requires balancing high-speed screening aptitude with solid technical fundamentals.\n\n` +
    `**Recommended Action Plan:**\n` +
    `1. Check the **Recruitment Process** tab to familiarize yourself with each round and typical elimination rates.\n` +
    `2. Solve problems in the **Question Bank** for both aptitude and technical topics.\n` +
    `3. Write working code in the **Coding Arena** to test your syntax and edge-case handling against automated test cases.\n` +
    `4. Review your **Personalized Plan** to bridge priority missing skills before campus drives commence.`;
}

function getHeuristicPracticeQuestions(
  companyId: string,
  topic: string,
  difficulty: string
): any[] {
  return [
    {
      id: `ai-gen-${Date.now()}-1`,
      companyId,
      topic,
      difficulty,
      question: `[Practice for ${companyId.toUpperCase()}] How would you optimize the search for an element in a row-wise and column-wise sorted 2D matrix of size M x N?`,
      options: [
        { id: 'A', text: 'Linear scan of all elements in O(M*N)' },
        { id: 'B', text: 'Start from top-right corner; move left or down in O(M + N)' },
        { id: 'C', text: 'Binary search every single row in O(M * N log N)' },
        { id: 'D', text: 'Merge sort the entire matrix in O(M*N log(M*N))' }
      ],
      correctAnswer: 'B',
      explanation: 'Starting at the top-right corner (row 0, col N-1): if current element is greater than target, move left; if smaller, move down. This eliminates an entire row or column in each step, achieving O(M + N) time complexity with O(1) space.',
      stepByStepSolution: [
        'Step 1: Set pointer at top-right corner: r = 0, c = N - 1.',
        'Step 2: Compare matrix[r][c] with target. If equal, element found.',
        'Step 3: If matrix[r][c] > target, target cannot be in column c, so decrement c.',
        'Step 4: If matrix[r][c] < target, target cannot be in row r, so increment r.'
      ],
      tags: ['Matrix', topic, 'Search', companyId.toUpperCase()],
      isAiGenerated: true,
      sourceDisclaimer: 'AI-Generated Practice Question (Generated for targeted preparation, not an official leaked paper).'
    }
  ];
}
