import React, { useState, useEffect } from 'react';
import {
  NavigationPage,
  PlacementAnalysisResult,
  ResumeAiAnalysis,
  UploadedFileMeta
} from '../../types';
import {
  PracticeQuestion,
  PracticeSubjectId,
  QuestionDifficulty,
  UserPracticeStats
} from '../../types/practice';
import { PRACTICE_QUESTIONS, PRACTICE_SUBJECTS_METADATA } from '../../data/practiceQuestions';
import { PracticeService } from '../../services/practiceService';
import { PracticeDashboard } from '../practice/PracticeDashboard';
import { QuestionPlayer } from '../practice/QuestionPlayer';
import { MockTestRunner } from '../practice/MockTestRunner';
import { PracticeHistoryView } from '../practice/PracticeHistoryView';

interface PracticeArenaPageProps {
  onNavigate: (page: NavigationPage) => void;
  result?: PlacementAnalysisResult | null;
  aiAnalysis?: ResumeAiAnalysis | null;
  uploadedFile?: UploadedFileMeta | null;
  targetCompany?: string;
  targetRole?: string;
}

type ArenaView = 'dashboard' | 'player' | 'mock-test' | 'history';

export const PracticeArenaPage: React.FC<PracticeArenaPageProps> = ({
  onNavigate,
  targetCompany,
  targetRole
}) => {
  const [currentView, setCurrentView] = useState<ArenaView>('dashboard');
  const [activeQuestions, setActiveQuestions] = useState<PracticeQuestion[]>([]);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [selectedMockTestId, setSelectedMockTestId] = useState<string | undefined>(undefined);
  const [stats, setStats] = useState<UserPracticeStats>(() => PracticeService.calculateStats());

  // Refresh stats whenever returning to dashboard or history
  const refreshStats = () => {
    setStats(PracticeService.calculateStats());
  };

  useEffect(() => {
    refreshStats();
  }, [currentView]);

  // Handler: Selecting a subject or specific topic from dashboard
  const handleSelectSubject = (subjectId: PracticeSubjectId, topic?: string) => {
    let filtered = PRACTICE_QUESTIONS.filter((q) => q.subjectId === subjectId);
    if (topic) {
      const topicFiltered = filtered.filter((q) => q.topic.toLowerCase() === topic.toLowerCase());
      if (topicFiltered.length > 0) {
        filtered = topicFiltered;
      }
    }

    if (filtered.length === 0) {
      filtered = PRACTICE_QUESTIONS.filter((q) => q.subjectId === subjectId);
    }

    setActiveQuestions(filtered.length > 0 ? filtered : PRACTICE_QUESTIONS);
    setActiveQuestionIndex(0);
    setCurrentView('player');
  };

  // Handler: Quick start with difficulty or all
  const handleQuickStart = (difficulty?: QuestionDifficulty) => {
    let pool = [...PRACTICE_QUESTIONS];
    if (difficulty) {
      pool = pool.filter((q) => q.difficulty === difficulty);
    }
    setActiveQuestions(pool.length > 0 ? pool : PRACTICE_QUESTIONS);
    setActiveQuestionIndex(0);
    setCurrentView('player');
  };

  // Handler: Launch specific question from bookmarks or history
  const handleSelectQuestion = (q: PracticeQuestion) => {
    setActiveQuestions([q]);
    setActiveQuestionIndex(0);
    setCurrentView('player');
  };

  // Handler: Launch mock test
  const handleStartMockTest = (testId?: string) => {
    setSelectedMockTestId(testId);
    setCurrentView('mock-test');
  };

  return (
    <div id="practice-arena-page" className="space-y-6">
      {/* Dynamic Sub-Views */}
      {currentView === 'dashboard' && (
        <PracticeDashboard
          stats={stats}
          onSelectSubject={handleSelectSubject}
          onStartMockTest={handleStartMockTest}
          onViewBookmarks={() => setCurrentView('history')}
          onViewHistory={() => setCurrentView('history')}
          onQuickStart={handleQuickStart}
        />
      )}

      {currentView === 'player' && (
        <QuestionPlayer
          questions={activeQuestions}
          initialQuestionIndex={activeQuestionIndex}
          onBack={() => {
            refreshStats();
            setCurrentView('dashboard');
          }}
          onFinishSet={() => {
            refreshStats();
            setCurrentView('dashboard');
          }}
        />
      )}

      {currentView === 'mock-test' && (
        <MockTestRunner
          initialTestId={selectedMockTestId}
          onExit={() => {
            refreshStats();
            setCurrentView('dashboard');
          }}
        />
      )}

      {currentView === 'history' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            ← Back to Practice Arena Dashboard
          </button>

          <PracticeHistoryView
            attempts={PracticeService.getAttempts()}
            bookmarks={PracticeService.getBookmarks()}
            mockTests={PracticeService.getMockTestResults()}
            onSelectQuestion={handleSelectQuestion}
            onStartPracticing={() => setCurrentView('dashboard')}
            onRefresh={refreshStats}
          />
        </div>
      )}
    </div>
  );
};
