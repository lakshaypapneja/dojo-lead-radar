import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type {
  AppSettings,
  FilterPreset,
  Lead,
  LeadFilters,
  LeadStatus,
  PageId,
} from './types/lead';
import { dataSource } from './data/dataSource';
import { exportLeadsToCsv, generateLeadOpener } from './utils/openers';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { OverviewPage } from './pages/OverviewPage';
import { DEFAULT_FILTERS, LeadsPage } from './pages/LeadsPage';
import { PipelinePage } from './pages/PipelinePage';
import { MapPage } from './pages/MapPage';
import { PlaybookPage } from './pages/PlaybookPage';
import { SettingsPage } from './pages/SettingsPage';
import { LeadDrawer } from './components/ui/LeadDrawer';
import { CommandPalette } from './components/ui/CommandPalette';
import { ScanModal } from './components/ui/ScanModal';
import { ToastContainer, type ToastItem } from './components/ui/Toast';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => dataSource.loadSettings());
  const [presets, setPresets] = useState<FilterPreset[]>(() => dataSource.loadPresets());
  const [leads, setLeads] = useState<Lead[]>([]);
  const [hasLiveData, setHasLiveData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [filters, setFilters] = useState<LeadFilters>(DEFAULT_FILTERS);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  // Apply theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Load dataset whenever dataMode changes
  const reloadData = useCallback(async (mode: 'sample' | 'live') => {
    setLoading(true);
    try {
      const { dataset, hasLiveData: liveAvailable } = await dataSource.loadDataset(mode);
      setLeads(dataset.leads);
      setHasLiveData(liveAvailable);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load leads dataset', 'error');
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    reloadData(settings.dataMode);
  }, [settings.dataMode, reloadData]);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      dataSource.saveSettings(next);
      return next;
    });
  }, []);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const highSignalCount = useMemo(
    () => leads.filter((l) => l.signal_strength === 'High').length,
    [leads]
  );

  const demoBookedCount = useMemo(
    () => leads.filter((l) => l.status === 'Demo booked').length,
    [leads]
  );

  const totalRoles = useMemo(
    () => leads.reduce((sum, l) => sum + l.open_sales_roles, 0),
    [leads]
  );

  const handleUpdateStatus = useCallback(
    (leadId: string, status: LeadStatus) => {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
      dataSource.saveOverride(leadId, { status });
      pushToast(`Status updated to "${status}"`);
    },
    [pushToast]
  );

  const handleBulkUpdateStatus = useCallback(
    (leadIds: string[], status: LeadStatus) => {
      const idSet = new Set(leadIds);
      setLeads((prev) => prev.map((l) => (idSet.has(l.id) ? { ...l, status } : l)));
      leadIds.forEach((id) => dataSource.saveOverride(id, { status }));
      pushToast(`Updated ${leadIds.length} accounts to "${status}"`);
    },
    [pushToast]
  );

  const handleUpdateNotes = useCallback((leadId: string, notes: string) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, notes } : l)));
    dataSource.saveOverride(leadId, { notes });
  }, []);

  const handleCopyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        pushToast(`${label} copied to clipboard`);
      } catch {
        pushToast(`Could not copy ${label.toLowerCase()}`, 'error');
      }
    },
    [pushToast]
  );

  const handleCopyOpener = useCallback(
    (lead: Lead) => {
      handleCopyText(lead.draft_opener, `${lead.company_name} opener`);
    },
    [handleCopyText]
  );

  const handleRegenerateOpener = useCallback(
    async (lead: Lead) => {
      const { text, nextVariantIndex, usedLlm } = await generateLeadOpener(
        lead,
        settings.llmApiKey
      );
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? { ...l, draft_opener: text, opener_variant_index: nextVariantIndex }
            : l
        )
      );
      dataSource.saveOverride(lead.id, {
        draft_opener: text,
        opener_variant_index: nextVariantIndex,
      });
      pushToast(
        usedLlm
          ? 'Generated fresh AI opener via LLM'
          : `Switched to opener variation #${nextVariantIndex + 1}`,
        'info'
      );
    },
    [settings.llmApiKey, pushToast]
  );

  const handleExportCsv = useCallback(
    (subset: Lead[], filename: string) => {
      const csv = exportLeadsToCsv(subset);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      pushToast(`Exported ${subset.length} leads to ${filename}`);
    },
    [pushToast]
  );

  const handleSavePreset = useCallback(
    (name: string, currentFilters: LeadFilters) => {
      const next: FilterPreset = {
        id: `preset-${Date.now()}`,
        name,
        filters: currentFilters,
      };
      setPresets((prev) => {
        const updated = [...prev, next];
        dataSource.savePresets(updated);
        return updated;
      });
      pushToast(`Saved filter preset "${name}"`);
    },
    [pushToast]
  );

  const handleDeletePreset = useCallback(
    (id: string) => {
      setPresets((prev) => {
        const updated = prev.filter((p) => p.id !== id);
        dataSource.savePresets(updated);
        return updated;
      });
      pushToast('Preset removed', 'info');
    },
    [pushToast]
  );

  const handleToggleDataMode = useCallback(() => {
    if (settings.dataMode === 'sample') {
      if (hasLiveData) {
        updateSettings({ dataMode: 'live' });
        pushToast('Switched to Live Apify dataset');
      } else {
        setScanOpen(true);
        pushToast('No live scrape found yet — run `npm run fetch` first', 'info');
      }
    } else {
      updateSettings({ dataMode: 'sample' });
      pushToast('Switched to Sample dataset', 'info');
    }
  }, [settings.dataMode, hasLiveData, updateSettings, pushToast]);

  const handleResetLocalChanges = useCallback(() => {
    dataSource.clearOverrides();
    reloadData(settings.dataMode);
    pushToast('Reset all local statuses, notes, and openers', 'info');
  }, [reloadData, settings.dataMode, pushToast]);

  const handleCompleteSampleScan = useCallback(() => {
    pushToast('Sample radar scan complete — 60 accounts refreshed');
  }, [pushToast]);

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        highSignalCount={highSignalCount}
        demoBookedCount={demoBookedCount}
        demoMode={settings.demoMode}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenCommandPalette={() => setCommandOpen(true)}
          theme={settings.theme}
          onToggleTheme={() =>
            updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
          }
          dataMode={settings.dataMode}
          hasLiveData={hasLiveData}
          onToggleDataMode={handleToggleDataMode}
          onRunScan={() => setScanOpen(true)}
          demoMode={settings.demoMode}
        />

        <main className="flex-1 p-6">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-28 rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-24 rounded-xl bg-zinc-200 dark:bg-zinc-900" />
                ))}
              </div>
              <div className="h-72 rounded-xl bg-zinc-200 dark:bg-zinc-900" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {activePage === 'overview' && (
                  <OverviewPage
                    leads={leads}
                    assumedDealSize={settings.assumedDealSize}
                    theme={settings.theme}
                    onSelectLead={(lead) => setSelectedLeadId(lead.id)}
                    onCopyOpener={handleCopyOpener}
                    onJumpHighSignal={() => {
                      setFilters({ ...DEFAULT_FILTERS, signal: 'High' });
                      setActivePage('leads');
                    }}
                  />
                )}

                {activePage === 'leads' && (
                  <LeadsPage
                    leads={leads}
                    filters={filters}
                    onChangeFilters={setFilters}
                    presets={presets}
                    onSavePreset={handleSavePreset}
                    onDeletePreset={handleDeletePreset}
                    onSelectLead={(lead) => setSelectedLeadId(lead.id)}
                    onUpdateStatus={handleUpdateStatus}
                    onBulkUpdateStatus={handleBulkUpdateStatus}
                    onExportCsv={handleExportCsv}
                    onCopyOpener={handleCopyOpener}
                  />
                )}

                {activePage === 'pipeline' && (
                  <PipelinePage
                    leads={leads}
                    assumedDealSize={settings.assumedDealSize}
                    onUpdateStatus={handleUpdateStatus}
                    onSelectLead={(lead) => setSelectedLeadId(lead.id)}
                  />
                )}

                {activePage === 'map' && (
                  <MapPage
                    leads={leads}
                    onFilterByCountry={(country, region) => {
                      setFilters({ ...DEFAULT_FILTERS, country, region });
                      setActivePage('leads');
                      pushToast(`Filtered Leads to ${country}`, 'info');
                    }}
                  />
                )}

                {activePage === 'playbook' && <PlaybookPage />}

                {activePage === 'settings' && (
                  <SettingsPage
                    settings={settings}
                    hasLiveData={hasLiveData}
                    onUpdateSettings={updateSettings}
                    onResetLocalChanges={handleResetLocalChanges}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      <LeadDrawer
        lead={selectedLead}
        onClose={() => setSelectedLeadId(null)}
        onUpdateStatus={handleUpdateStatus}
        onUpdateNotes={handleUpdateNotes}
        onRegenerateOpener={handleRegenerateOpener}
        onCopyText={handleCopyText}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        leads={leads}
        onNavigate={setActivePage}
        onSelectLead={(lead) => setSelectedLeadId(lead.id)}
      />

      <ScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        isLiveMode={settings.dataMode === 'live' && hasLiveData}
        totalLeads={leads.length}
        totalRoles={totalRoles}
        onCompleteSampleScan={handleCompleteSampleScan}
        onCopyCommand={(cmd) => handleCopyText(cmd, 'CLI command')}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
