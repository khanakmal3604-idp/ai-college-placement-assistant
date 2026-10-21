import React, { useState, useEffect } from 'react';
import {
  Timer,
  Flag,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  X,
  Play
} from 'lucide-react';
import {
  MockTestConfig,
  MockTestResult,
  PracticeQuestion
} from '../../types/practice';
import { PRACTICE_QUESTIONS, SAMPLE_MOCK_TESTS } from '../../data/practiceQuestions';
import { PracticeService } from '../../services/practiceService';
import { MockTestScorecard } from './MockTestScorecard';

interface MockTestRunnerProps {
  initialTestId?: string;
  onExit: () => void;
}

export const MockTestRunner: React.FC<MockTestRunnerProps> = ({
  initialTestId,
  onExit
}) => {
  // Test selection state if none chosen yet
  const [selectedConfig, setSelectedConfig] = useState<MockTestConfig | null>(() => {
    if (initialTestId) {
      const found = SAMPLE_MOCK_TESTS.find((t) => t.id === initialTestId);
      if (found) return found;
    }
    return null;
  });

  const [testQuestions, setTestQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(0);
  const [isTestActive, setIsTestActive] = useState<boolean>(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState<boolean>(false);
  const [completedResult, setCompletedResult] = useState<MockTestResult | null>(null);

  // Initialize questions when config selected
  const startTest = (config: MockTestConfig) => {
    setSelectedConfig(config);
    // Select questions matching config
    let pool = [...PRACTICE_QUESTIONS];
    if (config.subjectId && config.subjectId !== 'mixed') {
      pool = pool.filter((q) => q.subjectId === config.subjectId);
    }
    // Take required question count
    const selected = pool.slice(0, config.questionCount);
    setTestQuestions(selected);
    setCurrentIdx(0);
    setUserAnswers({});
    setFlaggedQuestions({});
    setTimeLeftSeconds(config.durationMinutes * 60);
    setIsTestActive(true);
    setCompletedResult(null);
  };

  // Countdown timer effect
  useEffect(() => {
    if (!isTestActive || timeLeftSeconds <= 0) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinishTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTestActive, timeLeftSeconds]);

  // Finish and compute test result
  const handleFinishTest = () => {
    if (!selectedConfig) return;
    setIsTestActive(false);
    setShowConfirmSubmit(false);

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    const topicBreakdown: Record<string, { total: number; correct: number }> = {};

    testQuestions.forEach((q) => {
      const ans = userAnswers[q.id];
      if (!topicBreakdown[q.topic]) {
        topicBreakdown[q.topic] = { total: 0, correct: 0 };
      }
      topicBreakdown[q.topic].total += 1;

      if (!ans) {
        unansweredCount += 1;
      } else if (ans === q.correctAnswer) {
        correctCount += 1;
        topicBreakdown[q.topic].correct += 1;
        // Also record attempt in overall user history
        PracticeService.recordAttempt(q, ans, true, 45, selectedConfig.id);
      } else {
        incorrectCount += 1;
        PracticeService.recordAttempt(q, ans, false, 45, selectedConfig.id);
      }
    });

    const totalQuestions = testQuestions.length;
    const attemptedCount = correctCount + incorrectCount;
    const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const timeTaken = selectedConfig.durationMinutes * 60 - timeLeftSeconds;

    const result: MockTestResult = {
      id: `test-res-${Date.now()}`,
      config: selectedConfig,
      completedAt: new Date().toISOString(),
      totalQuestions,
      attemptedCount,
      correctCount,
      incorrectCount,
      unansweredCount,
      scorePercentage,
      timeTakenSeconds: Math.max(1, timeTaken),
      userAnswers,
      topicBreakdown
    };

    PracticeService.saveMockTestResult(result);
    setCompletedResult(result);
  };

  // Formatting minutes and seconds
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // If test has completed, show scorecard
  if (completedResult) {
    return (
      <MockTestScorecard
        result={completedResult}
        questions={testQuestions}
        onRetake={() => selectedConfig && startTest(selectedConfig)}
        onExit={onExit}
      />
    );
  }

  // 1. If no test currently active, show test selection screen
  if (!isTestActive) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onExit}
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Timed Placement Mock Tests
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a targeted simulation test to benchmark your readiness.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_MOCK_TESTS.map((test) => (
            <div
              key={test.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    {test.companyTag}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5 text-slate-400" />
                    <span>{test.durationMinutes} mins</span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {test.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {test.description}
                </p>

                <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 font-semibold">
                  • {test.questionCount} Questions ({test.difficulty} Level)
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => startTest(test)}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Mock Test</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. Active Mock Test UI
  const currentQ = testQuestions[currentIdx];
  const answeredCount = Object.keys(userAnswers).length;
  const isTimeCritical = timeLeftSeconds < 120; // < 2 minutes

  return (
    <div className="space-y-5">
      {/* Test Header Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            {selectedConfig?.title}
          </div>
          <div className="text-[11px] text-slate-400">
            Question {currentIdx + 1} of {testQuestions.length} • {answeredCount} Answered
          </div>
        </div>

        {/* Live Timer */}
        <div
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold border transition-colors ${
            isTimeCritical
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400 border-rose-300 animate-pulse'
              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span>{formatTimer(timeLeftSeconds)}</span>
        </div>

        {/* Submit Test Trigger */}
        <button
          type="button"
          onClick={() => setShowConfirmSubmit(true)}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          Submit Test
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Active Question Player */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {currentQ.subjectTitle} • {currentQ.topic}
            </span>

            <button
              type="button"
              onClick={() => {
                setFlaggedQuestions((prev) => ({
                  ...prev,
                  [currentQ.id]: !prev[currentQ.id]
                }));
              }}
              className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                flaggedQuestions[currentQ.id]
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-300'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Flag className={`w-3.5 h-3.5 ${flaggedQuestions[currentQ.id] ? 'fill-amber-500' : ''}`} />
              <span>{flaggedQuestions[currentQ.id] ? 'Flagged for Review' : 'Mark for Review'}</span>
            </button>
          </div>

          {/* Question Text */}
          <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
            {currentQ.questionText}
          </div>

          {currentQ.codeSnippet && (
            <div className="p-4 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800">
              <pre>{currentQ.codeSnippet}</pre>
            </div>
          )}

          {/* Options */}
          {currentQ.options && (
            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = userAnswers[currentQ.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setUserAnswers((prev) => ({
                        ...prev,
                        [currentQ.id]: opt.id
                      }));
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/80 text-blue-900 dark:text-blue-100 ring-1 ring-blue-600'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <span>{opt.text}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Question Action Controls */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(currentIdx - 1)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
            >
              Previous
            </button>

            {userAnswers[currentQ.id] && (
              <button
                type="button"
                onClick={() => {
                  setUserAnswers((prev) => {
                    const copy = { ...prev };
                    delete copy[currentQ.id];
                    return copy;
                  });
                }}
                className="text-xs text-rose-500 hover:text-rose-600 font-semibold cursor-pointer"
              >
                Clear Response
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (currentIdx < testQuestions.length - 1) {
                  setCurrentIdx(currentIdx + 1);
                } else {
                  setShowConfirmSubmit(true);
                }
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <span>{currentIdx < testQuestions.length - 1 ? 'Save & Next' : 'Review & Submit'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Question Palette */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Question Palette
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {answeredCount}/{testQuestions.length} Done
            </span>
          </div>

          {/* Palette Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {testQuestions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = !!userAnswers[q.id];
              const isFlagged = !!flaggedQuestions[q.id];

              let paletteStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
              if (isAnswered) {
                paletteStyle = 'bg-emerald-600 text-white font-bold';
              } else if (isFlagged) {
                paletteStyle = 'bg-amber-500 text-white font-bold';
              }

              if (isCurrent) {
                paletteStyle += ' ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-xl text-xs flex items-center justify-center transition-all cursor-pointer ${paletteStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-[11px] text-slate-500">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
              <span>Marked for Review ({Object.values(flaggedQuestions).filter(Boolean).length})</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" />
              <span>Unanswered ({testQuestions.length - answeredCount})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Test Confirmation
              </h3>
              <button
                type="button"
                onClick={() => setShowConfirmSubmit(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Are you sure you want to finish and submit your mock test? Here is your summary:
            </p>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                <div className="font-extrabold text-base">{answeredCount}</div>
                <div>Answered</div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300">
                <div className="font-extrabold text-base">{Object.values(flaggedQuestions).filter(Boolean).length}</div>
                <div>Flagged</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <div className="font-extrabold text-base">{testQuestions.length - answeredCount}</div>
                <div>Unanswered</div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmSubmit(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={handleFinishTest}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
