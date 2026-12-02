import { DollarSign, Presentation, Database, KeyRound, RotateCcw, Shield } from 'lucide-react';
import type { AppSettings } from '../types/lead';

interface SettingsPageProps {
  settings: AppSettings;
  hasLiveData: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetLocalChanges: () => void;
}

export function SettingsPage({
  settings,
  hasLiveData,
  onUpdateSettings,
  onResetLocalChanges,
}: SettingsPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Settings</h1>
        <p className="text-xs text-zinc-500">
          Preferences are persisted automatically in localStorage.
        </p>
      </div>

      {/* Pipeline & Deal Size */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <DollarSign className="h-4 w-4 text-indigo-500" />
          Pipeline Valuation
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              Assumed Deal Size (ACV in USD)
            </div>
            <div className="text-xs text-zinc-500">
              Used to compute estimated pipeline value on Overview and Pipeline columns.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">$</span>
            <input
              type="number"
              min={1000}
              step={1000}
              value={settings.assumedDealSize}
              onChange={(e) =>
                onUpdateSettings({ assumedDealSize: Math.max(1000, Number(e.target.value) || 25000) })
              }
              className="w-28 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Presentation / Demo Mode */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Presentation className="h-4 w-4 text-indigo-500" />
          Presentation & Demo Mode
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              Demo Mode
            </div>
            <div className="text-xs text-zinc-500">
              Hides Apify cost/token sections and switches header labels to a clean interview presentation view.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ demoMode: !settings.demoMode })}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              settings.demoMode ? 'bg-indigo-600' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                settings.demoMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Data Source & Cost Guardrails (hidden in Demo Mode) */}
      {!settings.demoMode && (
        <>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Database className="h-4 w-4 text-indigo-500" />
              Data Source & Apify Budget Guardrails
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  Active Dataset Mode
                </div>
                <div className="text-xs text-zinc-500">
                  {hasLiveData
                    ? 'Live scraped /data/leads.json detected! You can switch freely between Sample and Live.'
                    : 'Using 60 realistic sample leads. Run `npm run fetch` to generate live Apify leads.'}
                </div>
              </div>
              <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ dataMode: 'sample' })}
                  className={`rounded-md px-3 py-1 font-medium ${
                    settings.dataMode === 'sample'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : 'text-zinc-500'
                  }`}
                >
                  Sample (60)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ dataMode: 'live' })}
                  className={`rounded-md px-3 py-1 font-medium ${
                    settings.dataMode === 'live'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-zinc-500'
                  }`}
                >
                  Live {hasLiveData ? '●' : '(not fetched)'}
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 p-3.5 text-xs space-y-1 text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-200">
                <Shield className="h-3.5 w-3.5 text-emerald-500" />
                Apify Actor: <code className="text-indigo-500">valig/linkedin-jobs-scraper</code>
              </div>
              <div>Pricing: $0.40 / 1,000 results (2,500 results per $1) · Est. 450-job run: ~$0.19 USD</div>
              <div>Hard spend cap enforced in CLI: maxTotalChargeUsd=$1.45 (keeps $4.50+ of $5 free credit in reserve)</div>
            </div>
          </div>

          {/* Optional LLM Key */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <KeyRound className="h-4 w-4 text-indigo-500" />
              Optional Browser LLM Key (for &ldquo;Generate opener&rdquo;)
            </div>
            <p className="text-xs text-zinc-500">
              Leave blank to use free deterministic opener variations. Stored only in your browser&apos;s localStorage.
            </p>
            <input
              type="password"
              value={settings.llmApiKey}
              onChange={(e) => onUpdateSettings({ llmApiKey: e.target.value })}
              placeholder="sk-... (optional OpenAI-compatible key)"
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </>
      )}

      {/* Reset Local Overrides */}
      <div className="flex items-center justify-between rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
        <div>
          <div className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            Reset local statuses & notes
          </div>
          <div className="text-xs text-zinc-500">
            Restores all lead statuses, notes, and generated openers back to dataset defaults.
          </div>
        </div>
        <button
          type="button"
          onClick={onResetLocalChanges}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset edits
        </button>
      </div>
    </div>
  );
}
