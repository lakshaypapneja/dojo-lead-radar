import type { Lead, LeadsDataset, LeadStatus, AppSettings, FilterPreset } from '../types/lead';

const STORAGE_KEYS = {
  OVERRIDES: 'dojo_lead_radar_overrides_v2',
  SETTINGS: 'dojo_lead_radar_settings_v2',
  PRESETS: 'dojo_lead_radar_presets_v1',
};

export interface LeadOverride {
  status?: LeadStatus;
  notes?: string;
  draft_opener?: string;
  opener_variant_index?: number;
}

export type LeadOverridesMap = Record<string, LeadOverride>;

export const DEFAULT_SETTINGS: AppSettings = {
  assumedDealSize: 25000,
  demoMode: false,
  theme: 'dark',
  dataMode: 'live',
  llmApiKey: '',
};

export const DEFAULT_PRESETS: FilterPreset[] = [
  {
    id: 'preset-hot-us',
    name: 'High-Signal US',
    filters: {
      search: '',
      region: 'US',
      country: 'All',
      signal: 'High',
      industry: 'All',
      employeeRange: 'All',
      status: 'All',
      postedWithin: 14,
      minOpenRoles: 5,
    },
  },
  {
    id: 'preset-hot-eu',
    name: 'Europe Expansion (5+ roles)',
    filters: {
      search: '',
      region: 'Europe',
      country: 'All',
      signal: 'High',
      industry: 'All',
      employeeRange: 'All',
      status: 'All',
      postedWithin: 30,
      minOpenRoles: 5,
    },
  },
  {
    id: 'preset-unworked',
    name: 'Fresh Unworked (7d)',
    filters: {
      search: '',
      region: 'All',
      country: 'All',
      signal: 'All',
      industry: 'All',
      employeeRange: 'All',
      status: 'New',
      postedWithin: 7,
      minOpenRoles: 4,
    },
  },
];

/**
 * Separated DataSource module so the backing store (local JSON, API, Supabase, etc.)
 * can be swapped without touching UI components.
 */
export const dataSource = {
  async loadDataset(mode: 'sample' | 'live'): Promise<{ dataset: LeadsDataset; hasLiveData: boolean }> {
    let liveDataset: LeadsDataset | null = null;
    let sampleDataset: LeadsDataset | null = null;

    const base = import.meta.env.BASE_URL || './';
    try {
      const res = await fetch(`${base}data/leads.json`, { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as LeadsDataset;
        if (json && Array.isArray(json.leads)) {
          if (json.meta && !json.meta.is_sample) {
            liveDataset = json;
          } else {
            sampleDataset = json;
          }
        }
      }
    } catch {
      // ignore fetch error; fallback to sample_leads.json
    }

    if (!sampleDataset) {
      const res = await fetch(`${base}data/sample_leads.json`, { cache: 'no-store' });
      if (res.ok) {
        sampleDataset = (await res.json()) as LeadsDataset;
      }
    }

    const hasLiveData = Boolean(liveDataset && liveDataset.leads.length > 0);
    const chosen = mode === 'live' && liveDataset ? liveDataset : (sampleDataset ?? liveDataset);

    if (!chosen) {
      throw new Error('Could not load /data/leads.json or /data/sample_leads.json');
    }

    const overrides = this.loadOverrides();
    const mergedLeads: Lead[] = chosen.leads.map((lead) => {
      const ov = overrides[lead.id];
      if (!ov) return lead;
      return {
        ...lead,
        status: ov.status ?? lead.status,
        notes: ov.notes ?? lead.notes,
        draft_opener: ov.draft_opener ?? lead.draft_opener,
        opener_variant_index: ov.opener_variant_index ?? lead.opener_variant_index ?? 0,
      };
    });

    return {
      dataset: {
        ...chosen,
        leads: mergedLeads,
      },
      hasLiveData,
    };
  },

  loadOverrides(): LeadOverridesMap {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.OVERRIDES);
      return raw ? (JSON.parse(raw) as LeadOverridesMap) : {};
    } catch {
      return {};
    }
  },

  saveOverride(leadId: string, patch: LeadOverride): void {
    const current = this.loadOverrides();
    current[leadId] = { ...(current[leadId] || {}), ...patch };
    try {
      localStorage.setItem(STORAGE_KEYS.OVERRIDES, JSON.stringify(current));
    } catch {
      // ignore storage quota errors
    }
  },

  clearOverrides(): void {
    localStorage.removeItem(STORAGE_KEYS.OVERRIDES);
  },

  loadSettings(): AppSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) return DEFAULT_SETTINGS;
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  },

  loadPresets(): FilterPreset[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRESETS);
      if (!raw) return DEFAULT_PRESETS;
      const parsed = JSON.parse(raw) as FilterPreset[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRESETS;
    } catch {
      return DEFAULT_PRESETS;
    }
  },

  savePresets(presets: FilterPreset[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PRESETS, JSON.stringify(presets));
    } catch {
      // ignore
    }
  },
};
