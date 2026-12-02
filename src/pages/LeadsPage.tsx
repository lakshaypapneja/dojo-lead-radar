import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Download,
  ExternalLink,
  ArrowUpDown,
  BookmarkPlus,
  X,
  CheckSquare,
  SlidersHorizontal,
  Sparkles,
  Copy,
  Trash2,
} from 'lucide-react';
import type {
  EmployeeRange,
  FilterPreset,
  Lead,
  LeadFilters,
  LeadStatus,
  Region,
  SignalStrength,
} from '../types/lead';
import { CompanyAvatar, SignalBadge, STATUS_OPTIONS } from '../components/ui/Badges';
import { ScoreRing } from '../components/ui/ScoreRing';

export const DEFAULT_FILTERS: LeadFilters = {
  search: '',
  region: 'All',
  country: 'All',
  signal: 'All',
  industry: 'All',
  employeeRange: 'All',
  status: 'All',
  postedWithin: 30,
  minOpenRoles: 1,
};

interface LeadsPageProps {
  leads: Lead[];
  filters: LeadFilters;
  onChangeFilters: (next: LeadFilters) => void;
  presets: FilterPreset[];
  onSavePreset: (name: string, filters: LeadFilters) => void;
  onDeletePreset: (id: string) => void;
  onSelectLead: (lead: Lead) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onBulkUpdateStatus: (leadIds: string[], status: LeadStatus) => void;
  onExportCsv: (leads: Lead[], filename: string) => void;
  onCopyOpener: (lead: Lead) => void;
}

type SortKey = 'score' | 'company_name' | 'open_sales_roles' | 'hiring_velocity' | 'newest_posting_date';

const EMPLOYEE_RANGES: EmployeeRange[] = [
  '50-100',
  '100-250',
  '250-500',
  '500-1000',
  '1000-2500',
  '2500-5000',
];

export function LeadsPage({
  leads,
  filters,
  onChangeFilters,
  presets,
  onSavePreset,
  onDeletePreset,
  onSelectLead,
  onUpdateStatus,
  onBulkUpdateStatus,
  onExportCsv,
  onCopyOpener,
}: LeadsPageProps) {
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [hoveredLead, setHoveredLead] = useState<Lead | null>(null);
  const [savingPreset, setSavingPreset] = useState(false);
  const [presetName, setPresetName] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const industries = useMemo(
    () => Array.from(new Set(leads.map((l) => l.industry))).sort(),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const now = Date.now();
    const q = filters.search.trim().toLowerCase();

    return leads
      .filter((l) => {
        if (
          q &&
          !l.company_name.toLowerCase().includes(q) &&
          !l.industry.toLowerCase().includes(q) &&
          !l.country.toLowerCase().includes(q) &&
          !l.role_titles.some((t) => t.toLowerCase().includes(q))
        ) {
          return false;
        }
        if (filters.region !== 'All' && l.region !== filters.region) return false;
        if (filters.country !== 'All' && l.country !== filters.country) return false;
        if (filters.signal !== 'All' && l.signal_strength !== filters.signal) return false;
        if (filters.industry !== 'All' && l.industry !== filters.industry) return false;
        if (filters.employeeRange !== 'All' && l.employee_range !== filters.employeeRange) return false;
        if (filters.status !== 'All' && l.status !== filters.status) return false;
        if (l.open_sales_roles < filters.minOpenRoles) return false;
        if (filters.postedWithin < 30) {
          const daysAgo = (now - Date.parse(l.newest_posting_date)) / 86400000;
          if (daysAgo > filters.postedWithin + 0.5) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'company_name') cmp = a.company_name.localeCompare(b.company_name);
        else if (sortKey === 'newest_posting_date') cmp = a.newest_posting_date.localeCompare(b.newest_posting_date);
        else cmp = a[sortKey] - b[sortKey];
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [leads, filters, sortKey, sortDir]);

  // Keep focusedIndex in range
  useEffect(() => {
    if (focusedIndex >= filteredLeads.length) {
      setFocusedIndex(Math.max(0, filteredLeads.length - 1));
    }
  }, [filteredLeads.length, focusedIndex]);

  // Keyboard shortcuts: / search, J/K navigate, C copy opener, O open job link, Enter open drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;
      const activeLead = filteredLeads[focusedIndex];
      if (!activeLead) return;

      if (e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        setFocusedIndex((i) => Math.min(filteredLeads.length - 1, i + 1));
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        setFocusedIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        onCopyOpener(activeLead);
      } else if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        window.open(activeLead.job_link, '_blank', 'noopener,noreferrer');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSelectLead(activeLead);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredLeads, focusedIndex, onCopyOpener, onSelectLead]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'company_name' ? 'asc' : 'desc');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredLeads.length && filteredLeads.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredLeads.map((l) => l.id)));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Build removable filter chips
  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (filters.search) activeChips.push({ label: `Search: "${filters.search}"`, onClear: () => onChangeFilters({ ...filters, search: '' }) });
  if (filters.region !== 'All') activeChips.push({ label: `Region: ${filters.region}`, onClear: () => onChangeFilters({ ...filters, region: 'All' }) });
  if (filters.country !== 'All') activeChips.push({ label: `Country: ${filters.country}`, onClear: () => onChangeFilters({ ...filters, country: 'All' }) });
  if (filters.signal !== 'All') activeChips.push({ label: `Signal: ${filters.signal}`, onClear: () => onChangeFilters({ ...filters, signal: 'All' }) });
  if (filters.industry !== 'All') activeChips.push({ label: `Industry: ${filters.industry}`, onClear: () => onChangeFilters({ ...filters, industry: 'All' }) });
  if (filters.employeeRange !== 'All') activeChips.push({ label: `Size: ${filters.employeeRange}`, onClear: () => onChangeFilters({ ...filters, employeeRange: 'All' }) });
  if (filters.status !== 'All') activeChips.push({ label: `Status: ${filters.status}`, onClear: () => onChangeFilters({ ...filters, status: 'All' }) });
  if (filters.postedWithin !== 30) activeChips.push({ label: `Posted ≤ ${filters.postedWithin}d`, onClear: () => onChangeFilters({ ...filters, postedWithin: 30 }) });
  if (filters.minOpenRoles > 1) activeChips.push({ label: `Roles ≥ ${filters.minOpenRoles}`, onClear: () => onChangeFilters({ ...filters, minOpenRoles: 1 }) });

  const handleSavePreset = () => {
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSavePreset(trimmed, filters);
    setPresetName('');
    setSavingPreset(false);
  };

  return (
    <div className="space-y-4">
      {/* Header & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Signal-Scored Leads ({filteredLeads.length})
          </h1>
          <p className="text-xs text-zinc-500">
            Click any row for full account brief & 3-email sequence · Shortcuts:{' '}
            <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 font-mono">/</kbd> search,{' '}
            <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 font-mono">J/K</kbd> move,{' '}
            <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 font-mono">C</kbd> copy opener,{' '}
            <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 font-mono">O</kbd> open job
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <div
              key={p.id}
              className="group inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs"
            >
              <button
                type="button"
                onClick={() => onChangeFilters(p.filters)}
                className="px-2.5 py-1.5 font-medium text-zinc-700 dark:text-zinc-300 hover:text-indigo-500"
              >
                {p.name}
              </button>
              <button
                type="button"
                onClick={() => onDeletePreset(p.id)}
                title="Delete preset"
                className="pr-2 text-zinc-400 hover:text-rose-500"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}

          {savingPreset ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSavePreset()}
                placeholder="Preset name..."
                className="w-32 rounded-lg border border-indigo-500 bg-white dark:bg-zinc-900 px-2 py-1 text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSavePreset}
                className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setSavingPreset(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-zinc-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSavingPreset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-indigo-500/40"
            >
              <BookmarkPlus className="h-3.5 w-3.5 text-indigo-500" />
              Save preset
            </button>
          )}

          <button
            type="button"
            onClick={() => onExportCsv(filteredLeads, 'dojo-filtered-leads.csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-3">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
          {/* Search */}
          <div className="relative xl:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              ref={searchInputRef}
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="Search company, role, country..."
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 py-1.5 pl-8 pr-3 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={filters.region}
            onChange={(e) =>
              onChangeFilters({ ...filters, region: e.target.value as Region | 'All', country: 'All' })
            }
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Regions</option>
            <option value="US">United States</option>
            <option value="Europe">Europe</option>
          </select>

          <select
            value={filters.signal}
            onChange={(e) => onChangeFilters({ ...filters, signal: e.target.value as SignalStrength | 'All' })}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Signals</option>
            <option value="High">High (70+)</option>
            <option value="Medium">Medium (40-69)</option>
            <option value="Low">Low (&lt;40)</option>
          </select>

          <select
            value={filters.industry}
            onChange={(e) => onChangeFilters({ ...filters, industry: e.target.value })}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Industries</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            value={filters.employeeRange}
            onChange={(e) =>
              onChangeFilters({ ...filters, employeeRange: e.target.value as EmployeeRange | 'All' })
            }
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Sizes</option>
            {EMPLOYEE_RANGES.map((r) => (
              <option key={r} value={r}>
                {r} emp
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => onChangeFilters({ ...filters, status: e.target.value as LeadStatus | 'All' })}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={filters.postedWithin}
            onChange={(e) => onChangeFilters({ ...filters, postedWithin: Number(e.target.value) as 7 | 14 | 30 })}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value={30}>Posted ≤ 30d</option>
            <option value={14}>Posted ≤ 14d</option>
            <option value={7}>Posted ≤ 7d</option>
          </select>
        </div>

        {/* Min open roles slider + active chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Min open roles:
              <strong className="font-mono text-zinc-900 dark:text-zinc-100">{filters.minOpenRoles}+</strong>
            </span>
            <input
              type="range"
              min={1}
              max={12}
              value={filters.minOpenRoles}
              onChange={(e) => onChangeFilters({ ...filters, minOpenRoles: Number(e.target.value) })}
              className="h-1.5 w-32 accent-indigo-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {activeChips.map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300"
              >
                {chip.label}
                <button type="button" onClick={chip.onClear} className="hover:text-indigo-400">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeFilters(DEFAULT_FILTERS)}
                className="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-2 ml-1"
              >
                Reset all
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-4 py-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-700 dark:text-indigo-200">
              <CheckSquare className="h-4 w-4 text-indigo-500" />
              {selectedIds.size} {selectedIds.size === 1 ? 'account' : 'accounts'} selected
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500">Set status:</span>
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    onBulkUpdateStatus(Array.from(selectedIds), st);
                    setSelectedIds(new Set());
                  }}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-indigo-500 hover:text-indigo-500"
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const sel = filteredLeads.filter((l) => selectedIds.has(l.id));
                  onExportCsv(sel, 'dojo-selected-leads.csv');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-500"
              >
                <Download className="h-3 w-3" /> Export selected
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="rounded-lg p-1 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                title="Clear selection"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hover Quick Preview Strip */}
      <div className="min-h-[44px] rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/40 px-4 py-2.5 text-xs flex items-center justify-between gap-4">
        {hoveredLead ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
                {hoveredLead.company_name}:
              </span>
              <span className="truncate text-zinc-600 dark:text-zinc-400">
                {hoveredLead.why_now}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopyOpener(hoveredLead)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:border-indigo-500"
            >
              <Copy className="h-3 w-3" /> Copy opener
            </button>
          </>
        ) : (
          <span className="text-zinc-500">
            Hover over any company row for an instant why-now preview, or click a score ring to inspect its breakdown.
          </span>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={filteredLeads.length > 0 && selectedIds.size === filteredLeads.length}
                    onChange={toggleSelectAll}
                    className="h-3.5 w-3.5 rounded accent-indigo-600"
                  />
                </th>
                <th className="px-3 py-3">
                  <button type="button" onClick={() => toggleSort('company_name')} className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200">
                    Company <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button type="button" onClick={() => toggleSort('score')} className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200">
                    Score <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">Signal</th>
                <th className="px-3 py-3">
                  <button type="button" onClick={() => toggleSort('open_sales_roles')} className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200">
                    Open Roles <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button type="button" onClick={() => toggleSort('hiring_velocity')} className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200">
                    Velocity <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button type="button" onClick={() => toggleSort('newest_posting_date')} className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200">
                    Newest <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">Target Contact</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-14 text-center text-sm text-zinc-500">
                    No leads match your current filters. Try relaxing the minimum open roles or date window.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead, idx) => {
                  const isFocused = idx === focusedIndex;
                  const isSelected = selectedIds.has(lead.id);
                  return (
                    <tr
                      key={lead.id}
                      onMouseEnter={() => {
                        setHoveredLead(lead);
                        setFocusedIndex(idx);
                      }}
                      onClick={() => onSelectLead(lead)}
                      className={`cursor-pointer transition-colors ${
                        isFocused
                          ? 'bg-indigo-500/8 dark:bg-indigo-500/10'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                      }`}
                    >
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(lead.id)}
                          className="h-3.5 w-3.5 rounded accent-indigo-600"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <CompanyAvatar initials={lead.logo.initials} color={lead.logo.color} />
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {lead.company_name}
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              {lead.industry} · {lead.country} · {lead.employee_range}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <ScoreRing
                          score={lead.score}
                          signal={lead.signal_strength}
                          breakdown={lead.score_breakdown}
                          size={38}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <SignalBadge signal={lead.signal_strength} />
                      </td>
                      <td className="px-3 py-3 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        {lead.open_sales_roles}
                      </td>
                      <td className="px-3 py-3 font-mono text-emerald-600 dark:text-emerald-400">
                        {lead.hiring_velocity}/wk
                      </td>
                      <td className="px-3 py-3 font-mono text-zinc-500 whitespace-nowrap">
                        {lead.newest_posting_date}
                      </td>
                      <td className="px-3 py-3">
                        <a
                          href={lead.target_contacts[0]?.linkedin_search_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 hover:text-indigo-500 hover:underline"
                        >
                          {lead.target_contacts[0]?.title}
                          <ExternalLink className="h-3 w-3 text-zinc-400" />
                        </a>
                      </td>
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.status}
                          onChange={(e) => onUpdateStatus(lead.id, e.target.value as LeadStatus)}
                          className="whitespace-nowrap rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-200 focus:border-indigo-500 focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={lead.job_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors whitespace-nowrap"
                        >
                          View job posting
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
