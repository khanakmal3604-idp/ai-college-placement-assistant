import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Lightbulb,
  Bookmark,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Play,
  Check,
  Code2,
  Database,
  Calculator,
  Terminal,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertTriangle,
  AlertCircle,
  Clock,
  Info,
  Send
} from 'lucide-react';
import {
  PracticeQuestion,
  ProgrammingLanguage,
  QuestionDifficulty
} from '../../types/practice';
import { PracticeService } from '../../services/practiceService';
import { CodeExecutionService } from '../../services/codeExecutionService';
import { CodeExecutionResponse, JudgeStatus } from '../../../server/codeJudge';

interface QuestionPlayerProps {
  questions: PracticeQuestion[];
  initialQuestionIndex?: number;
  onBack: () => void;
  onFinishSet?: () => void;
}

export const QuestionPlayer: React.FC<QuestionPlayerProps> = ({
  questions,
  initialQuestionIndex = 0,
  onBack,
  onFinishSet
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialQuestionIndex);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [userCode, setUserCode] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<ProgrammingLanguage>('python');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number>(Date.now());

  // Real judge execution states
  const [isExecutingCode, setIsExecutingCode] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<CodeExecutionResponse | null>(null);
  const [selectedTestCaseIndex, setSelectedTestCaseIndex] = useState<number>(0);

  // Guard against race conditions from rapid submissions
  const activeSubmissionIdRef = useRef<string | null>(null);

  const currentQ = questions[currentIndex];

  // Reset state when moving to a new question
  useEffect(() => {
    if (currentQ) {
      setSelectedOption('');
      setUserCode(currentQ.codeSnippet || '');
      setSelectedLanguage(currentQ.language || 'python');
      setIsSubmitted(false);
      setIsCorrect(null);
      setShowHint(false);
      setShowExplanation(false);
      setIsExecutingCode(false);
      setExecutionResult(null);
      setSelectedTestCaseIndex(0);
      activeSubmissionIdRef.current = null;
      setIsBookmarked(PracticeService.isBookmarked(currentQ.id));
      setStartTime(Date.now());
    }
  }, [currentIndex, currentQ?.id]);

  if (!currentQ) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          Great job! Practice Set Complete.
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          You have reviewed all available questions in this practice set.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
        >
          Return to Subject Library
        </button>
      </div>
    );
  }

  const handleToggleBookmark = () => {
    const updated = PracticeService.toggleBookmark(currentQ.id);
    setIsBookmarked(updated);
  };

  // Multiple Choice Submissions
  const handleSubmitMcq = () => {
    if (!selectedOption || isSubmitted) return;
    const correct = selectedOption === currentQ.correctAnswer;
    setIsCorrect(correct);
    setIsSubmitted(true);
    setShowExplanation(true);

    const timeSpent = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    PracticeService.recordAttempt(currentQ, selectedOption, correct, timeSpent);
  };

  // Run Test Cases (Does not commit final attempt to history)
  const handleRunCode = async () => {
    if (isExecutingCode) return;

    const submissionId = `run-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    activeSubmissionIdRef.current = submissionId;

    setIsExecutingCode(true);

    const res = await CodeExecutionService.execute({
      language: currentQ.questionType === 'sql_query' ? 'sql' : selectedLanguage,
      code: userCode,
      testCases: currentQ.testCases,
      sqlSchema: currentQ.sqlSchema,
      expectedSqlOutput: currentQ.expectedSqlOutput,
      timeLimitMs: 3000,
      submissionId
    });

    // Guard against race conditions
    if (activeSubmissionIdRef.current !== submissionId) {
      return;
    }

    setIsExecutingCode(false);
    setExecutionResult(res);
    setSelectedTestCaseIndex(0);
  };

  // Submit Code or SQL Solution (Runs real judge and commits result)
  const handleSubmitCodingOrSql = async () => {
    if (isExecutingCode || isSubmitted) return;

    const submissionId = `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    activeSubmissionIdRef.current = submissionId;

    setIsExecutingCode(true);

    const res = await CodeExecutionService.execute({
      language: currentQ.questionType === 'sql_query' ? 'sql' : selectedLanguage,
      code: userCode,
      testCases: currentQ.testCases,
      sqlSchema: currentQ.sqlSchema,
      expectedSqlOutput: currentQ.expectedSqlOutput,
      timeLimitMs: 3000,
      submissionId
    });

    // Guard against race condition
    if (activeSubmissionIdRef.current !== submissionId) {
      return;
    }

    setIsExecutingCode(false);
    setExecutionResult(res);
    setSelectedTestCaseIndex(0);

    // If code was completely empty, do not submit false attempt
    if (res.status === 'Empty Submission') {
      return;
    }

    // Only mark correct if genuine judge status is Accepted
    const correct = res.status === 'Accepted';
    setIsCorrect(correct);
    setIsSubmitted(true);
    setShowExplanation(true);

    const timeSpent = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    PracticeService.recordAttempt(currentQ, userCode, correct, timeSpent);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else if (onFinishSet) {
      onFinishSet();
    } else {
      onBack();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const getDifficultyBadge = (difficulty: QuestionDifficulty) => {
    switch (difficulty) {
      case 'Easy':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Easy
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Medium
          </span>
        );
      case 'Hard':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Hard
          </span>
        );
    }
  };

  const renderStatusBadge = (status: JudgeStatus) => {
    switch (status) {
      case 'Accepted':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Accepted</span>
          </span>
        );
      case 'Wrong Answer':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Wrong Answer</span>
          </span>
        );
      case 'Compilation Error':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Compilation / Syntax Error</span>
          </span>
        );
      case 'Runtime Error':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Runtime Error</span>
          </span>
        );
      case 'Time Limit Exceeded':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Time Limit Exceeded</span>
          </span>
        );
      case 'Empty Submission':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
            <Info className="w-4 h-4 text-slate-500" />
            <span>Empty Submission</span>
          </span>
        );
      case 'Judge Error':
      default:
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>Judge Service Error</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Navigation & Breadcrumb Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Back to topics"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {currentQ.subjectTitle} • {currentQ.topic}
            </div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Question {currentIndex + 1} of {questions.length}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {getDifficultyBadge(currentQ.difficulty)}

          {currentQ.companyTag && (
            <span className="hidden sm:inline px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {currentQ.companyTag}
            </span>
          )}

          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
              isBookmarked
                ? 'bg-amber-50 dark:bg-amber-950 border-amber-300 dark:border-amber-700 text-amber-500'
                : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark for revision'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Question Content Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Question Statement */}
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
            {currentQ.questionText}
          </h2>

          {/* Code block if MCQ problem presents a snippet */}
          {currentQ.questionType === 'multiple_choice' && currentQ.codeSnippet && (
            <div className="p-4 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800">
              <pre>{currentQ.codeSnippet}</pre>
            </div>
          )}

          {/* Relevant formula pill if any */}
          {currentQ.relevantFormula && (
            <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 p-2.5 rounded-xl border border-blue-200 dark:border-blue-900">
              <strong>Formula Note:</strong> {currentQ.relevantFormula}
            </div>
          )}
        </div>

        {/* 3. Input Mode: Multiple Choice Options */}
        {currentQ.questionType === 'multiple_choice' && currentQ.options && (
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Choose the correct answer:
            </span>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                let optionStyle = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500';

                if (isSubmitted) {
                  if (opt.id === currentQ.correctAnswer) {
                    optionStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500';
                  } else if (isSelected && !isCorrect) {
                    optionStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/80 text-rose-900 dark:text-rose-100 ring-1 ring-rose-500';
                  }
                } else if (isSelected) {
                  optionStyle = 'border-blue-600 bg-blue-50 dark:bg-blue-950/80 text-blue-900 dark:text-blue-100 font-semibold ring-1 ring-blue-600';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`p-3.5 rounded-2xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                  >
                    <span>{opt.text}</span>
                    {isSubmitted && opt.id === currentQ.correctAnswer && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                    )}
                    {isSubmitted && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {!isSubmitted && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={handleSubmitMcq}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                >
                  Submit Answer
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. Input Mode: Coding Practice (Python, Java, C) */}
        {currentQ.questionType === 'coding' && (
          <div className="space-y-4">
            {/* Language Selector */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center space-x-1">
                {(['python', 'java', 'c'] as ProgrammingLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSelectedLanguage(lang)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer ${
                      selectedLanguage === lang
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setUserCode(currentQ.codeSnippet || '');
                  setExecutionResult(null);
                }}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                title="Reset code to default starter template"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Starter Code</span>
              </button>
            </div>

            {/* Code Editor Area */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
              <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>solution.{selectedLanguage === 'python' ? 'py' : selectedLanguage === 'java' ? 'java' : 'c'}</span>
                <span>Isolated Sandbox</span>
              </div>
              <textarea
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                rows={11}
                spellCheck={false}
                placeholder="Write your solution here..."
                className="w-full p-4 bg-slate-950 text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none resize-y"
              />
            </div>

            {/* Test Cases Specification Display */}
            {currentQ.testCases && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Problem Test Cases:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {currentQ.testCases.map((tc, idx) => (
                    <div key={tc.id} className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-mono space-y-1">
                      <div className="text-slate-400 font-bold flex items-center justify-between">
                        <span>Case {idx + 1}</span>
                        {tc.isHidden && <span className="text-[10px] text-amber-500 font-sans">Hidden</span>}
                      </div>
                      <div className="text-slate-700 dark:text-slate-200 truncate">
                        Input: {tc.isHidden ? '[Hidden]' : tc.input}
                      </div>
                      <div className="text-emerald-600 dark:text-emerald-400 truncate">
                        Expected: {tc.isHidden ? '[Hidden]' : tc.expectedOutput}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Execution Loading Indicator */}
            {isExecutingCode && (
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center space-x-3 text-xs text-blue-700 dark:text-blue-300">
                <Loader2 className="w-4 h-4 animate-spin shrink-0 text-blue-600" />
                <span>Executing solution against test cases in isolated runtime sandbox...</span>
              </div>
            )}

            {/* Real Judge Execution Results */}
            {executionResult && !isExecutingCode && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    {renderStatusBadge(executionResult.status)}
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {executionResult.message}
                    </span>
                  </div>

                  <div className="text-xs font-mono text-slate-400">
                    {executionResult.executionTimeMs}ms
                  </div>
                </div>

                {/* Compilation / Syntax Error Output */}
                {executionResult.compileOutput && (
                  <div className="p-3.5 rounded-xl bg-slate-950 text-rose-400 font-mono text-xs overflow-x-auto border border-rose-950/60 space-y-1">
                    <div className="text-rose-300 font-bold uppercase tracking-wider text-[10px]">
                      Compiler / Error Trace:
                    </div>
                    <pre className="whitespace-pre-wrap">{executionResult.compileOutput}</pre>
                  </div>
                )}

                {/* Individual Test Case Results Tabs & Details */}
                {executionResult.results.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {executionResult.results.map((r, i) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSelectedTestCaseIndex(i)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                            selectedTestCaseIndex === i
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-300 dark:border-slate-600'
                              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                          }`}
                        >
                          {r.status === 'Passed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          )}
                          <span>Case {i + 1}</span>
                        </button>
                      ))}
                    </div>

                    {/* Selected Test Case Inspection */}
                    {executionResult.results[selectedTestCaseIndex] && (
                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            Status:{' '}
                            <strong
                              className={
                                executionResult.results[selectedTestCaseIndex].status === 'Passed'
                                  ? 'text-emerald-600'
                                  : 'text-rose-600'
                              }
                            >
                              {executionResult.results[selectedTestCaseIndex].status}
                            </strong>
                          </span>
                          <span>{executionResult.results[selectedTestCaseIndex].executionTimeMs}ms</span>
                        </div>

                        {executionResult.results[selectedTestCaseIndex].input && (
                          <div>
                            <span className="text-slate-400 block text-[11px]">Input:</span>
                            <div className="p-2 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                              {executionResult.results[selectedTestCaseIndex].input}
                            </div>
                          </div>
                        )}

                        {executionResult.results[selectedTestCaseIndex].expectedOutput && (
                          <div>
                            <span className="text-slate-400 block text-[11px]">Expected Output:</span>
                            <div className="p-2 rounded bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400">
                              {executionResult.results[selectedTestCaseIndex].expectedOutput}
                            </div>
                          </div>
                        )}

                        {executionResult.results[selectedTestCaseIndex].actualOutput !== undefined && (
                          <div>
                            <span className="text-slate-400 block text-[11px]">Actual Output:</span>
                            <div
                              className={`p-2 rounded ${
                                executionResult.results[selectedTestCaseIndex].status === 'Passed'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {executionResult.results[selectedTestCaseIndex].actualOutput || '<No output produced>'}
                            </div>
                          </div>
                        )}

                        {executionResult.results[selectedTestCaseIndex].error && (
                          <div>
                            <span className="text-rose-400 block text-[11px]">Runtime Error:</span>
                            <pre className="p-2 rounded bg-rose-950/40 text-rose-300 whitespace-pre-wrap">
                              {executionResult.results[selectedTestCaseIndex].error}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action buttons: Run and Submit */}
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                disabled={isExecutingCode}
                onClick={handleRunCode}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors flex items-center space-x-1.5 cursor-pointer shadow-xs"
              >
                {isExecutingCode ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>Run Code</span>
              </button>

              <button
                type="button"
                disabled={isExecutingCode || isSubmitted}
                onClick={handleSubmitCodingOrSql}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                {isExecutingCode ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Submit Solution</span>
              </button>
            </div>
          </div>
        )}

        {/* 5. Input Mode: SQL Query Editor */}
        {currentQ.questionType === 'sql_query' && (
          <div className="space-y-4">
            {/* SQL Schema Preview Table */}
            {currentQ.sqlSchema && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Table Schema: <code className="text-blue-600">{currentQ.sqlSchema.tableName}</code>
                </span>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                      <tr>
                        {currentQ.sqlSchema.columns.map((col) => (
                          <th key={col.name} className="p-2 border-b border-slate-200 dark:border-slate-700">
                            {col.name} <span className="text-[10px] text-slate-400 font-normal">({col.type})</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                      {currentQ.sqlSchema.rows.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                          {currentQ.sqlSchema?.columns.map((col) => (
                            <td key={col.name} className="p-2 text-slate-600 dark:text-slate-400">
                              {r[col.name]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SQL Textarea */}
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
              <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400 font-mono flex items-center justify-between">
                <span>query.sql</span>
                <span className="text-cyan-400">SQLite / PostgreSQL Engine</span>
              </div>
              <textarea
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                rows={7}
                spellCheck={false}
                placeholder="SELECT ... FROM ..."
                className="w-full p-4 bg-slate-950 text-cyan-300 font-mono text-xs leading-relaxed focus:outline-none resize-y"
              />
            </div>

            {/* SQL Execution Loading Indicator */}
            {isExecutingCode && (
              <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-900 flex items-center space-x-3 text-xs text-cyan-700 dark:text-cyan-300">
                <Loader2 className="w-4 h-4 animate-spin shrink-0 text-cyan-600" />
                <span>Executing SQL query against in-memory schema...</span>
              </div>
            )}

            {/* Real SQL Judge Result Display */}
            {executionResult && !isExecutingCode && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    {renderStatusBadge(executionResult.status)}
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {executionResult.message}
                    </span>
                  </div>

                  <div className="text-xs font-mono text-slate-400">
                    {executionResult.executionTimeMs}ms
                  </div>
                </div>

                {executionResult.compileOutput && (
                  <div className="p-3.5 rounded-xl bg-slate-950 text-rose-400 font-mono text-xs overflow-x-auto border border-rose-950/60 space-y-1">
                    <div className="text-rose-300 font-bold uppercase tracking-wider text-[10px]">
                      SQL Syntax / Operational Error:
                    </div>
                    <pre className="whitespace-pre-wrap">{executionResult.compileOutput}</pre>
                  </div>
                )}

                {executionResult.results.length > 0 && executionResult.results[0].actualOutput && (
                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Returned Result Set:
                    </span>
                    <pre className="p-3 rounded-xl bg-slate-950 text-cyan-300 font-mono text-xs overflow-x-auto">
                      {executionResult.results[0].actualOutput}
                    </pre>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-end space-x-2 pt-1">
              <button
                type="button"
                disabled={isExecutingCode}
                onClick={handleRunCode}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors flex items-center space-x-1.5 cursor-pointer shadow-xs"
              >
                {isExecutingCode ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>Run Query</span>
              </button>

              <button
                type="button"
                disabled={isExecutingCode || isSubmitted}
                onClick={handleSubmitCodingOrSql}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                {isExecutingCode ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Execute & Submit Query</span>
              </button>
            </div>
          </div>
        )}

        {/* 6. Hint Reveal Option */}
        {currentQ.hint && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowHint(!showHint)}
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'Hide Hint' : 'Need a hint? Click to view without spoiling solution'}</span>
              {showHint ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showHint && (
              <div className="mt-2.5 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                {currentQ.hint}
              </div>
            )}
          </div>
        )}

        {/* 7. Comprehensive Solution & Step-by-Step Breakdown (shown after submit or toggle) */}
        {showExplanation && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {isCorrect ? (
                  <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Solution Accepted!</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-rose-600 dark:text-rose-400 font-bold text-xs">
                    <XCircle className="w-4 h-4" />
                    <span>Not Accepted — Review the test case details and solution below:</span>
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Full Solution & Reasoning
              </span>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {currentQ.explanation}
            </p>

            {currentQ.stepByStepSolution && (
              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Step-by-Step Breakdown:
                </span>
                <ol className="list-decimal list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  {currentQ.stepByStepSolution.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* 8. Bottom Navigation Controls (Next Question / Prev) */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center space-x-2 cursor-pointer"
          >
            <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Practice Set'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
