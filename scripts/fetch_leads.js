#!/usr/bin/env node
/**
 * Dojo Lead Radar — Apify LinkedIn Jobs Fetcher & Local Lead Builder
 *
 * Public Actor: valig/linkedin-jobs-scraper (Apify Store, 4.73★, Limited Permissions, No Cookies)
 * Pricing: Pay-per-event — $0.0004 per job result ($0.40 per 1,000 results; 2,500 results per $1) + $0.001 actor start
 *
 * Usage:
 *   npm run fetch -- --dry-run        Print plan & cost estimate (spends $0.00)
 *   npm run fetch -- --test           Tiny 10-result test run (~$0.005, cap $0.10)
 *   npm run fetch                     Main run: 400 postings (200 US + 200 EU, ~$0.17, cap $2.00)
 *   npm run fetch -- --rebuild-only   Rebuild /data/leads.json from existing /data/raw_jobs.json ($0.00)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const RAW_JOBS_PATH = path.join(DATA_DIR, 'raw_jobs.json');
const LEADS_PATH = path.join(DATA_DIR, 'leads.json');

const ACTOR_ID = 'valig~linkedin-jobs-scraper';
const ACTOR_DISPLAY = 'valig/linkedin-jobs-scraper';
const PRICE_PER_RESULT_USD = 0.0004; // $0.40 per 1,000 results (Free tier)
const RESULTS_PER_DOLLAR = 2500;

const SEARCH_TITLES = [
  'SDR',
  'BDR',
  'Sales Development Representative',
  'Business Development Representative',
  'Account Executive',
  'Sales Enablement',
];

const BOOLEAN_QUERY =
  '"SDR" OR "BDR" OR "Sales Development Representative" OR "Business Development Representative" OR "Account Executive" OR "Sales Enablement"';

const EU_COUNTRIES = [
  'United Kingdom',
  'Germany',
  'France',
  'Netherlands',
  'Ireland',
  'Sweden',
];

const AVATAR_PALETTE = [
  '#6366f1', '#3b82f6', '#8b5cf6', '#06b6d4', '#10b981',
  '#f59e0b', '#ec4899', '#14b8a6', '#f97316', '#0ea5e9',
];

const args = new Set(process.argv.slice(2));
const IS_DRY_RUN = args.has('--dry-run');
const IS_TEST = args.has('--test');
const IS_REBUILD_ONLY = args.has('--rebuild-only');

function hashColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function getInitials(name) {
  const parts = String(name || 'CO').replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/);
  if (!parts[0]) return 'CO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function buildLinkedInPeopleSearchUrl(companyName, title) {
  const q = encodeURIComponent(`"${companyName}" "${title}"`);
  return `https://www.linkedin.com/search/results/people/?keywords=${q}`;
}

function normalizeCountry(locationStr, fallbackRegion, fallbackCountry) {
  const loc = String(locationStr || '').toLowerCase();
  if (loc.includes('united kingdom') || loc.includes('london') || loc.includes('manchester') || loc.includes('england') || loc.includes('scotland') || loc.includes(', uk')) {
    return { country: 'United Kingdom', region: 'Europe' };
  }
  if (loc.includes('germany') || loc.includes('deutschland') || loc.includes('berlin') || loc.includes('munich') || loc.includes('münchen') || loc.includes('frankfurt') || loc.includes('hamburg')) {
    return { country: 'Germany', region: 'Europe' };
  }
  if (loc.includes('france') || loc.includes('paris') || loc.includes('lyon') || loc.includes('île-de-france')) {
    return { country: 'France', region: 'Europe' };
  }
  if (loc.includes('netherlands') || loc.includes('amsterdam') || loc.includes('rotterdam') || loc.includes('utrecht')) {
    return { country: 'Netherlands', region: 'Europe' };
  }
  if (loc.includes('ireland') || loc.includes('dublin') || loc.includes('cork')) {
    return { country: 'Ireland', region: 'Europe' };
  }
  if (loc.includes('sweden') || loc.includes('stockholm') || loc.includes('gothenburg') || loc.includes('malmö')) {
    return { country: 'Sweden', region: 'Europe' };
  }
  if (fallbackCountry && fallbackRegion === 'Europe') {
    return { country: fallbackCountry, region: 'Europe' };
  }
  return { country: 'United States', region: 'US' };
}

function normalizeIndustry(rawIndustry, description = '') {
  const s = `${rawIndustry || ''} ${String(description || '').slice(0, 600)}`.toLowerCase();
  if (s.includes('cyber') || s.includes('security') || s.includes('zero trust') || s.includes('infosec')) return 'Cybersecurity';
  if (s.includes('fintech') || s.includes('financial') || s.includes('payments') || s.includes('banking') || s.includes('accounting')) return 'Fintech';
  if (s.includes('human resource') || s.includes('recruiting') || s.includes('talent') || s.includes('payroll') || s.includes('hr tech')) return 'HR Tech';
  if (s.includes('marketing') || s.includes('advertising') || s.includes('martech') || s.includes('demand gen')) return 'MarTech';
  if (s.includes('logistic') || s.includes('supply chain') || s.includes('freight') || s.includes('warehouse') || s.includes('inventory')) return 'Logistics Tech';
  if (s.includes('health') || s.includes('medical') || s.includes('biotech') || s.includes('clinical')) return 'HealthTech';
  if (s.includes('software') || s.includes('saas') || s.includes('cloud') || s.includes('technology') || s.includes('internet') || s.includes('ai ')) return 'B2B SaaS';
  return 'B2B Tech & Services';
}

function normalizeEmployeeRange(rawSize, description = '', openRoles = 1) {
  const s = `${rawSize || ''} ${String(description || '').slice(0, 800)}`;
  const empMatch = s.match(/(\d[\d,]{1,5})\+?\s*(?:employees|team members|people|staff)/i);
  if (empMatch) {
    const count = Number(empMatch[1].replace(/,/g, ''));
    if (count < 100) return '50-100';
    if (count < 250) return '100-250';
    if (count < 500) return '250-500';
    if (count < 1000) return '500-1000';
    if (count < 2500) return '1000-2500';
    return '2500-5000';
  }
  const lower = s.toLowerCase();
  if (lower.includes('fortune 500') || lower.includes('global leader') || lower.includes('publicly traded') || lower.includes('nasdaq') || lower.includes('nyse')) {
    return '1000-2500';
  }
  if (lower.includes('series c') || lower.includes('series d') || openRoles >= 6) return '500-1000';
  if (lower.includes('series b') || openRoles >= 3) return '250-500';
  if (lower.includes('series a') || lower.includes('startup') || lower.includes('seed')) return '50-100';
  return '100-250';
}

function scoreLead({ open_sales_roles, newest_posting_date, employee_range, industry }) {
  const roles = Math.min(40, Math.round((Math.min(open_sales_roles, 10) / 10) * 40));
  const now = Date.now();
  const newestTs = Date.parse(newest_posting_date) || now;
  const daysAgo = Math.max(0, Math.round((now - newestTs) / (1000 * 60 * 60 * 24)));
  const freshness = daysAgo <= 14 ? 20 : daysAgo <= 21 ? 10 : 4;
  const sweetSpotSizes = new Set(['50-100', '100-250', '250-500', '500-1000']);
  const size = sweetSpotSizes.has(employee_range) ? 20 : 10;
  const coreTech = new Set(['B2B SaaS', 'Cybersecurity', 'Fintech', 'HR Tech', 'MarTech', 'Logistics Tech']);
  const industryPts = coreTech.has(industry) ? 20 : 10;

  const score = Math.min(100, roles + freshness + size + industryPts);
  const signal_strength = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low';
  return { score, signal_strength, score_breakdown: { roles, freshness, size, industry: industryPts } };
}

function printPlan() {
  const batches = IS_TEST
    ? [{ label: 'Tiny Test (US)', location: 'United States', maxItems: 10, maxTotalChargeUsd: 0.10 }]
    : [
        { label: 'US Sales Postings', location: 'United States', maxItems: 220, maxTotalChargeUsd: 0.50 },
        { label: 'UK Sales Postings', location: 'United Kingdom', maxItems: 65, maxTotalChargeUsd: 0.20 },
        { label: 'Germany Sales Postings', location: 'Germany', maxItems: 45, maxTotalChargeUsd: 0.15 },
        { label: 'France Sales Postings', location: 'France', maxItems: 35, maxTotalChargeUsd: 0.15 },
        { label: 'Netherlands Sales Postings', location: 'Netherlands', maxItems: 30, maxTotalChargeUsd: 0.15 },
        { label: 'Ireland Sales Postings', location: 'Ireland', maxItems: 30, maxTotalChargeUsd: 0.15 },
        { label: 'Sweden Sales Postings', location: 'Sweden', maxItems: 25, maxTotalChargeUsd: 0.15 },
      ];

  const totalItems = batches.reduce((acc, b) => acc + b.maxItems, 0);
  const estCost = totalItems * PRICE_PER_RESULT_USD + batches.length * 0.001;
  const hardCap = batches.reduce((acc, b) => acc + b.maxTotalChargeUsd, 0);

  console.log('\n============================================================');
  console.log('  DOJO LEAD RADAR — APIFY SCRAPE PLAN & COST ESTIMATE');
  console.log('============================================================');
  console.log(`  Actor:              ${ACTOR_DISPLAY} (Public Apify Store, 4.73★, No Cookies)`);
  console.log(`  Pricing model:      Pay-per-event ($${PRICE_PER_RESULT_USD.toFixed(4)}/result | ${RESULTS_PER_DOLLAR} results/$1)`);
  console.log(`  Mode:               ${IS_DRY_RUN ? 'DRY RUN (spends $0.00)' : IS_TEST ? 'TINY TEST (10 items)' : 'MAIN SCRAPE (sequential)'}`);
  console.log(`  Search titles:      ${SEARCH_TITLES.join(', ')}`);
  console.log(`  Posted window:      Last 30 days (datePosted: "r2592000")`);
  console.log('  Execution batches (sequential, no parallel runs, no blind retries):');
  batches.forEach((b, i) => {
    console.log(
      `    ${i + 1}. ${b.label.padEnd(26)} limit=${String(b.maxItems).padEnd(4)} maxTotalChargeUsd=$${b.maxTotalChargeUsd.toFixed(2)}  est=$${(b.maxItems * PRICE_PER_RESULT_USD + 0.001).toFixed(3)}`
    );
  });
  console.log('------------------------------------------------------------');
  console.log(`  Total max items:    ${totalItems} postings`);
  console.log(`  Estimated cost:     $${estCost.toFixed(3)} USD`);
  console.log(`  Hard spend cap:     $${hardCap.toFixed(2)} USD (budget: $5.00, reserve: ~$${(5 - estCost).toFixed(2)})`);
  console.log(`  Raw output file:    ${RAW_JOBS_PATH}`);
  console.log(`  Leads output file:  ${LEADS_PATH}`);
  console.log(`  Enrichment:         FREE (LinkedIn people-search URLs + templates${process.env.LLM_API_KEY ? ' + optional LLM_API_KEY detected' : ''})`);
  console.log('============================================================\n');

  return batches;
}

async function runActorSequential(token, batch) {
  const inputPayload = {
    keywords: BOOLEAN_QUERY,
    location: batch.location,
    datePosted: 'r2592000',
    limit: batch.maxItems,
  };

  const url = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items?maxTotalChargeUsd=${batch.maxTotalChargeUsd.toFixed(2)}&clean=true`;
  console.log(`[Apify] Running ${batch.label} (limit=${batch.maxItems}, hard cap=$${batch.maxTotalChargeUsd.toFixed(2)})...`);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(inputPayload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Apify run failed (${response.status}): ${errText.slice(0, 300)}`);
  }

  const items = await response.json();
  if (!Array.isArray(items)) {
    throw new Error('Unexpected Apify response format (expected JSON array).');
  }

  console.log(`[Apify] ${batch.label} returned ${items.length} postings.`);
  const isUs = batch.location === 'United States';
  return items.map((item) => ({
    ...item,
    _batchRegion: isUs ? 'US' : 'Europe',
    _batchCountry: batch.location,
  }));
}

async function maybeGenerateLlmOpener(lead) {
  const key = process.env.LLM_API_KEY;
  if (!key || key.trim().length < 10) return null;
  const base = (process.env.LLM_API_BASE || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'gpt-4o-mini';

  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 130,
        messages: [
          {
            role: 'system',
            content:
              'Write a crisp 2-line B2B sales opener for Letsdojo (AI sales roleplay, call scoring, and live call coaching). Offer a free call-scoring link.',
          },
          {
            role: 'user',
            content: `Company: ${lead.company_name} (${lead.industry}, ${lead.country}). Open sales roles: ${lead.open_sales_roles} (${lead.role_titles.slice(0, 3).join(', ')}).`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

async function buildLeadsFromRawJobs(rawItems) {
  const byCompany = new Map();
  const seenJobIds = new Set();

  for (const job of rawItems) {
    const dedupeKey = String(job.id || job.url || job.jobUrl || '');
    if (dedupeKey && seenJobIds.has(dedupeKey)) continue;
    if (dedupeKey) seenJobIds.add(dedupeKey);

    const companyName = String(
      job.companyName || job.company?.name || job.organization || ''
    ).trim();
    if (!companyName) continue;

    const key = companyName.toLowerCase();
    const title = String(job.title || job.jobTitle || 'Account Executive').trim();
    const location = String(job.location || job.jobLocation || '').trim();
    const postedRaw = job.postedDate || job.postedAt || job.publishedAt || new Date().toISOString();
    const postedDate = String(postedRaw).slice(0, 10);
    const jobUrl =
      job.url || job.jobUrl || job.link || `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${companyName} ${title}`)}`;
    const website =
      job.companyUrl ||
      job.companyWebsite ||
      job.company?.website ||
      `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(companyName)}`;

    if (!byCompany.has(key)) {
      const geo = normalizeCountry(location, job._batchRegion, job._batchCountry);
      byCompany.set(key, {
        company_name: companyName,
        website,
        industry: normalizeIndustry(job.workType || job.sector || job.industry, job.description),
        country: geo.country,
        region: geo.region,
        rawSize: job.employeeRange || job.company?.employeeCount || '',
        sampleDescription: job.description || '',
        postings: [],
      });
    }

    byCompany.get(key).postings.push({
      title,
      location: location || byCompany.get(key).country,
      posted_date: /^\d{4}-\d{2}-\d{2}$/.test(postedDate) ? postedDate : new Date().toISOString().slice(0, 10),
      url: jobUrl,
    });
  }

  const leads = [];
  let idx = 1;

  for (const group of byCompany.values()) {
    group.postings.sort((a, b) => (a.posted_date < b.posted_date ? 1 : -1));
    const employee_range = normalizeEmployeeRange(group.rawSize, group.sampleDescription, group.postings.length);
    group.employee_range = employee_range;
    const roleTitles = Array.from(new Set(group.postings.map((p) => p.title)));
    const newest_posting_date = group.postings[0].posted_date;
    const oldest_posting_date = group.postings[group.postings.length - 1].posted_date;
    const spanDays = Math.max(
      1,
      Math.round((Date.parse(newest_posting_date) - Date.parse(oldest_posting_date)) / 86400000) + 1
    );
    const hiring_velocity = Number(Math.min(14, group.postings.length / Math.max(1, spanDays / 7)).toFixed(1));

    const { score, signal_strength, score_breakdown } = scoreLead({
      open_sales_roles: group.postings.length,
      newest_posting_date,
      employee_range: group.employee_range,
      industry: group.industry,
    });

    const primaryTitle = roleTitles[0] || 'Account Executive';
    const lead = {
      id: `live-${String(idx++).padStart(3, '0')}`,
      company_name: group.company_name,
      website: group.website,
      logo: {
        initials: getInitials(group.company_name),
        color: hashColor(group.company_name),
      },
      industry: group.industry,
      country: group.country,
      region: group.region,
      employee_range: group.employee_range,
      open_sales_roles: group.postings.length,
      role_titles: roleTitles,
      newest_posting_date,
      oldest_posting_date,
      job_link: group.postings[0].url,
      all_job_links: group.postings,
      hiring_velocity,
      signal_strength,
      score,
      score_breakdown,
      target_contacts: [
        {
          title: 'VP of Sales',
          role_focus: 'Owns quota attainment & rep ramp speed',
          linkedin_search_url: buildLinkedInPeopleSearchUrl(group.company_name, 'VP of Sales'),
        },
        {
          title: 'Head of Sales Enablement',
          role_focus: 'Owns onboarding, roleplay & call coaching',
          linkedin_search_url: buildLinkedInPeopleSearchUrl(group.company_name, 'Head of Sales Enablement'),
        },
        {
          title: 'Chief Revenue Officer',
          role_focus: 'Executive sponsor for revenue productivity',
          linkedin_search_url: buildLinkedInPeopleSearchUrl(group.company_name, 'Chief Revenue Officer'),
        },
      ],
      why_now: `${group.company_name} has ${group.postings.length} open sales ${group.postings.length === 1 ? 'role' : 'roles'} in ${group.country} (${hiring_velocity}/wk), signaling an active onboarding wave.`,
      pain_hypothesis: `Ramping ${group.postings.length} new ${group.industry} reps stretches frontline managers on call reviews and roleplay without automated coaching.`,
      draft_opener: `Saw ${group.company_name} is hiring ${group.postings.length} sales reps right now (including ${primaryTitle}) — congrats on the GTM push.\nTeams ramping that fast use Letsdojo's AI roleplay + live call coaching to cut ramp time in half; happy to share a free call-scoring link?`,
      opener_variant_index: 0,
      email_sequence: [
        {
          day: 1,
          label: 'Day 1 — Signal Opener',
          subject: `Ramping ${group.postings.length} new sales hires at ${group.company_name}`,
          body: `Hi there — noticed ${group.company_name} has ${group.postings.length} open sales postings right now (including ${primaryTitle}).\n\nWhen teams add reps at this pace, managers become the bottleneck on call reviews and roleplay. Letsdojo gives every rep AI buyer roleplays, automatic call scoring, and live call coaching.\n\nWant me to send a free call-scoring link your team can test on one call?`,
        },
        {
          day: 4,
          label: 'Day 4 — Ramp Bottleneck Follow-up',
          subject: `Re: Ramping ${group.postings.length} new sales hires at ${group.company_name}`,
          body: `Quick follow-up — most ${group.industry} sales leaders tell us their biggest hidden cost during a hiring wave is month 2–4 ramp time.\n\nWith Letsdojo, new ${primaryTitle}s drill your exact objections before touching live pipeline. Open to a quick 12-minute look this week?`,
        },
        {
          day: 9,
          label: 'Day 9 — Breakup + Value Drop',
          subject: `Closing the loop on ${group.company_name}'s sales ramp`,
          body: `I'll keep this brief — if sales ramp and live coaching aren't top of mind this quarter, no worries.\n\nWhenever you want to benchmark human reps and AI voice agents on the same call rubric, here's our free call-scoring link.`,
        },
      ],
      status: 'New',
      notes: '',
      is_sample: false,
    };

    if (process.env.LLM_API_KEY && idx <= 25) {
      const llmOpener = await maybeGenerateLlmOpener(lead);
      if (llmOpener) lead.draft_opener = llmOpener;
    }

    leads.push(lead);
  }

  leads.sort((a, b) => b.score - a.score || b.open_sales_roles - a.open_sales_roles);
  return leads;
}

async function main() {
  const batches = printPlan();

  if (IS_DRY_RUN) {
    console.log('[Dry Run] Complete. No Apify API calls were made and $0.00 was spent.');
    return;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });

  let rawItems = [];

  if (IS_REBUILD_ONLY) {
    if (!fs.existsSync(RAW_JOBS_PATH)) {
      console.error(`[Error] ${RAW_JOBS_PATH} does not exist. Run a live scrape first.`);
      process.exit(1);
    }
    const rawJson = JSON.parse(fs.readFileSync(RAW_JOBS_PATH, 'utf8'));
    rawItems = Array.isArray(rawJson) ? rawJson : rawJson.items || [];
    console.log(`[Rebuild] Loaded ${rawItems.length} raw postings from ${RAW_JOBS_PATH}.`);
  } else {
    const token = process.env.APIFY_TOKEN;
    if (!token || token.includes('your_token_here')) {
      console.error('[Error] APIFY_TOKEN is missing in .env. Copy .env.example to .env and add your token.');
      process.exit(1);
    }

    for (const batch of batches) {
      const batchItems = await runActorSequential(token, batch);
      rawItems.push(...batchItems);
    }

    fs.writeFileSync(
      RAW_JOBS_PATH,
      JSON.stringify(
        {
          is_sample: false,
          actor: ACTOR_DISPLAY,
          fetched_at: new Date().toISOString(),
          total_items: rawItems.length,
          items: rawItems,
        },
        null,
        2
      )
    );
    console.log(`[Saved] Raw scrape output written to ${RAW_JOBS_PATH} (${rawItems.length} postings).`);
  }

  const leads = await buildLeadsFromRawJobs(rawItems);
  const dataset = {
    meta: {
      is_sample: false,
      generated_at: new Date().toISOString(),
      source: `Apify Live Scrape (${ACTOR_DISPLAY})`,
      actor: ACTOR_DISPLAY,
      total_raw_jobs: rawItems.length,
      total_leads: leads.length,
    },
    leads,
  };

  fs.writeFileSync(LEADS_PATH, JSON.stringify(dataset, null, 2));
  console.log(`[Done] Built ${leads.length} live leads in ${LEADS_PATH}.`);
  console.log('       Open the dashboard and click the "Live data" toggle in the header!');
}

main().catch((err) => {
  console.error(`[Fatal] ${err.message}`);
  process.exit(1);
});
