import type { Lead } from '../types/lead';

const OPENER_TEMPLATES: Array<(lead: Lead) => string> = [
  (lead) =>
    `Saw ${lead.company_name} is hiring ${lead.open_sales_roles} sales reps right now (including ${lead.role_titles[0] || 'AEs/SDRs'}) — congrats on the GTM push.\nTeams ramping that fast use Letsdojo's AI roleplay + live call coaching to cut ramp time in half; happy to share a free call-scoring link?`,
  (lead) =>
    `Noticed ${lead.company_name} has ${lead.open_sales_roles} open sales postings across ${lead.country} (${lead.hiring_velocity}/wk velocity) — looks like a big onboarding wave ahead.\nLetsdojo lets new reps drill ${lead.industry} objections with AI buyers before touching live pipeline; open to testing a free call-scoring link?`,
  (lead) =>
    `With ${lead.open_sales_roles} sales roles open at ${lead.company_name}, your frontline managers are about to get buried in call reviews and mock demos.\nLetsdojo scores 100% of calls automatically and coaches reps live on calls — want a 60-second sandbox link to score one of your team's recordings?`,
  (lead) =>
    `Congrats on the ${lead.region} sales expansion at ${lead.company_name} — ${lead.open_sales_roles} open roles in ${lead.industry} is a strong signal.\nWe help enablement teams hold human reps (and AI voice agents) to the exact same call rubric from day one. Worth sending over a free call-scoring trial?`,
  (lead) =>
    `Quick question after seeing ${lead.company_name}'s ${lead.open_sales_roles} open sales roles: how are you scaling roleplay and call coaching for the incoming cohort?\nLetsdojo automates pre-call practice and live coaching so new ${lead.role_titles[0] || 'reps'} ramp weeks faster — can I send a no-login scoring demo?`,
];

export async function generateLeadOpener(
  lead: Lead,
  llmApiKey?: string
): Promise<{ text: string; nextVariantIndex: number; usedLlm: boolean }> {
  const nextIndex = ((lead.opener_variant_index ?? 0) + 1) % OPENER_TEMPLATES.length;

  if (llmApiKey && llmApiKey.trim().length > 10) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${llmApiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.7,
          max_tokens: 140,
          messages: [
            {
              role: 'system',
              content:
                'You write ultra-concise 2-line B2B sales openers for Letsdojo (an AI sales coach that trains reps via roleplay, scores every call, and coaches live). Offer a free call-scoring link. No fluff, no subject line, exactly 2 short lines.',
            },
            {
              role: 'user',
              content: `Company: ${lead.company_name} (${lead.industry}, ${lead.country}, ${lead.employee_range} employees). Open sales roles: ${lead.open_sales_roles} (${lead.role_titles.slice(0, 3).join(', ')}). Pain hypothesis: ${lead.pain_hypothesis}`,
            },
          ],
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { text, nextVariantIndex: nextIndex, usedLlm: true };
        }
      }
    } catch {
      // Fallback gracefully to template rotation
    }
  }

  return {
    text: OPENER_TEMPLATES[nextIndex](lead),
    nextVariantIndex: nextIndex,
    usedLlm: false,
  };
}

export function exportLeadsToCsv(leads: Lead[]): string {
  const headers = [
    'Company',
    'Score',
    'Signal',
    'Region',
    'Country',
    'Industry',
    'Employees',
    'Open Sales Roles',
    'Velocity (roles/wk)',
    'Newest Posting',
    'Status',
    'Primary Job Link',
    'Top Target Contact',
    'Why Now',
    'Draft Opener',
    'Notes',
  ];

  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = leads.map((l) => [
    l.company_name,
    l.score,
    l.signal_strength,
    l.region,
    l.country,
    l.industry,
    l.employee_range,
    l.open_sales_roles,
    l.hiring_velocity,
    l.newest_posting_date,
    l.status,
    l.job_link,
    l.target_contacts[0]?.title ?? '',
    l.why_now,
    l.draft_opener.replace(/\n/g, ' '),
    l.notes,
  ]);

  return [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
}
