import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ScoreBreakdown, SignalStrength } from '../../types/lead';

interface ScoreRingProps {
  score: number;
  signal: SignalStrength;
  breakdown?: ScoreBreakdown;
  size?: number;
  interactive?: boolean;
}

export function ScoreRing({
  score,
  signal,
  breakdown,
  size = 40,
  interactive = true,
}: ScoreRingProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const strokeWidth = size >= 44 ? 4 : 3.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  const strokeColor =
    signal === 'High' ? '#10b981' : signal === 'Medium' ? '#f59e0b' : '#71717a';

  return (
    <div ref={ref} className="relative inline-flex items-center justify-center">
      <button
        type="button"
        onClick={(e) => {
          if (!interactive || !breakdown) return;
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        title={interactive && breakdown ? 'Click to view score breakdown' : `Score: ${score}/100`}
        className={`relative inline-flex items-center justify-center rounded-full ${
          interactive && breakdown ? 'cursor-pointer hover:scale-105 transition-transform' : 'cursor-default'
        }`}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-zinc-200 dark:text-zinc-800"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          />
        </svg>
        <span className="absolute text-[11px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
          {score}
        </span>
      </button>

      <AnimatePresence>
        {open && breakdown && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute left-1/2 top-full z-50 mt-2 w-60 -translate-x-1/2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-xl"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Signal Score Breakdown
              </span>
              <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {score}/100
              </span>
            </div>
            <ScoreBreakdownBars breakdown={breakdown} compact />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ScoreBreakdownBars({
  breakdown,
  compact = false,
}: {
  breakdown: ScoreBreakdown;
  compact?: boolean;
}) {
  const isTexasModel = typeof breakdown.bullpen === 'number' || typeof breakdown.icp === 'number';
  const items = isTexasModel
    ? [
        { label: 'SDR / BDR Volume', val: breakdown.roles, max: 35, color: 'bg-indigo-500' },
        { label: 'In-Office Bullpen', val: breakdown.bullpen ?? 0, max: 20, color: 'bg-cyan-500' },
        { label: 'Freshness (≤14d)', val: breakdown.freshness, max: 20, color: 'bg-emerald-500' },
        { label: 'SaaS / Cyber ICP', val: breakdown.icp ?? 0, max: 25, color: 'bg-violet-500' },
      ]
    : [
        { label: 'Open Sales Roles', val: breakdown.roles, max: 40, color: 'bg-indigo-500' },
        { label: 'Freshness (≤14d)', val: breakdown.freshness, max: 20, color: 'bg-emerald-500' },
        { label: 'Company Size (50-1k)', val: breakdown.size ?? 0, max: 20, color: 'bg-sky-500' },
        { label: 'B2B Tech Industry', val: breakdown.industry ?? 0, max: 20, color: 'bg-violet-500' },
      ];

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-zinc-600 dark:text-zinc-400">{item.label}</span>
            <span className="font-mono font-medium text-zinc-900 dark:text-zinc-200">
              {item.val}/{item.max}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.val / item.max) * 100}%` }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className={`h-full rounded-full ${item.color}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
