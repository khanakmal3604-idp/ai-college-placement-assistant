import React from 'react';
import {
  Compass,
  ArrowRight,
  Target,
  MessageSquareCode,
  AlertCircle
} from 'lucide-react';
import { AiPreparationPlanSection } from '../AiPreparationPlan';
import {
  AiPreparationPlan,
  NavigationPage,
  SampleProfilePreset
} from '../../types';

interface PreparationPlanPageProps {
  plan: AiPreparationPlan | null;
  targetCompany: string;
  targetRole: string;
  onNavigate: (page: NavigationPage) => void;
  onSelectPreset: (preset: SampleProfilePreset) => void;
  presets: SampleProfilePreset[];
}

export const PreparationPlanPage: React.FC<PreparationPlanPageProps> = ({
  plan,
  targetCompany,
  targetRole,
  onNavigate,
  onSelectPreset,
  presets
}) => {
  return (
    <div id="preparation-plan-page" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              30-Day Preparation Plan
            </h2>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Personalized Roadmap
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Sprint roadmap, weekly milestones, and bridge projects tailored to {targetCompany || 'your target employer'}.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => onNavigate('interview-prep')}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            <MessageSquareCode className="w-3.5 h-3.5" />
            <span>Practice Interview Questions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Target Role Context Pill */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Sprint Target: {targetCompany || 'Target Employer'}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {targetRole || 'Software Development Engineer'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Structured 4-week milestones with task checklists and skill-bridging focus
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('job-matching')}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
        >
          <Target className="w-3.5 h-3.5" />
          <span>Adjust Target Job</span>
        </button>
      </div>

      {/* Render Plan or Fallback */}
      {plan ? (
        <AiPreparationPlanSection plan={plan} />
      ) : (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              No Active Job Match Plan Found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Run a Job Matching analysis or select one of our pre-configured sample tracks to generate a tailored 30-day preparation sprint.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
            >
              Configure Target Job & Generate Plan
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset(presets[0])}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Explore SDE Demo Track
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
