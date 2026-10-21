import React from 'react';
import { GraduationCap, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer id="app-footer" className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 text-xs text-slate-500 dark:text-slate-400 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-xs">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200">
                PlaceMentor AI PRO
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                College Placement Assistant & Recruitment Readiness Suite
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>AI scores represent semantic relevance for preparation guidance.</span>
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center md:text-right">
            Designed for Student Placement Drives & Campus Recruitment Preparation
          </p>

        </div>
      </div>
    </footer>
  );
};
