import {
  LayoutDashboard,
  Users,
  Kanban,
  Globe,
  BookOpen,
  Settings,
  Radar,
  Sparkles,
} from 'lucide-react';
import type { PageId } from '../../types/lead';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  highSignalCount: number;
  demoBookedCount: number;
  demoMode: boolean;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'pipeline', label: 'Pipeline', icon: Kanban },
  { id: 'map', label: 'Map', icon: Globe },
  { id: 'playbook', label: 'Playbook', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activePage,
  onNavigate,
  highSignalCount,
  demoBookedCount,
  demoMode,
}: SidebarProps) {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-950/90 px-3 py-4">
      {/* Brand */}
      <button
        type="button"
        onClick={() => onNavigate('overview')}
        className="mb-6 flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-sm shadow-indigo-500/25">
          <Radar className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dojo Lead Radar
          </div>
          <div className="text-[11px] text-zinc-500">for Letsdojo GTM</div>
        </div>
      </button>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                active
                  ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 shadow-2xs ring-1 ring-indigo-500/20'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.id === 'leads' && (
                <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {highSignalCount}
                </span>
              )}
              {item.id === 'pipeline' && demoBookedCount > 0 && (
                <span className="rounded-md bg-indigo-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {demoBookedCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom card */}
      <div className="mt-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          {demoMode ? 'Presentation Mode' : 'Keyboard Power'}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
          {demoMode
            ? 'Cost & token panels are hidden for a clean live demo.'
            : 'Press ⌘K to jump anywhere, / to search, J/K to move rows.'}
        </p>
      </div>
    </aside>
  );
}
