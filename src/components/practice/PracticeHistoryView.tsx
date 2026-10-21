import React, { useState } from 'react';
import {
  History,
  Bookmark,
  Timer,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Trash2,
  Play,
  RotateCcw
} from 'lucide-react';
import {
  PracticeQuestion,
  UserQuestionAttempt,
  MockTestResult
} from '../../types/practice';
import { PRACTICE_QUESTIONS } from '../../data/practiceQuestions';
import { PracticeService } from '../../services/practiceService';

interface PracticeHistoryViewProps {
  attempts: UserQuestionAttempt[];
  bookmarks: string[];
  mockTests: MockTestResult[];
  onSelectQuestion: (question: PracticeQuestion) => void;
  onStartPracticing: () => void;
  onRefresh: () => void;
}

export const PracticeHistoryView: React.FC<PracticeHistoryViewProps> = ({
  attempts,
  bookmarks,
  mockTests,
  onSelectQuestion,
  onStartPracticing,
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'attempts' | 'bookmarks' | 'tests'>('attempts');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Map bookmarked IDs to questions
  const bookmarkedQuestions = PRACTICE_QUESTIONS.filter((q) => bookmarks.includes(q.id));

  const handleClear = () => {
    PracticeService.clearHistory();
    setShowClearConfirm(false);
    onRefresh();
  };

  const formatTimestamp = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-blue-600" />
              <span>Practice History & Bookmarks</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Review your past answers, revisit bookmarked questions, and analyze mock test performances.
            </p>
          </div>

          {(attempts.length > 0 || mockTests.length > 0) && (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="text-xs text-rose-500 hover:text-rose-600 font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {/* Tab Controls */}
        <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('attempts')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'attempts'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Question Attempts ({attempts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'bookmarks'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bookmarked ({bookmarkedQuestions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tests')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'tests'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>Mock Tests ({mockTests.length})</span>
          </button>
        </div>
      </div>

      {/* 2. Content View: Attempts Tab */}
      {activeTab === 'attempts' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          {attempts.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <History className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                No Practice Attempts Recorded Yet
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Once you solve problems in the Practice Arena, your genuine answers, accuracy, and speed will appear here.
              </p>
              <button
                type="button"
                onClick={onStartPracticing}
                className="mt-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 cursor-pointer"
              >
                Start Practicing Now
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {attempts
                .slice()
                .reverse()
                .map((att) => {
                  const q = PRACTICE_QUESTIONS.find((item) => item.id === att.questionId);
                  return (
                    <div
                      key={att.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="mt-0.5">
                          {att.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            {q ? q.questionText : `Question ${att.questionId}`}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                            <span>{att.topic}</span>
                            <span>•</span>
                            <span>{att.difficulty}</span>
                            <span>•</span>
                            <span>{att.timeSpentSeconds}s</span>
                            <span>•</span>
                            <span>{formatTimestamp(att.attemptedAt)}</span>
                          </div>
                        </div>
                      </div>

                      {q && (
                        <button
                          type="button"
                          onClick={() => onSelectQuestion(q)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1 shrink-0 self-end sm:self-center cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Retry</span>
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* 3. Content View: Bookmarks Tab */}
      {activeTab === 'bookmarks' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          {bookmarkedQuestions.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                No Bookmarked Questions
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Click the star/bookmark button on any question while practicing to save difficult problems for later review.
              </p>
              <button
                type="button"
                onClick={onStartPracticing}
                className="mt-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 cursor-pointer"
              >
                Browse Question Bank
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookmarkedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                      <span>{q.subjectTitle}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {q.difficulty}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                      {q.questionText}
                    </div>

                    <div className="text-[11px] text-blue-600 dark:text-blue-400">
                      Topic: {q.topic}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        PracticeService.toggleBookmark(q.id);
                        onRefresh();
                      }}
                      className="text-xs text-rose-500 hover:text-rose-600 cursor-pointer"
                    >
                      Remove
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectQuestion(q)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Solve Now</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Content View: Mock Tests Tab */}
      {activeTab === 'tests' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          {mockTests.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Timer className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                No Mock Tests Taken Yet
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Test your speed and accuracy under real-time conditions by launching a timed screening test.
              </p>
              <button
                type="button"
                onClick={onStartPracticing}
                className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-xs hover:bg-indigo-700 cursor-pointer"
              >
                Launch Timed Mock Test
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mockTests.map((t) => (
                <div
                  key={t.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.config.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                      <span>{t.totalQuestions} Questions</span>
                      <span>•</span>
                      <span>{t.correctCount} Correct</span>
                      <span>•</span>
                      <span>{t.unansweredCount} Skipped</span>
                      <span>•</span>
                      <span>{formatTimestamp(t.completedAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 self-end sm:self-auto">
                    <div className="text-right">
                      <div className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                        {t.scorePercentage}%
                      </div>
                      <div className="text-[10px] text-slate-400">Score</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Reset Practice History?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This will reset all your saved question attempts and mock test results. Bookmarks will be preserved.
            </p>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
