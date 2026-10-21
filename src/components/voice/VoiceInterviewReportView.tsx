import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  ArrowRight,
  TrendingUp,
  Brain,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Printer,
  History,
  Target,
  Terminal,
  Compass,
  FileText,
  AlertTriangle
} from 'lucide-react';
import {
  InterviewSessionReport,
  AnswerEvaluation,
  InterviewQuestion,
  CandidateAnswer
} from '../../types/voiceInterview';
import { NavigationPage } from '../../types';

interface VoiceInterviewReportViewProps {
  report: InterviewSessionReport;
  onRetake: () => void;
  onViewHistory: () => void;
  onNavigate: (page: NavigationPage) => void;
}

export const VoiceInterviewReportView: React.FC<VoiceInterviewReportViewProps> = ({
  report,
  onRetake,
  onViewHistory,
  onNavigate
}) => {
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(
    report.questions[0]?.id || null
  );

  const toggleAccordion = (qId: string) => {
    setExpandedQuestionId((prev) => (prev === qId ? null : qId));
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainder = sec % 60;
    return `${mins}m ${remainder}s`;
  };

  // Performance Rating Badge
  const getRatingInfo = (score: number) => {
    if (score >= 85) {
      return {
        label: 'Strong Hire / Offer Ready',
        color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800'
      };
    }
    if (score >= 70) {
      return {
        label: 'Proficient / Competitive Candidate',
        color: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800'
      };
    }
    if (score >= 50) {
      return {
        label: 'Developing / Needs Targeted Practice',
        color: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800'
      };
    }
    return {
      label: 'Early Stage / Foundational Gaps',
      color: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800'
    };
  };

  const rating = getRatingInfo(report.overallScore);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* 1. Overall Performance Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${rating.color}`}>
                {rating.label}
              </span>
              {report.aiEvaluationUsed ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/20 text-purple-200 border border-purple-400/30 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Gemini Evaluated
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Heuristic Benchmark Evaluated
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {report.config.targetRole} Interview Report
            </h1>
            <p className="text-sm text-blue-200/90 leading-relaxed">
              Target Organization: <strong>{report.config.targetCompany}</strong> • Round: <strong>{report.config.interviewType.toUpperCase()}</strong> • Duration: <strong>{formatSeconds(report.totalDurationSeconds)}</strong>
            </p>
          </div>

          {/* Big Score Dial */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 shrink-0">
            <div className="text-center">
              <div className="text-4xl sm:text-5xl font-black text-white font-mono">
                {report.overallScore}
                <span className="text-xl text-blue-300 font-normal">/100</span>
              </div>
              <p className="text-[11px] uppercase tracking-wider text-blue-200 font-bold mt-1">
                Performance Score
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Critical Evaluation Transparency Banner */}
      <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80 text-xs text-blue-900 dark:text-blue-200 space-y-1">
        <div className="flex items-center gap-2 font-bold">
          <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>Evaluation Integrity & Methodological Transparency</span>
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
          {report.disclaimer ||
            'This evaluation was computed strictly on the textual transcript of your spoken and typed responses. Pitch, tone, facial emotions, and eye contact were not measured, as the system strictly assesses answer depth, architectural relevance, and communication structure.'}
        </p>
      </div>

      {/* 3. Five-Dimensional Category Scores Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Core Competency Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Evaluated against industry hiring standards for {report.config.targetRole}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          {/* Relevance */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Relevance</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
              {report.categoryScores.relevance}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${report.categoryScores.relevance}%` }} />
            </div>
          </div>

          {/* Completeness */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Completeness</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
              {report.categoryScores.completeness}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${report.categoryScores.completeness}%` }} />
            </div>
          </div>

          {/* Technical Accuracy / Domain Logic */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Domain Logic</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
              {report.categoryScores.technicalAccuracy || report.overallScore}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${report.categoryScores.technicalAccuracy || report.overallScore}%` }} />
            </div>
          </div>

          {/* Communication Clarity */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Clarity</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
              {report.categoryScores.clarity}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-purple-600 rounded-full" style={{ width: `${report.categoryScores.clarity}%` }} />
            </div>
          </div>

          {/* Structure */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Structure (STAR)</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
              {report.categoryScores.structure}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-amber-600 rounded-full" style={{ width: `${report.categoryScores.structure}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Overall Strengths & Improvement Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Demonstrated Strengths
            </h3>
          </div>
          <ul className="space-y-2">
            {report.overallStrengths.map((str, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvement Areas Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Critical Improvement Areas
            </h3>
          </div>
          <ul className="space-y-2">
            {report.criticalImprovementAreas.map((area, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 5. Question-by-Question Deep Dive */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Question-by-Question Feedback & Transcripts
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect your actual answer transcripts, scores, and ideal answer recommendations
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {report.questions.map((q, idx) => {
            const answer = report.answers.find((a) => a.questionId === q.id);
            const evaluation = report.evaluations.find((e) => e.questionId === q.id);
            const isExpanded = expandedQuestionId === q.id;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all"
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(q.id)}
                  className="w-full p-4 sm:p-5 text-left bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                        Q{idx + 1}.
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {q.category}
                      </span>
                      {q.isFollowUp && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                          Follow-Up Probe
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {q.questionText}
                    </h4>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {evaluation && (
                      <span className={`px-2.5 py-1 rounded-xl text-xs font-bold font-mono ${
                        evaluation.score >= 80
                          ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : evaluation.score >= 60
                          ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                          : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      }`}>
                        {evaluation.score}%
                      </span>
                    )}
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {/* Accordion Content */}
                {isExpanded && (
                  <div className="p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                    
                    {/* Transcript Box */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          Your Recorded Transcript:
                        </span>
                        <span>
                          Input: <strong>{answer?.inputMethod === 'speech' ? 'Microphone Speech' : 'Typed Input'}</strong> • Time: {answer ? formatSeconds(answer.timeSpentSeconds) : '0s'}
                        </span>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed italic">
                        "{answer?.transcript || '[No transcript recorded]'}"
                      </div>
                    </div>

                    {/* Evaluation Details */}
                    {evaluation && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 space-y-1 text-xs">
                            <strong className="text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Strengths in this answer:
                            </strong>
                            <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
                              {evaluation.strengths.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 space-y-1 text-xs">
                            <strong className="text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Areas to Polish:
                            </strong>
                            <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
                              {evaluation.improvementAreas.map((a, i) => (
                                <li key={i}>{a}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Suggested Improved Answer */}
                        <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/80 space-y-1.5">
                          <div className="flex items-center gap-2 text-xs font-bold text-blue-800 dark:text-blue-300">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            <span>Recommended Model Answer Structure:</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {evaluation.suggestedImprovedAnswer}
                          </p>
                          {evaluation.keyTakeaway && (
                            <p className="text-[11px] text-blue-700 dark:text-blue-400 font-semibold pt-1">
                              Key Takeaway: {evaluation.keyTakeaway}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Personalized Next Steps in PlaceMentor */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Recommended Practice Actions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Based on your identified skill gaps, jump directly into PlaceMentor AI PRO modules
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {report.recommendedNextSteps.map((step, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {step.topic}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {step.action}
                </p>
              </div>

              {step.page && (
                <button
                  type="button"
                  onClick={() => onNavigate(step.page!)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>Go</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}

          {/* Practice Arena Direct Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Coding & Aptitude Practice Arena
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Solve Quant, Logical Reasoning, and real Python/Java/SQL challenges
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('practice-arena')}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Arena</span>
              <Terminal className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 7. Bottom Navigation & Action Controls */}
      <div className="p-5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onViewHistory}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <History className="w-4 h-4 text-blue-600" />
          <span>View Session History</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Start Another Simulation</span>
          </button>
        </div>
      </div>

    </div>
  );
};
