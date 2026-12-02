import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Users,
  Kanban,
  Globe,
  BookOpen,
  Settings,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import type { Lead, PageId } from '../../types/lead';
import { CompanyAvatar, SignalBadge } from './Badges';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  leads: Lead[];
  onNavigate: (page: PageId) => void;
  onSelectLead: (lead: Lead) => void;
}

const PAGES: Array<{ id: PageId; label: string; desc: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', desc: 'KPIs, charts & hot leads', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', desc: 'Filter, score & outreach workspace', icon: Users },
  { id: 'pipeline', label: 'Pipeline', desc: 'Drag-and-drop Kanban board', icon: Kanban },
  { id: 'map', label: 'Map', desc: 'US & Europe hiring density', icon: Globe },
  { id: 'playbook', label: 'Playbook', desc: '7-day outbound experiment & scoring', icon: BookOpen },
  { id: 'settings', label: 'Settings', desc: 'Deal size, data source & demo mode', icon: Settings },
];

export function CommandPalette({
  open,
  onClose,
  leads,
  onNavigate,
  onSelectLead,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedPages = PAGES.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
    ).map((p) => ({ kind: 'page' as const, item: p }));

    const matchedLeads = leads
      .filter(
        (l) =>
          !q ||
          l.company_name.toLowerCase().includes(q) ||
          l.industry.toLowerCase().includes(q) ||
          l.country.toLowerCase().includes(q)
      )
      .slice(0, q ? 10 : 6)
      .map((l) => ({ kind: 'lead' as const, item: l }));

    return [...matchedLeads, ...matchedPages];
  }, [query, leads]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const selected = results[activeIndex];
        if (selected.kind === 'page') {
          onNavigate(selected.item.id);
        } else {
          onSelectLead(selected.item);
        }
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose, onNavigate, onSelectLead]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/55 pt-[12vh] px-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3.5">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Jump to a company, industry, country, or page..."
                className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
              />
              <kbd className="rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-500">
                ESC
              </kbd>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-500">
                  No matching companies or pages.
                </div>
              ) : (
                results.map((entry, idx) => {
                  const isActive = idx === activeIndex;
                  if (entry.kind === 'lead') {
                    const lead = entry.item;
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          onSelectLead(lead);
                          onClose();
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'bg-indigo-500/12 text-zinc-900 dark:text-zinc-100'
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CompanyAvatar
                            initials={lead.logo.initials}
                            color={lead.logo.color}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{lead.company_name}</div>
                            <div className="truncate text-xs text-zinc-500">
                              {lead.industry} · {lead.country} · {lead.open_sales_roles} open roles
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <SignalBadge signal={lead.signal_strength} size="xs" />
                          <span className="font-mono text-xs font-semibold text-zinc-500">
                            {lead.score}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                        </div>
                      </button>
                    );
                  }

                  const page = entry.item;
                  const Icon = page.icon;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onNavigate(page.id);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-indigo-500/12 text-zinc-900 dark:text-zinc-100'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{page.label}</div>
                          <div className="text-xs text-zinc-500">{page.desc}</div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-4 py-2 text-[11px] text-zinc-500">
              <span>↑↓ navigate · ↵ select</span>
              <span>Shortcuts: / search · J/K rows · C copy · O job link</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
