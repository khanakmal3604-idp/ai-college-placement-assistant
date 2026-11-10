/**
 * Company Preparation Hub Service
 * PlaceMentor AI PRO
 *
 * Manages local persistence for progress, bookmarks, notes,
 * personalized plan generation based on candidate resume data,
 * and handles server API communication.
 */

import {
  CompanyId,
  CompanyInfo,
  CompanyQuestion,
  CompanyPrepProgress,
  PersonalizedCompanyPlan
} from '../types/companyHub';
import { COMPANIES_DATA, COMPANY_QUESTIONS, COMPANY_CODING_PROBLEMS } from '../data/companyHubData';

const COMPANY_PROGRESS_KEY = 'pm_company_prep_progress_v1';
const RECENT_COMPANIES_KEY = 'pm_company_recent_visits_v1';

export class CompanyHubService {
  /**
   * Retrieve all saved progress records
   */
  static getAllProgress(): Record<string, CompanyPrepProgress> {
    try {
      const raw = localStorage.getItem(COMPANY_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.error('Failed to parse company prep progress:', e);
      return {};
    }
  }

  /**
   * Retrieve progress for a specific company
   */
  static getCompanyProgress(companyId: string): CompanyPrepProgress {
    const all = this.getAllProgress();
    if (all[companyId]) {
      return all[companyId];
    }
    return {
      companyId,
      savedCompany: false,
      attemptedQuestionIds: [],
      correctQuestionIds: [],
      solvedCodingProblemIds: [],
      completedTopicIds: [],
      bookmarkedQuestionIds: [],
      personalNotes: '',
      lastAccessedAt: new Date().toISOString()
    };
  }

  /**
   * Save progress for a specific company
   */
  static saveCompanyProgress(companyId: string, progress: CompanyPrepProgress): void {
    try {
      const all = this.getAllProgress();
      all[companyId] = {
        ...progress,
        lastAccessedAt: new Date().toISOString()
      };
      localStorage.setItem(COMPANY_PROGRESS_KEY, JSON.stringify(all));
    } catch (e) {
      console.error('Failed to save company progress:', e);
    }
  }

  /**
   * Toggle company saved/favorite status
   */
  static toggleSaveCompany(companyId: string): boolean {
    const progress = this.getCompanyProgress(companyId);
    const newStatus = !progress.savedCompany;
    progress.savedCompany = newStatus;
    this.saveCompanyProgress(companyId, progress);
    return newStatus;
  }

  /**
   * Get all saved company IDs
   */
  static getSavedCompanyIds(): string[] {
    const all = this.getAllProgress();
    return Object.keys(all).filter((id) => all[id].savedCompany);
  }

  /**
   * Record visit to recent list
   */
  static recordCompanyVisit(companyId: string): void {
    try {
      const raw = localStorage.getItem(RECENT_COMPANIES_KEY);
      let list: string[] = raw ? JSON.parse(raw) : [];
      list = [companyId, ...list.filter((id) => id !== companyId)].slice(0, 8);
      localStorage.setItem(RECENT_COMPANIES_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to record recent company visit:', e);
    }
  }

  /**
   * Get recent company IDs
   */
  static getRecentCompanyIds(): string[] {
    try {
      const raw = localStorage.getItem(RECENT_COMPANIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  /**
   * Record an attempted question answer
   */
  static recordQuestionAttempt(companyId: string, questionId: string, isCorrect: boolean): CompanyPrepProgress {
    const progress = this.getCompanyProgress(companyId);
    if (!progress.attemptedQuestionIds.includes(questionId)) {
      progress.attemptedQuestionIds.push(questionId);
    }
    if (isCorrect) {
      if (!progress.correctQuestionIds.includes(questionId)) {
        progress.correctQuestionIds.push(questionId);
      }
    } else {
      progress.correctQuestionIds = progress.correctQuestionIds.filter((id) => id !== questionId);
    }
    this.saveCompanyProgress(companyId, progress);
    return progress;
  }

  /**
   * Record a solved coding problem
   */
  static recordCodingSolve(companyId: string, problemId: string): CompanyPrepProgress {
    const progress = this.getCompanyProgress(companyId);
    if (!progress.solvedCodingProblemIds.includes(problemId)) {
      progress.solvedCodingProblemIds.push(problemId);
    }
    this.saveCompanyProgress(companyId, progress);
    return progress;
  }

  /**
   * Toggle question bookmark
   */
  static toggleBookmarkQuestion(companyId: string, questionId: string): boolean {
    const progress = this.getCompanyProgress(companyId);
    const exists = progress.bookmarkedQuestionIds.includes(questionId);
    if (exists) {
      progress.bookmarkedQuestionIds = progress.bookmarkedQuestionIds.filter((id) => id !== questionId);
    } else {
      progress.bookmarkedQuestionIds.push(questionId);
    }
    this.saveCompanyProgress(companyId, progress);
    return !exists;
  }

  /**
   * Save personal preparation notes
   */
  static savePersonalNotes(companyId: string, notes: string): void {
    const progress = this.getCompanyProgress(companyId);
    progress.personalNotes = notes;
    this.saveCompanyProgress(companyId, progress);
  }

  /**
   * Calculate overall completion percentage based on real user actions
   */
  static calculateOverallProgress(companyId: string): {
    percentage: number;
    attemptedCount: number;
    totalQuestions: number;
    correctCount: number;
    solvedCoding: number;
    totalCoding: number;
    hasNotes: boolean;
  } {
    const progress = this.getCompanyProgress(companyId);
    const companyQuestions = COMPANY_QUESTIONS.filter((q) => q.companyId === companyId);
    const companyCoding = COMPANY_CODING_PROBLEMS.filter((c) => c.companyId === companyId);

    const totalQuestions = companyQuestions.length;
    const attemptedCount = progress.attemptedQuestionIds.filter((id) =>
      companyQuestions.some((q) => q.id === id)
    ).length;
    const correctCount = progress.correctQuestionIds.filter((id) =>
      companyQuestions.some((q) => q.id === id)
    ).length;

    const totalCoding = companyCoding.length;
    const solvedCoding = progress.solvedCodingProblemIds.filter((id) =>
      companyCoding.some((c) => c.id === id)
    ).length;

    // Weighted completion: 60% question practice, 40% coding problems
    let percentage = 0;
    if (totalQuestions > 0 && totalCoding > 0) {
      const qRatio = attemptedCount / totalQuestions;
      const cRatio = solvedCoding / totalCoding;
      percentage = Math.round((qRatio * 0.6 + cRatio * 0.4) * 100);
    } else if (totalQuestions > 0) {
      percentage = Math.round((attemptedCount / totalQuestions) * 100);
    }

    return {
      percentage: Math.min(100, Math.max(0, percentage)),
      attemptedCount,
      totalQuestions,
      correctCount,
      solvedCoding,
      totalCoding,
      hasNotes: !!(progress.personalNotes && progress.personalNotes.trim().length > 0)
    };
  }

  /**
   * Generate Personalized Company Plan using candidate real skills and projects
   */
  static generatePersonalizedPlan(
    company: CompanyInfo,
    candidateSkills: string[] = [],
    candidateProjects: { title?: string; name?: string; description?: string; techStack?: string[] }[] = []
  ): PersonalizedCompanyPlan {
    const requiredSkills = company.coreTechnologies;

    // Normalize comparison
    const normCandSkills = candidateSkills.map((s) => s.trim().toLowerCase());
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    requiredSkills.forEach((req) => {
      const reqLower = req.toLowerCase();
      const isMatched = normCandSkills.some(
        (cand) => cand.includes(reqLower) || reqLower.includes(cand)
      );
      if (isMatched) {
        matchedSkills.push(req);
      } else {
        missingSkills.push(req);
      }
    });

    // Calculate match score
    const totalRequired = requiredSkills.length || 1;
    const overallMatchScore = Math.round((matchedSkills.length / totalRequired) * 100);

    // Project alignment
    const domainProjectAlignment = candidateProjects.map((p) => {
      const pName = p.title || p.name || 'Academic Project';
      const pDesc = (p.description || '').toLowerCase();
      const pTech = (p.techStack || []).map((t) => t.toLowerCase());

      const aligns = requiredSkills.some((tech) => {
        const tLower = tech.toLowerCase();
        return pTech.includes(tLower) || pDesc.includes(tLower);
      });

      return {
        projectName: pName,
        alignmentReason: aligns
          ? `Directly showcases hands-on experience relevant to ${company.name}'s engineering stack (${company.coreTechnologies.slice(0, 3).join(', ')}).`
          : `Demonstrates general software development lifecycle, but can be tailored with ${missingSkills[0] || 'core technologies'} to align closer to ${company.name}.`
      };
    });

    const targetRole = company.entryLevelRoles[0]?.title || 'Software Engineer';

    // 4-Week Targeted Preparation Sprint
    const weeks = [
      {
        weekNumber: 1,
        title: 'Screening Aptitude & Core Language Mastery',
        focus: `Master ${company.name} screening round patterns and eliminate syntax hesitation.`,
        tasks: [
          {
            id: 'task-w1-1',
            title: `Solve 20 high-frequency ${company.name} quantitative and logical aptitude problems`,
            reason: `${company.name} enforces strict sectional cutoffs in Round 1 before reviewing coding submissions.`,
            category: 'Aptitude',
            completed: false
          },
          {
            id: 'task-w1-2',
            title: `Solidify core programming in ${company.coreTechnologies[0] || 'Java/Python'} (Pointers, Memory, OOP)`,
            reason: 'Technical screening rounds frequently present tricky output prediction and pseudocode questions.',
            category: 'Language',
            completed: false
          }
        ]
      },
      {
        weekNumber: 2,
        title: 'Data Structures & Algorithmic Problem Solving',
        focus: `Practice coding problems aligned with ${company.quickStats.codingDifficulty}.`,
        tasks: [
          {
            id: 'task-w2-1',
            title: 'Master two-pointer, sliding window, and frequency hash map algorithms',
            reason: `These patterns constitute over 60% of ${company.name}'s entry-level coding assessments.`,
            category: 'Algorithms',
            completed: false
          },
          {
            id: 'task-w2-2',
            title: `Bridge priority missing skills: ${missingSkills.slice(0, 2).join(', ') || 'System Foundations'}`,
            reason: `Directly improves your profile match score for the ${targetRole} evaluation.`,
            category: 'Skills Gap',
            completed: false
          }
        ]
      },
      {
        weekNumber: 3,
        title: 'Core Computer Science & Project Deep-Dive',
        focus: 'Prepare architectural and conceptual defense of your resume projects and CS fundamentals.',
        tasks: [
          {
            id: 'task-w3-1',
            title: 'Revise DBMS (SQL joins, normalization, indexing) and Operating Systems (Deadlocks, paging)',
            reason: `${company.name} technical interviewers probe foundational CS concepts to evaluate problem-solving depth.`,
            category: 'Core CS',
            completed: false
          },
          {
            id: 'task-w3-2',
            title: 'Prepare 3-minute architectural walkthrough of your primary project with trade-offs',
            reason: 'Interview panels evaluate how well you understand the why behind your design choices.',
            category: 'Resume Defense',
            completed: false
          }
        ]
      },
      {
        weekNumber: 4,
        title: 'Mock Interviews & Cultural / Behavioral Alignment',
        focus: `Simulate full-length ${company.name} interview rounds and master behavioral STAR responses.`,
        tasks: [
          {
            id: 'task-w4-1',
            title: `Complete 2 company-specific simulated technical mock rounds`,
            reason: 'Builds confidence explaining algorithmic complexity and code live without IDE autocompletion.',
            category: 'Mock Interview',
            completed: false
          },
          {
            id: 'task-w4-2',
            title: `Prepare structured STAR stories aligned with ${company.name} core values`,
            reason: 'Managerial and HR rounds assess adaptability, ethical integrity, and long-term retention.',
            category: 'Behavioral Fit',
            completed: false
          }
        ]
      }
    ];

    return {
      companyId: company.id,
      companyName: company.name,
      targetRole,
      overallMatchScore,
      matchedSkills,
      missingSkills,
      domainProjectAlignment,
      weeks
    };
  }

  /**
   * Request dynamic AI-generated practice questions from server
   */
  static async generateAiQuestions(
    companyId: string,
    topic: string,
    difficulty: string
  ): Promise<CompanyQuestion[]> {
    try {
      const response = await fetch('/api/company-hub/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId, topic, difficulty })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      return data.questions || [];
    } catch (e) {
      console.warn('AI question generation fallback to client-side heuristic:', e);
      // Return high-quality fallback questions if server is offline or rate-limited
      return [
        {
          id: `ai-gen-${Date.now()}-1`,
          companyId,
          topic: topic as any,
          difficulty: difficulty as any,
          question: `[Practice Focus for ${companyId.toUpperCase()}] Given the memory and time constraints typical in ${topic}, explain how you would detect a cycle in a linked list using Floyd's Tortoise and Hare algorithm with optimal space complexity.`,
          sampleAnswer: 'Initialize two pointers: slow and fast at head. Move slow by 1 step, fast by 2 steps. If fast or fast.next reaches null, no cycle exists. If slow == fast, a cycle is confirmed. Time: O(N), Auxiliary Space: O(1).',
          explanation: 'Floyd\'s Cycle-Finding Algorithm is frequently tested in campus recruitment rounds due to its optimal O(1) space efficiency.',
          tags: ['AI-Generated', topic, 'Floyd Cycle', 'Interview Prep'],
          isAiGenerated: true,
          sourceDisclaimer: 'AI-Generated Practice Question (Generated for targeted preparation, not an official leaked paper).'
        }
      ];
    }
  }

  /**
   * Chat with Company AI Preparation Assistant
   */
  static async sendCompanyChat(
    companyId: string,
    companyName: string,
    messages: { role: 'user' | 'assistant'; content: string }[],
    studentContext?: any
  ): Promise<{ response: string; suggestedQuestions?: string[] }> {
    try {
      const response = await fetch('/api/company-hub/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId,
          companyName,
          messages,
          studentContext
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      return {
        response: data.response,
        suggestedQuestions: data.suggestedQuestions
      };
    } catch (e: any) {
      console.warn('Company AI chat offline fallback:', e);
      const lastMsg = messages[messages.length - 1]?.content.toLowerCase() || '';
      let reply = `Here is preparation guidance tailored specifically for **${companyName}**:\n\n`;

      if (lastMsg.includes('round') || lastMsg.includes('process') || lastMsg.includes('interview')) {
        reply += `**Hiring Process Strategy for ${companyName}:**\n` +
          `- **Round 1 (Aptitude & Screening):** Focus on speed and sectional accuracy. Eliminate negative marks and prioritize high-accuracy topics (Arithmetic, Syllogisms, Series).\n` +
          `- **Round 2 (Coding):** Practice passing boundary edge cases (null inputs, single element, large integers). Clean code without syntax errors is essential.\n` +
          `- **Round 3 (Technical & Projects):** Prepare to explain every technical decision on your resume. Be ready to write clean pseudo-code on a virtual whiteboard.\n` +
          `- **Round 4 (HR & Cultural):** Express genuine enthusiasm for continuous learning and team collaboration.`;
      } else if (lastMsg.includes('skill') || lastMsg.includes('prepare') || lastMsg.includes('gap')) {
        reply += `**Key Focus Areas for ${companyName}:**\n` +
          `1. **Core CS Fundamentals:** Revise OOP principles (Polymorphism, Abstraction), DBMS (Joins, Indexing, Normalization), and OS (Deadlocks, Virtual Memory).\n` +
          `2. **Targeted Coding Practice:** Solve the curated coding problems in the Coding Arena tab.\n` +
          `3. **Resume Projects:** Practice delivering a structured 2-minute project pitch using the Problem -> Solution -> Impact structure.`;
      } else {
        reply += `For **${companyName}**, standard recruitment focuses on strong programming logic, foundational data structures, and practical problem-solving. Review the round-by-round breakdown in the *Recruitment Process* tab and solve questions in the *Question Bank*!`;
      }

      return {
        response: reply,
        suggestedQuestions: [
          `What are the most frequent coding patterns asked at ${companyName}?`,
          `How do I prepare for ${companyName}'s managerial / HR round?`,
          `Explain my skill gaps for ${companyName}`
        ]
      };
    }
  }
}
