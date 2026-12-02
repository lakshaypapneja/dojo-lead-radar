import type { LeadStatus, SignalStrength, TexasMetro, WorkMode } from '../../types/lead';

export function WorkModeBadge({ mode }: { mode?: WorkMode }) {
  const m: WorkMode = mode || 'In-Office';
  const styles: Record<WorkMode, string> = {
    'In-Office': 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
    Hybrid: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    Remote: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/25',
  };
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${styles[m]}`}>
      {m}
    </span>
  );
}

export function MetroBadge({ metro, subHub }: { metro?: TexasMetro; subHub?: string }) {
  const m = metro || 'Austin';
  const style =
    m === 'Austin'
      ? 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/25'
      : 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25';
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${style}`}>
      {m}{subHub && subHub !== m ? ` · ${subHub}` : ''}
    </span>
  );
}

export function SignalBadge({ signal, size = 'sm' }: { signal: SignalStrength; size?: 'xs' | 'sm' }) {
  const styles: Record<SignalStrength, string> = {
    High: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
    Medium: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
    Low: 'bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-500/25',
  };
  const dot: Record<SignalStrength, string> = {
    High: 'bg-emerald-500',
    Medium: 'bg-amber-500',
    Low: 'bg-zinc-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${styles[signal]} ${
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot[signal]}`} />
      {signal}
    </span>
  );
}

export const STATUS_OPTIONS: LeadStatus[] = [
  'New',
  'Contacted',
  'Replied',
  'Demo booked',
  'Not a fit',
];

export const STATUS_COLORS: Record<LeadStatus, string> = {
  New: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border-indigo-500/25',
  Contacted: 'bg-sky-500/12 text-sky-600 dark:text-sky-300 border-sky-500/25',
  Replied: 'bg-violet-500/12 text-violet-600 dark:text-violet-300 border-violet-500/25',
  'Demo booked': 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-500/25',
  'Not a fit': 'bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-500/25',
};

export function CompanyAvatar({
  initials,
  color,
  size = 'md',
}: {
  initials: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'sm' ? 'h-7 w-7 text-[11px]' : size === 'lg' ? 'h-11 w-11 text-sm' : 'h-8 w-8 text-xs';
  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
      }}
      className={`${dim} shrink-0 rounded-lg font-semibold text-white flex items-center justify-center shadow-sm ring-1 ring-white/15 select-none`}
    >
      {initials}
    </div>
  );
}
