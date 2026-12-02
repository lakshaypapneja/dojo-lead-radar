import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, GripVertical, DollarSign } from 'lucide-react';
import type { Lead, LeadStatus } from '../types/lead';
import { CompanyAvatar, SignalBadge, STATUS_OPTIONS } from '../components/ui/Badges';
import { ScoreRing } from '../components/ui/ScoreRing';

interface PipelinePageProps {
  leads: Lead[];
  assumedDealSize: number;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onSelectLead: (lead: Lead) => void;
}

const COLUMN_ACCENTS: Record<LeadStatus, string> = {
  New: 'border-t-indigo-500',
  Contacted: 'border-t-sky-500',
  Replied: 'border-t-violet-500',
  'Demo booked': 'border-t-emerald-500',
  'Not a fit': 'border-t-zinc-500',
};

function formatCurrencyCompact(value: number) {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${value}`;
}

export function PipelinePage({
  leads,
  assumedDealSize,
  onUpdateStatus,
  onSelectLead,
}: PipelinePageProps) {
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<LeadStatus | null>(null);

  const handleDrop = (targetStatus: LeadStatus) => {
    if (draggedLeadId) {
      onUpdateStatus(draggedLeadId, targetStatus);
    }
    setDraggedLeadId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Outbound Pipeline Board
          </h1>
          <p className="text-xs text-zinc-500">
            Drag and drop accounts between stages — changes save automatically to localStorage.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-300">
          <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
          Assumed ACV: <strong>${(assumedDealSize / 1000).toFixed(0)}k</strong> / account
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {STATUS_OPTIONS.map((status) => {
          const columnLeads = leads
            .filter((l) => l.status === status)
            .sort((a, b) => b.score - a.score);
          const colValue = status === 'Not a fit' ? 0 : columnLeads.length * assumedDealSize;
          const isDragOver = dragOverColumn === status;

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverColumn(status);
              }}
              onDragLeave={() => setDragOverColumn((cur) => (cur === status ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(status);
              }}
              className={`flex min-h-[540px] flex-col rounded-xl border border-t-2 border-zinc-200 dark:border-zinc-800 ${COLUMN_ACCENTS[status]} transition-colors ${
                isDragOver
                  ? 'bg-indigo-500/8 ring-2 ring-indigo-500/40'
                  : 'bg-zinc-50/70 dark:bg-zinc-900/50'
              }`}
            >
              {/* Column Header */}
              <div className="border-b border-zinc-200 dark:border-zinc-800 px-3.5 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {status}
                  </span>
                  <span className="rounded-md bg-zinc-200/80 dark:bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    {columnLeads.length}
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-mono text-zinc-500">
                  {status === 'Not a fit' ? 'Disqualified' : `Est. ${formatCurrencyCompact(colValue)}`}
                </div>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5 max-h-[68vh]">
                {columnLeads.map((lead) => (
                  <motion.div
                    key={lead.id}
                    layout
                    draggable
                    onDragStart={() => setDraggedLeadId(lead.id)}
                    onDragEnd={() => {
                      setDraggedLeadId(null);
                      setDragOverColumn(null);
                    }}
                    onClick={() => onSelectLead(lead)}
                    className={`group cursor-grab active:cursor-grabbing rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/90 p-3 shadow-2xs transition-all hover:border-indigo-500/45 hover:shadow-md ${
                      draggedLeadId === lead.id ? 'opacity-45 scale-[0.98]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="h-3.5 w-3.5 shrink-0 text-zinc-400 opacity-50 group-hover:opacity-100" />
                        <CompanyAvatar
                          initials={lead.logo.initials}
                          color={lead.logo.color}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {lead.company_name}
                          </div>
                          <div className="truncate text-[10px] text-zinc-500">
                            {lead.country} · {lead.industry}
                          </div>
                        </div>
                      </div>
                      <ScoreRing
                        score={lead.score}
                        signal={lead.signal_strength}
                        size={32}
                        interactive={false}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <SignalBadge signal={lead.signal_strength} size="xs" />
                      <span className="font-mono text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                        {lead.open_sales_roles} roles
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 pt-2 text-[11px]">
                      <span className="truncate text-zinc-500">{lead.target_contacts[0]?.title}</span>
                      <a
                        href={lead.job_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-0.5 font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                      >
                        Job <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </motion.div>
                ))}

                {columnLeads.length === 0 && (
                  <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 py-8 text-center text-[11px] text-zinc-400">
                    Drop lead here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
