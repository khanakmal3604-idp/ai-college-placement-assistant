import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Sparkles,
  Moon,
  Sun,
  RotateCcw,
  Building2,
  ChevronDown,
  LogOut,
  AlertTriangle,
  User,
  Command
} from 'lucide-react';
import { NavigationPage, SampleProfilePreset } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

interface TopNavbarProps {
  currentPage: NavigationPage;
  onOpenMobileNav: () => void;
  presets: SampleProfilePreset[];
  onSelectPreset: (preset: SampleProfilePreset) => void;
  onReset: () => void;
  targetCompany?: string;
  targetRole?: string;
  isDemoPreview?: boolean;
  onOpenQuickSearch?: () => void;
  onNavigate?: (page: NavigationPage) => void;
}

const PAGE_METAS: Record<NavigationPage, { title: string; subtitle: string; category: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Placement readiness & preparation progress',
    category: 'Overview'
  },
  'resume-analysis': {
    title: 'Resume Analysis',
    subtitle: 'Extracted skills, coursework, and ATS structure audit',
    category: 'Career & Resume'
  },
  'resume-builder': {
    title: 'AI Resume Builder',
    subtitle: 'ATS-tailored resume generation & PDF export',
    category: 'Career & Resume'
  },
  'project-builder': {
    title: 'AI Project Recommendation & Builder',
    subtitle: 'Production-ready project roadmaps, code sandbox & portfolio bullets',
    category: 'Career & Resume'
  },
  'job-matching': {
    title: 'Job Matching',
    subtitle: 'Benchmark profile against target role requirements',
    category: 'Career & Resume'
  },
  'company-hub': {
    title: 'Company Preparation Hub',
    subtitle: 'Target recruitment tracks, round breakdowns & practice',
    category: 'Practice & Interviews'
  },
  'practice-arena': {
    title: 'Practice Arena',
    subtitle: 'Interactive problem solving in Coding, SQL & Aptitude',
    category: 'Practice & Interviews'
  },
  'voice-interview': {
    title: 'Voice AI Interview & Tutor',
    subtitle: 'Spoken mock interviews with turn-by-turn evaluation',
    category: 'Practice & Interviews'
  },
  'interview-prep': {
    title: 'Question Bank',
    subtitle: 'Domain questions across DSA, DBMS, OS & HR',
    category: 'Practice & Interviews'
  },
  'preparation-plan': {
    title: '30-Day Preparation Plan',
    subtitle: 'Structured 4-week placement sprint roadmap',
    category: 'Strategy & Tracking'
  },
  'readiness-roadmap': {
    title: 'Readiness Roadmap',
    subtitle: '9-stage progressive placement milestones',
    category: 'Strategy & Tracking'
  },
  'learning-progress': {
    title: 'Learning Progress',
    subtitle: 'Daily tasks, category completion, and streaks',
    category: 'Strategy & Tracking'
  },
  'compare-opportunities': {
    title: 'Compare Opportunities',
    subtitle: 'Dual-offer side-by-side gap & effort analysis',
    category: 'Strategy & Tracking'
  },
  'ai-copilot': {
    title: 'Placement AI Copilot',
    subtitle: 'Contextual placement mentor and career advisor',
    category: 'Strategy & Tracking'
  },
  profile: {
    title: 'Profile & Settings',
    subtitle: 'Student target preferences and credentials',
    category: 'Account'
  }
};

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentPage,
  onOpenMobileNav,
  presets,
  onSelectPreset,
  onReset,
  targetCompany,
  targetRole,
  isDemoPreview,
  onOpenQuickSearch,
  onNavigate
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut, isDemoMode, setIsDemoMode } = useAuth();
  const pageMeta = PAGE_METAS[currentPage] || PAGE_METAS.dashboard;

  const showDemoBadge = isDemoMode || isDemoPreview;
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsPresetsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExitDemo = () => {
    setIsDemoMode(false);
    onReset();
  };

  return (
    <header
      id="top-navbar"
      className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[#E8EDF5] dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3 transition-colors duration-200"
    >
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Mobile Toggle & Breadcrumb Title */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            id="btn-open-mobile-nav"
            onClick={onOpenMobileNav}
            className="md:hidden p-2 rounded-xl border border-[#E8EDF5] dark:border-slate-700 bg-[#F5F7FB] dark:bg-slate-800 text-[#17233B] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#718096] hidden lg:inline tracking-wide uppercase">
                {pageMeta.category} /
              </span>
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-[#17233B] dark:text-white truncate">
                {pageMeta.title}
              </h1>
              {showDemoBadge && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                  <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>DEMO TRACK</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#718096] dark:text-slate-400 truncate hidden sm:block">
              {pageMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Center/Search: Quick Command & Navigation trigger */}
        {onOpenQuickSearch && (
          <button
            type="button"
            onClick={onOpenQuickSearch}
            className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#E8EDF5] dark:border-slate-800 bg-[#F5F7FB] dark:bg-slate-800/60 text-[#718096] hover:text-[#17233B] dark:hover:text-slate-200 hover:border-slate-300 transition-colors text-xs font-medium cursor-pointer"
            title="Search features & jump (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-[#4778F5]" />
            <span className="hidden md:inline font-medium">Quick Jump...</span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-white dark:bg-slate-700 border border-[#E8EDF5] dark:border-slate-600 text-[#718096] dark:text-slate-300 shadow-2xs">
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </button>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          
          {/* Target Role Pill (if configured) */}
          {targetCompany && (
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#EAF1FF] dark:bg-slate-800 text-[11px] text-[#4778F5] dark:text-blue-300 border border-[#4778F5]/20 dark:border-slate-700 font-semibold">
              <Building2 className="w-3.5 h-3.5 text-[#4778F5]" />
              <span className="font-bold text-[#17233B] dark:text-white truncate max-w-[120px]">
                {targetCompany}
              </span>
              {targetRole && (
                <>
                  <span className="text-[#4778F5]/50">·</span>
                  <span className="truncate max-w-[120px] text-[#718096] dark:text-slate-400">
                    {targetRole}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Exit Demo button if active */}
          {showDemoBadge && (
            <button
              type="button"
              onClick={handleExitDemo}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 transition-colors cursor-pointer"
              title="Return to clean student workspace"
            >
              Exit Demo
            </button>
          )}

          {/* Sample Tracks Dropdown (Restrained) */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsPresetsOpen(!isPresetsOpen)}
              className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:inline">Sample Tracks</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isPresetsOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  Pre-Configured Tracks
                </div>
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset);
                      setIsPresetsOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer transition-colors block"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {preset.title.split(' - ')[0]}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {preset.company} · {preset.role}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dark/Light Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 sm:px-2.5 sm:py-1 rounded-xl border border-[#E8EDF5] dark:border-slate-800 bg-white dark:bg-slate-800 text-[#718096] dark:text-slate-300 hover:bg-[#F5F7FB] dark:hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-2xs"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline text-[11px]">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#17233B]" />
                <span className="hidden sm:inline text-[11px]">Dark</span>
              </>
            )}
          </button>

          {/* Profile Shortcut */}
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="p-1.5 rounded-xl border border-[#E8EDF5] dark:border-slate-800 bg-white dark:bg-slate-800 text-[#718096] hover:text-[#4778F5] dark:text-slate-300 hover:bg-[#F5F7FB] dark:hover:bg-slate-700 transition-colors cursor-pointer shadow-2xs"
              title="View Profile"
            >
              <User className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
