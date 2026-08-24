import React from 'react';
import { Sparkles, GraduationCap, Briefcase, RefreshCw, Moon, Sun, HelpCircle, LayoutDashboard, MessageSquareCode } from 'lucide-react';
import { SampleProfilePreset } from '../types';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  onSelectPreset: (preset: SampleProfilePreset) => void;
  presets: SampleProfilePreset[];
  onReset: () => void;
  hasActiveResult: boolean;
  currentPage?: 'dashboard' | 'interview';
  onNavigate?: (page: 'dashboard' | 'interview') => void;
}

export const Header: React.FC<HeaderProps> = ({
  onSelectPreset,
  presets,
  onReset,
  hasActiveResult,
  currentPage = 'dashboard',
  onNavigate
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate?.('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-indigo-200 dark:shadow-none">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  AI College Placement Assistant
                </span>
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Placement Suite
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                Smart Resume-to-JD Matching & Placement Prep Engine
              </p>
            </div>
          </div>

          {/* Center Navigation: Dashboard & Interview Page Switcher */}
          {onNavigate && (
            <div className="hidden md:flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-x-1">
              <button
                type="button"
                id="nav-dashboard-tab"
                onClick={() => onNavigate('dashboard')}
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  currentPage === 'dashboard'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                id="nav-interview-tab"
                onClick={() => onNavigate('interview')}
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  currentPage === 'interview'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MessageSquareCode className="w-3.5 h-3.5 text-indigo-500" />
                <span>Interview Prep</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-800">
                  New
                </span>
              </button>
            </div>
          )}

          {/* Actions & Quick Presets & Theme Toggle */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Mobile Interview Button */}
            {onNavigate && (
              <button
                type="button"
                id="mobile-nav-interview-btn"
                onClick={() => onNavigate(currentPage === 'interview' ? 'dashboard' : 'interview')}
                className="md:hidden inline-flex items-center space-x-1 p-2 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/80 rounded-lg border border-indigo-200 dark:border-indigo-800"
              >
                <MessageSquareCode className="w-4 h-4" />
                <span>{currentPage === 'interview' ? 'Dashboard' : 'Interview'}</span>
              </button>
            )}

            {/* Theme Toggle Button */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              className="p-2 sm:px-2.5 sm:py-1.5 inline-flex items-center space-x-1.5 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 transition-colors shadow-2xs"
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 animate-in spin-in-180 duration-200" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600 animate-in spin-in-180 duration-200" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {/* Quick Demo Presets Dropdown */}
            <div className="relative group">
              <button
                id="header-demo-presets-btn"
                type="button"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-lg transition-colors border border-indigo-200 dark:border-indigo-800"
              >
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="hidden sm:inline">Try Demo Profiles</span>
                <span className="sm:hidden">Presets</span>
              </button>
              
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-2 hidden group-hover:block hover:block z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700/80">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                    Instant Demo Scenarios
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Load pre-filled student resume & job description
                  </p>
                </div>
                <div className="py-1 space-y-1">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      id={`preset-btn-${preset.id}`}
                      onClick={() => onSelectPreset(preset)}
                      className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 hover:text-indigo-900 dark:hover:text-indigo-300 transition-colors flex items-start space-x-2"
                    >
                      <Briefcase className="w-3.5 h-3.5 mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{preset.company}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{preset.role}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {hasActiveResult && (
              <button
                id="header-reset-btn"
                onClick={onReset}
                type="button"
                className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors border border-transparent dark:border-slate-700"
                title="Start a new analysis"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Analysis</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
