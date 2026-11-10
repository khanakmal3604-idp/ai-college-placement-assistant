import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  FileText,
  Sparkles,
  Target,
  Compass,
  MessageSquareCode,
  Mic,
  Terminal,
  Milestone,
  GitCompare,
  TrendingUp,
  Bot,
  User,
  ArrowRight,
  Building2,
  FolderKanban,
  X
} from 'lucide-react';
import { NavigationPage } from '../types';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: NavigationPage) => void;
}

interface SearchItem {
  id: NavigationPage;
  title: string;
  category: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  badge?: string;
}

const SEARCH_ITEMS: SearchItem[] = [
  {
    id: 'dashboard',
    title: 'Dashboard Overview',
    category: 'Overview',
    description: 'Placement readiness overview, current target, and next steps',
    icon: LayoutDashboard
  },
  {
    id: 'resume-analysis',
    title: 'Resume Analysis',
    category: 'Career & Resume',
    description: 'Parse PDF resume, verify technical skills, education, and coursework',
    icon: FileText
  },
  {
    id: 'resume-builder',
    title: 'AI Resume Builder',
    category: 'Career & Resume',
    description: 'Create and tailor ATS-optimized resumes with live PDF export',
    icon: Sparkles,
    badge: 'PRO'
  },
  {
    id: 'project-builder',
    title: 'AI Project Recommendation & Builder',
    category: 'Career & Resume',
    description: 'Tailored engineering project discovery, 10-phase roadmaps, code sandbox & portfolio bullets',
    icon: FolderKanban,
    badge: 'AI BUILDER'
  },
  {
    id: 'job-matching',
    title: 'Job Description Matching',
    category: 'Career & Resume',
    description: 'Benchmark resume against target job description and compute match percentage',
    icon: Target
  },
  {
    id: 'company-hub',
    title: 'Company Preparation Hub',
    category: 'Practice & Interviews',
    description: 'Targeted preparation for TCS, Infosys, Amazon, Microsoft, Accenture, and more',
    icon: Building2,
    badge: 'PRO'
  },
  {
    id: 'practice-arena',
    title: 'Coding & Aptitude Practice Arena',
    category: 'Practice & Interviews',
    description: 'Solve coding problems in Python, Java, C, SQL, and Quantitative Aptitude tests',
    icon: Terminal,
    badge: 'NEW'
  },
  {
    id: 'voice-interview',
    title: 'Voice AI Interview & Doubt Solver',
    category: 'Practice & Interviews',
    description: 'Conversational 5-question spoken mock interviews and interactive voice tutor',
    icon: Mic,
    badge: 'AI COACH'
  },
  {
    id: 'interview-prep',
    title: 'Interview Practice Questions',
    category: 'Practice & Interviews',
    description: 'Structured question bank for technical, behavioral, and HR campus rounds',
    icon: MessageSquareCode
  },
  {
    id: 'preparation-plan',
    title: '30-Day Preparation Plan',
    category: 'Strategy & Roadmap',
    description: '4-week structured schedule, milestone checklist, and gap-bridging projects',
    icon: Compass
  },
  {
    id: 'readiness-roadmap',
    title: 'Readiness Roadmap',
    category: 'Strategy & Roadmap',
    description: '9-stage progressive placement milestones from foundation to campus offers',
    icon: Milestone
  },
  {
    id: 'learning-progress',
    title: 'Learning Progress & Streaks',
    category: 'Strategy & Roadmap',
    description: 'Daily task completions, weekly preparation rhythm, and category analytics',
    icon: TrendingUp
  },
  {
    id: 'compare-opportunities',
    title: 'Compare Opportunities',
    category: 'Strategy & Roadmap',
    description: 'Side-by-side technical evaluation contrasting company requirements and effort',
    icon: GitCompare
  },
  {
    id: 'ai-copilot',
    title: 'Placement AI Copilot',
    category: 'Strategy & Roadmap',
    description: 'Context-aware career advice, skill gap breakdown, and personalized guidance',
    icon: Bot,
    badge: 'PRO'
  },
  {
    id: 'profile',
    title: 'Profile & Target Settings',
    category: 'Account',
    description: 'Verified academic credentials, target company settings, and account details',
    icon: User
  }
];

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredItems = SEARCH_ITEMS.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        onNavigate(filteredItems[selectedIndex].id);
        onClose();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-10 transition-colors">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search features, tools, and placement modules..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[360px] overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No features found matching "{query}"
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-100'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold truncate text-slate-900 dark:text-white">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                            {item.badge}
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-opacity ml-2 ${
                      isSelected ? 'opacity-100 text-blue-600 dark:text-blue-400' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">
                ↵
              </kbd>{' '}
              Open
            </span>
          </div>
          <span className="text-[10px] text-slate-400">PlaceMentor AI PRO</span>
        </div>
      </div>
    </div>
  );
};
