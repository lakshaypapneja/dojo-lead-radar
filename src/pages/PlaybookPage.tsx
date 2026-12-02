import { motion } from 'framer-motion';
import {
  Target,
  Sparkles,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Zap,
  ShieldCheck,
  MapPin,
  ArrowRight,
} from 'lucide-react';

export function PlaybookPage() {
  const scoringRules = [
    { label: 'SDR / BDR Cohort Volume', pts: 'Up to 35 pts', desc: 'Hiring multiple SDRs/BDRs at once creates immediate mock-call and cold-call review overload.' },
    { label: 'In-Office / Hybrid Bullpen', pts: '20 pts', desc: 'Austin & DFW in-office/hybrid sales floors rely heavily on live floor energy and fast ramp.' },
    { label: 'Freshness (≤ 14 days)', pts: '20 pts', desc: 'Active postings in the last 14 days mean interviews and onboarding cohorts are happening now.' },
    { label: 'B2B SaaS / Cyber + 50–1k Size', pts: '25 pts', desc: 'High-ACV outbound floors where AI roleplay + call scoring pays back inside 30 days.' },
  ];

  const monthPlan = [
    { week: 'Week 1', title: 'Launch Austin + DFW SDR Wave (100 Emails)', desc: 'Target SDR Managers & Heads of Sales Enablement at High-signal in-office Austin & DFW bullpens with a free cold-call scoring link.' },
    { week: 'Week 2', title: 'Zero-Friction ELG Call-Scoring Sandbox', desc: 'Prospects drop 1 real SDR cold call into Letsdojo (no CRM integration needed), see instant rubric scoring, and share with their VP of Sales.' },
    { week: 'Week 3', title: '14-Day SDR Bullpen Pilot', desc: 'Onboard the incoming SDR cohort onto AI buyer roleplay + 100% cold-call scoring. Track objection-handling lift & ramp speed.' },
    { week: 'Week 4', title: 'Land 3–5 Texas Logos → Expand to AEs & AI Voice', desc: 'Convert pilots into annual deals, expand to AE Live Call Coaching + AI Voice Agent QA, and leverage tight Austin/DFW peer referrals.' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-600/12 via-violet-500/8 to-cyan-500/10 p-6"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/12 px-3 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
          <MapPin className="h-3.5 w-3.5" />
          Texas Beachhead Market Entry Plan · SDR / BDR Route
        </div>
        <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Why Texas (Austin + DFW) First — And Why the SDR/BDR Wedge Wins
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <strong>Beachhead thesis:</strong> Texas (Austin + DFW) ranks <strong>#1 in &ldquo;Actively Hiring&rdquo; urgency in the US (38.9% active)</strong> and is packed with in-office B2B SaaS and Cybersecurity SDR bullpens. Instead of pitching enterprise-wide transformations cold, we enter through the highest-pain seat in the building — <strong>SDR Managers &amp; Heads of Sales Enablement</strong> onboarding new cohorts — with a zero-friction <strong>free cold-call scoring link</strong>.
        </p>
      </motion.div>

      {/* Land & Expand Motion */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-500">
          <Sparkles className="h-3.5 w-3.5" />
          The SDR/BDR Land-and-Expand Motion
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { step: '01 · LAND (SDR/BDR Bullpen)', title: 'AI Cold-Call Roleplay + Auto Scoring', desc: 'Zero-IT free call-scoring link for Austin/DFW SDR Managers drowning in mock calls.' },
            { step: '02 · EXPAND (Account Executives)', title: 'Live In-Call Coaching Copilot', desc: 'Once SDRs convert more pipeline, VPs of Sales roll Letsdojo out to AEs for real-time call guidance.' },
            { step: '03 · UNIFY (Human + AI Voice)', title: 'One Standard for Human & AI SDRs', desc: 'Hold outbound AI voice agents to the exact same scoring rubric as human SDRs across the org.' },
          ].map((stage, i) => (
            <div key={stage.step} className="relative rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-4">
              <div className="font-mono text-[11px] font-semibold text-indigo-500">{stage.step}</div>
              <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{stage.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">{stage.desc}</p>
              {i < 2 && <ArrowRight className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-500 z-10" />}
            </div>
          ))}
        </div>
      </div>

      {/* The 5-Line Experiment */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/6 p-6">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <Target className="h-4 w-4" />
          Week-1 Texas Beachhead Experiment (5 Lines)
        </div>
        <div className="space-y-2.5 text-sm">
          {[
            ['Target:', 'SDR Managers & Sales Enablement heads at Austin + DFW in-office B2B SaaS/Cyber companies actively hiring SDRs/BDRs.'],
            ['Build:', 'Dojo Lead Radar pulls live LinkedIn job proof, tags Metro & Work Mode, and drafts cold-call openers per account.'],
            ['Send:', '100 hyper-relevant emails in Week 1 offering a free cold-call scoring link (no login, no CRM setup).'],
            ['Success:', '15%+ reply rate, 10 demos booked, and 3+ active Austin/DFW SDR bullpen pilots.'],
            ['Decide:', 'Double down across Texas & replicate to NYC/SF/London by Day 30 — or refine the wedge by Day 7.'],
          ].map(([k, v]) => (
            <div key={k} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <p className="text-zinc-800 dark:text-zinc-200">
                <strong className="font-semibold text-zinc-950 dark:text-white">{k}</strong> {v}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Target Goals */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Texas Urgency Benchmark', value: '38.9%', sub: '#1 Actively Hiring rate in the US', icon: Zap },
          { label: 'Week-1 Reply Target', value: '15%+', sub: '100 Austin & DFW SDR/Enablement emails', icon: TrendingUp },
          { label: 'Day-30 Beachhead Goal', value: '3–5 Logos', sub: '10+ demos → 3–5 Texas SDR pilots', icon: ShieldCheck },
        ].map((g) => {
          const Icon = g.icon;
          return (
            <div key={g.label} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{g.label}</span>
                <Icon className="h-4 w-4 text-indigo-500" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-zinc-900 dark:text-zinc-50">{g.value}</div>
              <div className="mt-1 text-xs text-zinc-500">{g.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Scoring Model + 30-Day Execution Plan */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Texas SDR Bullpen Scoring Model (0–100)
          </h2>
          <p className="mt-1 text-xs text-zinc-500">High: 70+ · Medium: 45–69 · Low: &lt;45</p>
          <div className="mt-4 space-y-3">
            {scoringRules.map((rule) => (
              <div key={rule.label} className="rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{rule.label}</span>
                  <span className="rounded-md bg-indigo-500/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {rule.pts}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{rule.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              30-Day Texas Beachhead Execution Plan
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-500">From live Apify signals to first 3–5 Texas reference logos</p>
          <div className="mt-4 space-y-3">
            {monthPlan.map((step) => (
              <div key={step.week} className="flex gap-3">
                <span className="mt-0.5 w-16 shrink-0 rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-1 text-center font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 h-fit">
                  {step.week}
                </span>
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{step.title}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
