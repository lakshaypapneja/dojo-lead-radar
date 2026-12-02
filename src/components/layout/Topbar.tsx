import { Search, Sun, Moon, Radar, Database, Radio } from 'lucide-react';

interface TopbarProps {
  onOpenCommandPalette: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  dataMode: 'sample' | 'live';
  hasLiveData: boolean;
  onToggleDataMode: () => void;
  onRunScan: () => void;
  demoMode: boolean;
}

export function Topbar({
  onOpenCommandPalette,
  theme,
  onToggleTheme,
  dataMode,
  hasLiveData,
  onToggleDataMode,
  onRunScan,
  demoMode,
}: TopbarProps) {
  const isLive = dataMode === 'live' && hasLiveData;

  return (
    <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800/90 bg-white/85 dark:bg-zinc-950/85 px-6 backdrop-blur-md">
      {/* Global Search Trigger */}
      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="flex w-full max-w-md items-center justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 px-3.5 py-2 text-xs text-zinc-500 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-700 dark:hover:text-zinc-300"
      >
        <span className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5" />
          Search companies, industries, or jump to page...
        </span>
        <kbd className="rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
          ⌘K
        </kbd>
      </button>

      {/* Right actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Data badge & toggle */}
        <button
          type="button"
          onClick={onToggleDataMode}
          title={
            hasLiveData
              ? 'Switch between Sample data and Live Apify data'
              : 'Currently using sample data. Click to see how to load live Apify data.'
          }
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            isLive
              ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/18'
          }`}
        >
          {isLive ? (
            <>
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Live data
            </>
          ) : (
            <>
              <Database className="h-3.5 w-3.5" />
              {demoMode ? 'Demo dataset' : 'Sample data'}
            </>
          )}
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Run scan button */}
        <button
          type="button"
          onClick={onRunScan}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:bg-indigo-500 active:scale-[0.98]"
        >
          <Radar className="h-3.5 w-3.5" />
          Run scan
        </button>
      </div>
    </header>
  );
}
