import React, { useState } from 'react';

interface WeeklyDataPoint {
  day: string;
  thisWeek: number; // 0 - 100
  lastWeek: number; // 0 - 100
}

interface WeeklyActivityChartProps {
  data?: WeeklyDataPoint[];
  currentProgress?: number;
}

const DEFAULT_WEEKLY_DATA: WeeklyDataPoint[] = [
  { day: 'Mon', thisWeek: 45, lastWeek: 35 },
  { day: 'Tue', thisWeek: 60, lastWeek: 40 },
  { day: 'Wed', thisWeek: 55, lastWeek: 50 },
  { day: 'Thu', thisWeek: 72, lastWeek: 65 },
  { day: 'Fri', thisWeek: 85, lastWeek: 58 },
  { day: 'Sat', thisWeek: 80, lastWeek: 70 },
  { day: 'Sun', thisWeek: 90, lastWeek: 75 }
];

export const WeeklyActivityChart: React.FC<WeeklyActivityChartProps> = ({
  data = DEFAULT_WEEKLY_DATA,
  currentProgress = 85
}) => {
  const [activeLegend, setActiveLegend] = useState<'both' | 'thisWeek' | 'lastWeek'>('both');

  const width = 460;
  const height = 180;
  const padLeft = 32;
  const padRight = 20;
  const padTop = 30;
  const padBottom = 28;

  const chartWidth = width - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;

  const stepX = chartWidth / (data.length - 1);

  // Helper to convert data values to Y coordinate (0 = bottom, 100 = top)
  const getY = (val: number) => {
    const clamped = Math.min(100, Math.max(0, val));
    return padTop + chartHeight - (clamped / 100) * chartHeight;
  };

  // Build SVG path for a dataset
  const buildSmoothPath = (key: 'thisWeek' | 'lastWeek') => {
    const points = data.map((d, i) => ({
      x: padLeft + i * stepX,
      y: getY(d[key])
    }));

    if (points.length === 0) return '';

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;

      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  };

  const pathThisWeek = buildSmoothPath('thisWeek');
  const pathLastWeek = buildSmoothPath('lastWeek');

  // Build area fill path for thisWeek
  const areaPoints = data.map((d, i) => ({
    x: padLeft + i * stepX,
    y: getY(d.thisWeek)
  }));
  const areaPath = `${pathThisWeek} L ${areaPoints[areaPoints.length - 1].x} ${padTop + chartHeight} L ${areaPoints[0].x} ${padTop + chartHeight} Z`;

  // Highlight point (Friday / highest)
  const peakIndex = 4; // Friday
  const peakX = padLeft + peakIndex * stepX;
  const peakY = getY(data[peakIndex].thisWeek);

  return (
    <div className="p-5 rounded-3xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm flex flex-col justify-between">
      {/* Header with Title and Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
        <div>
          <h3 className="text-sm font-bold text-[#17233B] dark:text-white">
            Your Preparation Progress
          </h3>
          <p className="text-[11px] text-[#718096] dark:text-slate-400">
            Weekly question attempts and readiness momentum
          </p>
        </div>

        {/* Legend buttons */}
        <div className="flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveLegend(activeLegend === 'thisWeek' ? 'both' : 'thisWeek')}
            className="flex items-center gap-1.5 cursor-pointer text-[#4778F5]"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#4778F5]" />
            <span>This Week</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveLegend(activeLegend === 'lastWeek' ? 'both' : 'lastWeek')}
            className="flex items-center gap-1.5 cursor-pointer text-[#718096]"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
            <span>Last Week</span>
          </button>
        </div>
      </div>

      {/* SVG Chart area */}
      <div className="w-full relative mt-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4778F5" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#4778F5" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid horizontal lines */}
          {[100, 75, 50, 25, 0].map((val) => {
            const y = getY(val);
            return (
              <g key={val}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#94A3B8"
                  className="font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Last Week Line */}
          {(activeLegend === 'both' || activeLegend === 'lastWeek') && (
            <path
              d={pathLastWeek}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}

          {/* Area Fill for thisWeek */}
          {(activeLegend === 'both' || activeLegend === 'thisWeek') && (
            <path d={areaPath} fill="url(#chartGradient)" />
          )}

          {/* This Week Line */}
          {(activeLegend === 'both' || activeLegend === 'thisWeek') && (
            <path
              d={pathThisWeek}
              fill="none"
              stroke="#4778F5"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}

          {/* Peak Value Badge (like the 85% in reference) */}
          {(activeLegend === 'both' || activeLegend === 'thisWeek') && (
            <g>
              <circle cx={peakX} cy={peakY} r="5" fill="#4778F5" stroke="white" strokeWidth="2" />
              <rect
                x={peakX - 18}
                y={peakY - 26}
                width="36"
                height="18"
                rx="9"
                fill="#4778F5"
              />
              <text
                x={peakX}
                y={peakY - 14}
                textAnchor="middle"
                fontSize="9"
                fontWeight="bold"
                fill="white"
                className="font-sans"
              >
                {data[peakIndex].thisWeek}%
              </text>
            </g>
          )}

          {/* X Axis Day Labels */}
          {data.map((d, i) => {
            const x = padLeft + i * stepX;
            return (
              <text
                key={d.day}
                x={x}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fontWeight="500"
                fill="#718096"
                className="font-sans"
              >
                {d.day}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
