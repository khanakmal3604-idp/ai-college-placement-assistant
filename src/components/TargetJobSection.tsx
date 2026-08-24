import React from 'react';
import { Building2, Briefcase } from 'lucide-react';

interface TargetJobSectionProps {
  company: string;
  role: string;
  onCompanyChange: (val: string) => void;
  onRoleChange: (val: string) => void;
  companyError?: string | null;
  roleError?: string | null;
}

const POPULAR_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Deloitte',
  'TCS',
  'Infosys',
  'Cisco',
  'Adobe',
  'Goldman Sachs'
];

const POPULAR_ROLES = [
  'Software Development Engineer',
  'Data Analyst',
  'Frontend Developer',
  'Cloud / DevOps Engineer',
  'Full Stack Engineer',
  'Business Analyst'
];

export const TargetJobSection: React.FC<TargetJobSectionProps> = ({
  company,
  role,
  onCompanyChange,
  onRoleChange,
  companyError,
  roleError
}) => {
  return (
    <div id="target-job-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-colors duration-200">
      
      {/* Header */}
      <div className="flex items-center space-x-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
          2
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Target Job & Company
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Specify the company and specific role you are aiming for in placement drives
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Company Input */}
        <div>
          <label htmlFor="target-company-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Target Company <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional context)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Building2 className="w-4 h-4" />
            </div>
            <input
              id="target-company-input"
              type="text"
              value={company}
              onChange={(e) => onCompanyChange(e.target.value)}
              placeholder="e.g. Google, Amazon, Deloitte, TCS"
              className={`w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 transition-all ${
                companyError
                  ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-200 dark:focus:ring-rose-900/40'
                  : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-indigo-100 dark:focus:ring-indigo-900/40'
              }`}
            />
          </div>

          {/* Quick chips */}
          <div className="mt-2 flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 mr-1">Suggested:</span>
            {POPULAR_COMPANIES.slice(0, 5).map((comp) => (
              <button
                key={comp}
                type="button"
                id={`chip-company-${comp.toLowerCase()}`}
                onClick={() => onCompanyChange(comp)}
                className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors ${
                  company.toLowerCase() === comp.toLowerCase()
                    ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>
        </div>

        {/* Job Role Input */}
        <div>
          <label htmlFor="target-role-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Target Job Role <span className="text-slate-400 dark:text-slate-500 font-normal">(e.g. SDE, Analyst)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Briefcase className="w-4 h-4" />
            </div>
            <input
              id="target-role-input"
              type="text"
              value={role}
              onChange={(e) => onRoleChange(e.target.value)}
              placeholder="e.g. Software Development Engineer (SDE)"
              className={`w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 transition-all ${
                roleError
                  ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-200 dark:focus:ring-rose-900/40'
                  : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-indigo-100 dark:focus:ring-indigo-900/40'
              }`}
            />
          </div>

          {/* Quick chips */}
          <div className="mt-2 flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 mr-1">Suggested:</span>
            {POPULAR_ROLES.slice(0, 3).map((r) => (
              <button
                key={r}
                type="button"
                id={`chip-role-${r.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => onRoleChange(r)}
                className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors ${
                  role.toLowerCase() === r.toLowerCase()
                    ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                }`}
              >
                {r.split(' ')[0]} {r.split(' ')[1] || ''}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
