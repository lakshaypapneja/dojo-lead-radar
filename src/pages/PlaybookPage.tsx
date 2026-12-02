import { motion } from 'framer-motion';
import {
  Target,
  Sparkles,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Zap,
  ShieldCheck,
} from 'lucide-react';

export function PlaybookPage() {
  const scoringRules = [
    { label: 'Open Sales Roles', pts: 'Up to 40 pts', desc: 'More open SDR/BDR/AE roles = sharper immediate onboarding & call-review bottleneck.' },
    { label: 'Freshness (≤ 14 days)', pts: '20 pts', desc: 'Posted in the last 14 days means budget is live and interviews are happening now.' },
    { label: 'Company Size (50–1,000)', pts: '20 pts', desc: 'Fast-growing B2B sweet spot: big enough to feel ramp pain, agile enough to buy quickly.' },
    { label: 'B2B SaaS / Tech Vertical', pts: '20 pts', desc: 'High-ACV consultative sales motion where AI roleplay + live call coaching drives ROI.' },
  ];

  const weekPlan = [
    { day: 'Day 1', title: 'Scan & Segment', desc: 'Filter to High-signal (70+) US & EU accounts with 5+ open sales roles posted in the last 14 days.' },
    { day: 'Day 2', title: 'Enrich Champions', desc: 'Use one-click LinkedIn people-search links to pull 100 Heads of Sales Enablement & VPs of Sales.' },
    { day: 'Day 3–4', title: 'Launch Wave 1 (100 Emails)', desc: 'Send personalized Day 1 openers citing the exact open roles + a frictionless free call-scoring link.' },
    { day: 'Day 5', title: 'Follow-Up & Social Touch', desc: 'Trigger Day 4 ramp-bottleneck follow-up and engage with hiring managers posting roles on LinkedIn.' },
    { day: 'Day 6–7', title: 'Score Results & Decide', desc: 'Track reply rate (target 15%+) and demos booked (target 10). Kill or double down by day 7.' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-600/12 via-zinc-900/5 to-cyan-500/10 p-6"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/12 px-3 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Letsdojo GTM Outbound Playbook
        </div>
        <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          How Signal-Based Lead Radar Works
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <strong>Core insight:</strong> When a B2B company is actively hiring multiple SDRs, BDRs,
          and AEs, they are about to onboard a wave of new reps. Frontline managers become the
          bottleneck on mock calls and call reviews. The job posting itself is verifiable proof of
          upcoming ramp pain — making it the highest-intent trigger for Letsdojo&apos;s AI sales coach
          (roleplay, call scoring, live coaching, and AI voice agent QA).
        </p>
      </motion.div>

      {/* The 5-Line Experiment */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/6 p-6">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <Target className="h-4 w-4" />
          The Experiment in Five Lines
        </div>
        <div className="space-y-2.5 text-sm">
          {[
            ['Target:', 'Sales enablement heads at US/EU B2B companies with 5+ open sales roles in 30 days.'],
            ['Build:', 'Agent finds, researches, and drafts per account.'],
            ['Send:', '100 emails in week 1 with a free call-scoring link as the offer.'],
            ['Success:', '15% reply rate, 10 demos.'],
            ['Decide:', 'Kill or double down by day 7.'],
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
          { label: 'Week 1 Send Volume', value: '100', sub: 'High-signal US & EU accounts', icon: Zap },
          { label: 'Target Reply Rate', value: '15%+', sub: 'Benchmark vs. 2–3% cold average', icon: TrendingUp },
          { label: 'Target Demos Booked', value: '10', sub: 'Via free call-scoring link offer', icon: ShieldCheck },
        ].map((g) => {
          const Icon = g.icon;
          return (
            <div
              key={g.label}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5"
            >
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{g.label}</span>
                <Icon className="h-4 w-4 text-indigo-500" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                {g.value}
              </div>
              <div className="mt-1 text-xs text-zinc-500">{g.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Scoring Model + 7-Day Plan */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Transparent 100-Point Scoring Model
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            High signal: 70+ · Medium signal: 40–69 · Low signal: &lt;40
          </p>
          <div className="mt-4 space-y-3">
            {scoringRules.map((rule) => (
              <div
                key={rule.label}
                className="rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {rule.label}
                  </span>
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
              7-Day Outbound Execution Plan
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Repeatable weekly sprint from signal detection to booked demos
          </p>
          <div className="mt-4 space-y-3">
            {weekPlan.map((step) => (
              <div key={step.day} className="flex gap-3">
                <span className="mt-0.5 w-14 shrink-0 rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-1 text-center font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 h-fit">
                  {step.day}
                </span>
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {step.title}
                  </div>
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
