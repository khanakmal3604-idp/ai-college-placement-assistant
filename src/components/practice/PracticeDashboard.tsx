import React, { useState } from 'react';
import {
  Calculator,
  Brain,
  BookOpen,
  Code2,
  Database,
  Timer,
  Bookmark,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Sparkles,
  Search,
  Filter,
  BarChart3,
  Award,
  Flame,
  RotateCcw
} from 'lucide-react';
import {
  PracticeQuestion,
  PracticeSubjectId,
  QuestionDifficulty,
  UserPracticeStats
} from '../../types/practice';
import { PRACTICE_SUBJECTS_METADATA } from '../../data/practiceQuestions';
import { CodingArenaIllustration } from '../illustrations/EdTechIllustrations';

interface PracticeDashboardProps {
  stats: UserPracticeStats;
  onSelectSubject: (subjectId: PracticeSubjectId, topic?: string) => void;
  onStartMockTest: (testId?: string) => void;
  onViewBookmarks: () => void;
  onViewHistory: () => void;
  onQuickStart: (difficulty?: QuestionDifficulty) => void;
}

export const PracticeDashboard: React.FC<PracticeDashboardProps> = ({
  stats,
  onSelectSubject,
  onStartMockTest,
  onViewBookmarks,
  onViewHistory,
  onQuickStart
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuestionDifficulty | 'All'>('All');

  // Filter subjects and topics based on search
  const filteredSubjects = PRACTICE_SUBJECTS_METADATA.filter((sub) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchName = sub.name.toLowerCase().includes(q);
    const matchDesc = sub.shortDesc.toLowerCase().includes(q);
    const matchTopics = sub.topics.some((t) => t.toLowerCase().includes(q));
    return matchName || matchDesc || matchTopics;
  });

  const getSubjectIcon = (id: PracticeSubjectId) => {
    switch (id) {
      case 'quant':
        return <Calculator className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'logical':
        return <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
      case 'verbal':
        return <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'programming':
        return <Code2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
      case 'sql':
        return <Database className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />;
      default:
        return <Code2 className="w-5 h-5 text-blue-600" />;
    }
  };

  const isNewUser = stats.totalAttempted === 0;

  return (
    <div className="space-y-6">
      {/* 1. Header Hero Card with CodingArenaIllustration */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-6 sm:p-8 border border-blue-900/40 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                Practice Arena
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Automated Multi-Language Code Judge
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Coding, Aptitude & Placement Practice Arena
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Master Quantitative Aptitude, Logical Reasoning, Verbal Ability, Python, Java, C, and SQL with real campus placement questions, instant feedback, and step-by-step solutions.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onQuickStart()}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-900/50 transition-all flex items-center space-x-2 cursor-pointer"
              >
                <Flame className="w-4 h-4 text-amber-300" />
                <span>{isNewUser ? 'Start Practicing' : 'Continue Practice'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onStartMockTest()}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-xs transition-all flex items-center space-x-2 cursor-pointer backdrop-blur-xs"
              >
                <Timer className="w-4 h-4 text-emerald-400" />
                <span>Timed Mock Tests</span>
              </button>

              <button
                type="button"
                onClick={onViewBookmarks}
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-semibold text-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Bookmark className="w-4 h-4 text-amber-400" />
                <span>Bookmarks ({stats.bookmarkedQuestionIds.length})</span>
              </button>

              <button
                type="button"
                onClick={onViewHistory}
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-semibold text-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <BarChart3 className="w-4 h-4 text-blue-300" />
                <span>History & Analytics</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-5 justify-center">
            <div className="w-full max-w-sm rounded-2xl overflow-hidden p-2 bg-slate-950/60 border border-slate-800 shadow-2xl">
              <CodingArenaIllustration className="w-full h-auto max-h-52 object-contain" />
            </div>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-blue-600/15 to-transparent pointer-events-none" />
      </div>

      {/* 2. Genuine User Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Attempted</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.totalAttempted}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {isNewUser ? 'No attempts recorded yet' : `${stats.totalCorrect} answered correctly`}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Accuracy</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.totalAttempted > 0 ? `${stats.overallAccuracy}%` : '0%'}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {stats.totalAttempted > 0 ? 'Verified precision' : 'Calculated from saved attempts'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Mock Tests</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Timer className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.completedMockTestsCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {stats.completedMockTestsCount > 0 ? `Avg score: ${stats.averageTestScore}%` : 'Timed tests completed'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Bookmarked</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.bookmarkedQuestionIds.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Saved for revision
          </p>
        </div>
      </div>

      {/* 3. Search and Difficulty Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects, topics (e.g. Percentages, Joins, Arrays, Series)..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center space-x-1.5 self-end sm:self-center">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Level:
          </span>
          {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setSelectedDifficulty(diff)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedDifficulty === diff
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Subject Library Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Subject Library</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
              {filteredSubjects.length} Categories
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSubjects.map((subject) => {
            const catStat = stats.categoryStats[subject.id] || { attempted: 0, correct: 0, accuracy: 0 };
            return (
              <div
                key={subject.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-blue-500/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {getSubjectIcon(subject.id)}
                    </div>
                    {catStat.attempted > 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        {catStat.accuracy}% Accuracy ({catStat.attempted} done)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        Not started
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {subject.name}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {subject.shortDesc}
                  </p>

                  {/* Topic pills */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto scrollbar-none">
                    {subject.topics.slice(0, 6).map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSubject(subject.id, topic);
                        }}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-300 transition-colors cursor-pointer"
                      >
                        {topic}
                      </button>
                    ))}
                    {subject.topics.length > 6 && (
                      <span className="text-[10px] px-1.5 py-0.5 text-slate-400">
                        +{subject.topics.length - 6} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {subject.topics.length} Key Topics
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectSubject(subject.id)}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-600 text-blue-600 dark:text-blue-300 hover:text-white text-xs font-bold transition-all cursor-pointer group-hover:bg-blue-600 group-hover:text-white"
                  >
                    <span>Practice Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Timed Mock Test Banner */}
      <div className="bg-gradient-to-r from-purple-900/10 via-indigo-900/10 to-blue-900/10 rounded-3xl p-6 border border-indigo-200 dark:border-indigo-900/50 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-indigo-600 text-white">
              Simulation
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Company-Grade Timed Screening Tests
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Ready to test yourself under real placement test time limits?
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl">
            Simulate actual online assessments with countdown timers, question palettes, and topic-wise performance scorecards.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartMockTest()}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <Timer className="w-4 h-4 text-indigo-200" />
          <span>Launch Timed Mock Test</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
