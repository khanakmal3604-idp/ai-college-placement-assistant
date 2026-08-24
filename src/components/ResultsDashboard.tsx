import React, { useState } from 'react';
import {
  Sparkles,
  Award,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Calendar,
  HelpCircle,
  TrendingUp,
  FileText,
  Building2,
  Briefcase,
  Copy,
  Printer,
  Clock,
  Layers,
  Check,
  Tag,
  Code,
  Database,
  Brain,
  Binary,
  Users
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

  // Fallback recommended keywords if not present
  const keywordsList = result.recommendedKeywords && result.recommendedKeywords.length > 0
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
    const summaryText = `AI College Placement Assistant — Match Analysis Report
Role: ${result.targetRole} (${result.targetCompany || 'Campus Placement'})
Overall Match Score: ${result.overallScore}/100 (${result.matchStatus})
Skills Match: ${result.skillsMatchPercentage}% | ATS Readability: ${result.atsReadabilityScore}/100

Summary:
${result.summaryText}

Key Strengths:
${result.keyStrengths.map(s => `• ${s.title}: ${s.description}`).join('\n')}

Missing Skills / Gaps:
${result.missingSkills.map(m => `• ${m.name} (${m.impact} Priority): ${m.recommendedResource}`).join('\n')}
`;
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800';
    if (score >= 65) return 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800';
    return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800';
  };

  const getImpactBadge = (impact: 'High' | 'Medium' | 'Low') => {
    if (impact === 'High') return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    if (impact === 'Medium') return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
  };

  // Group interview questions by category (Python, SQL, Machine Learning, DSA, HR)
  const questionCategories = ['All', 'Python', 'SQL', 'Machine Learning', 'DSA', 'HR'];

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'python':
        return <Code className="w-3.5 h-3.5 text-blue-500" />;
      case 'sql':
        return <Database className="w-3.5 h-3.5 text-amber-500" />;
      case 'machine learning':
        return <Brain className="w-3.5 h-3.5 text-purple-500" />;
      case 'dsa':
        return <Binary className="w-3.5 h-3.5 text-emerald-500" />;
      case 'hr':
      case 'behavioral / hr':
        return <Users className="w-3.5 h-3.5 text-rose-500" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />;
    }
  };

  const filteredQuestions = selectedQuestionCategory === 'All'
    ? result.mockInterviewQuestions
    : result.mockInterviewQuestions.filter(q => {
        if (selectedQuestionCategory === 'HR') {
          return q.category === 'HR' || q.category === 'Behavioral / HR';
        }
        return q.category.toLowerCase().includes(selectedQuestionCategory.toLowerCase());
      });

  return (
    <section id="results-dashboard" className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Demo Preview Header Notice */}
      <div id="demo-preview-notice" className="bg-gradient-to-r from-indigo-500/10 via-emerald-500/10 to-blue-500/10 dark:from-indigo-950/30 dark:via-emerald-950/30 dark:to-blue-950/30 border border-indigo-200/80 dark:border-indigo-800/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5 sm:mt-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200 bg-indigo-100 dark:bg-indigo-950/80 px-2 py-0.5 rounded-md">
                Frontend Prototype Dashboard
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Demo Preview Data
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
              This interactive dashboard showcases the complete end-to-end placement readiness evaluation and interview preparation roadmap using sample candidate benchmark data.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0 self-end sm:self-auto">
          <button
            id="btn-copy-summary"
            onClick={handleCopySummary}
            type="button"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            id="btn-print-report"
            onClick={handlePrint}
            type="button"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs transition-colors"
            title="Print or save PDF report"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Print Report</span>
          </button>
        </div>
      </div>

      {/* Target Meta & Score Overview Card */}
      <div id="overview-score-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors duration-200">
        
        {/* Top Info Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs text-indigo-700 dark:text-indigo-400 font-semibold mb-1">
              <Building2 className="w-4 h-4" />
              <span>{result.targetCompany || 'Campus Placement'}</span>
              <span>•</span>
              <Briefcase className="w-4 h-4" />
              <span>{result.targetRole}</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">Demo Preview</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Placement Readiness Evaluation
            </h2>
            <div className="flex items-center space-x-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center space-x-1">
                <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                <span className="font-medium text-slate-700 dark:text-slate-300">{result.resumeFileName}</span>
              </span>
              <span>•</span>
              <span>Analyzed on {result.analyzedAt}</span>
            </div>
          </div>

          {/* Quick Re-Analyze Button */}
          <button
            id="btn-edit-reanalyze"
            onClick={onReAnalyze}
            type="button"
            className="self-start md:self-auto px-4 py-2 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-xl border border-indigo-200 dark:border-indigo-800 transition-colors"
          >
            Edit Inputs / Re-test
          </button>
        </div>

        {/* 3 Metric High-Level Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* 1. Overall Match Score */}
          <div id="metric-overall-score" className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Overall Match Score
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getScoreColor(result.overallScore)}`}>
                {result.matchStatus}
              </span>
            </div>
            <div className="my-3 flex items-baseline space-x-2">
              <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                {result.overallScore}
              </span>
              <span className="text-lg font-semibold text-slate-400 dark:text-slate-500">/ 100</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full transition-all duration-700"
                style={{ width: `${result.overallScore}%` }}
              />
            </div>
          </div>

          {/* 2. Skills Match percentage */}
          <div id="metric-skills-match" className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Skills Match
              </span>
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="my-3 flex items-baseline space-x-2">
              <span className="text-4xl sm:text-5xl font-black text-indigo-700 dark:text-indigo-400 tracking-tight">
                {result.skillsMatchPercentage}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">of core requirements</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-indigo-500 dark:bg-indigo-400 h-2 rounded-full transition-all duration-700"
                style={{ width: `${result.skillsMatchPercentage}%` }}
              />
            </div>
          </div>

          {/* 3. ATS Compatibility percentage */}
          <div id="metric-ats-score" className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ATS Compatibility
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="my-3 flex items-baseline space-x-2">
              <span className="text-4xl sm:text-5xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight">
                {result.atsReadabilityScore}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">parser readability</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-500 dark:bg-emerald-400 h-2 rounded-full transition-all duration-700"
                style={{ width: `${result.atsReadabilityScore}%` }}
              />
            </div>
          </div>

        </div>

        {/* Executive Summary */}
        <div className="mt-5 p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 mb-1">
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
              <Tag className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Recommended Keywords to Include in Resume
              </span>
            </div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">Essential for ATS screening</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {keywordsList.map((kw, idx) => (
              <span
                key={idx}
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span>{kw}</span>
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* Filter Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          type="button"
          id="tab-view-all"
          onClick={() => setActiveViewTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeViewTab === 'all'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All Insights & Modules
        </button>
        <button
          type="button"
          id="tab-view-skills"
          onClick={() => setActiveViewTab('skills')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeViewTab === 'skills'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Strong Skills & Strengths
        </button>
        <button
          type="button"
          id="tab-view-gaps"
          onClick={() => setActiveViewTab('gaps')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeViewTab === 'gaps'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Missing Skills & Actionable Improvements
        </button>
        <button
          type="button"
          id="tab-view-roadmap"
          onClick={() => setActiveViewTab('roadmap')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeViewTab === 'roadmap'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Preparation Roadmap (Week 1 - 4)
        </button>
        <button
          type="button"
          id="tab-view-questions"
          onClick={() => setActiveViewTab('questions')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeViewTab === 'questions'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Interview Questions
        </button>
      </div>

      {/* Grid: Skills Match Breakdown & Strong Skills */}
      {(activeViewTab === 'all' || activeViewTab === 'skills') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Strong Skills & Verified Proficiencies */}
          <div id="strong-skills-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Strong Skills</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Skills present in resume that directly match job criteria</p>
              </div>
            </div>

            <div className="space-y-3">
              {result.strongSkills.map((skill, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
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

            {/* Category breakdown bars */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Category Match Breakdown
              </p>
              {result.skillBreakdown.map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{cat.category}</span>
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{cat.score}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-indigo-600 dark:bg-indigo-500 h-1.5 rounded-full" style={{ width: `${cat.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Strengths */}
          <div id="key-strengths-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Key Strengths & Differentiators</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Competitive advantages identified in your profile</p>
                </div>
              </div>

              <div className="space-y-3.5">
                {result.keyStrengths.map((ks, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-indigo-100 dark:border-indigo-950/80 bg-indigo-50/20 dark:bg-indigo-950/20">
                    <div className="flex items-start space-x-2.5">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400 mt-1.5 shrink-0" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">{ks.title}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-1.5">{ks.description}</p>
                        {ks.evidence && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                            Evidence: {ks.evidence}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-400">
              💡 <strong>Pro Tip:</strong> Use these key strengths as core talking points during the "Tell me about yourself" section of your interview.
            </div>
          </div>

        </div>
      )}

      {/* Grid: Missing Skills & Actionable Improvements */}
      {(activeViewTab === 'all' || activeViewTab === 'gaps') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Missing Skills / Skill Gaps */}
          <div id="missing-skills-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/80 flex items-center justify-center text-rose-600 dark:text-rose-400 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Missing Skills</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Requirements from JD not clearly substantiated in your resume</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {result.missingSkills.map((gap, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-rose-100 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{gap.name}</span>
                    <div className="flex items-center space-x-1.5">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${getImpactBadge(gap.impact)}`}>
                        {gap.impact} Priority
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
                        <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" /> {gap.learningTime}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                    {gap.reason}
                  </p>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-indigo-900 dark:text-indigo-300 flex items-start space-x-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <span><strong>Action:</strong> {gap.recommendedResource}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Improvements */}
          <div id="actionable-improvements-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Actionable Improvements</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Concrete steps to improve shortlist probability & interview conversion</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {result.actionableSuggestions.map((action) => (
                <div key={action.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
                      {action.area}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300">
                      {action.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-1">
                    "{action.currentObservation}"
                  </p>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 mb-2">
                    {action.suggestion}
                  </p>

                  {action.exampleSnippet && (
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold font-sans block text-[10px] uppercase mb-0.5">Recommended Resume Bullet:</span>
                      {action.exampleSnippet}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 4-Week Preparation Roadmap Section */}
      {(activeViewTab === 'all' || activeViewTab === 'roadmap') && (
        <div id="preparation-roadmap-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Preparation Roadmap</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Week-by-week structured curriculum bridging all detected skill gaps</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
              4 Weeks
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {result.preparationRoadmap.map((week, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-800">
                      Week {idx + 1}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Milestone</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1.5">
                    {week.period.includes(':') ? week.period.split(':')[1].trim() : week.period}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
                    {week.focus}
                  </p>
                  
                  <div className="space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    {week.milestones.map((m, mIdx) => (
                      <div key={mIdx} className="flex items-start space-x-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interview Questions Section Grouped by Python, SQL, Machine Learning, DSA, HR */}
      {(activeViewTab === 'all' || activeViewTab === 'questions') && (
        <div id="interview-questions-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Interview Questions</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Targeted practice questions grouped by domain & behavioral competency</p>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {questionCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  id={`btn-filter-q-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSelectedQuestionCategory(cat)}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    selectedQuestionCategory === cat
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {getCategoryIcon(cat)}
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Question List */}
          <div className="space-y-3.5">
            {filteredQuestions.map((q, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center space-x-1.5 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {getCategoryIcon(q.category)}
                    <span>{q.category}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">Question {idx + 1}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                  "{q.question}"
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                  <strong>Why Interviewers Ask This:</strong> {q.reasonForAsking}
                </p>
                <div className="p-2.5 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/60 text-xs text-indigo-950 dark:text-indigo-200">
                  <strong>Ideal Strategy / Tip:</strong> {q.idealAnswerTip}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </section>
  );
};
