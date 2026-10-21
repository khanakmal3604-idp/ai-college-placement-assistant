import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  Filter,
  Flame,
  Award,
  Layers,
  FileText,
  Code2,
  Binary,
  FolderGit2,
  MessageSquareCode,
  RotateCcw,
  Sparkles,
  Search,
  ExternalLink,
  Info,
  CalendarDays,
  Target,
  X
} from 'lucide-react';
import {
  NavigationPage,
  LearningTaskItem,
  LearningTaskCategory,
  LearningActivityLogEntry,
  LearningProgressState
} from '../../types';
import {
  LEARNING_CATEGORIES,
  DEFAULT_LEARNING_TASKS,
  getLocalDateString,
  calculateStreaks,
  getWeeklyActivity,
  DayActivitySummary
} from '../../services/learningProgressService';
import { useAuth } from '../../context/AuthContext';

interface LearningProgressPageProps {
  onNavigate: (page: NavigationPage) => void;
  targetCompany?: string;
  targetRole?: string;
}

const STORAGE_KEY_PREFIX = 'placementor_learning_progress_';

export const LearningProgressPage: React.FC<LearningProgressPageProps> = ({
  onNavigate,
  targetCompany,
  targetRole
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const STORAGE_KEY = `${STORAGE_KEY_PREFIX}${userId}`;
  const ROADMAP_STORAGE_KEY = `placementor_readiness_roadmap_${userId}`;

  // State: tasks and activity history
  const [tasks, setTasks] = useState<LearningTaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.tasks && Array.isArray(parsed.tasks) && parsed.tasks.length > 0) {
          return parsed.tasks;
        }
      }
    } catch (e) {
      console.error('Failed to load learning progress tasks:', e);
    }
    return DEFAULT_LEARNING_TASKS;
  });

  const [activityHistory, setActivityHistory] = useState<LearningActivityLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.activityHistory && Array.isArray(parsed.activityHistory)) {
          return parsed.activityHistory;
        }
      }
    } catch (e) {
      console.error('Failed to load learning activity history:', e);
    }
    return [];
  });

  // Sync with Roadmap completions if student already checked tasks in Readiness Roadmap
  useEffect(() => {
    try {
      const roadmapSaved = localStorage.getItem(ROADMAP_STORAGE_KEY);
      if (roadmapSaved) {
        const parsedRoadmap = JSON.parse(roadmapSaved);
        const taskCompletions: Record<string, boolean> = parsedRoadmap.taskCompletions || {};

        // If roadmap tasks are marked completed, reflect them here if not yet completed
        setTasks((prevTasks) => {
          let hasChanges = false;
          const updated = prevTasks.map((t) => {
            // Check matching roadmap task ID mappings
            let isRoadmapDone = false;
            if (t.id === 'task_resume_1' && taskCompletions['m1_task1']) isRoadmapDone = true;
            if (t.id === 'task_resume_2' && taskCompletions['m1_task4']) isRoadmapDone = true;
            if (t.id === 'task_prog_1' && taskCompletions['m2_task2']) isRoadmapDone = true;
            if (t.id === 'task_dsa_1' && taskCompletions['m3_task1']) isRoadmapDone = true;
            if (t.id === 'task_dsa_2' && taskCompletions['m3_task3']) isRoadmapDone = true;
            if (t.id === 'task_proj_1' && taskCompletions['m5_task1']) isRoadmapDone = true;
            if (t.id === 'task_interview_1' && taskCompletions['m7_task3']) isRoadmapDone = true;
            if (t.id === 'task_interview_2' && taskCompletions['m8_task1']) isRoadmapDone = true;

            if (isRoadmapDone && !t.isCompleted) {
              hasChanges = true;
              return {
                ...t,
                isCompleted: true,
                completedAt: new Date().toISOString()
              };
            }
            return t;
          });
          return hasChanges ? updated : prevTasks;
        });
      }
    } catch (e) {
      console.error('Failed to sync roadmap tasks:', e);
    }
  }, [ROADMAP_STORAGE_KEY]);

  // Persist state to localStorage
  const saveProgressState = useCallback(
    (newTasks: LearningTaskItem[], newHistory: LearningActivityLogEntry[]) => {
      try {
        const payload: LearningProgressState = {
          tasks: newTasks,
          activityHistory: newHistory,
          lastUpdated: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (e) {
        console.error('Failed to persist learning progress:', e);
      }
    },
    [STORAGE_KEY]
  );

  // New task form state
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<LearningTaskCategory>('DSA');
  const [newDueDate, setNewDueDate] = useState('');

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Streak calculations from actual recorded history
  const streakStats = useMemo(() => {
    return calculateStreaks(activityHistory);
  }, [activityHistory]);

  // Weekly activity summary (trailing 7 days)
  const weeklyActivity: DayActivitySummary[] = useMemo(() => {
    return getWeeklyActivity(activityHistory, 7);
  }, [activityHistory]);

  // Total weekly tasks count
  const weeklyTaskCount = useMemo(() => {
    return weeklyActivity.reduce((acc, day) => acc + day.taskCount, 0);
  }, [weeklyActivity]);

  // Overview metrics
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;
  const remainingTasksCount = tasks.length - completedTasksCount;
  const completionPercentage = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  // Next recommended learning task: first incomplete task
  const nextRecommendedTask = useMemo(() => {
    return tasks.find((t) => !t.isCompleted);
  }, [tasks]);

  // Progress by Category
  const categoryProgress = useMemo(() => {
    return LEARNING_CATEGORIES.map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat);
      const done = catTasks.filter((t) => t.isCompleted).length;
      const total = catTasks.length;
      const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        category: cat,
        done,
        total,
        percentage
      };
    });
  }, [tasks]);

  // Task Completion Toggle
  const handleToggleTask = (taskId: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const willBeCompleted = !targetTask.isCompleted;
    const nowIso = new Date().toISOString();
    const todayStr = getLocalDateString(new Date());

    let updatedHistory = [...activityHistory];

    if (willBeCompleted) {
      // Record new activity log entry
      const newEntry: LearningActivityLogEntry = {
        id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        taskId: targetTask.id,
        taskTitle: targetTask.title,
        category: targetTask.category,
        timestamp: nowIso,
        localDate: todayStr
      };
      updatedHistory.push(newEntry);
    } else {
      // Reopening task: remove the latest activity entry for this task
      const revIdx = [...updatedHistory].reverse().findIndex((e) => e.taskId === taskId);
      if (revIdx !== -1) {
        const actualIdx = updatedHistory.length - 1 - revIdx;
        updatedHistory.splice(actualIdx, 1);
      }
    }

    const updatedTasks = tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            isCompleted: willBeCompleted,
            completedAt: willBeCompleted ? nowIso : undefined
          }
        : t
    );

    setTasks(updatedTasks);
    setActivityHistory(updatedHistory);
    saveProgressState(updatedTasks, updatedHistory);
  };

  // Add custom personal task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: LearningTaskItem = {
      id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: newTitle.trim(),
      category: newCategory,
      isCompleted: false,
      dueDate: newDueDate || undefined,
      source: 'custom',
      sourceTitle: 'Personal Target'
    };

    const updatedTasks = [newTask, ...tasks];
    setTasks(updatedTasks);
    saveProgressState(updatedTasks, activityHistory);

    setNewTitle('');
    setNewDueDate('');
    setShowAddTaskModal(false);
  };

  // Reset tasks to default templates
  const handleResetTasks = () => {
    if (window.confirm('Reset all preparation tasks back to initial templates? Your recorded streak history will be preserved.')) {
      setTasks(DEFAULT_LEARNING_TASKS);
      saveProgressState(DEFAULT_LEARNING_TASKS, activityHistory);
    }
  };

  // Filtered tasks list
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Status filter
      if (statusFilter === 'pending' && t.isCompleted) return false;
      if (statusFilter === 'completed' && !t.isCompleted) return false;

      // Category filter
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return t.title.toLowerCase().includes(query) || t.category.toLowerCase().includes(query);
      }

      return true;
    });
  }, [tasks, statusFilter, categoryFilter, searchQuery]);

  // Category Icon selector
  const getCategoryIcon = (category: LearningTaskCategory) => {
    switch (category) {
      case 'Programming':
        return Code2;
      case 'DSA':
        return Binary;
      case 'Core Technical Skills':
        return Layers;
      case 'Projects':
        return FolderGit2;
      case 'Resume':
        return FileText;
      case 'Interview Practice':
        return MessageSquareCode;
      default:
        return CheckCircle2;
    }
  };

  return (
    <div id="learning-progress-page" className="space-y-8 animate-fadeIn">
      {/* 1. Header with Overview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <TrendingUp className="w-3.5 h-3.5" />
                Placement Preparation Tracking
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Evidence-Based Daily Habits
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Learning Progress & Streaks
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Track actual daily coding practice, milestone tasks, and streak consistency without artificial gamification.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setShowAddTaskModal(true)}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Task</span>
            </button>
            <button
              type="button"
              onClick={handleResetTasks}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Reset tasks to default templates"
              aria-label="Reset tasks to default templates"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Target Context Info */}
        {(targetCompany || targetRole) && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Target className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>
              Target Focus: <strong>{targetRole || 'Software Engineer'}</strong> at <strong>{targetCompany || 'Target Employer'}</strong>
            </span>
          </div>
        )}
      </div>

      {/* 2. Top Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Current Streak */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Current Learning Streak
            </span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              streakStats.currentStreak > 0
                ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 dark:text-white flex items-baseline gap-1.5">
              <span>{streakStats.currentStreak}</span>
              <span className="text-sm font-normal text-slate-500">
                {streakStats.currentStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {streakStats.currentStreak > 0
                ? 'Consecutive days with recorded task completions'
                : 'Complete a task today to begin your streak'}
            </p>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
            <Award className="w-3 h-3 text-slate-400" />
            <span>Longest recorded: {streakStats.longestStreak} days</span>
          </div>
        </div>

        {/* Card 2: Tasks Completed & Remaining */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Preparation Tasks
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {completedTasksCount} <span className="text-sm font-normal text-slate-500">/ {tasks.length} Done</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
              <div
                className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
            <span>{remainingTasksCount} tasks remaining</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{completionPercentage}%</span>
          </div>
        </div>

        {/* Card 3: Weekly Activity */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Trailing 7-Day Activity
            </span>
            <CalendarDays className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {weeklyTaskCount} <span className="text-sm font-normal text-slate-500">actions logged</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {streakStats.totalActiveDays} total active days across session
            </p>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Recorded in local device calendar
          </div>
        </div>

        {/* Card 4: Immediate Next Priority */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Immediate Next Task
              </span>
              <Sparkles className="w-4 h-4 text-blue-500" />
            </div>
            <div className="mt-3">
              <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                {nextRecommendedTask ? nextRecommendedTask.title : 'All preparation tasks completed!'}
              </p>
              {nextRecommendedTask && (
                <span className="inline-block mt-1 text-[10px] px-1.5 py-0.2 rounded font-semibold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {nextRecommendedTask.category}
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {nextRecommendedTask?.actionPage ? (
              <button
                type="button"
                onClick={() => onNavigate(nextRecommendedTask.actionPage!)}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{nextRecommendedTask.actionLabel || 'Launch Module'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <span className="text-xs text-slate-400">Review completed tasks below</span>
            )}
          </div>
        </div>

      </div>

      {/* 3. Weekly Activity Visualization Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Weekly Preparation Activity (Trailing 7 Days)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Reflects actual recorded task completions and interview practice sessions per day.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" /> Active Day
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-100 dark:bg-slate-800 inline-block border border-slate-200 dark:border-slate-700" /> Rest Day
            </span>
          </div>
        </div>

        {/* 7-Day Visual Blocks */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-2">
          {weeklyActivity.map((day) => {
            const hasActivity = day.taskCount > 0;
            return (
              <div
                key={day.dateStr}
                className={`p-3 rounded-xl border text-center transition-all flex flex-col justify-between ${
                  day.isToday
                    ? 'border-blue-500 dark:border-blue-500 ring-2 ring-blue-100 dark:ring-blue-950/40 bg-blue-50/20'
                    : hasActivity
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30'
                }`}
              >
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                    {day.dayLabel}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
                    {day.displayDate}
                  </span>
                </div>

                <div className="my-3">
                  <div
                    className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center font-bold text-xs transition-colors ${
                      hasActivity
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {day.taskCount}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {day.isToday ? (
                    <span className="font-bold text-blue-600 dark:text-blue-400">Today</span>
                  ) : hasActivity ? (
                    <span>{day.taskCount} task{day.taskCount === 1 ? '' : 's'}</span>
                  ) : (
                    <span className="text-slate-400">Rest</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {streakStats.totalActiveDays === 0 && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500 shrink-0" />
            <span>
              <strong>Empty State Notice:</strong> No learning activities recorded yet. Complete a preparation task below to log your first productive day.
            </span>
          </div>
        )}
      </div>

      {/* 4. Category Progress Breakdown Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Progress by Skill & Preparation Category
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryProgress.map((item) => {
            const Icon = getCategoryIcon(item.category);
            return (
              <div
                key={item.category}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.category}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {item.percentage}%
                  </span>
                </div>

                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    {item.done} of {item.total} tasks completed
                  </span>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter(item.category)}
                    className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Filter tasks →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Task Tracking & Interactive Checklist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-5">
        
        {/* Header & Filter Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Preparation Task Checklist ({filteredTasks.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Check tasks off as you complete them to automatically record daily activity and build streaks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('pending')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  statusFilter === 'pending'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Pending
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('completed')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  statusFilter === 'completed'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Completed
              </button>
            </div>

            {/* Category Dropdown */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {LEARNING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search preparation tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Tasks List */}
        <div className="space-y-2.5">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  task.isCompleted
                    ? 'bg-slate-50/80 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600 cursor-pointer"
                    aria-label={task.isCompleted ? 'Mark task as incomplete' : 'Mark task as complete'}
                  >
                    {task.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-blue-500" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {task.category}
                      </span>
                      {task.sourceTitle && (
                        <span className="text-[10px] text-slate-400">
                          {task.sourceTitle}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" /> Due: {task.dueDate}
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-xs sm:text-sm font-medium mt-1 leading-snug ${
                        task.isCompleted
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                  </div>
                </div>

                {/* Right Action Button */}
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  {task.actionPage && (
                    <button
                      type="button"
                      onClick={() => onNavigate(task.actionPage!)}
                      className="px-2.5 py-1 text-xs font-semibold rounded text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>{task.actionLabel || 'Open Tool'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-xs font-medium">No tasks found matching current filters.</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 6. Add Custom Task Modal */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-md w-full shadow-lg space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Add Custom Learning Task
              </h3>
              <button
                type="button"
                onClick={() => setShowAddTaskModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Task Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Solve 5 Graph BFS problems on LeetCode"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as LearningTaskCategory)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {LEARNING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Target Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Bottom Integration Strip */}
      <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Maintain daily momentum with structured preparation
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Progress is isolated per student profile and stored locally in your current browser session.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('readiness-roadmap')}
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            Placement Roadmap
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
