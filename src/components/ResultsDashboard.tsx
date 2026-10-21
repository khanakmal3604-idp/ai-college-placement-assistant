import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  FileText,
  Building2,
  Briefcase,
  Copy,
  Printer,
  Clock,
  Check,
  Tag,
  Code,
  Database,
  Brain,
  Binary,
  Users,
  Info,
  AlertTriangle
} from 'lucide-react';
import { PlacementAnalysisResult } from '../types';

interface ResultsDashboardProps {
  result: PlacementAnalysisResult;
  onReAnalyze: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  result,
  onReAnalyze
}) => {
  const [copied, setCopied] = useState(false);
  const [activeViewTab, setActiveViewTab] = useState<'all' | 'skills' | 'gaps' | 'roadmap' | 'questions'>('all');
  const [selectedQuestionCategory, setSelectedQuestionCategory] = useState<string>('All');

  // Defensive array extractions ensuring no null/undefined mapping crashes
  const strongSkills = Array.isArray(result?.strongSkills) ? result.strongSkills : [];
  const missingSkills = Array.isArray(result?.missingSkills) ? result.missingSkills : [];
  const skillBreakdown = Array.isArray(result?.skillBreakdown) ? result.skillBreakdown : [];
  const keyStrengths = Array.isArray(result?.keyStrengths) ? result.keyStrengths : [];
  const preparationRoadmap = Array.isArray(result?.preparationRoadmap) ? result.preparationRoadmap : [];
  const mockInterviewQuestions = Array.isArray(result?.mockInterviewQuestions) ? result.mockInterviewQuestions : [];

  // Fallback recommended keywords if not present
  const keywordsList = Array.isArray(result?.recommendedKeywords) && result.recommendedKeywords.length > 0
    ? result.recommendedKeywords
    : [
        'Data Structures & Algorithms',
        'Object-Oriented Design',
        'PostgreSQL',
        'RESTful APIs',
        'Docker',
        'Cloud Deployment (GCP / AWS)',
        'CI/CD Pipelines',
        'System Design',
        'Microservices'
      ];

  const handleCopySummary = () => {
    const summaryText = `PlaceMentor AI PRO — Match Analysis Report
Role: ${result?.targetRole || 'Target Role'} (${result?.targetCompany || 'Campus Placement'})
Overall Semantic Match Score: ${result?.overallScore ?? 0}/100 (${result?.matchStatus || 'Evaluated'})
Skills Coverage: ${result?.skillsMatchPercentage ?? 0}% | ATS Readability Score: ${result?.atsReadabilityScore ?? 0}/100

Disclaimer: This score represents contextual alignment for preparation guidance and does not guarantee interview shortlisting.

Summary:
${result?.summaryText || ''}

Key Strengths:
${keyStrengths.map(s => `• ${s.title}: ${s.description}`).join('\n')}

Missing Skills / Gaps:
${missingSkills.map(m => `• ${m.name} (${m.impact} Priority): ${m.recommendedResource}`).join('\n')}
`;
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800';
    if (score >= 65) return 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/80 border-blue-200 dark:border-blue-800';
    return 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/80 border-amber-200 dark:border-amber-800';
  };

  const getImpactBadge = (impact: 'High' | 'Medium' | 'Low') => {
    if (impact === 'High') return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    if (impact === 'Medium') return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
  };

  const questionCategories = ['All', 'Python', 'SQL', 'Machine Learning', 'DSA', 'HR'];

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'python':
        return <Code className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />;
      case 'sql':
        return <Database className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      case 'machine learning':
        return <Brain className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />;
      case 'dsa':
        return <Binary className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'hr':
      case 'behavioral / hr':
        return <Users className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />;
    }
  };

  const filteredQuestions = selectedQuestionCategory === 'All'
    ? mockInterviewQuestions
    : mockInterviewQuestions.filter(q => {
        if (!q || !q.category) return false;
        if (selectedQuestionCategory === 'HR') {
          return q.category === 'HR' || q.category === 'Behavioral / HR';
        }
        return q.category.toLowerCase().includes(selectedQuestionCategory.toLowerCase());
      });

  return (
    <section id="results-dashboard" className="space-y-6">
      
      {/* 1. Header Information & Actions Bar */}
      <div id="demo-preview-notice" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Match Report
              </span>
              {result.isDemoPreview ? (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Sample Track Data
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Candidate Resume Analyzed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Target role: <strong className="text-slate-900 dark:text-white">{result.targetRole}</strong> at <strong className="text-slate-900 dark:text-white">{result.targetCompany || 'Target Employer'}</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0 self-end sm:self-auto">
          <button
            id="btn-copy-summary"
            onClick={handleCopySummary}
            type="button"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            id="btn-print-report"
            onClick={handlePrint}
            type="button"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs transition-colors cursor-pointer"
            title="Print report"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Print Report</span>
          </button>
        </div>
      </div>

      {/* 2. Target Meta & Score Overview Card */}
      <div id="overview-score-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        
        {/* Top Info Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs text-blue-700 dark:text-blue-400 font-semibold mb-1">
              <Building2 className="w-4 h-4" />
              <span>{result.targetCompany || 'Campus Placement'}</span>
              <span>•</span>
              <Briefcase className="w-4 h-4" />
              <span>{result.targetRole}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Placement Readiness Evaluation
            </h2>
            <div className="flex items-center space-x-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center space-x-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium text-slate-700 dark:text-slate-300">{result.resumeFileName}</span>
              </span>
              <span>•</span>
              <span>Evaluated on {result.analyzedAt}</span>
            </div>
          </div>

          <button
            id="btn-edit-reanalyze"
            onClick={onReAnalyze}
            type="button"
            className="self-start md:self-auto px-4 py-2 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
          >
            Adjust Target / Re-test
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* 1. Overall Semantic Match Score */}
          <div id="metric-overall-score" className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Semantic Match Score
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getScoreBadge(result.overallScore)}`}>
                {result.matchStatus}
              </span>
            </div>
            <div className="my-3 flex items-baseline space-x-2">
              <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
                {result.overallScore}
              </span>
              <span className="text-lg font-semibold text-slate-400">/ 100</span>
            </div>
            <div className="space-y-1.5">
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${result.overallScore}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                Contextual similarity against role description
              </p>
            </div>
          </div>

          {/* 2. Skills Match percentage */}
          <div id="metric-skills-match" className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Skills Coverage
              </span>
              <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="my-3 flex items-baseline space-x-2">
              <span className="text-4xl sm:text-5xl font-black text-blue-700 dark:text-blue-400 tracking-tight font-mono">
                {result.skillsMatchPercentage}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">of core requirements</span>
            </div>
            <div className="space-y-1.5">
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${result.skillsMatchPercentage}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                {result.strongSkills.length} verified strengths matching
              </p>
            </div>
          </div>

          {/* 3. ATS Readability percentage */}
          <div id="metric-ats-score" className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ATS Readability Index
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="my-3 flex items-baseline space-x-2">
              <span className="text-4xl sm:text-5xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight font-mono">
                {result.atsReadabilityScore}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">parser format score</span>
            </div>
            <div className="space-y-1.5">
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-600 dark:bg-emerald-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${result.atsReadabilityScore}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                Structural parsing & contact visibility
              </p>
            </div>
          </div>

        </div>

        {/* Disclaimer Callout Box */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-start space-x-2 text-xs text-slate-600 dark:text-slate-400">
          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Guidance Disclaimer:</strong> Match scores represent semantic alignment between candidate resume text and target requirements. This analysis serves as an academic and study preparation aid, and does not represent an official employer ATS benchmark or employment guarantee.
          </p>
        </div>

        {/* Executive Summary */}
        <div className="mt-4 p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/60">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 mb-1">
            Analysis Overview
          </p>
          <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
            {result.summaryHeadline}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {result.summaryText}
          </p>
        </div>

        {/* Recommended Keywords Section */}
        <div id="recommended-keywords-section" className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Tag className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Recommended Keywords for Resume Optimization
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Contextual terms from job description</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {keywordsList.map((kw, idx) => (
              <span
                key={idx}
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                <span>{kw}</span>
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          type="button"
          id="tab-view-all"
          onClick={() => setActiveViewTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeViewTab === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All Modules
        </button>
        <button
          type="button"
          id="tab-view-skills"
          onClick={() => setActiveViewTab('skills')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeViewTab === 'skills'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Strong Skills ({strongSkills.length})
        </button>
        <button
          type="button"
          id="tab-view-gaps"
          onClick={() => setActiveViewTab('gaps')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeViewTab === 'gaps'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Skill Gaps ({missingSkills.length})
        </button>
        <button
          type="button"
          id="tab-view-roadmap"
          onClick={() => setActiveViewTab('roadmap')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeViewTab === 'roadmap'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Preparation Roadmap ({preparationRoadmap.length > 0 ? `${preparationRoadmap.length} Weeks` : 'Week 1 - 4'})
        </button>
        <button
          type="button"
          id="tab-view-questions"
          onClick={() => setActiveViewTab('questions')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeViewTab === 'questions'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Interview Questions ({mockInterviewQuestions.length})
        </button>
      </div>

      {/* 4. Skills Match Breakdown & Strengths */}
      {(activeViewTab === 'all' || activeViewTab === 'skills') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Strong Skills */}
          <div id="strong-skills-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Verified Strengths</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Skills present in resume that match role requirements</p>
              </div>
            </div>

            {strongSkills.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic p-3">No direct strong skills identified.</p>
            ) : (
              <div className="space-y-3">
                {strongSkills.map((skill, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{skill.name}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {skill.proficiency}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {skill.context}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Category match bars */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Category Coverage Breakdown
              </p>
              {skillBreakdown.map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{cat.category}</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{cat.score}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-blue-600 dark:bg-blue-500 h-1.5 rounded-full" style={{ width: `${cat.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Strengths */}
          <div id="key-strengths-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/80 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-sm">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Key Differentiators</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Competitive advantages identified in your background</p>
                </div>
              </div>

              {keyStrengths.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic p-3">No key differentiators recorded.</p>
              ) : (
                <div className="space-y-3.5">
                  {keyStrengths.map((ks, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-blue-100 dark:border-blue-950/80 bg-blue-50/20 dark:bg-blue-950/20">
                      <p className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                        {ks.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ks.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* 5. Missing Skills & Gaps */}
      {(activeViewTab === 'all' || activeViewTab === 'gaps') && (
        <div id="missing-skills-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/80 flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold text-sm">
                !
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Identified Skill Gaps & Focus Areas</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Skills present in job description but not detected in resume text</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
              {missingSkills.length} Identified
            </span>
          </div>

          {missingSkills.length === 0 ? (
            <div className="p-6 text-center text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
              No critical skill gaps identified against the provided job description.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missingSkills.map((gap, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{gap.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {gap.learningTime}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase border ${getImpactBadge(gap.impact)}`}>
                        {gap.impact}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Why it matters:</strong> {gap.reason}
                  </p>

                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs text-blue-700 dark:text-blue-300">
                    <strong>Recommended action:</strong> {gap.recommendedResource}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. Preparation Roadmap */}
      {(activeViewTab === 'all' || activeViewTab === 'roadmap') && (
        <div id="prep-roadmap-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Recommended 4-Week Placement Sprint</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Structured weekly timeline to bridge skill gaps before placement drives</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              30-Day Plan
            </span>
          </div>

          {preparationRoadmap.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No preparation roadmap steps defined for this role.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {preparationRoadmap.map((week, idx) => {
                const weekNum = week?.weekNumber ?? (idx + 1);
                const title = week?.theme || week?.period || `Week ${weekNum} Focus`;
                const focus = week?.focus || '';
                const tasks = Array.isArray(week?.tasks) && week.tasks.length > 0
                  ? week.tasks
                  : (focus ? [focus] : (Array.isArray(week?.milestones) ? week.milestones.slice(0, 2) : []));
                const milestones = Array.isArray(week?.milestones) ? week.milestones : [];

                return (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 dark:bg-slate-800/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Week {weekNum}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">Days {(weekNum - 1) * 7 + 1}–{weekNum * 7}</span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {title}
                    </h4>

                    {tasks.length > 0 && (
                      <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase">Focus Tasks:</p>
                        {tasks.map((task, tIdx) => (
                          <div key={tIdx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start space-x-1.5">
                            <span className="text-blue-500 font-bold">•</span>
                            <span>{task}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {milestones.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">Milestones:</p>
                        <div className="space-y-1">
                          {milestones.map((m, mIdx) => (
                            <div key={mIdx} className="text-xs text-emerald-700 dark:text-emerald-400 flex items-start space-x-1.5">
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                              <span>{m}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 7. Interview Questions */}
      {(activeViewTab === 'all' || activeViewTab === 'questions') && (
        <div id="interview-questions-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Targeted Interview Questions</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Practice questions grouped by domain category and behavioral competency</p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {questionCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  id={`btn-filter-q-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSelectedQuestionCategory(cat)}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedQuestionCategory === cat
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {getCategoryIcon(cat)}
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredQuestions.map((q, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center space-x-1.5 text-[11px] px-2.5 py-0.5 rounded-md font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {getCategoryIcon(q.category)}
                    <span>{q.category}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">Question {idx + 1}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                  "{q.question}"
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <strong>Interviewer Objective:</strong> {q.reasonForAsking}
                </p>
                <div className="p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 text-xs text-slate-800 dark:text-slate-200">
                  <strong>Suggested Approach:</strong> {q.idealAnswerTip}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </section>
  );
};
