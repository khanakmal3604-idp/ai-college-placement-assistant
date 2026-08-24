import React from 'react';
import { Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onLoadQuickDemo: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onLoadQuickDemo }) => {
  return (
    <section id="hero-section" className="relative pt-6 pb-8 md:pt-10 md:pb-12 border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-b from-indigo-50/50 via-white to-slate-50 dark:from-slate-900/80 dark:via-slate-950 dark:to-slate-950 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top badge */}
        <div className="flex justify-center mb-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Campus Placement Acceleration Engine</span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <span className="text-indigo-900 dark:text-indigo-200 font-semibold">Phase 3 Frontend Prototype</span>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            AI College Placement Assistant
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Analyze your resume against real target job descriptions, pinpoint critical skill gaps, 
            receive actionable ATS enhancements, and follow a personalized 4-week preparation plan.
          </p>
        </div>

        {/* 4-Step Process Bar */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
          <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-xs shrink-0">
              1
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">Upload Resume</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">PDF format accepted</p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-xs shrink-0">
              2
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">Target Role</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Company & position</p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-xs shrink-0">
              3
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">Job Description</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Paste requirements</p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-xs shrink-0">
              4
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">Match & Roadmap</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Scores & prep plan</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
