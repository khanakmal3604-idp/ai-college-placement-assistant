import {
  PracticeQuestion,
  PracticeSubjectId,
  QuestionDifficulty,
  UserQuestionAttempt,
  MockTestResult,
  UserPracticeStats
} from '../types/practice';
import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';

const ATTEMPTS_STORAGE_KEY = 'pm_practice_attempts_v1';
const MOCK_TESTS_STORAGE_KEY = 'pm_practice_mock_tests_v1';
const BOOKMARKS_STORAGE_KEY = 'pm_practice_bookmarks_v1';

export class PracticeService {
  /**
   * Retrieve all saved question attempts from localStorage
   */
  static getAttempts(): UserQuestionAttempt[] {
    try {
      const data = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse practice attempts:', e);
      return [];
    }
  }

  /**
   * Save a single question attempt
   */
  static recordAttempt(
    question: PracticeQuestion,
    userAnswer: string,
    isCorrect: boolean,
    timeSpentSeconds: number,
    testId?: string
  ): UserQuestionAttempt {
    const attempts = this.getAttempts();
    const newAttempt: UserQuestionAttempt = {
      id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      questionId: question.id,
      subjectId: question.subjectId,
      topic: question.topic,
      difficulty: question.difficulty,
      userAnswer,
      isCorrect,
      timeSpentSeconds,
      attemptedAt: new Date().toISOString(),
      testId
    };

    attempts.push(newAttempt);
    try {
      localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(attempts));
    } catch (e) {
      console.error('Failed to save attempt to localStorage:', e);
    }

    return newAttempt;
  }

  /**
   * Retrieve all bookmarked question IDs
   */
  static getBookmarks(): string[] {
    try {
      const data = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse bookmarks:', e);
      return [];
    }
  }

  /**
   * Toggle bookmark status for a question
   */
  static toggleBookmark(questionId: string): boolean {
    const bookmarks = this.getBookmarks();
    const index = bookmarks.indexOf(questionId);
    let isBookmarked = false;

    if (index >= 0) {
      bookmarks.splice(index, 1);
      isBookmarked = false;
    } else {
      bookmarks.push(questionId);
      isBookmarked = true;
    }

    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.error('Failed to update bookmarks:', e);
    }

    return isBookmarked;
  }

  /**
   * Check if question is currently bookmarked
   */
  static isBookmarked(questionId: string): boolean {
    const bookmarks = this.getBookmarks();
    return bookmarks.includes(questionId);
  }

  /**
   * Retrieve saved mock test results
   */
  static getMockTestResults(): MockTestResult[] {
    try {
      const data = localStorage.getItem(MOCK_TESTS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse mock test results:', e);
      return [];
    }
  }

  /**
   * Save a completed mock test result
   */
  static saveMockTestResult(result: MockTestResult): void {
    const results = this.getMockTestResults();
    results.unshift(result);
    try {
      localStorage.setItem(MOCK_TESTS_STORAGE_KEY, JSON.stringify(results));
    } catch (e) {
      console.error('Failed to save mock test result:', e);
    }
  }

  /**
   * Calculate genuine practice stats based on real stored attempts
   */
  static calculateStats(): UserPracticeStats {
    const attempts = this.getAttempts();
    const bookmarks = this.getBookmarks();
    const mockTests = this.getMockTestResults();

    const subjectCategories: PracticeSubjectId[] = [
      'quant',
      'logical',
      'verbal',
      'programming',
      'sql',
      'dsa',
      'core-cs',
      'company-prep'
    ];

    const categoryStats: Record<PracticeSubjectId, { attempted: number; correct: number; accuracy: number }> = {
      quant: { attempted: 0, correct: 0, accuracy: 0 },
      logical: { attempted: 0, correct: 0, accuracy: 0 },
      verbal: { attempted: 0, correct: 0, accuracy: 0 },
      programming: { attempted: 0, correct: 0, accuracy: 0 },
      sql: { attempted: 0, correct: 0, accuracy: 0 },
      dsa: { attempted: 0, correct: 0, accuracy: 0 },
      'core-cs': { attempted: 0, correct: 0, accuracy: 0 },
      'company-prep': { attempted: 0, correct: 0, accuracy: 0 }
    };

    const topicStats: Record<string, { topic: string; subject: string; attempted: number; correct: number }> = {};

    let totalCorrect = 0;

    for (const att of attempts) {
      if (categoryStats[att.subjectId]) {
        categoryStats[att.subjectId].attempted += 1;
        if (att.isCorrect) {
          categoryStats[att.subjectId].correct += 1;
          totalCorrect += 1;
        }
      }

      const key = `${att.subjectId}:${att.topic}`;
      if (!topicStats[key]) {
        topicStats[key] = {
          topic: att.topic,
          subject: att.subjectId,
          attempted: 0,
          correct: 0
        };
      }
      topicStats[key].attempted += 1;
      if (att.isCorrect) {
        topicStats[key].correct += 1;
      }
    }

    // Compute category accuracies
    for (const cat of subjectCategories) {
      const c = categoryStats[cat];
      c.accuracy = c.attempted > 0 ? Math.round((c.correct / c.attempted) * 100) : 0;
    }

    const totalAttempted = attempts.length;
    const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    // Weak & strong topics (require at least 1 attempt)
    const topicList = Object.values(topicStats).map((t) => ({
      topic: t.topic,
      subject: t.subject,
      attempted: t.attempted,
      accuracy: Math.round((t.correct / t.attempted) * 100)
    }));

    const weakTopics = topicList
      .filter((t) => t.accuracy < 60)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 5);

    const strongTopics = topicList
      .filter((t) => t.accuracy >= 75)
      .sort((a, b) => b.accuracy - a.accuracy)
      .slice(0, 5);

    // Mock test average
    const totalTestScores = mockTests.reduce((sum, t) => sum + t.scorePercentage, 0);
    const averageTestScore = mockTests.length > 0 ? Math.round(totalTestScores / mockTests.length) : 0;

    const lastAttempt = attempts[attempts.length - 1];

    return {
      totalAttempted,
      totalCorrect,
      overallAccuracy,
      categoryStats,
      weakTopics,
      strongTopics,
      completedMockTestsCount: mockTests.length,
      averageTestScore,
      bookmarkedQuestionIds: bookmarks,
      lastStudiedTopic: lastAttempt?.topic
    };
  }

  /**
   * Reset practice data (for testing or user reset)
   */
  static clearHistory(): void {
    try {
      localStorage.removeItem(ATTEMPTS_STORAGE_KEY);
      localStorage.removeItem(MOCK_TESTS_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear practice history:', e);
    }
  }
}
