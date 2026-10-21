import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  RotateCcw,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { MockTestResult, PracticeQuestion } from '../../types/practice';

interface MockTestScorecardProps {
  result: MockTestResult;
  questions: PracticeQuestion[];
  onRetake: () => void;
  onExit: () => void;
}

export const MockTestScorecard: React.FC<MockTestScorecardProps> = ({
  result,
  questions,
  onRetake,
  onExit
}) => {
  const [selectedReviewQuestion, setSelectedReviewQuestion] = useState<PracticeQuestion | null>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getPerformanceBadge = (pct: number) => {
    if (pct >= 80) {
      return {
        label: 'Outstanding / Placement Ready',
        color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300'
      };
    }
    if (pct >= 60) {
      return {
        label: 'Competitive / Good Progress',
        color: 'bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300'
      };
    }
    return {
      label: 'Needs Focused Revision',
      color: 'bg-amber-50 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300'
    };
  };

  const badge = getPerformanceBadge(result.scorePercentage);

  return (
    <div className="space-y-6">
      {/* 1. Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto shadow-xs">
          <Award className="w-7 h-7" />
        </div>

        <div>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}>
            {badge.label}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            Test Score: {result.scorePercentage}%
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {result.config.title} • Completed in {formatTime(result.timeTakenSeconds)}
          </p>
        </div>

        {/* 4 Metrics Pill Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-xs text-slate-500 font-semibold">Total Questions</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {result.totalQuestions}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Correct</span>
            </div>
            <div className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
              {result.correctCount}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-center">
            <div className="text-xs text-rose-600 dark:text-rose-400 font-semibold flex items-center justify-center gap-1">
              <XCircle className="w-3.5 h-3.5" />
              <span>Incorrect</span>
            </div>
            <div className="text-xl font-bold text-rose-700 dark:text-rose-300 mt-0.5">
              {result.incorrectCount}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-xs text-slate-500 font-semibold flex items-center justify-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Unanswered</span>
            </div>
            <div className="text-xl font-bold text-slate-700 dark:text-slate-300 mt-0.5">
              {result.unansweredCount}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onRetake}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Test</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
          >
            <span>Return to Arena</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Topic-wise Performance Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <span>Topic-Wise Breakdown</span>
        </h3>

        <div className="space-y-3">
          {Object.entries(result.topicBreakdown).map(([topic, data]) => {
            const pct = Math.round((data.correct / data.total) * 100);
            return (
              <div key={topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{topic}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {data.correct} / {data.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Question-by-Question Review List */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Question Review & Detailed Explanations
        </h3>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const userAns = result.userAnswers[q.id];
            const isAnswered = !!userAns;
            const isCorrect = userAns === q.correctAnswer;
            const isExpanded = selectedReviewQuestion?.id === q.id;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 transition-all"
              >
                <div
                  className="flex items-start justify-between gap-3 cursor-pointer"
                  onClick={() => setSelectedReviewQuestion(isExpanded ? null : q)}
                >
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {q.questionText}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {q.subjectTitle} • {q.topic}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {!isAnswered ? (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                        Unanswered
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center space-x-1 text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-[11px] px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-600 font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Incorrect</span>
                      </span>
                    )}

                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
                    <div className="text-slate-800 dark:text-slate-200 whitespace-pre-line">
                      {q.questionText}
                    </div>

                    {q.options && (
                      <div className="space-y-1.5 pl-2">
                        {q.options.map((opt) => (
                          <div
                            key={opt.id}
                            className={`p-2 rounded-lg text-xs ${
                              opt.id === q.correctAnswer
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-100 font-bold border border-emerald-300'
                                : opt.id === userAns
                                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-100 border border-rose-300'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {opt.text}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong>Solution Explanation:</strong> {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
