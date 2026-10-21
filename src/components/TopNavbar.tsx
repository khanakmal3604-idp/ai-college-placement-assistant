import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Sparkles,
  Moon,
  Sun,
  RotateCcw,
  Building2,
  Briefcase,
  ChevronDown,
  LogOut,
  AlertTriangle,
  X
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
}

const PAGE_TITLES: Record<NavigationPage, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Placement Overview',
    subtitle: 'Candidate placement status, semantic alignment, and preparation roadmap'
  },
  'resume-analysis': {
    title: 'Resume Analysis',
    subtitle: 'Structured candidate profile extraction and verified skills taxonomy'
  },
  'resume-builder': {
    title: 'AI Resume Builder',
    subtitle: 'Create, enhance, and tailor ATS-optimized resumes with live preview and PDF export'
  },
  'job-matching': {
    title: 'Job Matching',
    subtitle: 'Role requirement alignment, skill gap evaluation, and readability audit'
  },
  'preparation-plan': {
    title: 'Preparation Plan',
    subtitle: 'Milestone roadmap, gap-bridging projects, and daily focus areas'
  },
  'interview-prep': {
    title: 'Interview Practice',
    subtitle: 'Technical and behavioral mock questions tailored to your target profile'
  },
  'voice-interview': {
    title: 'Voice Interview Simulator',
    subtitle: 'Real-time spoken mock interview simulation with speech recognition, question audio, and deep AI evaluation'
  },
  'practice-arena': {
    title: 'Coding & Aptitude Practice Arena',
    subtitle: 'Interactive problem solving in Quantitative Aptitude, Logical Reasoning, Python, Java, C, and SQL'
  },
  'readiness-roadmap': {
    title: 'Readiness Roadmap',
    subtitle: 'Personalized 9-stage progression timeline and milestone checklist'
  },
  'compare-opportunities': {
    title: 'Compare Opportunities',
    subtitle: 'Dual opportunity side-by-side gap analysis, eligibility check, and preparation effort'
  },
  'learning-progress': {
    title: 'Learning Progress',
    subtitle: 'Evidence-based daily task tracking, weekly preparation rhythm, and category progress'
  },
  'ai-copilot': {
    title: 'Placement AI Copilot',
    subtitle: 'Context-aware career advice, skill gap breakdown, interview coaching, and opportunity analysis'
  },
  profile: {
    title: 'My Profile',
    subtitle: 'Verified credentials, placement target settings, and account details'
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
  isDemoPreview
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut, isDemoMode, setIsDemoMode } = useAuth();
  const pageMeta = PAGE_TITLES[currentPage] || PAGE_TITLES.dashboard;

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
      className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3 transition-colors duration-200"
    >
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Mobile Menu Toggle & Title */}
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
          <button
            type="button"
            id="btn-open-mobile-nav"
            onClick={onOpenMobileNav}
            className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center space-x-2.5">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {pageMeta.title}
              </h1>
              {showDemoBadge && (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                  <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>DEMO TRACK</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
              {pageMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
          
          {/* Exit Demo button if active */}
          {showDemoBadge && (
            <button
              type="button"
              id="top-exit-demo-btn"
              onClick={handleExitDemo}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 bg-amber-100/90 dark:bg-amber-900/60 hover:bg-amber-200 dark:hover:bg-amber-800/80 rounded-xl transition-colors border border-amber-300 dark:border-amber-700 cursor-pointer"
              title="Clear sample track and return to clean profile"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit Demo Track</span>
              <span className="sm:hidden">Exit</span>
            </button>
          )}

          {/* Target Role Tag (Desktop) */}
          {targetCompany && (
            <div className="hidden xl:flex items-center space-x-2 text-xs bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">{targetCompany}</span>
              {targetRole && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-medium text-slate-600 dark:text-slate-400 truncate max-w-[130px]">{targetRole}</span>
                </>
              )}
            </div>
          )}

          {/* Sample Tracks Dropdown (Opt-in) */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              id="top-demo-presets-btn"
              onClick={() => setIsPresetsOpen(!isPresetsOpen)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-100 dark:hover:bg-blue-900/80 rounded-xl transition-colors border border-blue-200 dark:border-blue-800 shadow-2xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:inline">Sample Profiles</span>
              <span className="sm:hidden">Samples</span>
              <ChevronDown className={`w-3 h-3 text-blue-500 transition-transform ${isPresetsOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isPresetsOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700/80">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Sample Candidate Tracks
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Explore features with benchmark profiles (Opt-in)
                  </p>
                </div>

                <div className="py-1 space-y-1">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setIsDemoMode(true);
                        onSelectPreset(preset);
                        setIsPresetsOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors flex items-center justify-between group cursor-pointer"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {preset.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {preset.company} • {preset.role.split('(')[0]}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                        {preset.result.overallScore}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            id="top-theme-toggle-btn"
            type="button"
            onClick={toggleTheme}
            className="p-2 sm:px-2.5 sm:py-1.5 inline-flex items-center space-x-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shadow-2xs cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Reset session button */}
          <button
            id="top-reset-btn"
            type="button"
            onClick={onReset}
            className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
            title="Reset active form and clear results"
            aria-label="Reset active session"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* User Sign Out */}
          {user && (
            <button
              id="top-signout-btn"
              type="button"
              onClick={signOut}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors border border-rose-200 dark:border-rose-900/60 cursor-pointer"
              title={`Sign out (${user.email})`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
};
