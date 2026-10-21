import {
  LearningTaskItem,
  LearningTaskCategory,
  LearningActivityLogEntry,
  LearningProgressState,
  NavigationPage
} from '../types';

export const LEARNING_CATEGORIES: LearningTaskCategory[] = [
  'Programming',
  'DSA',
  'Core Technical Skills',
  'Projects',
  'Resume',
  'Interview Practice'
];

/**
 * Returns YYYY-MM-DD in student's local timezone
 */
export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Base seed tasks mapped to the 6 placement categories
 */
export const DEFAULT_LEARNING_TASKS: LearningTaskItem[] = [
  {
    id: 'task_resume_1',
    title: 'Upload and audit resume contact details & education formatting',
    category: 'Resume',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 1: Resume Readiness',
    actionPage: 'resume-analysis',
    actionLabel: 'Audit Resume'
  },
  {
    id: 'task_resume_2',
    title: 'Verify ATS readability score and section heading structure',
    category: 'Resume',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 1: Resume Readiness',
    actionPage: 'resume-analysis',
    actionLabel: 'Check ATS Score'
  },
  {
    id: 'task_resume_3',
    title: 'Align resume bullet points with target role keywords and quantifiable metrics',
    category: 'Resume',
    isCompleted: false,
    source: 'prep_plan',
    sourceTitle: 'Preparation Plan: Resume Impact',
    actionPage: 'job-matching',
    actionLabel: 'Job Matching'
  },
  {
    id: 'task_prog_1',
    title: 'Review OOP paradigms (Inheritance, Polymorphism, Encapsulation) in primary language',
    category: 'Programming',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 2: Core Programming',
    actionPage: 'profile',
    actionLabel: 'Review Skills'
  },
  {
    id: 'task_prog_2',
    title: 'Master standard library collections and memory allocation principles',
    category: 'Programming',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 2: Core Programming',
    actionPage: 'profile',
    actionLabel: 'Review Skills'
  },
  {
    id: 'task_dsa_1',
    title: 'Solve Two-Pointer and Hash Map frequency lookup problem patterns',
    category: 'DSA',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 3: Data Structures & Algorithms',
    actionPage: 'interview-prep',
    actionLabel: 'Practice DSA'
  },
  {
    id: 'task_dsa_2',
    title: 'Implement Binary Tree traversals (DFS/BFS) and analyze Big-O complexity',
    category: 'DSA',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 3: Data Structures & Algorithms',
    actionPage: 'interview-prep',
    actionLabel: 'Practice DSA'
  },
  {
    id: 'task_dsa_3',
    title: 'Review Linked List reversals and Stack/Queue problem implementations',
    category: 'DSA',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 3: Data Structures & Algorithms',
    actionPage: 'interview-prep',
    actionLabel: 'Practice DSA'
  },
  {
    id: 'task_tech_1',
    title: 'Review relational SQL schema normalization, joins, and indexing strategies',
    category: 'Core Technical Skills',
    isCompleted: false,
    source: 'prep_plan',
    sourceTitle: 'Preparation Plan: Database Systems',
    actionPage: 'preparation-plan',
    actionLabel: 'View Plan'
  },
  {
    id: 'task_tech_2',
    title: 'Study REST API architectural principles and HTTP status code standards',
    category: 'Core Technical Skills',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 4: Target-Role Technical Skills',
    actionPage: 'preparation-plan',
    actionLabel: 'View Plan'
  },
  {
    id: 'task_tech_3',
    title: 'Bridge target-role specific framework gaps identified in Job Matching',
    category: 'Core Technical Skills',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 4: Target-Role Technical Skills',
    actionPage: 'preparation-plan',
    actionLabel: 'View Plan'
  },
  {
    id: 'task_proj_1',
    title: 'Document primary capstone project architecture, tech stack, and GitHub README',
    category: 'Projects',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 5: Project Portfolio',
    actionPage: 'profile',
    actionLabel: 'Inspect Profile'
  },
  {
    id: 'task_proj_2',
    title: 'Deploy live project demo or prepare working testable release links',
    category: 'Projects',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 5: Project Portfolio',
    actionPage: 'profile',
    actionLabel: 'Inspect Profile'
  },
  {
    id: 'task_interview_1',
    title: 'Complete a role-specific technical question set in PlaceMentor Interview Prep',
    category: 'Interview Practice',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 7: Technical Mock Interviews',
    actionPage: 'interview-prep',
    actionLabel: 'Launch Interview Prep'
  },
  {
    id: 'task_interview_2',
    title: 'Prepare a 60-second professional elevator pitch ("Tell me about yourself")',
    category: 'Interview Practice',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 8: HR & Communication Practice',
    actionPage: 'interview-prep',
    actionLabel: 'Launch Interview Prep'
  },
  {
    id: 'task_interview_3',
    title: 'Formulate 3 STAR behavioral stories for leadership, challenge, and teamwork rounds',
    category: 'Interview Practice',
    isCompleted: false,
    source: 'roadmap',
    sourceTitle: 'Milestone 8: HR & Communication Practice',
    actionPage: 'interview-prep',
    actionLabel: 'Launch Interview Prep'
  }
];

/**
 * Calculates current streak and longest streak from actual recorded activity dates.
 * Never invents activity or increases streak from mere page opens.
 */
export function calculateStreaks(activityHistory: LearningActivityLogEntry[]): {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  activeDatesSet: Set<string>;
} {
  if (!activityHistory || activityHistory.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalActiveDays: 0,
      activeDatesSet: new Set()
    };
  }

  // Get distinct local dates with recorded activity
  const dateSet = new Set<string>();
  activityHistory.forEach((entry) => {
    if (entry.localDate) {
      dateSet.add(entry.localDate);
    }
  });

  const sortedDates = Array.from(dateSet).sort(); // YYYY-MM-DD strings sort chronologically
  const totalActiveDays = sortedDates.length;

  if (totalActiveDays === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalActiveDays: 0,
      activeDatesSet: dateSet
    };
  }

  // Helper to parse date string YYYY-MM-DD to UTC midnight timestamp for consecutive math
  const toDayNumber = (dateStr: string): number => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / (1000 * 60 * 60 * 24));
  };

  // 1. Calculate Longest Streak in recorded history
  let maxStreak = 1;
  let runningStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDay = toDayNumber(sortedDates[i - 1]);
    const currDay = toDayNumber(sortedDates[i]);

    if (currDay === prevDay + 1) {
      runningStreak++;
      if (runningStreak > maxStreak) {
        maxStreak = runningStreak;
      }
    } else if (currDay > prevDay + 1) {
      runningStreak = 1;
    }
  }

  // 2. Calculate Current Streak relative to student's local date
  const todayStr = getLocalDateString(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterdayDate);

  const hasActivityToday = dateSet.has(todayStr);
  const hasActivityYesterday = dateSet.has(yesterdayStr);

  let currentStreak = 0;

  if (hasActivityToday) {
    // Current streak starts at 1 (today) and counts consecutive days backwards
    currentStreak = 1;
    let checkDate = new Date();
    while (true) {
      checkDate.setDate(checkDate.getDate() - 1);
      const prevStr = getLocalDateString(checkDate);
      if (dateSet.has(prevStr)) {
        currentStreak++;
      } else {
        break;
      }
    }
  } else if (hasActivityYesterday) {
    // Student was active yesterday; streak is still intact until today ends
    currentStreak = 1;
    let checkDate = new Date(yesterdayDate);
    while (true) {
      checkDate.setDate(checkDate.getDate() - 1);
      const prevStr = getLocalDateString(checkDate);
      if (dateSet.has(prevStr)) {
        currentStreak++;
      } else {
        break;
      }
    }
  } else {
    // Neither today nor yesterday had recorded activity
    currentStreak = 0;
  }

  return {
    currentStreak,
    longestStreak: Math.max(maxStreak, currentStreak),
    totalActiveDays,
    activeDatesSet: dateSet
  };
}

export interface DayActivitySummary {
  dateStr: string; // YYYY-MM-DD
  dayLabel: string; // e.g. "Mon", "Tue"
  displayDate: string; // e.g. "12 Oct"
  taskCount: number;
  isToday: boolean;
  isFuture: boolean;
}

/**
 * Builds weekly day-by-day activity summary for the trailing 7 days
 */
export function getWeeklyActivity(
  activityHistory: LearningActivityLogEntry[],
  daysCount: number = 7
): DayActivitySummary[] {
  const countsByDate: Record<string, number> = {};
  activityHistory.forEach((entry) => {
    countsByDate[entry.localDate] = (countsByDate[entry.localDate] || 0) + 1;
  });

  const todayStr = getLocalDateString(new Date());
  const result: DayActivitySummary[] = [];

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = getLocalDateString(d);

    const dayName = d.toLocaleDateString(undefined, { weekday: 'short' });
    const displayDate = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

    result.push({
      dateStr,
      dayLabel: dayName,
      displayDate,
      taskCount: countsByDate[dateStr] || 0,
      isToday: dateStr === todayStr,
      isFuture: false
    });
  }

  return result;
}
