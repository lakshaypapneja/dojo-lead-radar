import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowUpRight, Flame } from 'lucide-react';
import type { Lead, TexasMetro } from '../types/lead';

interface MapPageProps {
  leads: Lead[];
  onFilterByHub: (subHub: string, metro: TexasMetro) => void;
}

interface TexasHubNode {
  subHub: string;
  metro: TexasMetro;
  x: number;
  y: number;
  code: string;
  tagline: string;
}

const TEXAS_HUBS: TexasHubNode[] = [
  { subHub: 'Austin', metro: 'Austin', x: 350, y: 268, code: 'ATX', tagline: 'Silicon Hills · SaaS & Cyber SDR Core' },
  { subHub: 'Round Rock', metro: 'Austin', x: 392, y: 215, code: 'RRK', tagline: 'North Austin Tech Corridor' },
  { subHub: 'Dallas', metro: 'DFW', x: 645, y: 158, code: 'DAL', tagline: 'Uptown & Downtown B2B Sales Floors' },
  { subHub: 'Plano', metro: 'DFW', x: 695, y: 108, code: 'PLN', tagline: 'Legacy West Enterprise Bullpens' },
  { subHub: 'Frisco', metro: 'DFW', x: 635, y: 86, code: 'FRS', tagline: 'North DFW High-Growth SaaS' },
  { subHub: 'Irving', metro: 'DFW', x: 585, y: 146, code: 'IRV', tagline: 'Las Colinas Tech & Cyber Hub' },
  { subHub: 'Fort Worth', metro: 'DFW', x: 530, y: 185, code: 'FTW', tagline: 'West DFW Commercial Sales' },
];

export function MapPage({ leads, onFilterByHub }: MapPageProps) {
  const [hoveredHub, setHoveredHub] = useState<string | null>(null);

  const statsByHub = useMemo(() => {
    const map = new Map<string, { count: number; highCount: number; openRoles: number; inOffice: number }>();
    for (const node of TEXAS_HUBS) {
      const subset = leads.filter((l) => (l.sub_hub || l.metro) === node.subHub);
      map.set(node.subHub, {
        count: subset.length,
        highCount: subset.filter((l) => l.signal_strength === 'High').length,
        openRoles: subset.reduce((s, l) => s + l.open_sales_roles, 0),
        inOffice: subset.filter((l) => (l.work_mode || 'In-Office') !== 'Remote').length,
      });
    }
    return map;
  }, [leads]);

  const activeNode = TEXAS_HUBS.find((n) => n.subHub === hoveredHub);
  const activeStats = activeNode ? statsByHub.get(activeNode.subHub) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Texas Beachhead Radar — Austin + DFW SDR Bullpens
          </h1>
          <p className="text-xs text-zinc-500">
            #1 &ldquo;Actively Hiring&rdquo; US market (38.9% active). Click any Texas hub bubble to filter the Leads table.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-zinc-500">
          <MapPin className="h-3.5 w-3.5 text-indigo-500" />
          I-35 Corridor · Austin Silicon Hills ↔ DFW Metroplex
        </div>
      </div>

      {/* Stylized Texas Corridor SVG Radar */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6">
        <div className="relative mx-auto max-w-5xl">
          <svg viewBox="0 0 920 380" className="w-full h-auto select-none">
            <defs>
              <radialGradient id="atxGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="dfwGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
              </radialGradient>
              <pattern id="txDots" width="18" height="18" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="currentColor" className="text-zinc-300/60 dark:text-zinc-800" />
              </pattern>
            </defs>

            <rect width="920" height="380" fill="url(#txDots)" rx="16" />

            {/* Stylized Texas State Silhouette */}
            <path
              d="M285,35 L435,35 L445,75 L615,82 L755,105 L780,185 L735,245 L640,295 L535,345 L465,335 L405,295 L325,275 L250,235 L195,180 L285,155 Z"
              className="fill-zinc-100 dark:fill-zinc-900/90 stroke-zinc-300 dark:stroke-zinc-800"
              strokeWidth="1.8"
            />

            {/* I-35 Growth Corridor Arc (Austin <-> DFW) */}
            <path
              d="M350,268 Q480,195 645,158"
              fill="none"
              stroke="#6366f1"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <text x="455" y="226" className="fill-indigo-500/80 text-[10px] font-mono font-semibold uppercase tracking-widest">
              I-35 B2B Corridor
            </text>

            <text x="230" y="340" className="fill-zinc-400 dark:fill-zinc-600 text-[11px] font-semibold uppercase tracking-widest">
              Austin · Silicon Hills
            </text>
            <text x="615" y="335" className="fill-zinc-400 dark:fill-zinc-600 text-[11px] font-semibold uppercase tracking-widest">
              DFW Metroplex
            </text>

            {/* Hub Bubbles */}
            {TEXAS_HUBS.map((node) => {
              const st = statsByHub.get(node.subHub) || { count: 0, highCount: 0, openRoles: 0, inOffice: 0 };
              const radius = Math.max(15, Math.min(44, 13 + Math.sqrt(st.count) * 4.2));
              const isHovered = hoveredHub === node.subHub;
              const isAustin = node.metro === 'Austin';

              return (
                <g
                  key={node.subHub}
                  onMouseEnter={() => setHoveredHub(node.subHub)}
                  onMouseLeave={() => setHoveredHub(null)}
                  onClick={() => onFilterByHub(node.subHub, node.metro)}
                  className="cursor-pointer"
                >
                  <circle cx={node.x} cy={node.y} r={radius * 1.9} fill={isAustin ? 'url(#atxGlow)' : 'url(#dfwGlow)'} />
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={radius}
                    animate={{ scale: isHovered ? 1.12 : 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    fill={isAustin ? '#8b5cf6' : '#0ea5e9'}
                    fillOpacity={st.count === 0 ? 0.35 : isHovered ? 0.96 : 0.8}
                    stroke="#ffffff"
                    strokeOpacity={isHovered ? 0.95 : 0.4}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                  />
                  <text x={node.x} y={node.y - 2} textAnchor="middle" className="fill-white text-[10px] font-bold pointer-events-none">
                    {node.code}
                  </text>
                  <text x={node.x} y={node.y + 11} textAnchor="middle" className="fill-white/95 text-[10px] font-mono pointer-events-none">
                    {st.count}
                  </text>
                </g>
              );
            })}
          </svg>

          {activeNode && activeStats && (
            <div className="pointer-events-none absolute right-4 top-4 w-64 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-3.5 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{activeNode.subHub}, TX</span>
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeNode.metro}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500">{activeNode.tagline}</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-zinc-500 text-[11px]">Companies</div>
                  <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{activeStats.count}</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-[11px]">High-Signal</div>
                  <div className="font-mono font-semibold text-emerald-500">{activeStats.highCount}</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-[11px]">Open Roles</div>
                  <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{activeStats.openRoles}</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-[11px]">In-Office/Hybrid</div>
                  <div className="font-mono font-semibold text-indigo-500">{activeStats.inOffice}</div>
                </div>
              </div>
              <div className="mt-2.5 border-t border-zinc-100 dark:border-zinc-800 pt-2 text-[11px] text-indigo-500">
                Click to filter {activeNode.subHub} leads →
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hub Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {TEXAS_HUBS.map((node) => {
          const st = statsByHub.get(node.subHub)!;
          return (
            <button
              key={node.subHub}
              type="button"
              onClick={() => onFilterByHub(node.subHub, node.metro)}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500/45"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{node.subHub}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-indigo-500" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-xl font-semibold text-zinc-900 dark:text-zinc-50">{st.count}</span>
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
