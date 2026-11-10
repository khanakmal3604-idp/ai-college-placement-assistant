import React from 'react';

interface PageHeaderProps {
  category?: string;
  title: string;
  subtitle: string;
  badge?: {
    label: string;
    variant?: 'blue' | 'emerald' | 'amber' | 'purple' | 'rose';
  };
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  category,
  title,
  subtitle,
  badge,
  actions,
  children
}) => {
  const badgeColors = {
    blue: 'bg-[#EAF1FF] dark:bg-blue-950/70 text-[#4778F5] dark:text-blue-300 border-[#4778F5]/20 dark:border-blue-800',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    amber: 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    purple: 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    rose: 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
  };

  const badgeClass = badge?.variant ? badgeColors[badge.variant] : badgeColors.blue;

  return (
    <div className="relative overflow-hidden bg-[#FFFFFF] dark:bg-slate-900 rounded-3xl border border-[#E8EDF5] dark:border-slate-800 p-6 sm:p-7 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          {category && (
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#4778F5] dark:text-blue-400">
              <span>{category}</span>
              {badge && (
                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${badgeClass}`}>
                  {badge.label}
                </span>
              )}
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#17233B] dark:text-white leading-tight">
            {title}
          </h1>

          <p className="text-xs sm:text-sm text-[#718096] dark:text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {actions && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {actions}
          </div>
        )}
      </div>

      {children && (
        <div className="mt-5 pt-5 border-t border-[#E8EDF5] dark:border-slate-800/80">
          {children}
        </div>
      )}
    </div>
  );
};
