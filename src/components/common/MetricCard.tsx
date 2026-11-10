import React from 'react';
import { CircularProgress } from './CircularProgress';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  progress?: number; // 0-100
  color?: 'blue' | 'emerald' | 'amber' | 'purple' | 'indigo' | 'rose';
  variant?: 'standard' | 'circular';
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  trend,
  progress,
  color = 'blue',
  variant = 'standard',
  onClick
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-[#EAF1FF] dark:bg-blue-950/40 text-[#4778F5] dark:text-blue-400',
      bar: 'bg-[#4778F5] dark:bg-blue-500',
      circle: '#4778F5'
    },
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
      bar: 'bg-emerald-500 dark:bg-emerald-400',
      circle: '#10B981'
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400',
      bar: 'bg-amber-500 dark:bg-amber-400',
      circle: '#F59E0B'
    },
    purple: {
      bg: 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
      bar: 'bg-purple-600 dark:bg-purple-400',
      circle: '#8B5CF6'
    },
    indigo: {
      bg: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400',
      bar: 'bg-indigo-600 dark:bg-indigo-400',
      circle: '#6366F1'
    },
    rose: {
      bg: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
      bar: 'bg-rose-500 dark:bg-rose-400',
      circle: '#F43F5E'
    }
  };

  const style = colorMap[color] || colorMap.blue;

  if (variant === 'circular' && typeof progress === 'number') {
    return (
      <div
        onClick={onClick}
        className={`p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm transition-all duration-200 flex items-center justify-between gap-4 ${
          onClick ? 'cursor-pointer hover:border-[#4778F5]/40 hover:shadow-md' : ''
        }`}
      >
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: style.circle }} />
            <p className="text-[11px] font-bold text-[#718096] dark:text-slate-400 uppercase tracking-wider truncate">
              {label}
            </p>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#17233B] dark:text-white tracking-tight">
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-[#718096] dark:text-slate-400 truncate">
              {subtext}
            </p>
          )}
          {trend && (
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <span>{trend.value}</span>
            </div>
          )}
        </div>

        <div className="shrink-0">
          <CircularProgress
            percentage={progress}
            size={74}
            strokeWidth={7}
            color={style.circle}
            trackColor="#E8EDF5"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:border-[#4778F5]/40 hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-[#718096] dark:text-slate-400 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#17233B] dark:text-white tracking-tight">
            {value}
          </p>
        </div>

        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${style.bg} shadow-xs`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(subtext || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={`font-bold ${
                trend.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#718096] dark:text-slate-400'
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtext && (
            <span className="text-[#718096] dark:text-slate-400 truncate text-[11px]">
              {subtext}
            </span>
          )}
        </div>
      )}

      {typeof progress === 'number' && (
        <div className="mt-3.5">
          <div className="w-full h-1.5 rounded-full bg-[#F5F7FB] dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
