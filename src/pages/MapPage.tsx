import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, ArrowUpRight, Flame } from 'lucide-react';
import type { Lead } from '../types/lead';

interface MapPageProps {
  leads: Lead[];
  onFilterByCountry: (country: string, region: 'US' | 'Europe') => void;
}

interface GeoNode {
  country: string;
  region: 'US' | 'Europe';
  x: number;
  y: number;
  code: string;
}

const GEO_NODES: GeoNode[] = [
  { country: 'United States', region: 'US', x: 245, y: 210, code: 'US' },
  { country: 'Ireland', region: 'Europe', x: 548, y: 168, code: 'IE' },
  { country: 'United Kingdom', region: 'Europe', x: 604, y: 148, code: 'UK' },
  { country: 'France', region: 'Europe', x: 618, y: 230, code: 'FR' },
  { country: 'Netherlands', region: 'Europe', x: 668, y: 162, code: 'NL' },
  { country: 'Germany', region: 'Europe', x: 724, y: 204, code: 'DE' },
  { country: 'Sweden', region: 'Europe', x: 734, y: 102, code: 'SE' },
];

export function MapPage({ leads, onFilterByCountry }: MapPageProps) {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  const statsByCountry = useMemo(() => {
    const map = new Map<
      string,
      { count: number; highCount: number; openRoles: number; avgScore: number }
    >();
    for (const node of GEO_NODES) {
      const subset = leads.filter((l) => l.country === node.country);
      const openRoles = subset.reduce((s, l) => s + l.open_sales_roles, 0);
      const highCount = subset.filter((l) => l.signal_strength === 'High').length;
      const avgScore =
        subset.length > 0
          ? Math.round(subset.reduce((s, l) => s + l.score, 0) / subset.length)
          : 0;
      map.set(node.country, { count: subset.length, highCount, openRoles, avgScore });
    }
    return map;
  }, [leads]);

  const activeNode = GEO_NODES.find((n) => n.country === hoveredCountry);
  const activeStats = activeNode ? statsByCountry.get(activeNode.country) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Transatlantic Hiring Density Map
          </h1>
          <p className="text-xs text-zinc-500">
            US & Europe sales-hiring clusters. Click any country bubble to filter the Leads table.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-zinc-500">
          <Globe className="h-3.5 w-3.5 text-indigo-500" />
          Zero external map keys · Interactive SVG radar
        </div>
      </div>

      {/* Stylized SVG Map Card */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6">
        <div className="relative mx-auto max-w-5xl">
          <svg viewBox="0 0 920 380" className="w-full h-auto select-none">
            <defs>
              <radialGradient id="usGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="euGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </radialGradient>
              <pattern id="dotGrid" width="18" height="18" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="currentColor" className="text-zinc-300/60 dark:text-zinc-800" />
              </pattern>
            </defs>

            {/* Subtle radar dot grid */}
            <rect width="920" height="380" fill="url(#dotGrid)" rx="16" />

            {/* Stylized North America silhouette */}
            <path
              d="M95,120 L160,92 L285,95 L360,128 L385,175 L345,245 L295,270 L248,298 L205,278 L145,260 L108,215 Z"
              className="fill-zinc-100 dark:fill-zinc-900/90 stroke-zinc-300 dark:stroke-zinc-800"
              strokeWidth="1.5"
            />
            <text x="140" y="325" className="fill-zinc-400 dark:fill-zinc-600 text-[11px] font-semibold uppercase tracking-widest">
              North America (US)
            </text>

            {/* Stylized Europe silhouette */}
            <path
              d="M555,148 L608,118 L685,78 L768,75 L805,128 L792,208 L742,258 L665,270 L595,252 L560,205 Z"
              className="fill-zinc-100 dark:fill-zinc-900/90 stroke-zinc-300 dark:stroke-zinc-800"
              strokeWidth="1.5"
            />
            <text x="635" y="325" className="fill-zinc-400 dark:fill-zinc-600 text-[11px] font-semibold uppercase tracking-widest">
              Europe (UK · DE · FR · NL · IE · SE)
            </text>

            {/* Transatlantic arc */}
            <path
              d="M245,215 Q430,85 616,158"
              fill="none"
              stroke="#6366f1"
              strokeOpacity="0.3"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />

            {/* Country Bubbles */}
            {GEO_NODES.map((node) => {
              const st = statsByCountry.get(node.country) || {
                count: 0,
                highCount: 0,
                openRoles: 0,
                avgScore: 0,
              };
              const radius = Math.max(14, Math.min(42, 11 + Math.sqrt(st.count) * 5.2));
              const isHovered = hoveredCountry === node.country;
              const isUS = node.region === 'US';

              return (
                <g
                  key={node.country}
                  onMouseEnter={() => setHoveredCountry(node.country)}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={() => onFilterByCountry(node.country, node.region)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius * 1.9}
                    fill={isUS ? 'url(#usGlow)' : 'url(#euGlow)'}
                  />
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={radius}
                    animate={{ scale: isHovered ? 1.12 : 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    fill={isUS ? '#6366f1' : '#06b6d4'}
                    fillOpacity={isHovered ? 0.95 : 0.78}
                    stroke="#ffffff"
                    strokeOpacity={isHovered ? 0.9 : 0.35}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y - 2}
                    textAnchor="middle"
                    className="fill-white text-[11px] font-bold pointer-events-none"
                  >
                    {node.code}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 11}
                    textAnchor="middle"
                    className="fill-white/90 text-[10px] font-mono pointer-events-none"
                  >
                    {st.count}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Floating Tooltip */}
          {activeNode && activeStats && (
            <div className="pointer-events-none absolute right-4 top-4 w-60 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-3.5 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {activeNode.country}
                </span>
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeNode.region}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-zinc-500 text-[11px]">Companies</div>
                  <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {activeStats.count}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 text-[11px]">High-Signal</div>
                  <div className="font-mono font-semibold text-emerald-500">
                    {activeStats.highCount}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 text-[11px]">Open Roles</div>
                  <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {activeStats.openRoles}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 text-[11px]">Avg Score</div>
                  <div className="font-mono font-semibold text-indigo-500">
                    {activeStats.avgScore}/100
                  </div>
                </div>
              </div>
              <div className="mt-2.5 border-t border-zinc-100 dark:border-zinc-800 pt-2 text-[11px] text-indigo-500">
                Click bubble to filter Leads →
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Country Breakdown Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {GEO_NODES.map((node) => {
          const st = statsByCountry.get(node.country)!;
          return (
            <button
              key={node.country}
              type="button"
              onClick={() => onFilterByCountry(node.country, node.region)}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500/45"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {node.country}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-indigo-500" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {st.count}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] text-emerald-500">
                  <Flame className="h-3 w-3" /> {st.highCount} high
                </span>
              </div>
              <div className="mt-1 text-[11px] text-zinc-500">{st.openRoles} open roles</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
