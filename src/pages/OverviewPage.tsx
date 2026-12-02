import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ArrowUpRight,
  Copy,
  ExternalLink,
  Flame,
  TrendingUp,
  Briefcase,
  Send,
  CalendarCheck,
  DollarSign,
  Building2,
} from 'lucide-react';
import type { Lead } from '../types/lead';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { CompanyAvatar, SignalBadge } from '../components/ui/Badges';
import { ScoreRing } from '../components/ui/ScoreRing';

interface OverviewPageProps {
  leads: Lead[];
  assumedDealSize: number;
  theme: 'dark' | 'light';
  onSelectLead: (lead: Lead) => void;
  onCopyOpener: (lead: Lead) => void;
  onJumpHighSignal: () => void;
}

const REGION_COLORS = ['#6366f1', '#06b6d4'];
const SIGNAL_COLORS = ['#10b981', '#f59e0b', '#71717a'];

export function OverviewPage({
  leads,
  assumedDealSize,
  theme,
  onSelectLead,
  onCopyOpener,
  onJumpHighSignal,
}: OverviewPageProps) {
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#27272a' : '#e4e4e7';
  const axisColor = isDark ? '#71717a' : '#71717a';
  const tooltipStyle = {
    backgroundColor: isDark ? '#18181b' : '#ffffff',
    borderColor: isDark ? '#27272a' : '#e4e4e7',
    borderRadius: '12px',
    fontSize: '12px',
    color: isDark ? '#f4f4f5' : '#18181b',
  };

  const metrics = useMemo(() => {
    const now = Date.now();
    const highSignal = leads.filter((l) => l.signal_strength === 'High');
    const newHighThisWeek = highSignal.filter((l) => {
      const days = (now - Date.parse(l.newest_posting_date)) / 86400000;
      return days <= 7;
    });
    const totalRoles = leads.reduce((sum, l) => sum + l.open_sales_roles, 0);
    const contacted = leads.filter((l) =>
      ['Contacted', 'Replied', 'Demo booked'].includes(l.status)
    ).length;
    const demosBooked = leads.filter((l) => l.status === 'Demo booked').length;
    const activeLeads = leads.filter((l) => l.status !== 'Not a fit');
    const pipelineValue = activeLeads.length * assumedDealSize;

    // Region split
    const usCount = leads.filter((l) => l.region === 'US').length;
    const euCount = leads.filter((l) => l.region === 'Europe').length;
    const regionData = [
      { name: 'United States', value: usCount },
      { name: 'Europe', value: euCount },
    ];

    // Signal split
    const signalData = [
      { name: 'High (70+)', value: highSignal.length },
      { name: 'Medium (40-69)', value: leads.filter((l) => l.signal_strength === 'Medium').length },
      { name: 'Low (<40)', value: leads.filter((l) => l.signal_strength === 'Low').length },
    ];

    // Top 10 companies by open roles
    const topCompanies = [...leads]
      .sort((a, b) => b.open_sales_roles - a.open_sales_roles)
      .slice(0, 10)
      .map((l) => ({
        name: l.company_name,
        roles: l.open_sales_roles,
        score: l.score,
      }));

    // Postings over time (bucketed across last 30 days)
    const dayCounts = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      dayCounts.set(d.toISOString().slice(0, 10), 0);
    }
    for (const l of leads) {
      for (const job of l.all_job_links) {
        if (dayCounts.has(job.posted_date)) {
          dayCounts.set(job.posted_date, (dayCounts.get(job.posted_date) || 0) + 1);
        }
      }
    }
    const postingsOverTime = Array.from(dayCounts.entries()).map(([date, count]) => ({
      date: date.slice(5),
      postings: count,
    }));

    // Industries
    const indMap = new Map<string, number>();
    for (const l of leads) {
      indMap.set(l.industry, (indMap.get(l.industry) || 0) + 1);
    }
    const industryData = Array.from(indMap.entries())
      .map(([industry, count]) => ({ industry, count }))
      .sort((a, b) => b.count - a.count);

    // Hiring velocity leaderboard
    const velocityLeaderboard = [...leads]
      .sort((a, b) => b.hiring_velocity - a.hiring_velocity || b.score - a.score)
      .slice(0, 6);

    // Top 5 hot right now
    const hotRightNow = [...leads].sort((a, b) => b.score - a.score || b.open_sales_roles - a.open_sales_roles).slice(0, 5);

    return {
      totalLeads: leads.length,
      highSignalCount: highSignal.length,
      newHighThisWeekCount: newHighThisWeek.length,
      totalRoles,
      contacted,
      demosBooked,
      pipelineValue,
      regionData,
      signalData,
      topCompanies,
      postingsOverTime,
      industryData,
      velocityLeaderboard,
      hotRightNow,
    };
  }, [leads, assumedDealSize]);

  const kpiCards = [
    {
      label: 'Total Leads',
      value: metrics.totalLeads,
      format: 'number' as const,
      icon: Building2,
      color: '#6366f1',
      spark: [34, 38, 42, 47, 51, 56, metrics.totalLeads],
    },
    {
      label: 'High-Signal Leads',
      value: metrics.highSignalCount,
      format: 'number' as const,
      icon: Flame,
      color: '#10b981',
      spark: [12, 15, 18, 22, 26, 29, metrics.highSignalCount],
    },
    {
      label: 'Open Sales Roles',
      value: metrics.totalRoles,
      format: 'number' as const,
      icon: Briefcase,
      color: '#06b6d4',
      spark: [160, 195, 220, 255, 290, 315, metrics.totalRoles],
    },
    {
      label: 'Contacted',
      value: metrics.contacted,
      format: 'number' as const,
      icon: Send,
      color: '#3b82f6',
      spark: [4, 7, 10, 13, 15, 17, metrics.contacted],
    },
    {
      label: 'Demos Booked',
      value: metrics.demosBooked,
      format: 'number' as const,
      icon: CalendarCheck,
      color: '#8b5cf6',
      spark: [0, 1, 1, 2, 3, 3, metrics.demosBooked],
    },
    {
      label: 'Est. Pipeline Value',
      value: metrics.pipelineValue,
      format: 'currency' as const,
      icon: DollarSign,
      color: '#f59e0b',
      spark: [750, 900, 1020, 1140, 1250, 1320, Math.round(metrics.pipelineValue / 1000)],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-600/15 via-indigo-500/8 to-cyan-500/10 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
              <TrendingUp className="h-3.5 w-3.5" />
              Live Buying-Intent Signal · US & Europe
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
              This week:{' '}
              <AnimatedNumber
                value={metrics.newHighThisWeekCount}
                className="font-bold text-indigo-600 dark:text-indigo-400"
              />{' '}
              new high-signal companies are hiring sales reps
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Each company is actively onboarding SDRs/BDRs/AEs — prime timing for Letsdojo AI roleplay, call scoring, and live coaching.
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpHighSignal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:bg-indigo-500 hover:-translate-y-0.5"
          >
            Explore high-signal accounts
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          const sparkData = card.spark.map((v, i) => ({ i, v }));
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-indigo-500/35 hover:shadow-md"
            >
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{card.label}</span>
                <Icon className="h-3.5 w-3.5 text-zinc-400 group-hover:text-indigo-500 transition-colors" />
              </div>
              <div className="mt-2 flex items-end justify-between gap-2">
                <AnimatedNumber
                  value={card.value}
                  format={card.format}
                  className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50"
                />
                <div className="h-8 w-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparkData}>
                      <Area
                        type="monotone"
                        dataKey="v"
                        stroke={card.color}
                        strokeWidth={1.75}
                        fill={card.color}
                        fillOpacity={0.14}
                        isAnimationActive={true}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Hot Right Now Carousel */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Hot Right Now — Top 5 Accounts
            </h2>
          </div>
          <span className="text-xs text-zinc-500">Click any card to open full brief & 3-email sequence</span>
        </div>
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-5">
          {metrics.hotRightNow.map((lead, idx) => (
            <motion.div
              key={lead.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
              onClick={() => onSelectLead(lead)}
              className="group cursor-pointer rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/75 p-4 transition-all hover:-translate-y-1 hover:border-indigo-500/45 hover:shadow-lg hover:shadow-indigo-500/5"
            >
              <div className="flex items-start justify-between gap-2">
                <CompanyAvatar initials={lead.logo.initials} color={lead.logo.color} />
                <ScoreRing
                  score={lead.score}
                  signal={lead.signal_strength}
                  breakdown={lead.score_breakdown}
                  size={38}
                />
              </div>
              <div className="mt-3">
                <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-500 transition-colors">
                  {lead.company_name}
                </div>
                <div className="mt-0.5 truncate text-xs text-zinc-500">
                  {lead.industry} · {lead.country}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {lead.open_sales_roles} open roles
                </span>
                <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                  {lead.hiring_velocity}/wk
                </span>
              </div>
              <div className="mt-3.5 flex items-center gap-1.5 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                <a
                  href={lead.job_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/70 px-2 py-1.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:border-indigo-500/40 hover:text-indigo-500"
                >
                  Job link <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyOpener(lead);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600/12 px-2 py-1.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors"
                >
                  <Copy className="h-3 w-3" /> Opener
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Charts Grid Row 1 */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Postings Over Time */}
        <div className="lg:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Sales Postings Over Time (Last 30 Days)
              </h3>
              <p className="text-xs text-zinc-500">Daily new SDR/BDR/AE postings detected</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.postingsOverTime}>
                <defs>
                  <linearGradient id="postingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: axisColor }} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} tickLine={false} axisLine={false} width={28} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="postings"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#postingsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leads by Region Donut */}
        <div className="lg:col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Leads by Region</h3>
          <p className="mb-3 text-xs text-zinc-500">US vs. Europe coverage</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.regionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {metrics.regionData.map((_, i) => (
                    <Cell key={i} fill={REGION_COLORS[i % REGION_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-center gap-4 text-xs">
            {metrics.regionData.map((r, i) => (
              <div key={r.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: REGION_COLORS[i] }} />
                <span className="text-zinc-600 dark:text-zinc-400">{r.name}:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Signal Strength Split */}
        <div className="lg:col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Signal Strength</h3>
          <p className="mb-3 text-xs text-zinc-500">High 70+ · Medium 40-69 · Low &lt;40</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.signalData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {metrics.signalData.map((_, i) => (
                    <Cell key={i} fill={SIGNAL_COLORS[i % SIGNAL_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs">
            {metrics.signalData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: SIGNAL_COLORS[i] }} />
                <span className="text-zinc-600 dark:text-zinc-400">{s.name.split(' ')[0]}:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Grid Row 2 */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Top 10 Companies by Open Roles */}
        <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Top 10 Companies by Open Sales Roles
          </h3>
          <p className="mb-4 text-xs text-zinc-500">Highest immediate onboarding volume</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.topCompanies} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={106}
                  tick={{ fontSize: 11, fill: axisColor }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="roles" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Industries */}
        <div className="lg:col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Accounts by Industry
          </h3>
          <p className="mb-4 text-xs text-zinc-500">B2B SaaS & high-velocity tech verticals</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.industryData} margin={{ bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="industry"
                  tick={{ fontSize: 10, fill: axisColor }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} width={26} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Velocity Leaderboard */}
        <div className="lg:col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Hiring Velocity Leaders
          </h3>
          <p className="mb-4 text-xs text-zinc-500">Fastest sales ramp pace (roles/week)</p>
          <div className="space-y-2.5">
            {metrics.velocityLeaderboard.map((lead, idx) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => onSelectLead(lead)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 px-3 py-2 text-left transition-colors hover:border-indigo-500/40"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-4 font-mono text-[11px] font-semibold text-zinc-400">
                    #{idx + 1}
                  </span>
                  <CompanyAvatar initials={lead.logo.initials} color={lead.logo.color} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {lead.company_name}
                    </div>
                    <div className="text-[10px] text-zinc-500">{lead.country}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <SignalBadge signal={lead.signal_strength} size="xs" />
                  <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {lead.hiring_velocity}/w
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
