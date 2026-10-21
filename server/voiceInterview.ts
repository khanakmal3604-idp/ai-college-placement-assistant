import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  AnswerEvaluation,
  InterviewSessionReport,
  CategoryScores,
  RecommendedNextStep
} from '../src/types/voiceInterview';

dotenv.config();

/**
 * Curated Fallback Benchmark Questions by Interview Type
 */
const FALLBACK_QUESTION_BANKS: Record<string, Omit<InterviewQuestion, 'id' | 'questionNumber' | 'source'>[]> = {
  hr: [
    {
      category: 'Introduction & Background',
      questionText: 'Tell me about yourself, your academic background, and what motivated you to pursue this role.',
      intentWhyAsked: 'Evaluates your communication elevator pitch, background coherence, and passion for the field.',
      evaluationCriteria: ['Conciseness', 'Relevance of background to target role', 'Clear career narrative'],
      suggestedStructure: 'Past academic background -> Present skills/projects -> Future goal at company'
    },
    {
      category: 'Company Alignment',
      questionText: 'Why do you specifically want to join our organization, and what makes you a strong fit for our engineering culture?',
      intentWhyAsked: 'Assesses whether you have researched the company and understand its core business and culture.',
      evaluationCriteria: ['Specific company knowledge', 'Cultural fit', 'Long-term intent'],
      suggestedStructure: 'Company mission/products -> Your values alignment -> What value you bring'
    },
    {
      category: 'Strengths & Self-Awareness',
      questionText: 'What do you consider your greatest technical strength, and what is one area you are actively working to improve?',
      intentWhyAsked: 'Measures self-awareness, honesty, and whether you take proactive steps to address your weaknesses.',
      evaluationCriteria: ['Authenticity', 'Constructive weakness with action plan', 'Relevant strength with proof'],
      suggestedStructure: 'Specific strength with example -> Genuine weakness -> Concrete improvement steps taken'
    },
    {
      category: 'Conflict & Teamwork',
      questionText: 'Describe a situation where you had a disagreement with a team member during a project. How did you resolve it?',
      intentWhyAsked: 'Evaluates emotional intelligence, constructive communication, and collaborative problem solving.',
      evaluationCriteria: ['Focus on resolution rather than blame', 'Professional demeanor', 'Positive project outcome'],
      suggestedStructure: 'Situation -> Task -> Action taken to align -> Positive Result (STAR)'
    },
    {
      category: 'Career Vision',
      questionText: 'Where do you see yourself in the next 3 to 5 years in your engineering journey?',
      intentWhyAsked: 'Checks alignment between candidate aspirations and organizational growth pathways.',
      evaluationCriteria: ['Realistic growth goals', 'Commitment to technical mastery', 'Leadership potential'],
      suggestedStructure: 'Short-term technical depth -> Mid-term ownership/mentorship -> Continuous learning'
    }
  ],
  technical: [
    {
      category: 'Core Computer Science & Architecture',
      questionText: 'Walk me through how a client request travels across the web: from the moment a user types a URL in their browser until the webpage renders on screen.',
      intentWhyAsked: 'Tests comprehensive foundational knowledge across DNS, TCP/IP handshakes, TLS, HTTP, reverse proxies, and browser DOM rendering.',
      evaluationCriteria: ['DNS resolution steps', 'TCP three-way handshake and TLS', 'Server processing and HTTP response', 'Critical rendering path (DOM/CSSOM)'],
      suggestedStructure: 'DNS lookup -> Connection establishment -> HTTP exchange -> Client-side rendering'
    },
    {
      category: 'Data Structures & Algorithms',
      questionText: 'How would you choose between a Hash Table and a Balanced Binary Search Tree for storing and retrieving high-frequency transaction data? Discuss the time and space complexity tradeoffs.',
      intentWhyAsked: 'Evaluates algorithmic discernment and knowing when amortized O(1) lookups fail or when order preservation (O(log N)) is required.',
      evaluationCriteria: ['Average vs worst-case complexities', 'Hash collision handling', 'Range queries and sorted iteration', 'Memory overhead'],
      suggestedStructure: 'Complexity comparison -> Key tradeoffs (ordering vs raw speed) -> Edge cases (hash collisions)'
    },
    {
      category: 'System Design & Scalability',
      questionText: 'If our database is experiencing high read latency under peak campus traffic, what progressive caching and scaling strategies would you recommend to resolve the bottleneck?',
      intentWhyAsked: 'Tests practical system engineering instincts: caching layers (Redis/Memcached), read replicas, database indexing, and cache invalidation.',
      evaluationCriteria: ['Query optimization and indexing first', 'Caching strategies (Cache-Aside, Write-Through)', 'Read replication', 'Cache invalidation pitfalls'],
      suggestedStructure: 'Database diagnostics (indexing) -> Application caching -> Architectural scaling'
    },
    {
      category: 'Concurrency & Resource Management',
      questionText: 'Explain the core differences between process-level concurrency and thread-level concurrency. How do you prevent race conditions and deadlocks in shared-memory environments?',
      intentWhyAsked: 'Tests OS internals, memory spaces, synchronization primitives (mutexes, semaphores), and deadlock avoidance.',
      evaluationCriteria: ['Memory space isolation vs shared heap', 'Context switching overhead', 'Race condition prevention mechanisms', 'Deadlock four conditions (Coffman)'],
      suggestedStructure: 'Processes vs Threads -> Synchronization mechanisms -> Deadlock conditions and avoidance'
    },
    {
      category: 'Production Reliability & Debugging',
      questionText: 'Imagine a production service you deployed suddenly starts throwing 500 Internal Server Errors for 15% of users. Walk me through your step-by-step incident response and triage process.',
      intentWhyAsked: 'Measures production maturity, log analysis instincts, metric correlation, rollback capability, and blameless post-mortem discipline.',
      evaluationCriteria: ['Immediate mitigation (rollback/restart/canary)', 'Observability inspection (logs, APM, traces)', 'Root cause identification', 'Preventative post-mortem'],
      suggestedStructure: 'Mitigate first -> Investigate logs & metrics -> Identify root cause -> Permanent fix & post-mortem'
    }
  ],
  behavioral: [
    {
      category: 'Overcoming Obstacles',
      questionText: 'Tell me about a challenging project or technical problem where your initial approach failed. How did you pivot and what was the outcome?',
      intentWhyAsked: 'Examines resilience, adaptability, and how you learn from technical failure.',
      evaluationCriteria: ['Specific technical context', 'Analytical pivot process', 'Demonstrated ownership', 'STAR structure'],
      suggestedStructure: 'Situation -> Initial failure -> Analytical pivot -> Successful outcome (STAR)'
    },
    {
      category: 'Working Under Pressure',
      questionText: 'Describe a time when you were faced with strict project deadlines and multiple competing priorities. How did you manage your workload and deliver on time?',
      intentWhyAsked: 'Evaluates priority management, communication with stakeholders, and handling delivery pressure without sacrificing code quality.',
      evaluationCriteria: ['Prioritization methodology', 'Proactive communication with leads/peers', 'Maintaining quality standards'],
      suggestedStructure: 'Situation & deadlines -> Prioritization matrix -> Execution -> Result'
    },
    {
      category: 'Mentorship & Knowledge Sharing',
      questionText: 'Give an example of a time when you explained a complex technical concept to a non-technical stakeholder or junior teammate. How did you ensure they understood?',
      intentWhyAsked: 'Tests empathy, clarity of communication, and ability to translate technical jargon into business value.',
      evaluationCriteria: ['Use of intuitive analogies', 'Active listening and verification', 'Patience and clarity'],
      suggestedStructure: 'Audience context -> Simplified explanation approach -> Verification of comprehension -> Impact'
    },
    {
      category: 'Initiative & Ownership',
      questionText: 'Share an instance where you identified an inefficiency, bug, or missing feature that was outside your direct assignment, and took the initiative to resolve it.',
      intentWhyAsked: 'Checks for intrinsic motivation, product mindset, and proactive ownership of system health.',
      evaluationCriteria: ['Proactive identification', 'Professional execution without disrupting core tasks', 'Measured improvement'],
      suggestedStructure: 'Observation -> Initiative taken -> Execution -> Quantifiable improvement'
    },
    {
      category: 'Feedback & Growth',
      questionText: 'Tell me about the most critical piece of constructive feedback you received on your code or project work. How did you respond to it?',
      intentWhyAsked: 'Assesses coachability, humility, and willingness to adapt to code review feedback.',
      evaluationCriteria: ['Receptiveness to critique', 'Absence of defensiveness', 'Long-term change in habits'],
      suggestedStructure: 'Context of feedback -> Immediate reaction -> Habit change -> Resulting growth'
    }
  ],
  managerial: [
    {
      category: 'Project Execution & Estimation',
      questionText: 'How do you approach estimating software engineering project timelines when requirements are ambiguous or evolving?',
      intentWhyAsked: 'Tests project scoping, risk buffer management, iterative breakdown, and stakeholder communication.',
      evaluationCriteria: ['Decomposition into milestones', 'Identifying unknowns early', 'Buffer estimation', 'Iterative updates'],
      suggestedStructure: 'Scoping & breakdown -> Risk identification -> Buffer and iteration management'
    },
    {
      category: 'Team Motivation & Productivity',
      questionText: 'If two engineers on your team have fundamentally conflicting ideas on how to architect a critical feature, how would you facilitate a decision?',
      intentWhyAsked: 'Evaluates consensus building, objective evaluation criteria (RFCs/POCs), and decisive leadership.',
      evaluationCriteria: ['Objective metric-based decision making', 'Proof-of-Concept testing', 'Disagree and commit alignment'],
      suggestedStructure: 'De-escalate emotional bias -> Establish objective criteria / POC -> Decide & align'
    },
    {
      category: 'Technical Debt vs Feature Velocity',
      questionText: 'How do you balance product pressure to deliver rapid features against the technical necessity to pay down architectural debt and maintain test coverage?',
      intentWhyAsked: 'Measures mature technical leadership, business acumen, and continuous refactoring strategies.',
      evaluationCriteria: ['Quantifying tech debt cost to business', 'Allocating dedicated maintenance bandwidth', 'Preventing catastrophic regressions'],
      suggestedStructure: 'Quantify business impact -> Negotiate 15-20% continuous refactoring -> Deliver sustainably'
    }
  ],
  'company-specific': [
    {
      category: 'System Philosophy & Culture',
      questionText: 'How do you align your engineering decisions with large-scale distributed system principles, high availability SLAs, and customer-first design?',
      intentWhyAsked: 'Measures alignment with tier-1 enterprise standards like Amazon Leadership Principles or Google Engineering Practices.',
      evaluationCriteria: ['Customer obsession / user impact focus', 'High availability architecture', 'Long-term thinking'],
      suggestedStructure: 'Guiding principle -> Concrete architectural example -> Business outcome'
    },
    {
      category: 'Scale & Resilience',
      questionText: 'Tell me about a time when you designed or optimized a system to handle unexpected traffic spikes or data volume growth.',
      intentWhyAsked: 'Evaluates scalability instincts, asynchronous event queues, horizontal scaling, and graceful degradation.',
      evaluationCriteria: ['Asynchronous decoupled architecture', 'Graceful degradation / circuit breakers', 'Capacity planning'],
      suggestedStructure: 'Initial bottleneck -> Architecture enhancement -> Load testing results'
    }
  ]
};

/**
 * Generate Interview Questions using Gemini or Fallback Question Bank
 */
export async function generateInterviewQuestionsAI(
  config: InterviewSetupConfig
): Promise<InterviewQuestion[]> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
      const prompt = `You are a senior hiring manager and tech interviewer at ${config.targetCompany || 'a leading tech company'}.
Generate a structured, authentic ${config.interviewType.toUpperCase()} interview question set for a candidate interviewing for the role of "${config.targetRole}" with ${config.experienceLevel} experience level (Difficulty: ${config.difficulty}).

CANDIDATE & JOB CONTEXT:
- Interview Type: ${config.interviewType}
- Target Role: ${config.targetRole}
- Target Company: ${config.targetCompany}
- Experience Level: ${config.experienceLevel}
- Difficulty Level: ${config.difficulty}
- Key Skills: ${config.skills?.join(', ') || 'Software Engineering, Algorithms, Web/Cloud Architecture'}
- Job Description Excerpt: ${config.jobDescription || 'Standard campus and industry placement requirements'}
- Requested Question Count: ${config.questionCount}

INSTRUCTIONS:
1. Generate EXACTLY ${config.questionCount} progressive questions.
2. Order questions logically: start with a contextual opening question, move into deep domain scenarios, and conclude with forward-looking engineering/situational questions.
3. Every question must be tailored specifically to "${config.targetRole}" at "${config.targetCompany}".
4. Return ONLY a valid JSON array of objects with this EXACT structure (no markdown fences, no extra text):
[
  {
    "id": "q-1",
    "questionNumber": 1,
    "category": "Domain Category Name",
    "questionText": "The exact question spoken by interviewer",
    "intentWhyAsked": "Why hiring managers ask this question",
    "evaluationCriteria": ["Point 1", "Point 2", "Point 3"],
    "suggestedStructure": "Recommended answer structure (e.g. STAR or Conceptual framework)"
  }
]`;

      const MODELS = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
      let responseText = '';

      for (const model of MODELS) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              temperature: 0.6,
              maxOutputTokens: 2500,
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW
              }
            }
          });
          responseText = response.text?.trim() || '';
          if (responseText) break;
        } catch (mErr: any) {
          console.warn(`[Voice Interview] Model ${model} failed, trying next:`, mErr?.message);
        }
      }

      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();

      const parsed = JSON.parse(cleanJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, config.questionCount).map((item, idx) => ({
          id: item.id || `q-${idx + 1}`,
          questionNumber: idx + 1,
          category: item.category || 'Interview Question',
          questionText: item.questionText,
          intentWhyAsked: item.intentWhyAsked || 'Assesses role readiness.',
          evaluationCriteria: Array.isArray(item.evaluationCriteria) ? item.evaluationCriteria : ['Clarity', 'Relevance'],
          suggestedStructure: item.suggestedStructure || 'STAR methodology',
          source: 'gemini_ai'
        }));
      }
    } catch (err: any) {
      console.warn('[Voice Interview] Gemini question generation failed or rate-limited. Falling back to benchmark bank:', err?.message || err);
    }
  }

  // Fallback Generation
  return getFallbackQuestions(config);
}

/**
 * Fallback question set builder
 */
function getFallbackQuestions(config: InterviewSetupConfig): InterviewQuestion[] {
  const bank = FALLBACK_QUESTION_BANKS[config.interviewType] || FALLBACK_QUESTION_BANKS.technical;
  const questions: InterviewQuestion[] = [];

  for (let i = 0; i < config.questionCount; i++) {
    const base = bank[i % bank.length];
    questions.push({
      id: `q-${i + 1}`,
      questionNumber: i + 1,
      category: base.category,
      questionText: base.questionText.replace(/company/gi, config.targetCompany || 'the organization').replace(/role/gi, config.targetRole || 'Software Engineer'),
      intentWhyAsked: base.intentWhyAsked.replace(/company/gi, config.targetCompany || 'the team'),
      evaluationCriteria: base.evaluationCriteria,
      suggestedStructure: base.suggestedStructure,
      source: 'fallback_bank'
    });
  }

  return questions;
}

/**
 * Generate Intelligent Follow-Up Question based on candidate's specific answer
 */
export async function generateFollowUpQuestionAI(
  previousQuestion: InterviewQuestion,
  candidateAnswer: string,
  config: InterviewSetupConfig
): Promise<InterviewQuestion | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !candidateAnswer || candidateAnswer.trim().length < 25) {
    return null;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
    const prompt = `You are an expert interviewer for "${config.targetRole}" at "${config.targetCompany}".
The candidate was asked:
"${previousQuestion.questionText}"

The candidate just answered:
"${candidateAnswer}"

Based on the candidate's exact answer, generate ONE thoughtful, conversational follow-up question that digs deeper into an interesting technical claim, architectural choice, tradeoff, or situational detail they specifically mentioned.
If the candidate's answer was too brief, vague, or did not mention any substantive points, return null.

Return JSON object:
{
  "hasFollowUp": true,
  "followUpText": "Your follow-up question here...",
  "intentWhyAsked": "Why you are following up on this specific point",
  "category": "Follow-Up Probe"
}`;

    const MODELS = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
    let clean = '';

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.5,
            maxOutputTokens: 600,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW
            }
          }
        });
        clean = (response.text || '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        if (clean) break;
      } catch (err) {
        // try next
      }
    }
    const parsed = JSON.parse(clean);

    if (parsed && parsed.hasFollowUp && parsed.followUpText) {
      return {
        id: `followup-${Date.now()}`,
        questionNumber: previousQuestion.questionNumber,
        category: parsed.category || 'Follow-Up Question',
        questionText: parsed.followUpText,
        intentWhyAsked: parsed.intentWhyAsked || 'Probing deeper into your previous response.',
        evaluationCriteria: ['Depth of technical reasoning', 'Defense of design choices'],
        suggestedStructure: 'Specific mechanism -> Tradeoffs evaluated -> Lessons learned',
        isFollowUp: true,
        parentQuestionId: previousQuestion.id,
        source: 'gemini_ai'
      };
    }
  } catch (err) {
    console.warn('[Voice Interview] Follow-up generation skipped:', err);
  }

  return null;
}

/**
 * Evaluate Candidate Answers & Generate Performance Report
 */
export async function evaluateInterviewSessionAI(
  config: InterviewSetupConfig,
  questions: InterviewQuestion[],
  answers: CandidateAnswer[],
  candidateName: string = 'Candidate',
  totalDurationSeconds: number = 0
): Promise<InterviewSessionReport> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && answers.length > 0) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
      const qaPairs = questions.map((q) => {
        const a = answers.find((ans) => ans.questionId === q.id);
        return {
          questionId: q.id,
          category: q.category,
          question: q.questionText,
          criteria: q.evaluationCriteria,
          candidateAnswer: a ? a.transcript : '[Skipped / No Answer Provided]'
        };
      });

      const prompt = `You are a Principal Technical Interviewer and Hiring Committee Lead at ${config.targetCompany || 'Tech Enterprise'}.
Evaluate this completed ${config.interviewType.toUpperCase()} voice interview session for ${candidateName} applying for "${config.targetRole}" (${config.experienceLevel} level, ${config.difficulty} difficulty).

EVALUATION GUIDELINES:
1. Base your evaluation strictly on the candidate's actual transcribed spoken/typed answers. Do NOT fabricate traits, voice pitch, emotions, or eye contact.
2. Evaluate:
   - Relevance (0-100): Did they directly answer what was asked?
   - Completeness (0-100): Did they cover trade-offs, edge cases, or key components?
   - Communication Clarity (0-100): Was the explanation logical, structured, and free of rambling?
   - Technical Accuracy / Structure (0-100): Was the engineering logic or STAR framework correctly applied?
3. For each question, provide:
   - Score (0-100)
   - Specific candidate strengths demonstrated in their answer
   - Concrete areas for improvement
   - A realistic "suggestedImprovedAnswer" (what an ideal candidate would say in 2-4 sentences)
   - A 1-sentence "keyTakeaway"
4. Provide overall session strengths, critical gaps, and 3 recommended next steps in PlaceMentor AI PRO (e.g. Practice Arena, Preparation Plan).

INTERVIEW Q&A LOG:
${JSON.stringify(qaPairs, null, 2)}

Return ONLY valid JSON matching this schema:
{
  "overallScore": 82,
  "categoryScores": {
    "relevance": 85,
    "completeness": 80,
    "technicalAccuracy": 84,
    "clarity": 82,
    "structure": 78
  },
  "overallStrengths": [
    "Clear architectural reasoning when describing client-server lifecycles",
    "Used concrete personal examples rather than abstract theory"
  ],
  "criticalImprovementAreas": [
    "Could emphasize edge cases and error handling more proactively",
    "Be more concise when explaining background experience"
  ],
  "evaluations": [
    {
      "questionId": "q-1",
      "score": 85,
      "relevanceScore": 90,
      "completenessScore": 80,
      "clarityScore": 85,
      "strengths": ["Direct answer", "Mentioned DNS and TCP"],
      "improvementAreas": ["Omitted TLS handshake details"],
      "suggestedImprovedAnswer": "...",
      "keyTakeaway": "..."
    }
  ],
  "recommendedNextSteps": [
    {
      "topic": "System Design & Networking",
      "action": "Solve Core CS & System Design questions in Practice Arena",
      "page": "practice-arena"
    },
    {
      "topic": "Structured STAR Communication",
      "action": "Review behavioral frameworks in your 30-Day Preparation Plan",
      "page": "preparation-plan"
    }
  ]
}`;

      const MODELS = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
      let responseText = '';

      for (const model of MODELS) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              temperature: 0.4,
              maxOutputTokens: 3500,
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW
              }
            }
          });
          responseText = response.text || '';
          if (responseText) break;
        } catch (mErr: any) {
          console.warn(`[Voice Interview] Evaluation model ${model} failed, trying next:`, mErr?.message);
        }
      }
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed && typeof parsed.overallScore === 'number') {
        const evaluations: AnswerEvaluation[] = (parsed.evaluations || []).map((e: any) => ({
          questionId: e.questionId,
          score: Math.min(100, Math.max(0, e.score || 70)),
          relevanceScore: Math.min(100, Math.max(0, e.relevanceScore || 70)),
          completenessScore: Math.min(100, Math.max(0, e.completenessScore || 70)),
          clarityScore: Math.min(100, Math.max(0, e.clarityScore || 70)),
          strengths: Array.isArray(e.strengths) ? e.strengths : ['Good communication'],
          improvementAreas: Array.isArray(e.improvementAreas) ? e.improvementAreas : ['Provide more depth'],
          suggestedImprovedAnswer: e.suggestedImprovedAnswer || 'Aim to address technical trade-offs directly.',
          keyTakeaway: e.keyTakeaway || 'Structure answers clearly with concrete examples.',
          evaluationSource: 'gemini_ai'
        }));

        return {
          id: `session-rpt-${Date.now()}`,
          candidateName,
          config,
          startTime: answers[0]?.submittedAt || new Date().toISOString(),
          endTime: new Date().toISOString(),
          totalDurationSeconds,
          overallScore: Math.min(100, Math.max(0, parsed.overallScore)),
          categoryScores: {
            relevance: parsed.categoryScores?.relevance || 75,
            completeness: parsed.categoryScores?.completeness || 75,
            technicalAccuracy: parsed.categoryScores?.technicalAccuracy || 75,
            clarity: parsed.categoryScores?.clarity || 75,
            structure: parsed.categoryScores?.structure || 75
          },
          questions,
          answers,
          evaluations,
          overallStrengths: Array.isArray(parsed.overallStrengths) ? parsed.overallStrengths : ['Demonstrated foundational knowledge'],
          criticalImprovementAreas: Array.isArray(parsed.criticalImprovementAreas) ? parsed.criticalImprovementAreas : ['Practice structured delivery'],
          recommendedNextSteps: Array.isArray(parsed.recommendedNextSteps)
            ? parsed.recommendedNextSteps
            : [
                {
                  topic: 'Practice Arena',
                  action: 'Strengthen problem solving in the Practice Arena',
                  page: 'practice-arena'
                }
              ],
          disclaimer:
            'This evaluation was generated via Gemini AI based strictly on the semantic content and structural clarity of your transcribed answers. Vocal tone, facial expressions, and biometric metrics are neither evaluated nor claimed to be measured.',
          aiEvaluationUsed: true
        };
      }
    } catch (err: any) {
      console.warn('[Voice Interview] AI session evaluation failed or rate-limited. Falling back to heuristic scoring:', err?.message || err);
    }
  }

  // Fallback Rule-Based Heuristic Evaluation
  return generateHeuristicInterviewReport(config, questions, answers, candidateName, totalDurationSeconds);
}

/**
 * Transparent rule-based heuristic evaluation when AI is unavailable
 */
function generateHeuristicInterviewReport(
  config: InterviewSetupConfig,
  questions: InterviewQuestion[],
  answers: CandidateAnswer[],
  candidateName: string,
  totalDurationSeconds: number
): InterviewSessionReport {
  let totalScoreSum = 0;
  const evaluations: AnswerEvaluation[] = questions.map((q) => {
    const a = answers.find((ans) => ans.questionId === q.id);
    const transcript = a ? a.transcript.trim() : '';
    const wordCount = transcript.split(/\s+/).filter(Boolean).length;

    let score = 50;
    if (wordCount >= 80) score = 85;
    else if (wordCount >= 40) score = 75;
    else if (wordCount >= 15) score = 65;
    else if (wordCount === 0) score = 20;

    totalScoreSum += score;

    return {
      questionId: q.id,
      score,
      relevanceScore: Math.min(100, score + 5),
      completenessScore: Math.min(100, score - 5),
      clarityScore: score,
      strengths: [
        wordCount > 30 ? 'Provided a substantive spoken response' : 'Attempted response within time limit',
        'Directly addressed the interview question prompt'
      ],
      improvementAreas: [
        wordCount < 40 ? 'Expand on the architectural or behavioral trade-offs with more detail' : 'Incorporate more structured examples',
        'Use the STAR method (Situation, Task, Action, Result) for comprehensive delivery'
      ],
      suggestedImprovedAnswer: `In answering "${q.questionText}", begin with a 1-sentence high-level overview, detail 2-3 specific technical or situational choices you made, and end with the measurable result.`,
      keyTakeaway: 'Focus on providing specific examples rather than high-level generalizations.',
      evaluationSource: 'rule_based_heuristic'
    };
  });

  const overallScore = questions.length > 0 ? Math.round(totalScoreSum / questions.length) : 60;

  return {
    id: `session-rpt-${Date.now()}`,
    candidateName,
    config,
    startTime: answers[0]?.submittedAt || new Date().toISOString(),
    endTime: new Date().toISOString(),
    totalDurationSeconds,
    overallScore,
    categoryScores: {
      relevance: Math.min(100, overallScore + 3),
      completeness: Math.max(40, overallScore - 4),
      technicalAccuracy: overallScore,
      clarity: Math.min(100, overallScore + 2),
      structure: Math.max(40, overallScore - 5)
    },
    questions,
    answers,
    evaluations,
    overallStrengths: [
      'Successfully completed full interview progression under real session conditions',
      'Spoken answer length demonstrated familiarity with core topics'
    ],
    criticalImprovementAreas: [
      'Incorporate quantitative metrics and specific outcomes in your responses',
      'Practice framing answers using the STAR method for behavioral rounds'
    ],
    recommendedNextSteps: [
      {
        topic: 'Quantitative & Core Technical Mastery',
        action: 'Practice timed problems in the Coding & Aptitude Arena',
        page: 'practice-arena'
      },
      {
        topic: 'Structured Interview Preparation',
        action: 'Review domain questions and company roadmaps in Preparation Plan',
        page: 'preparation-plan'
      }
    ],
    disclaimer:
      'Notice: This assessment was generated using PlaceMentor’s transparent heuristic benchmark because the live AI evaluator was unavailable. Evaluation is strictly based on length and structure of your transcribed answers.',
    aiEvaluationUsed: false
  };
}
