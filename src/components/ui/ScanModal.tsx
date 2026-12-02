import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Radar, Terminal, X, Copy } from 'lucide-react';

interface ScanModalProps {
  open: boolean;
  onClose: () => void;
  isLiveMode: boolean;
  totalLeads: number;
  totalRoles: number;
  onCompleteSampleScan: () => void;
  onCopyCommand: (cmd: string) => void;
}

const STEPS = [
  { label: 'Searching LinkedIn sales postings (US & Europe)', detail: 'SDR, BDR, Account Executive, Sales Enablement (last 30d)' },
  { label: 'Grouping postings by company & deduplicating', detail: 'Normalizing domains, regions, and hiring velocity' },
  { label: 'Scoring buying intent & ramp urgency', detail: '40 pts roles · 20 pts freshness · 20 pts size · 20 pts B2B tech' },
  { label: 'Drafting personalized openers & 3-step sequences', detail: 'Mapping CRO, VP Sales & Head of Sales Enablement links' },
];

export function ScanModal({
  open,
  onClose,
  isLiveMode,
  totalLeads,
  totalRoles,
  onCompleteSampleScan,
  onCopyCommand,
}: ScanModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open || isLiveMode) return;
    setStepIdx(0);
    setDone(false);

    const timers = [
      setTimeout(() => setStepIdx(1), 650),
      setTimeout(() => setStepIdx(2), 1350),
      setTimeout(() => setStepIdx(3), 2050),
      setTimeout(() => {
        setStepIdx(4);
        setDone(true);
        onCompleteSampleScan();
      }, 2750),
    ];

    return () => timers.forEach(clearTimeout);
  }, [open, isLiveMode, onCompleteSampleScan]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                  <Radar className={`h-5 w-5 ${!done && !isLiveMode ? 'animate-spin' : ''}`} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {isLiveMode ? 'Run Live Apify Scan' : 'Running Signal Radar Scan'}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {isLiveMode
                      ? 'Live scraping runs locally via CLI to protect your APIFY_TOKEN'
                      : 'Simulating end-to-end signal pipeline on sample dataset'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isLiveMode ? (
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  To keep your Apify token out of the browser and enforce strict spend caps, run the
                  fetcher from your terminal. Start with a zero-cost dry run first:
                </p>
                <div className="space-y-2">
                  {[
                    { label: '1. Preview cost ($0.00)', cmd: 'npm run fetch -- --dry-run' },
                    { label: '2. Tiny 10-result test (~$0.01)', cmd: 'npm run fetch -- --test' },
                    { label: '3. Full US + EU scrape (~$0.40)', cmd: 'npm run fetch' },
                  ].map((item) => (
                    <div
                      key={item.cmd}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-[11px] text-zinc-500">{item.label}</div>
                        <code className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                          <Terminal className="h-3.5 w-3.5" />
                          {item.cmd}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCopyCommand(item.cmd)}
                        className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                  >
                    Got it
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  {STEPS.map((s, idx) => {
                    const isComplete = stepIdx > idx;
                    const isCurrent = stepIdx === idx;
                    return (
                      <div
                        key={s.label}
                        className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                          isComplete
                            ? 'border-emerald-500/25 bg-emerald-500/5'
                            : isCurrent
                              ? 'border-indigo-500/35 bg-indigo-500/8'
                              : 'border-zinc-200/70 dark:border-zinc-800/70 opacity-50'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isComplete ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : isCurrent ? (
                            <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                          ) : (
                            <div className="h-4 w-4 rounded-full border border-zinc-400/50" />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {s.label}
                          </div>
                          <div className="text-xs text-zinc-500">{s.detail}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {done && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3"
                  >
                    <div className="text-xs text-emerald-700 dark:text-emerald-300">
                      Scan complete: <strong>{totalLeads} companies</strong> scored across{' '}
                      <strong>{totalRoles} open sales roles</strong>.
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                    >
                      View leads
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
