import React, { useState, useEffect } from 'react';
import {
  NavigationPage,
  ResumeAiAnalysis,
  UploadedFileMeta
} from '../../types';
import {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  InterviewSessionReport
} from '../../types/voiceInterview';
import { useAuth } from '../../context/AuthContext';
import {
  fetchInterviewQuestions,
  submitInterviewEvaluation,
  saveInterviewSession,
  getInterviewSessions,
  deleteInterviewSession,
  clearAllInterviewSessions
} from '../../services/voiceInterviewService';
import { VoiceInterviewSetup } from '../voice/VoiceInterviewSetup';
import { VoiceInterviewRoom } from '../voice/VoiceInterviewRoom';
import { VoiceInterviewReportView } from '../voice/VoiceInterviewReportView';
import { VoiceInterviewHistoryView } from '../voice/VoiceInterviewHistoryView';
import {
  Mic,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  ArrowLeft,
  Bot
} from 'lucide-react';

interface VoiceInterviewPageProps {
  onNavigate: (page: NavigationPage) => void;
  targetCompany?: string;
  targetRole?: string;
  candidateName?: string;
  aiAnalysis?: ResumeAiAnalysis | null;
  uploadedFile?: UploadedFileMeta | null;
  jobDescription?: string;
}

type ActiveView = 'setup' | 'room' | 'report' | 'history';

export const VoiceInterviewPage: React.FC<VoiceInterviewPageProps> = ({
  onNavigate,
  targetCompany = 'Google',
  targetRole = 'Software Development Engineer',
  candidateName,
  aiAnalysis,
  uploadedFile,
  jobDescription
}) => {
  const { user } = useAuth();
  const userId = user?.id || user?.email;
  const effectiveCandidateName = candidateName || aiAnalysis?.candidateName || user?.name || 'Candidate';

  // Navigation and Session State
  const [activeView, setActiveView] = useState<ActiveView>('setup');
  const [activeConfig, setActiveConfig] = useState<InterviewSetupConfig>({
    interviewType: 'technical',
    targetRole: targetRole || 'Software Development Engineer',
    targetCompany: targetCompany || 'Google',
    experienceLevel: 'fresher',
    difficulty: 'moderate',
    questionCount: 5,
    jobDescription: jobDescription || undefined,
    skills: aiAnalysis?.skills || ['React', 'TypeScript', 'Algorithms', 'System Design']
  });

  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [activeReport, setActiveReport] = useState<InterviewSessionReport | null>(null);
  const [savedSessions, setSavedSessions] = useState<InterviewSessionReport[]>([]);

  // Loading & Error States
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load saved sessions on mount and whenever user changes
  useEffect(() => {
    const list = getInterviewSessions(userId);
    setSavedSessions(list);
  }, [userId]);

  // Start interview from setup
  const handleStartInterview = async (config: InterviewSetupConfig) => {
    setActiveConfig(config);
    setIsLoadingQuestions(true);
    setErrorMessage(null);

    try {
      const generatedQuestions = await fetchInterviewQuestions(config);
      if (generatedQuestions && generatedQuestions.length > 0) {
        setQuestions(generatedQuestions);
        setActiveView('room');
      } else {
        setErrorMessage('Unable to prepare interview questions. Please try again.');
      }
    } catch (err: any) {
      console.error('Failed to start interview:', err);
      setErrorMessage('Encountered an issue preparing questions. Please try again.');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  // Interview room completion
  const handleInterviewComplete = async (
    answers: CandidateAnswer[],
    totalDurationSeconds: number
  ) => {
    setIsEvaluating(true);
    setErrorMessage(null);

    try {
      const report = await submitInterviewEvaluation(
        activeConfig,
        questions,
        answers,
        effectiveCandidateName,
        totalDurationSeconds
      );

      // Save to history
      saveInterviewSession(report, userId);
      setSavedSessions(getInterviewSessions(userId));

      setActiveReport(report);
      setActiveView('report');
    } catch (err: any) {
      console.error('Failed to evaluate session:', err);
      setErrorMessage('Could not generate full evaluation. Report saved with available metrics.');
    } finally {
      setIsEvaluating(false);
    }
  };

  // History Actions
  const handleSelectHistoricalSession = (session: InterviewSessionReport) => {
    setActiveReport(session);
    setActiveView('report');
  };

  const handleDeleteSession = (sessionId: string) => {
    deleteInterviewSession(sessionId, userId);
    setSavedSessions(getInterviewSessions(userId));
  };

  const handleClearHistory = () => {
    clearAllInterviewSessions(userId);
    setSavedSessions([]);
  };

  return (
    <div className="space-y-6">
      
      {/* Loading overlay during AI Question Generation */}
      {isLoadingQuestions && (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-lg mx-auto">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 rounded-full border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 animate-spin" />
            <Bot className="w-7 h-7 text-blue-600 dark:text-blue-400 absolute inset-0 m-auto" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Curating {activeConfig.interviewType.toUpperCase()} Interview Questions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalizing question scenarios for {activeConfig.targetRole} at {activeConfig.targetCompany}...
            </p>
          </div>
        </div>
      )}

      {/* Loading overlay during Answer Evaluation */}
      {isEvaluating && (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-lg mx-auto">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 animate-spin" />
            <Sparkles className="w-7 h-7 text-indigo-600 dark:text-indigo-400 absolute inset-0 m-auto" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Analyzing Spoken Answers & Transcripts
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Scoring relevance, completeness, technical accuracy, and answer structure...
            </p>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 flex items-center justify-between gap-3 max-w-4xl mx-auto">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active View Switching */}
      {!isLoadingQuestions && !isEvaluating && (
        <>
          {activeView === 'setup' && (
            <VoiceInterviewSetup
              initialConfig={activeConfig}
              candidateName={effectiveCandidateName}
              onStartInterview={handleStartInterview}
              onViewHistory={() => setActiveView('history')}
              savedSessionsCount={savedSessions.length}
            />
          )}

          {activeView === 'room' && (
            <VoiceInterviewRoom
              config={activeConfig}
              questions={questions}
              onComplete={handleInterviewComplete}
              onExit={() => setActiveView('setup')}
            />
          )}

          {activeView === 'report' && activeReport && (
            <VoiceInterviewReportView
              report={activeReport}
              onRetake={() => setActiveView('setup')}
              onViewHistory={() => setActiveView('history')}
              onNavigate={onNavigate}
            />
          )}

          {activeView === 'history' && (
            <VoiceInterviewHistoryView
              sessions={savedSessions}
              onSelectSession={handleSelectHistoricalSession}
              onDeleteSession={handleDeleteSession}
              onClearHistory={handleClearHistory}
              onBackToSetup={() => setActiveView('setup')}
            />
          )}
        </>
      )}

    </div>
  );
};
