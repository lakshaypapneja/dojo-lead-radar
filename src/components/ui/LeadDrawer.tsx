import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ExternalLink,
  Copy,
  Sparkles,
  Linkedin,
  Briefcase,
  Globe,
  Building2,
  Mail,
  Zap,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import type { Lead, LeadStatus } from '../../types/lead';
import { CompanyAvatar, MetroBadge, SignalBadge, STATUS_OPTIONS, WorkModeBadge } from './Badges';
import { ScoreBreakdownBars, ScoreRing } from './ScoreRing';

interface LeadDrawerProps {
  lead: Lead | null;
  onClose: () => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onUpdateNotes: (leadId: string, notes: string) => void;
  onRegenerateOpener: (lead: Lead) => Promise<void>;
  onCopyText: (text: string, label: string) => void;
}

export function LeadDrawer({
  lead,
  onClose,
  onUpdateStatus,
  onUpdateNotes,
  onRegenerateOpener,
  onCopyText,
}: LeadDrawerProps) {
  const [regenerating, setRegenerating] = useState(false);
  const [activeEmailIdx, setActiveEmailIdx] = useState(0);

  const handleRegenerate = async () => {
    if (!lead || regenerating) return;
    setRegenerating(true);
    try {
      await onRegenerateOpener(lead);
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <AnimatePresence>
      {lead && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-2xl flex-col border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 px-6 py-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <CompanyAvatar initials={lead.logo.initials} color={lead.logo.color} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {lead.company_name}
                    </h2>
                    <SignalBadge signal={lead.signal_strength} />
                    {lead.metro && <MetroBadge metro={lead.metro} subHub={lead.sub_hub} />}
                    {lead.work_mode && <WorkModeBadge mode={lead.work_mode} />}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {lead.industry} · {lead.employee_range}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5" />
                      {lead.country} ({lead.region})
                    </span>
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Website <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <ScoreRing
                  score={lead.score}
                  signal={lead.signal_strength}
                  size={48}
                  interactive={false}
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Status + Primary CTA bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-zinc-500">Pipeline status</span>
                  <select
                    value={lead.status}
                    onChange={(e) => onUpdateStatus(lead.id, e.target.value as LeadStatus)}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <a
                  href={lead.job_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  View primary job posting
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Why Now & Pain Hypothesis */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/6 p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    <Zap className="h-3.5 w-3.5" /> Why Now
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {lead.why_now}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/6 p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" /> Pain Hypothesis
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {lead.pain_hypothesis}
                  </p>
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Signal Score Breakdown
                  </h3>
                  <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {lead.score} / 100 pts · {lead.hiring_velocity} roles/wk
                  </span>
                </div>
                <ScoreBreakdownBars breakdown={lead.score_breakdown} />
              </div>

              {/* Draft Opener */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    2-Line Draft Opener
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      disabled={regenerating}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
                    >
                      {regenerating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                      )}
                      Generate opener
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyText(lead.draft_opener, 'Opener')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 px-2.5 py-1 text-xs font-medium text-white dark:text-zinc-900 hover:opacity-90"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-line rounded-lg bg-zinc-50 dark:bg-zinc-900/70 p-3.5 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {lead.draft_opener}
                </p>
              </div>

              {/* Target Contacts */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Target Contacts (Free LinkedIn People Search)
                </h3>
                <div className="space-y-2">
                  {lead.target_contacts.map((contact) => (
                    <div
                      key={contact.title}
                      className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/40 px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {contact.title}
                        </div>
                        <div className="text-xs text-zinc-500">{contact.role_focus}</div>
                      </div>
                      <a
                        href={contact.linkedin_search_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:bg-sky-500/20"
                      >
                        <Linkedin className="h-3.5 w-3.5" />
                        Find on LinkedIn
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3-Email Sequence */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    <Mail className="h-3.5 w-3.5" /> 3-Email Outbound Sequence
                  </h3>
                  <div className="flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 p-1">
                    {lead.email_sequence.map((em, i) => (
                      <button
                        key={em.day}
                        type="button"
                        onClick={() => setActiveEmailIdx(i)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          activeEmailIdx === i
                            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                        }`}
                      >
                        Day {em.day}
                      </button>
                    ))}
                  </div>
                </div>

                {lead.email_sequence[activeEmailIdx] && (
                  <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
                      <div className="text-xs">
                        <span className="text-zinc-500">Subject: </span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {lead.email_sequence[activeEmailIdx].subject}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const em = lead.email_sequence[activeEmailIdx];
                          onCopyText(`Subject: ${em.subject}\n\n${em.body}`, `Day ${em.day} email`);
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                      >
                        <Copy className="h-3 w-3" />
                        Copy email
                      </button>
                    </div>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {lead.email_sequence[activeEmailIdx].body}
                    </p>
                  </div>
                )}
              </div>

              {/* Open Job Postings */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Open Sales Postings ({lead.all_job_links.length})
                  </h3>
                  <span className="text-[11px] text-zinc-500">
                    {lead.oldest_posting_date} → {lead.newest_posting_date}
                  </span>
                </div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {lead.role_titles.map((title) => (
                    <span
                      key={title}
                      className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-700 dark:text-zinc-300"
                    >
                      {title}
                    </span>
                  ))}
                </div>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {lead.all_job_links.map((job, idx) => (
                    <a
                      key={`${job.url}-${idx}`}
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200/70 dark:border-zinc-800/80 px-3 py-2 text-xs hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                          {job.title}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {job.location} · Posted {job.posted_date}
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Account Notes (auto-saved)
                </label>
                <textarea
                  rows={3}
                  value={lead.notes}
                  onChange={(e) => onUpdateNotes(lead.id, e.target.value)}
                  placeholder="Add call notes, champion info, or follow-up context..."
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-3 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
