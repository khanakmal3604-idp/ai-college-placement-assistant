import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  CheckCircle2,
  Circle,
  AlertTriangle,
  BookOpen,
  TrendingUp,
  Clock,
  ChevronDown,
  ChevronUp,
  Award,
  Code2,
  FolderGit2,
  Target,
  FileCheck2,
  Users,
  Check,
  Zap,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  BookmarkCheck,
  RotateCcw
} from 'lucide-react';
import { AiPreparationPlan, RoadmapWeek, RoadmapTask } from '../types';

interface AiPreparationPlanProps {
  plan: AiPreparationPlan;
}

export const AiPreparationPlanSection: React.FC<AiPreparationPlanProps> = ({ plan }) => {
  // Store completed task IDs in component state
  const [completedTaskIds, setCompletedTaskIds] = useState<Record<string, boolean>>({});
  
  // Track expanded weeks (default Week 1 expanded, others collapsed or all expanded)
  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({
    'week-1': true,
    'week-2': true,
    'week-3': false,
    'week-4': false,
  });

  // Active tab for personalized recommendations
  const [activeRecTab, setActiveRecTab] = useState<'all' | 'resume' | 'skills' | 'projects' | 'practice' | 'interview'>('all');

  // Toggle task completion
  const handleToggleTask = (taskId: string) => {
    setCompletedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  // Toggle single week accordion
  const handleToggleWeek = (weekId: string) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekId]: !prev[weekId],
    }));
  };

  // Expand or Collapse All Weeks
  const handleExpandAll = () => {
    const allExpanded: Record<string, boolean> = {};
    plan.roadmapWeeks.forEach((w) => {
      allExpanded[w.id] = true;
    });
    setExpandedWeeks(allExpanded);
  };

  const handleCollapseAll = () => {
    const allCollapsed: Record<string, boolean> = {};
    plan.roadmapWeeks.forEach((w) => {
      allCollapsed[w.id] = false;
    });
    setExpandedWeeks(allCollapsed);
  };

  const handleResetProgress = () => {
    setCompletedTaskIds({});
  };

  // Calculate overall task progress
  const allTasks: RoadmapTask[] = plan.roadmapWeeks.flatMap((w) => w.practiceTasks);
  const totalTasks = allTasks.length;
  const completedCount = allTasks.filter((t) => !!completedTaskIds[t.id]).length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const getPriorityBadge = (priority: 'High' | 'Medium' | 'Low') => {
    if (priority === 'High') {
      return 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    }
    if (priority === 'Medium') {
      return 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    }
    return 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
  };

  return (
    <section id="ai-preparation-plan-section" className="mt-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div id="prep-plan-header" className="bg-gradient-to-r from-indigo-900 via-indigo-850 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-indigo-700/40 relative overflow-hidden">
        {/* Subtle decorative background pattern */}
        <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -top-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-200">
                Phase 6: Personalized AI Recommendations
              </span>
              {plan.isDemoPreview && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  Demo Preview
                </span>
              )}
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              AI Preparation Plan & Readiness Roadmap
            </h2>
            
            <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
              Tailored 30-day curriculum bridging your detected skill gaps for <span className="font-bold text-white">{plan.targetRole}</span> at <span className="font-bold text-white">{plan.targetCompany}</span>.
            </p>
          </div>

          {/* Interactive Progress Meter */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 min-w-[240px] shrink-0">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-indigo-200 flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                Roadmap Progress
              </span>
              <span className="font-mono font-bold text-white">{completedCount} of {totalTasks} completed</span>
            </div>

            <div className="w-full bg-indigo-950/60 rounded-full h-2.5 overflow-hidden border border-white/10 mb-2">
              <div
                className="bg-gradient-to-r from-indigo-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-indigo-200/80">
              <span>{progressPercentage}% Completed</span>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="hover:text-white flex items-center gap-1 underline transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 1. Priority Skill Gaps Section */}
      <div id="priority-skill-gaps-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800 gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/80 flex items-center justify-center text-rose-600 dark:text-rose-400 font-semibold text-sm">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                1. Priority Skill Gaps
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Most critical missing skills in priority order required for {plan.targetRole}
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {plan.prioritySkillGaps.length} Actionable Gaps Identified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.prioritySkillGaps.map((gap, idx) => (
            <div
              key={gap.id || idx}
              className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${getPriorityBadge(gap.priority)}`}>
                    {gap.priority} Priority
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                    {gap.estimatedLearningTime}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                  {gap.name}
                </h4>

                <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Why it matters: </span>
                  {gap.whyItMatters}
                </p>
              </div>

              {gap.recommendedResources && gap.recommendedResources.length > 0 && (
                <div className="pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                  <span className="truncate">{gap.recommendedResources[0]}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. Learning Priorities Cards (Top Level Visual Anchors) */}
      <div id="learning-priorities-cards" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center space-x-2.5 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Learning Priorities
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sequenced action categories for maximum score acceleration
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Card 1: Learn First */}
          <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 bg-rose-100/80 dark:bg-rose-950/80 px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800">
                  1. Learn First
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Week 1 Immediate</span>
              </div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-2">
                Core Blockers & Primary Gaps
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                Fundamental requirements that must be bridged before submitting applications or screening rounds.
              </p>

              <div className="space-y-2.5 mb-3">
                {plan.learningPriorities.learnFirst.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-rose-100 dark:border-rose-900/40 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                      <span className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold">{item.timeCommitment}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{item.actionText}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Practice Next */}
          <div className="p-5 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/20 dark:bg-indigo-950/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 bg-indigo-100/80 dark:bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
                  2. Practice Next
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Weeks 2–3 Deep Work</span>
              </div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-2">
                Applied Coding & Project Polish
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                Hands-on drills, multi-container Docker setups, analytical SQL, and intermediate algorithmic problems.
              </p>

              <div className="space-y-2.5 mb-3">
                {plan.learningPriorities.practiceNext.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-indigo-100 dark:border-indigo-900/40 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">{item.timeCommitment}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{item.actionText}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Improve Before Interview */}
          <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  3. Improve Before Interview
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Week 4 Final Sprint</span>
              </div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-2">
                Resume Bullets & Mock Rounds
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                Polishing quantified project metrics, behavioral STAR stories, and rapid-fire CS fundamentals.
              </p>

              <div className="space-y-2.5 mb-3">
                {plan.learningPriorities.improveBeforeInterview.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-100 dark:border-emerald-900/40 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">{item.timeCommitment}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{item.actionText}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. 30-Day Preparation Roadmap Section (Expandable 4 Weeks) */}
      <div id="thirty-day-roadmap-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800 gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                2. 30-Day Preparation Roadmap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Interactive week-by-week plan with checkable tasks and progress tracking
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              id="btn-expand-all-weeks"
              onClick={handleExpandAll}
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
            >
              Expand All
            </button>
            <button
              type="button"
              id="btn-collapse-all-weeks"
              onClick={handleCollapseAll}
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>

        {/* 4-Week Accordion Cards */}
        <div className="space-y-4">
          {plan.roadmapWeeks.map((week) => {
            const isExpanded = !!expandedWeeks[week.id];
            const weekTasks = week.practiceTasks;
            const weekCompletedCount = weekTasks.filter((t) => !!completedTaskIds[t.id]).length;
            const weekAllCompleted = weekTasks.length > 0 && weekCompletedCount === weekTasks.length;

            return (
              <div
                key={week.id}
                id={`roadmap-week-${week.weekNumber}`}
                className={`rounded-2xl border transition-all ${
                  weekAllCompleted
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/10 dark:bg-emerald-950/10'
                    : isExpanded
                    ? 'border-indigo-200 dark:border-indigo-900/80 bg-slate-50/30 dark:bg-slate-850 dark:bg-slate-800/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {/* Week Header Row (Clickable) */}
                <button
                  type="button"
                  onClick={() => handleToggleWeek(week.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 select-none"
                >
                  <div className="flex items-center space-x-3">
                    <span className={`text-xs font-black px-2.5 py-1 rounded-lg border ${
                      weekAllCompleted
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                    }`}>
                      Week {week.weekNumber}
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {week.title}
                        {weekAllCompleted && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 inline" />
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {week.focus}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
                      {weekCompletedCount}/{weekTasks.length} Done
                    </span>
                    <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </button>

                {/* Week Body (Expanded) */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 pt-0 sm:pt-0 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                    
                    {/* Main Skills & Topics Sub-Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4">
                      
                      {/* Main Skills to Learn */}
                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1 mb-2">
                          <Code2 className="w-3.5 h-3.5" />
                          Main Skills to Learn
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {week.mainSkills.map((skill, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-900 dark:text-indigo-200 border border-indigo-100 dark:border-indigo-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Key Topics */}
                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-2">
                          <BookOpen className="w-3.5 h-3.5" />
                          Key Topics
                        </span>
                        <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                          {week.topics.map((topic, tIdx) => (
                            <li key={tIdx} className="flex items-start gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 mt-1.5 shrink-0" />
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>

                    {/* Practice Tasks with Checkboxes */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5 text-indigo-500" />
                          Practice Tasks (Click to Mark Completed)
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {weekCompletedCount} of {weekTasks.length} finished
                        </span>
                      </div>

                      <div className="space-y-2">
                        {weekTasks.map((task) => {
                          const isDone = !!completedTaskIds[task.id];
                          return (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => handleToggleTask(task.id)}
                              className={`w-full text-left p-3 rounded-xl border transition-all flex items-start space-x-3 ${
                                isDone
                                  ? 'bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-slate-600 dark:text-slate-400'
                                  : 'bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-900 dark:text-white'
                              }`}
                            >
                              <div className="mt-0.5 shrink-0">
                                {isDone ? (
                                  <div className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center shadow-2xs">
                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500 transition-colors" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <span className={`text-xs font-bold ${isDone ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                                    {task.title}
                                  </span>
                                  {task.estimatedHours && (
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-mono">
                                      ~{task.estimatedHours}h
                                    </span>
                                  )}
                                </div>
                                <p className={`text-[11px] ${isDone ? 'text-slate-400 dark:text-slate-500' : 'text-slate-500 dark:text-slate-400'}`}>
                                  {task.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Personalized Recommendations Section */}
      <div id="personalized-recommendations-card" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800 gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                3. Personalized Recommendations
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Actionable improvement suggestions across resume, projects, practice, and interview rounds
              </p>
            </div>
          </div>

          {/* Sub Navigation Pills */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveRecTab('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeRecTab === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setActiveRecTab('resume')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeRecTab === 'resume'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Resume Improvements
            </button>
            <button
              type="button"
              onClick={() => setActiveRecTab('projects')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeRecTab === 'projects'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Recommended Projects
            </button>
            <button
              type="button"
              onClick={() => setActiveRecTab('interview')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeRecTab === 'interview'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Interview Strategies
            </button>
          </div>
        </div>

        <div className="space-y-6">
          
          {/* Resume Improvement Suggestions */}
          {(activeRecTab === 'all' || activeRecTab === 'resume') && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                <FileCheck2 className="w-4 h-4" />
                <span>Resume Improvement Suggestions</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.personalizedRecommendations.resumeImprovements.map((rec) => (
                  <div key={rec.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{rec.area}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        ATS High Impact
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{rec.recommendation}</p>
                    {rec.exampleBeforeAfter && (
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] space-y-1.5">
                        <div>
                          <span className="font-bold text-rose-500 uppercase text-[10px]">Before: </span>
                          <span className="text-slate-500 dark:text-slate-400 italic font-mono">{rec.exampleBeforeAfter.before}</span>
                        </div>
                        <div>
                          <span className="font-bold text-emerald-500 uppercase text-[10px]">After: </span>
                          <span className="text-slate-800 dark:text-slate-200 font-mono font-medium">{rec.exampleBeforeAfter.after}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects that Strengthen the Profile */}
          {(activeRecTab === 'all' || activeRecTab === 'projects') && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                <FolderGit2 className="w-4 h-4" />
                <span>Projects to Strengthen Profile</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.personalizedRecommendations.projectRecommendations.map((proj) => (
                  <div key={proj.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{proj.title}</h4>
                      </div>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{proj.tagline}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{proj.description}</p>
                      
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {proj.technologies.map((t, tidx) => (
                          <span key={tidx} className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400">
                      <strong>Relevance:</strong> {proj.relevanceToTargetRole}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interview Preparation Suggestions */}
          {(activeRecTab === 'all' || activeRecTab === 'interview') && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                <Users className="w-4 h-4" />
                <span>Interview Round Preparation Suggestions</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plan.personalizedRecommendations.interviewSuggestions.map((intv) => (
                  <div key={intv.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1">{intv.roundType}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-2">{intv.coreAdvice}</p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] space-y-1">
                      <div className="text-emerald-700 dark:text-emerald-300">
                        <span className="font-bold">Recommended: </span>
                        <span>{intv.dosAndDonts.do}</span>
                      </div>
                      <div className="text-rose-700 dark:text-rose-300">
                        <span className="font-bold">Avoid: </span>
                        <span>{intv.dosAndDonts.dont}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

    </section>
  );
};
