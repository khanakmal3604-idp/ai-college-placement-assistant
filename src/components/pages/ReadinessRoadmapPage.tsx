import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Milestone,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Building2,
  Briefcase,
  FileText,
  Code2,
  Binary,
  FolderGit2,
  Target,
  MessageSquareCode,
  Users,
  Award,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Edit3,
  ExternalLink,
  Info
} from 'lucide-react';
import {
  NavigationPage,
  UploadedFileMeta,
  PlacementAnalysisResult,
  ResumeAiAnalysis,
  MilestoneStatus,
  ReadinessMilestoneItem
} from '../../types';
import { useAuth } from '../../context/AuthContext';

interface ReadinessRoadmapPageProps {
  onNavigate: (page: NavigationPage) => void;
  aiAnalysis: ResumeAiAnalysis | null;
  uploadedFile: UploadedFileMeta | null;
  result: PlacementAnalysisResult | null;
  targetCompany: string;
  targetRole: string;
  onUpdateTargetInfo?: (company: string, role: string) => void;
}

interface StoredRoadmapData {
  milestoneStatuses: Record<number, MilestoneStatus>;
  taskCompletions: Record<string, boolean>;
  customTargetCompany?: string;
  customTargetRole?: string;
  lastUpdated: string;
}

// Milestone templates (exact 9 required milestones)
const BASE_MILESTONES_CONFIG: Omit<ReadinessMilestoneItem, 'status' | 'tasks'>[] = [
  {
    id: 1,
    title: 'Profile and Resume Readiness',
    description: 'Ensure contact details, education history, and clean ATS-parseable resume are uploaded and validated.',
    completionCriteria: 'Resume uploaded, ATS readability verified with extracted contact info and verified education credentials.',
    actionLabel: 'Review / Upload Resume',
    actionPage: 'resume-analysis',
    category: 'Foundation'
  },
  {
    id: 2,
    title: 'Core Programming Skills',
    description: 'Establish fluency in at least one industry-standard language (Python, Java, C++, or JavaScript/TypeScript) and OOP paradigms.',
    completionCriteria: 'Proficiency in standard libraries, memory management, OOP principles, and clean code formatting.',
    actionLabel: 'Review Verified Skills',
    actionPage: 'profile',
    category: 'Foundation'
  },
  {
    id: 3,
    title: 'Data Structures and Algorithms (DSA)',
    description: 'Master core data structures (Arrays, Trees, Graphs, Hash Maps) and fundamental algorithms with Big-O complexity analysis.',
    completionCriteria: 'Solved fundamental problems across Arrays, Linked Lists, Trees, Graphs, Sorting, and Dynamic Programming.',
    actionLabel: 'Practice Technical Questions',
    actionPage: 'interview-prep',
    category: 'Technical'
  },
  {
    id: 4,
    title: 'Target-Role Technical Skills',
    description: 'Bridge domain gaps specific to your target job profile, frameworks, databases, and architectural requirements.',
    completionCriteria: 'Target role requirements audited with priority missing skills learned or reviewed in preparation plan.',
    actionLabel: 'View Preparation Plan',
    actionPage: 'preparation-plan',
    category: 'Technical'
  },
  {
    id: 5,
    title: 'Project Portfolio',
    description: 'Demonstrate applied capability through at least two deployed or well-documented portfolio projects with quantifiable outcomes.',
    completionCriteria: '2+ well-documented projects with clear README, live link or demo, technical architecture, and measurable impact.',
    actionLabel: 'Inspect Projects in Profile',
    actionPage: 'profile',
    category: 'Portfolio & Alignment'
  },
  {
    id: 6,
    title: 'Resume and Job Description Matching',
    description: 'Perform keyword alignment and ATS gap audit against target employer job description to optimize match score.',
    completionCriteria: 'Job description parsed with ATS match analysis completed and recommendations incorporated into resume.',
    actionLabel: 'Run Job Matching',
    actionPage: 'job-matching',
    category: 'Portfolio & Alignment'
  },
  {
    id: 7,
    title: 'Technical Mock Interviews',
    description: 'Practice timed coding problems, technical viva, system architecture discussions, and edge-case reasoning.',
    completionCriteria: 'Successfully walked through technical interview question sets with structured problem-solving explanations.',
    actionLabel: 'Start Technical Mock',
    actionPage: 'interview-prep',
    category: 'Interviews & Launch'
  },
  {
    id: 8,
    title: 'HR and Communication Practice',
    description: 'Prepare structured responses for behavioral rounds, situational scenarios (STAR method), and salary/company discussions.',
    completionCriteria: 'Polished elevator pitch ("Tell me about yourself"), behavioral STAR stories, and target company questions prepared.',
    actionLabel: 'Practice Behavioral Questions',
    actionPage: 'interview-prep',
    category: 'Interviews & Launch'
  },
  {
    id: 9,
    title: 'Final Application Readiness',
    description: 'Conduct comprehensive final audit of application materials, referral outreach, deadlines, and interview schedule.',
    completionCriteria: 'Resume locked, GitHub/portfolio links verified, company research compiled, and application submitted.',
    actionLabel: 'Review Overview Summary',
    actionPage: 'dashboard',
    category: 'Interviews & Launch'
  }
];

export const ReadinessRoadmapPage: React.FC<ReadinessRoadmapPageProps> = ({
  onNavigate,
  aiAnalysis,
  uploadedFile,
  result,
  targetCompany,
  targetRole,
  onUpdateTargetInfo
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const STORAGE_KEY = `placementor_readiness_roadmap_${userId}`;

  // Target customization state
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [customCompany, setCustomCompany] = useState(targetCompany || '');
  const [customRole, setCustomRole] = useState(targetRole || '');

  // Keep target in sync if props change
  useEffect(() => {
    if (targetCompany && !customCompany) setCustomCompany(targetCompany);
    if (targetRole && !customRole) setCustomRole(targetRole);
  }, [targetCompany, targetRole]);

  // Expanded cards state
  const [expandedMilestones, setExpandedMilestones] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
    7: true,
    8: true,
    9: true
  });

  // Filter state
  const [statusFilter, setStatusFilter] = useState<'all' | 'not_started' | 'in_progress' | 'completed'>('all');

  // Persistence State: user task completions and milestone manual status overrides
  const [storedData, setStoredData] = useState<StoredRoadmapData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load roadmap data from localStorage:', e);
    }
    return {
      milestoneStatuses: {},
      taskCompletions: {},
      lastUpdated: new Date().toISOString()
    };
  });

  // Sync to localStorage
  const saveRoadmapData = useCallback((newData: StoredRoadmapData) => {
    setStoredData(newData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (e) {
      console.error('Failed to save roadmap to localStorage:', e);
    }
  }, [STORAGE_KEY]);

  // Generate milestone tasks with candidate personalization
  const milestones: ReadinessMilestoneItem[] = useMemo(() => {
    const hasResume = !!uploadedFile || !!aiAnalysis;
    const hasSkills = (aiAnalysis?.skills && aiAnalysis.skills.length > 0) || (result?.strongSkills && result.strongSkills.length > 0);
    const hasProjects = (aiAnalysis?.projects && aiAnalysis.projects.length > 0);
    const hasJobMatch = !!result;
    const missingSkillsList = result?.missingSkills || [];

    return BASE_MILESTONES_CONFIG.map((config) => {
      let defaultTasks: { id: string; label: string; autoCompleted: boolean }[] = [];

      switch (config.id) {
        case 1:
          defaultTasks = [
            {
              id: 'm1_task1',
              label: hasResume ? `Uploaded resume: ${uploadedFile?.name || 'Candidate Resume'}` : 'Upload current resume (PDF or DOCX)',
              autoCompleted: hasResume
            },
            {
              id: 'm1_task2',
              label: aiAnalysis?.candidateName ? `Verify contact & candidate name (${aiAnalysis.candidateName})` : 'Verify email, phone, and candidate name formatting',
              autoCompleted: !!aiAnalysis?.candidateName
            },
            {
              id: 'm1_task3',
              label: aiAnalysis?.education && aiAnalysis.education.length > 0
                ? `Education record parsed (${aiAnalysis.education[0].degree || 'Degree'})`
                : 'Confirm educational background and graduation year',
              autoCompleted: !!(aiAnalysis?.education && aiAnalysis.education.length > 0)
            },
            {
              id: 'm1_task4',
              label: result?.atsReadabilityScore
                ? `ATS readability score evaluated: ${result.atsReadabilityScore}/100`
                : 'Check resume formatting for ATS-standard sections and headings',
              autoCompleted: !!result?.atsReadabilityScore
            }
          ];
          break;

        case 2:
          defaultTasks = [
            {
              id: 'm2_task1',
              label: hasSkills
                ? `Core language verified in skills: ${(aiAnalysis?.skills || []).slice(0, 3).join(', ') || 'Primary Language'}`
                : 'Select and master primary programming language (e.g., Python, Java, C++, JS)',
              autoCompleted: hasSkills
            },
            {
              id: 'm2_task2',
              label: 'Demonstrate Object-Oriented Programming (Classes, Inheritance, Polymorphism)',
              autoCompleted: false
            },
            {
              id: 'm2_task3',
              label: 'Review language-specific standard library functions and memory management',
              autoCompleted: false
            },
            {
              id: 'm2_task4',
              label: 'Write clean, modular code adhering to industry style guidelines (PEP8, Google Java/C++)',
              autoCompleted: false
            }
          ];
          break;

        case 3:
          defaultTasks = [
            {
              id: 'm3_task1',
              label: 'Arrays, Strings, Two-Pointer technique & Hash Map lookup patterns',
              autoCompleted: false
            },
            {
              id: 'm3_task2',
              label: 'Linked Lists, Stacks, Queues, and Recursion problem patterns',
              autoCompleted: false
            },
            {
              id: 'm3_task3',
              label: 'Binary Trees, Binary Search Trees, and Depth/Breadth-First Traversals',
              autoCompleted: false
            },
            {
              id: 'm3_task4',
              label: 'Graph Traversals (BFS/DFS) and fundamental Dynamic Programming memoization',
              autoCompleted: false
            },
            {
              id: 'm3_task5',
              label: 'Time and space complexity (Big-O) analysis for all coded solutions',
              autoCompleted: false
            }
          ];
          break;

        case 4:
          defaultTasks = [
            {
              id: 'm4_task1',
              label: targetRole
                ? `Audit target tech stack for "${targetRole}"`
                : 'Define target role technical expectations and required framework stack',
              autoCompleted: !!targetRole
            },
            {
              id: 'm4_task2',
              label: missingSkillsList.length > 0
                ? `Address identified high-priority gaps: ${missingSkillsList.slice(0, 2).map(s => s.name).join(', ')}`
                : 'Identify and address missing framework or library requirements',
              autoCompleted: false
            },
            {
              id: 'm4_task3',
              label: 'Review database design (SQL schema normalization, indexing, or NoSQL queries)',
              autoCompleted: false
            },
            {
              id: 'm4_task4',
              label: 'Study REST API principles, backend integration, or frontend state management',
              autoCompleted: false
            }
          ];
          break;

        case 5:
          defaultTasks = [
            {
              id: 'm5_task1',
              label: hasProjects
                ? `Portfolio project 1 documented: "${aiAnalysis?.projects?.[0]?.title || 'Main Project'}"`
                : 'Develop capstone project 1 solving an end-to-end real-world problem',
              autoCompleted: hasProjects
            },
            {
              id: 'm5_task2',
              label: aiAnalysis?.projects && aiAnalysis.projects.length > 1
                ? `Portfolio project 2 documented: "${aiAnalysis.projects[1].title}"`
                : 'Develop secondary project demonstrating database or API integration',
              autoCompleted: !!(aiAnalysis?.projects && aiAnalysis.projects.length > 1)
            },
            {
              id: 'm5_task3',
              label: 'Host repository on GitHub with structured README, architecture overview, and setup steps',
              autoCompleted: false
            },
            {
              id: 'm5_task4',
              label: 'Deploy live demo or provide testable release link in portfolio',
              autoCompleted: false
            }
          ];
          break;

        case 6:
          defaultTasks = [
            {
              id: 'm6_task1',
              label: hasJobMatch
                ? `Job description match run for "${result?.targetRole}" at "${result?.targetCompany}"`
                : 'Paste job description into PlaceMentor AI Job Matching tool',
              autoCompleted: hasJobMatch
            },
            {
              id: 'm6_task2',
              label: result
                ? `Review match alignment: ${result.overallScore}% score (${result.matchStatus})`
                : 'Evaluate overall role alignment score and skill overlap',
              autoCompleted: !!result
            },
            {
              id: 'm6_task3',
              label: 'Integrate missing ATS keywords and highlighted domain terms into resume bullet points',
              autoCompleted: false
            },
            {
              id: 'm6_task4',
              label: 'Re-align experience bullets using Action Verb + Metric + Technical Outcome formula',
              autoCompleted: false
            }
          ];
          break;

        case 7:
          defaultTasks = [
            {
              id: 'm7_task1',
              label: 'Practice live problem breakdown: clarify constraints and restate problem before coding',
              autoCompleted: false
            },
            {
              id: 'm7_task2',
              label: 'Test edge cases verbally (null inputs, empty sets, large integer bounds)',
              autoCompleted: false
            },
            {
              id: 'm7_task3',
              label: 'Complete role-specific technical question set in PlaceMentor Interview Prep',
              autoCompleted: false
            },
            {
              id: 'm7_task4',
              label: 'Review sample model answers and revise explanations for clarity and depth',
              autoCompleted: false
            }
          ];
          break;

        case 8:
          defaultTasks = [
            {
              id: 'm8_task1',
              label: 'Craft a 60-second professional elevator pitch ("Tell me about yourself")',
              autoCompleted: false
            },
            {
              id: 'm8_task2',
              label: 'Prepare 3 STAR stories: a challenging technical bug, a team conflict, and a leadership example',
              autoCompleted: false
            },
            {
              id: 'm8_task3',
              label: targetCompany
                ? `Research ${targetCompany}'s core products, values, and engineering culture`
                : 'Research target company values, engineering culture, and recent initiatives',
              autoCompleted: false
            },
            {
              id: 'm8_task4',
              label: 'Prepare 3 insightful questions to ask the interviewer at the close of the round',
              autoCompleted: false
            }
          ];
          break;

        case 9:
          defaultTasks = [
            {
              id: 'm9_task1',
              label: 'Perform final proofread of resume, contact links, LinkedIn profile, and GitHub',
              autoCompleted: false
            },
            {
              id: 'm9_task2',
              label: 'Check campus placement portal or company career page application deadlines',
              autoCompleted: false
            },
            {
              id: 'm9_task3',
              label: 'Reach out to college alumni or industry contacts for referral where available',
              autoCompleted: false
            },
            {
              id: 'm9_task4',
              label: 'Submit formal application and log confirmation in placement tracker',
              autoCompleted: false
            }
          ];
          break;

        default:
          break;
      }

      // Merge saved task completion states
      const tasks = defaultTasks.map((t) => {
        const isManuallyChecked = storedData.taskCompletions[t.id];
        const isCompleted = isManuallyChecked !== undefined ? isManuallyChecked : t.autoCompleted;
        return {
          id: t.id,
          label: t.label,
          isCompleted: isCompleted,
          autoDetected: t.autoCompleted
        };
      });

      // Calculate milestone status:
      // If student manually selected a status override for this milestone, respect it.
      // Otherwise, infer from tasks:
      // all completed => 'completed', some completed => 'in_progress', none => 'not_started'
      const completedTaskCount = tasks.filter((t) => t.isCompleted).length;
      let calculatedStatus: MilestoneStatus = 'not_started';
      if (completedTaskCount === tasks.length) {
        calculatedStatus = 'completed';
      } else if (completedTaskCount > 0) {
        calculatedStatus = 'in_progress';
      }

      const explicitStatus = storedData.milestoneStatuses[config.id];
      const finalStatus: MilestoneStatus = explicitStatus !== undefined ? explicitStatus : calculatedStatus;

      return {
        ...config,
        status: finalStatus,
        tasks
      };
    });
  }, [uploadedFile, aiAnalysis, result, storedData, targetRole, targetCompany]);

  // Handle task checkbox toggle
  const handleToggleTask = (milestoneId: number, taskId: string, currentVal: boolean) => {
    const updatedCompletions = {
      ...storedData.taskCompletions,
      [taskId]: !currentVal
    };

    // Recalculate status for this milestone if no manual override is locked
    const milestoneObj = milestones.find((m) => m.id === milestoneId);
    let updatedStatuses = { ...storedData.milestoneStatuses };

    if (milestoneObj) {
      const nextTasks = milestoneObj.tasks.map((t) => (t.id === taskId ? { ...t, isCompleted: !currentVal } : t));
      const doneCount = nextTasks.filter((t) => t.isCompleted).length;
      let newMilestoneStatus: MilestoneStatus = 'not_started';
      if (doneCount === nextTasks.length) {
        newMilestoneStatus = 'completed';
      } else if (doneCount > 0) {
        newMilestoneStatus = 'in_progress';
      }
      updatedStatuses[milestoneId] = newMilestoneStatus;
    }

    saveRoadmapData({
      ...storedData,
      taskCompletions: updatedCompletions,
      milestoneStatuses: updatedStatuses,
      lastUpdated: new Date().toISOString()
    });
  };

  // Handle explicit status change from dropdown / buttons
  const handleUpdateMilestoneStatus = (milestoneId: number, status: MilestoneStatus) => {
    const milestoneObj = milestones.find((m) => m.id === milestoneId);
    let updatedCompletions = { ...storedData.taskCompletions };

    // If marked completed, mark all tasks completed
    if (status === 'completed' && milestoneObj) {
      milestoneObj.tasks.forEach((t) => {
        updatedCompletions[t.id] = true;
      });
    } else if (status === 'not_started' && milestoneObj) {
      // If marked not started, clear manual checks
      milestoneObj.tasks.forEach((t) => {
        updatedCompletions[t.id] = false;
      });
    }

    const updatedStatuses = {
      ...storedData.milestoneStatuses,
      [milestoneId]: status
    };

    saveRoadmapData({
      ...storedData,
      milestoneStatuses: updatedStatuses,
      taskCompletions: updatedCompletions,
      lastUpdated: new Date().toISOString()
    });
  };

  // Toggle card expansion
  const toggleExpand = (id: number) => {
    setExpandedMilestones((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const expandAll = () => {
    const allExpanded: Record<number, boolean> = {};
    milestones.forEach((m) => {
      allExpanded[m.id] = true;
    });
    setExpandedMilestones(allExpanded);
  };

  const collapseAll = () => {
    const allCollapsed: Record<number, boolean> = {};
    milestones.forEach((m) => {
      allCollapsed[m.id] = false;
    });
    setExpandedMilestones(allCollapsed);
  };

  // Reset to auto-detected defaults
  const handleResetProgress = () => {
    if (window.confirm('Reset roadmap progress back to initial auto-detected states? Any manual checkmarks will be cleared.')) {
      saveRoadmapData({
        milestoneStatuses: {},
        taskCompletions: {},
        lastUpdated: new Date().toISOString()
      });
    }
  };

  // Calculations for overview
  const totalMilestones = milestones.length; // 9
  const completedMilestones = milestones.filter((m) => m.status === 'completed').length;
  const inProgressMilestones = milestones.filter((m) => m.status === 'in_progress').length;
  const remainingMilestones = totalMilestones - completedMilestones;
  const overallPercentage = Math.round((completedMilestones / totalMilestones) * 100);

  // Overall readiness status label
  const readinessLabel = useMemo(() => {
    if (completedMilestones === 9) return 'Placement Ready';
    if (completedMilestones >= 6) return 'Advanced Preparation';
    if (completedMilestones >= 3) return 'In Progress';
    if (completedMilestones >= 1) return 'Early Foundation';
    return 'Not Started';
  }, [completedMilestones]);

  // Identify next recommended milestone: the first non-completed milestone
  const nextMilestone = useMemo(() => {
    return milestones.find((m) => m.status !== 'completed') || milestones[milestones.length - 1];
  }, [milestones]);

  // Personalized reason for why next milestone is recommended
  const recommendationReason = useMemo(() => {
    if (completedMilestones === 9) {
      return 'All 9 placement milestones are completed! Maintain technical sharp-edge and review company notes before your interviews.';
    }

    if (!nextMilestone) return 'Continue following the milestones in order.';

    switch (nextMilestone.id) {
      case 1:
        return 'Uploading and verifying your resume is the foundational first step. All downstream skill extraction, matching, and question sets depend on it.';
      case 2:
        return uploadedFile
          ? 'With your resume parsed, verifying and strengthening your core programming language fluency ensures you pass initial coding screens.'
          : 'Establish primary language proficiency before advancing to data structures.';
      case 3:
        return 'Data Structures & Algorithms form the primary filter in campus placement coding assessments and technical rounds.';
      case 4:
        return result?.missingSkills && result.missingSkills.length > 0
          ? `Your job match analysis identified ${result.missingSkills.length} key gaps (including ${result.missingSkills.map(s => s.name).slice(0, 2).join(', ')}). Addressing these bridges your specific role requirement gap.`
          : `Review the required technical stack for ${targetRole || 'your target role'} to ensure no domain blind spots remain.`;
      case 5:
        return 'Demonstrable GitHub projects provide tangible proof of your abilities and drive 80% of technical project interview discussions.';
      case 6:
        return !result
          ? 'You have not matched your resume against a target job description yet. Running Job Matching calculates your alignment score and missing keywords.'
          : `Your current match score is ${result.overallScore}%. Optimize your resume bullet points with recommended keywords to increase ATS pass rate.`;
      case 7:
        return 'Practicing live technical mock questions builds muscle memory for articulating solutions under pressure.';
      case 8:
        return 'HR and behavioral rounds decide final offers. Having structured STAR stories prevents rambling and highlights your collaboration skills.';
      case 9:
        return 'Perform a meticulous final sweep of your application links, referral contacts, and interview logistics before deadlines close.';
      default:
        return 'Complete this milestone to advance your overall placement readiness.';
    }
  }, [nextMilestone, completedMilestones, uploadedFile, result, targetRole]);

  // Filtered milestones
  const filteredMilestones = useMemo(() => {
    if (statusFilter === 'all') return milestones;
    return milestones.filter((m) => m.status === statusFilter);
  }, [milestones, statusFilter]);

  // Save custom target role & company
  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateTargetInfo) {
      onUpdateTargetInfo(customCompany.trim(), customRole.trim());
    }
    setIsEditingTarget(false);
  };

  const displayCompany = customCompany || targetCompany;
  const displayRole = customRole || targetRole;
  const hasTargetInfo = !!displayCompany && !!displayRole;

  return (
    <div id="readiness-roadmap-page" className="space-y-8 animate-fadeIn">
      {/* 1. Header with Role & Company Info */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <Milestone className="w-3.5 h-3.5" />
                Step-by-Step Placement Track
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Persisted to Student Profile
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Placement Readiness Roadmap
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Structured 9-stage progression track mapping your candidate profile from resume foundations to final offer readiness.
            </p>
          </div>

          {/* Target Role & Employer Box */}
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-lg p-3">
            {isEditingTarget ? (
              <form onSubmit={handleSaveTarget} className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  placeholder="Target Company"
                  value={customCompany}
                  onChange={(e) => setCustomCompany(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                />
                <input
                  type="text"
                  placeholder="Target Role"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                />
                <button
                  type="submit"
                  className="px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingTarget(false)}
                  className="px-2 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Target Goal
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{displayRole || 'Role Not Specified'}</span>
                      <span className="text-slate-400">@</span>
                      <span>{displayCompany || 'Company Not Specified'}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingTarget(true)}
                  className="p-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors ml-2"
                  title="Edit target role and employer"
                  aria-label="Edit target role and employer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Missing Target Info Alert */}
        {!hasTargetInfo && (
          <div className="mt-4 p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-300 text-xs sm:text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>Profile Target Missing:</strong> Specify your target role and company to tailor milestones 4, 6, and 8 to your exact placement goal.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:underline shrink-0"
            >
              Set in Job Matching
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 2. Personalized Readiness Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: Overall Roadmap Completion */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Roadmap Progress
            </span>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {overallPercentage}%
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {completedMilestones} <span className="text-sm font-normal text-slate-500">/ 9 Milestones</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${overallPercentage}%` }}
              />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Calculated from validated milestones
          </p>
        </div>

        {/* Card 2: Current Readiness Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Readiness Status
            </span>
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                completedMilestones >= 8
                  ? 'bg-emerald-500'
                  : completedMilestones >= 4
                  ? 'bg-blue-500'
                  : 'bg-amber-500'
              }`}
            />
          </div>
          <div className="mt-3">
            <div className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {readinessLabel}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {completedMilestones === 9
                ? 'Full readiness attained'
                : `${remainingMilestones} milestone${remainingMilestones === 1 ? '' : 's'} remaining`}
            </p>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{inProgressMilestones} currently in progress</span>
          </div>
        </div>

        {/* Card 3: Profile & Resume Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Resume & ATS Data
            </span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {uploadedFile ? uploadedFile.name : 'No Resume Uploaded'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {result ? `ATS Alignment: ${result.overallScore}%` : 'Pending Match Analysis'}
            </p>
          </div>
          <div className="mt-2">
            <button
              type="button"
              onClick={() => onNavigate('resume-analysis')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              {uploadedFile ? 'View Extracted Resume' : 'Upload Resume'}
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Card 4: Action Center Shortcut */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Immediate Priority
            </span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
              {nextMilestone ? nextMilestone.title : 'All Milestones Complete'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Milestone #{nextMilestone?.id || 9}
            </p>
          </div>
          <div className="mt-2">
            {nextMilestone?.actionPage && (
              <button
                type="button"
                onClick={() => onNavigate(nextMilestone.actionPage!)}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                {nextMilestone.actionLabel}
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Next Recommended Milestone Action Banner */}
      {nextMilestone && completedMilestones < 9 && (
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 text-white rounded-xl p-5 sm:p-6 shadow-sm border border-blue-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30">
                <Target className="w-3.5 h-3.5" />
                Next Recommended Step • Milestone #{nextMilestone.id}
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                {nextMilestone.title}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {recommendationReason}
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              {nextMilestone.actionPage && (
                <button
                  type="button"
                  onClick={() => onNavigate(nextMilestone.actionPage!)}
                  className="px-4 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs sm:text-sm font-semibold shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{nextMilestone.actionLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Controls & Filtering Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg">
          {(
            [
              { key: 'all', label: `All (${totalMilestones})` },
              { key: 'not_started', label: `Not Started (${totalMilestones - completedMilestones - inProgressMilestones})` },
              { key: 'in_progress', label: `In Progress (${inProgressMilestones})` },
              { key: 'completed', label: `Completed (${completedMilestones})` }
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                statusFilter === tab.key
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Expansion & Reset Controls */}
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={expandAll}
            className="px-2.5 py-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
          >
            Expand All
          </button>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <button
            type="button"
            onClick={collapseAll}
            className="px-2.5 py-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
          >
            Collapse All
          </button>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <button
            type="button"
            onClick={handleResetProgress}
            className="px-2.5 py-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1 font-medium transition-colors"
            title="Reset progress to defaults"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Checklist
          </button>
        </div>
      </div>

      {/* 5. Visual Connected Milestone Roadmap (Timeline) */}
      <div className="relative space-y-6 before:absolute before:inset-0 before:left-4 sm:before:left-6 before:h-full before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {filteredMilestones.map((milestone) => {
          const isExpanded = !!expandedMilestones[milestone.id];
          const isCompleted = milestone.status === 'completed';
          const isInProgress = milestone.status === 'in_progress';
          const isNext = nextMilestone?.id === milestone.id;
          const completedTasks = milestone.tasks.filter((t) => t.isCompleted).length;

          // Milestone icon selector
          const getMilestoneIcon = () => {
            switch (milestone.id) {
              case 1:
                return FileText;
              case 2:
                return Code2;
              case 3:
                return Binary;
              case 4:
                return Target;
              case 5:
                return FolderGit2;
              case 6:
                return Briefcase;
              case 7:
                return MessageSquareCode;
              case 8:
                return Users;
              case 9:
                return Award;
              default:
                return Milestone;
            }
          };

          const IconComponent = getMilestoneIcon();

          return (
            <div
              key={milestone.id}
              className={`relative flex items-start gap-4 sm:gap-6 group transition-all duration-200`}
            >
              {/* Timeline Node Badge */}
              <div
                className={`relative z-10 w-8 h-8 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 border-2 transition-all ${
                  isCompleted
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
                    : isInProgress
                    ? 'bg-blue-600 border-blue-500 text-white shadow-xs ring-4 ring-blue-100 dark:ring-blue-950/40'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6" />
                ) : (
                  <span>0{milestone.id}</span>
                )}
              </div>

              {/* Milestone Card */}
              <div
                className={`flex-1 bg-white dark:bg-slate-900 border rounded-xl shadow-xs transition-all ${
                  isNext
                    ? 'border-blue-400 dark:border-blue-600 ring-2 ring-blue-100 dark:ring-blue-950/30'
                    : isCompleted
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Header Row */}
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {milestone.category}
                      </span>

                      {/* Status Badge */}
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          isCompleted
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : isInProgress
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Completed
                          </>
                        ) : isInProgress ? (
                          <>
                            <Clock className="w-3 h-3 text-blue-600 animate-spin" style={{ animationDuration: '4s' }} />
                            In Progress
                          </>
                        ) : (
                          <>
                            <Circle className="w-3 h-3 text-slate-400" />
                            Not Started
                          </>
                        )}
                      </span>

                      {/* Immediate Priority Badge */}
                      {isNext && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                          Next Action
                        </span>
                      )}

                      {/* Tasks progress count */}
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {completedTasks} of {milestone.tasks.length} tasks checked
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <IconComponent className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {milestone.id}. {milestone.title}
                      </h3>
                    </div>
                  </div>

                  {/* Top Right Action & Expand Trigger */}
                  <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                    {/* Explicit Status Select */}
                    <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestoneStatus(milestone.id, 'not_started')}
                        className={`px-2 py-1 rounded transition-colors ${
                          milestone.status === 'not_started'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                        title="Mark Not Started"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestoneStatus(milestone.id, 'in_progress')}
                        className={`px-2 py-1 rounded transition-colors ${
                          milestone.status === 'in_progress'
                            ? 'bg-blue-600 text-white font-semibold shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                        title="Mark In Progress"
                      >
                        In Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestoneStatus(milestone.id, 'completed')}
                        className={`px-2 py-1 rounded transition-colors ${
                          milestone.status === 'completed'
                            ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                        title="Mark Completed"
                      >
                        Complete
                      </button>
                    </div>

                    {/* Primary Module Action Button */}
                    {milestone.actionPage && (
                      <button
                        type="button"
                        onClick={() => onNavigate(milestone.actionPage!)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{milestone.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Expand/Collapse Toggle */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(milestone.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label={isExpanded ? 'Collapse milestone' : 'Expand milestone'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Explanation */}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {milestone.description}
                    </p>

                    {/* Completion Criteria Box */}
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex items-start gap-2.5">
                      <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Completion Criteria:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">
                          {milestone.completionCriteria}
                        </span>
                      </div>
                    </div>

                    {/* Personalized Candidate Context Notice (When applicable) */}
                    {milestone.id === 1 && uploadedFile && (
                      <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-300 flex items-center justify-between">
                        <span>
                          Active Resume: <strong>{uploadedFile.name}</strong> ({(uploadedFile.size / 1024).toFixed(1)} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate('resume-analysis')}
                          className="font-semibold underline ml-2"
                        >
                          View Extracted Data
                        </button>
                      </div>
                    )}

                    {milestone.id === 4 && result?.missingSkills && result.missingSkills.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300">
                        <span>
                          Identified Missing Role Skills:{' '}
                          <strong>
                            {result.missingSkills.map((s) => s.name).join(', ')}
                          </strong>
                        </span>
                      </div>
                    )}

                    {milestone.id === 6 && result && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
                        <span>
                          Current Match Assessment: <strong>{result.overallScore}%</strong> for {result.targetRole} @ {result.targetCompany}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate('job-matching')}
                          className="font-semibold underline ml-2"
                        >
                          View Match Report
                        </button>
                      </div>
                    )}

                    {/* Interactive Tasks Checklist */}
                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Specific Tasks & Verification Checklist
                      </div>
                      <div className="space-y-2">
                        {milestone.tasks.map((task) => (
                          <label
                            key={task.id}
                            className={`flex items-start gap-3 p-2.5 rounded-lg border transition-colors cursor-pointer select-none ${
                              task.isCompleted
                                ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 line-through'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={task.isCompleted}
                              onChange={() => handleToggleTask(milestone.id, task.id, task.isCompleted)}
                              className="w-4 h-4 mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-600 shrink-0 cursor-pointer"
                            />
                            <div className="text-xs sm:text-sm flex-1 leading-snug">
                              <span>{task.label}</span>
                              {task.autoDetected && (
                                <span className="ml-2 inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  Auto-Verified
                                </span>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 6. Empty State if student filtered out all items */}
      {filteredMilestones.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            No milestones match this filter
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try switching filter to &ldquo;All&rdquo; to view all 9 placement readiness roadmap milestones.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="mt-4 px-4 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Show All Milestones
          </button>
        </div>
      )}

      {/* 7. Bottom Integration Action Strip */}
      <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Need AI-guided practice for the upcoming technical round?
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            PlaceMentor generates targeted coding questions and behavioral prompts mapped to your target profile.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('interview-prep')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageSquareCode className="w-4 h-4" />
            <span>Launch Interview Prep</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
