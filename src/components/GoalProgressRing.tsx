import React from 'react';

interface GoalProgressRingProps {
  solved: number;
  goal: number;
  size?: number;
}

export const GoalProgressRing: React.FC<GoalProgressRingProps> = ({
  solved,
  goal,
  size = 84,
}) => {
  const isCompact = size <= 60;
  const strokeWidth = isCompact ? 6 : 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, goal > 0 ? solved / goal : 0));
  const dashOffset = circumference * (1 - ratio);
  const completed = solved >= goal;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Daily goal progress: ${solved} of ${goal} problems`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="pastelRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-teal-100 dark:stroke-slate-700"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          stroke={completed ? '#10B981' : 'url(#pastelRingGrad)'}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-300 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span
          className={`font-mono-num font-bold text-slate-900 dark:text-slate-100 ${
            isCompact ? 'text-xs' : 'text-lg'
          }`}
        >
          {solved}
          <span
            className={`font-medium text-slate-400 dark:text-slate-400 ${
              isCompact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            /{goal}
          </span>
        </span>
      </div>
    </div>
  );
};
