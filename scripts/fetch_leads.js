#!/usr/bin/env node
/**
 * Dojo Lead Radar — Texas Beachhead (Austin + DFW) Live SDR/BDR Scraper & Validator
 *
 * Public Actor: valig/linkedin-jobs-scraper (Apify Store, 4.73★, Limited Permissions, No Cookies)
 * Pricing: Pay-per-event — $0.0004 per job result ($0.40 per 1,000 results; 2,500 results per $1)
 *
 * Usage:
 *   npm run fetch -- --dry-run        Print plan & cost estimate ($0.00)
 *   npm run fetch                     Live Austin + DFW scrape (~300 postings, ~$0.12, cap $0.60)
 *   npm run fetch -- --rebuild-only   Re-validate & rebuild /data/leads.json from /data/raw_jobs.json ($0.00)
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
const PRICE_PER_RESULT_USD = 0.0004;
const RESULTS_PER_DOLLAR = 2500;

const SEARCH_TITLES = [
  'SDR',
  'BDR',
  'Sales Development Representative',
  'Business Development Representative',
  'SDR Manager',
  'Sales Enablement',
];

const BOOLEAN_QUERY =
  '"Sales Development Representative" OR "Business Development Representative" OR "SDR" OR "BDR" OR "SDR Manager" OR "Sales Enablement"';

const AVATAR_PALETTE = [
  '#6366f1', '#3b82f6', '#8b5cf6', '#06b6d4', '#10b981',
  '#f59e0b', '#ec4899', '#14b8a6', '#f97316', '#0ea5e9',
];

const args = new Set(process.argv.slice(2));
const IS_DRY_RUN = args.has('--dry-run');
const IS_REBUILD_ONLY = args.has('--rebuild-only');

// Strict B2B validation: filter out non-B2B/retail/door-to-door/staffing noise
const EXCLUDE_COMPANY_KEYWORDS = [
  'staffing', 'recruiting', 'recruitment', 'talent', 'robert half', 'randstad', 'insight global',
  'aerotek', 'kelly services', 'solar', 'roofing', 'pest control', 'home remodeling',
  'wireless', 't-mobile', 'verizon', 'at&t authorized', 'retail', 'carmax', 'dealership',
  'fitness', 'gym', 'insurance agency', 'state farm', 'allstate', 'northwestern mutual',
];

const VALID_SALES_TITLE_REGEX =
  /\b(sdr|bdr|sales development|business development|account executive|sales enablement|revenue enablement|outbound|inside sales)\b/i;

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
  const q = encodeURIComponent(`"${companyName}" "${title}" Texas`);
  return `https://www.linkedin.com/search/results/people/?keywords=${q}`;
}

function detectTexasMetro(locationStr, fallbackMetro) {
  const loc = String(locationStr || '').toLowerCase();
  // Ensure it's actually Texas (or matches batch fallback)
  const isOtherState =
    /,\s*(ca|ny|wa|ma|il|co|fl|ga|nc|va|pa|oh|mi|az|ut|nj|ct|md|mn|or|tn|in|mo|wi)\b/i.test(loc) &&
    !loc.includes('tx') &&
    !loc.includes('texas');
  if (isOtherState) return null;

  if (loc.includes('round rock')) return { metro: 'Austin', sub_hub: 'Round Rock' };
  if (loc.includes('cedar park') || loc.includes('georgetown') || loc.includes('austin')) {
    return { metro: 'Austin', sub_hub: 'Austin' };
  }
  if (loc.includes('plano')) return { metro: 'DFW', sub_hub: 'Plano' };
  if (loc.includes('frisco') || loc.includes('mckinney')) return { metro: 'DFW', sub_hub: 'Frisco' };
  if (loc.includes('irving') || loc.includes('las colinas') || loc.includes('coppell')) {
    return { metro: 'DFW', sub_hub: 'Irving' };
  }
  if (loc.includes('fort worth') || loc.includes('arlington') || loc.includes('southlake')) {
    return { metro: 'DFW', sub_hub: 'Fort Worth' };
  }
  if (loc.includes('richardson') || loc.includes('addison') || loc.includes('carrollton') || loc.includes('dallas') || loc.includes('dfw')) {
    return { metro: 'DFW', sub_hub: 'Dallas' };
  }
  if (fallbackMetro === 'Austin') return { metro: 'Austin', sub_hub: 'Austin' };
  if (fallbackMetro === 'DFW') return { metro: 'DFW', sub_hub: 'Dallas' };
  return null;
}

function detectWorkMode(locationStr, descriptionStr) {
  const text = `${locationStr || ''} ${String(descriptionStr || '').slice(0, 1200)}`.toLowerCase();
  if (/\b(on-site|onsite|in-office|in office|5 days in office|five days in office|office-based)\b/.test(text)) {
    return 'In-Office';
  }
  if (/\b(hybrid|3 days in office|4 days in office|2-3 days|in our austin office|in our dallas office|plano office)\b/.test(text)) {
    return 'Hybrid';
  }
  if (/\b(remote|work from home|fully remote|100% remote)\b/.test(text)) {
    return 'Remote';
  }
  // Default for Texas city-specific postings that don't mention remote
  return 'In-Office';
}

function normalizeIndustry(rawIndustry, description = '') {
  const s = `${rawIndustry || ''} ${String(description || '').slice(0, 900)}`.toLowerCase();
  if (s.includes('cyber') || s.includes('security') || s.includes('zero trust') || s.includes('infosec') || s.includes('threat') || s.includes('soc ')) return 'Cybersecurity';
  if (s.includes('fintech') || s.includes('financial') || s.includes('payments') || s.includes('banking') || s.includes('accounting') || s.includes('treasury')) return 'Fintech';
  if (s.includes('human resource') || s.includes('payroll') || s.includes('hr tech') || s.includes('workforce')) return 'HR Tech';
  if (s.includes('marketing') || s.includes('martech') || s.includes('demand gen') || s.includes('advertising')) return 'MarTech';
  if (s.includes('logistic') || s.includes('supply chain') || s.includes('freight') || s.includes('warehouse') || s.includes('fleet')) return 'Logistics Tech';
  if (s.includes('health') || s.includes('medical') || s.includes('clinical') || s.includes('healthcare')) return 'HealthTech';
  if (s.includes('software') || s.includes('saas') || s.includes('cloud') || s.includes('ai ') || s.includes('platform') || s.includes('technology') || s.includes('data')) return 'B2B SaaS';
  return 'B2B Tech & Services';
}

function normalizeEmployeeRange(rawSize, description = '', openRoles = 1) {
  const s = `${rawSize || ''} ${String(description || '').slice(0, 900)}`;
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
  if (lower.includes('fortune 500') || lower.includes('publicly traded') || lower.includes('nasdaq') || lower.includes('nyse')) {
    return '1000-2500';
  }
  if (lower.includes('series c') || lower.includes('series d') || openRoles >= 5) return '500-1000';
  if (lower.includes('series b') || openRoles >= 3) return '250-500';
  if (lower.includes('series a') || lower.includes('startup') || lower.includes('seed')) return '50-100';
  return '100-250';
}

/**
 * Texas SDR Bullpen Scoring Model (0 - 100):
 * - SDR/BDR Volume:         up to 35 pts
 * - In-Office/Hybrid Signal: 20 pts (In-Office=20, Hybrid=16, Remote=6)
 * - Freshness (<=14d):      20 pts (<=14d=20, <=21d=12, else=5)
 * - B2B SaaS/Cyber + Size:  25 pts (Cyber/SaaS=15 + 50-1k size=10)
 */
function scoreTexasLead({ open_sales_roles, sdr_roles_count, work_mode, newest_posting_date, employee_range, industry }) {
  const weightedRoles = Math.max(open_sales_roles, sdr_roles_count * 1.25);
  const roles = Math.min(35, Math.round((Math.min(weightedRoles, 6) / 6) * 35));

  const bullpen = work_mode === 'In-Office' ? 20 : work_mode === 'Hybrid' ? 16 : 6;

  const now = Date.now();
  const newestTs = Date.parse(newest_posting_date) || now;
  const daysAgo = Math.max(0, Math.round((now - newestTs) / 86400000));
  const freshness = daysAgo <= 14 ? 20 : daysAgo <= 21 ? 12 : 5;

  const coreBullpenVerticals = new Set(['Cybersecurity', 'B2B SaaS', 'Fintech', 'MarTech', 'HR Tech']);
  const verticalPts = industry === 'Cybersecurity' || industry === 'B2B SaaS' ? 15 : coreBullpenVerticals.has(industry) ? 12 : 7;
  const sweetSpotSizes = new Set(['50-100', '100-250', '250-500', '500-1000']);
  const sizePts = sweetSpotSizes.has(employee_range) ? 10 : 5;
  const icp = Math.min(25, verticalPts + sizePts);

  const score = Math.min(100, roles + bullpen + freshness + icp);
  const signal_strength = score >= 70 ? 'High' : score >= 45 ? 'Medium' : 'Low';
  return {
    score,
    signal_strength,
    score_breakdown: { roles, bullpen, freshness, icp },
  };
}

function printPlan() {
  const batches = [
    { label: 'Austin, TX (Silicon Hills)', location: 'Austin, Texas, United States', metro: 'Austin', maxItems: 150, maxTotalChargeUsd: 0.30 },
    { label: 'Dallas-Fort Worth, TX (DFW)', location: 'Dallas-Fort Worth Metroplex', metro: 'DFW', maxItems: 150, maxTotalChargeUsd: 0.30 },
  ];

  const totalItems = batches.reduce((acc, b) => acc + b.maxItems, 0);
  const estCost = totalItems * PRICE_PER_RESULT_USD + batches.length * 0.001;
  const hardCap = batches.reduce((acc, b) => acc + b.maxTotalChargeUsd, 0);

  console.log('\n============================================================');
  console.log('  DOJO LEAD RADAR — TEXAS BEACHHEAD (AUSTIN + DFW) SCRAPE');
  console.log('============================================================');
  console.log(`  Actor:              ${ACTOR_DISPLAY} (Public Apify Store, 4.73★)`);
  console.log(`  Pricing model:      Pay-per-event ($${PRICE_PER_RESULT_USD.toFixed(4)}/result | ${RESULTS_PER_DOLLAR} results/$1)`);
  console.log(`  Target niche:       In-Office/Hybrid B2B SaaS & Cyber SDR/BDR Bullpens`);
  console.log(`  Search titles:      ${SEARCH_TITLES.join(', ')}`);
  console.log(`  Posted window:      Last 30 days (datePosted: "r2592000")`);
  batches.forEach((b, i) => {
    console.log(
      `    ${i + 1}. ${b.label.padEnd(28)} limit=${String(b.maxItems).padEnd(4)} cap=$${b.maxTotalChargeUsd.toFixed(2)}  est=$${(b.maxItems * PRICE_PER_RESULT_USD + 0.001).toFixed(3)}`
    );
  });
  console.log('------------------------------------------------------------');
  console.log(`  Total max items:    ${totalItems} postings`);
  console.log(`  Estimated cost:     $${estCost.toFixed(3)} USD`);
  console.log(`  Hard spend cap:     $${hardCap.toFixed(2)} USD`);
  console.log('============================================================\n');

  return batches;
}

async function runBatch(token, batch) {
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
  if (!Array.isArray(items)) throw new Error('Unexpected Apify response format');
  console.log(`[Apify] ${batch.label} returned ${items.length} raw postings.`);
  return items.map((item) => ({ ...item, _batchMetro: batch.metro }));
}

function buildValidatedTexasLeads(rawItems) {
  const byCompany = new Map();
  const seenJobIds = new Set();
  const stats = {
    raw: rawItems.length,
    dupesDropped: 0,
    nonSalesDropped: 0,
    nonB2bDropped: 0,
    nonTexasDropped: 0,
    accepted: 0,
  };

  for (const job of rawItems) {
    const dedupeKey = String(job.id || job.url || job.jobUrl || '');
    if (dedupeKey && seenJobIds.has(dedupeKey)) {
      stats.dupesDropped++;
      continue;
    }
    if (dedupeKey) seenJobIds.add(dedupeKey);

    const companyName = String(job.companyName || job.company?.name || '').trim();
    const title = String(job.title || job.jobTitle || '').trim();
    if (!companyName || !title) continue;

    // 1. Validate sales/SDR/BDR/enablement title
    if (!VALID_SALES_TITLE_REGEX.test(title)) {
      stats.nonSalesDropped++;
      continue;
    }

    // 2. Validate B2B company (exclude retail/staffing/solar/door-to-door noise)
    const lowerCo = companyName.toLowerCase();
    if (EXCLUDE_COMPANY_KEYWORDS.some((kw) => lowerCo.includes(kw))) {
      stats.nonB2bDropped++;
      continue;
    }

    // 3. Validate Texas metro (Austin or DFW)
    const location = String(job.location || '').trim();
    const geo = detectTexasMetro(location, job._batchMetro);
    if (!geo) {
      stats.nonTexasDropped++;
      continue;
    }

    stats.accepted++;
    const key = lowerCo;
    const postedDate = String(job.postedDate || new Date().toISOString()).slice(0, 10);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(postedDate) ? postedDate : new Date().toISOString().slice(0, 10);
    const jobUrl = job.url || job.jobUrl || `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${companyName} ${title}`)}`;
    const website =
      job.companyUrl ||
      job.companyWebsite ||
      `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(companyName)}`;
    const workMode = detectWorkMode(location, job.description);

    if (!byCompany.has(key)) {
      byCompany.set(key, {
        company_name: companyName,
        website,
        industry: normalizeIndustry(job.workType || job.sector || job.industry, job.description),
        metro: geo.metro,
        sub_hub: geo.sub_hub,
        work_modes: [workMode],
        sampleDescription: job.description || '',
        postings: [],
      });
    } else {
      byCompany.get(key).work_modes.push(workMode);
    }

    byCompany.get(key).postings.push({
      title,
      location: location || `${geo.sub_hub}, TX`,
      posted_date: validDate,
      url: jobUrl,
    });
  }

  const leads = [];
  let idx = 1;

  for (const g of byCompany.values()) {
    g.postings.sort((a, b) => (a.posted_date < b.posted_date ? 1 : -1));
    const roleTitles = Array.from(new Set(g.postings.map((p) => p.title)));
    const sdrCount = g.postings.filter((p) => /\b(sdr|bdr|sales development|business development|outbound)\b/i.test(p.title)).length;

    // Pick strongest bullpen work mode (In-Office > Hybrid > Remote)
    const work_mode = g.work_modes.includes('In-Office')
      ? 'In-Office'
      : g.work_modes.includes('Hybrid')
        ? 'Hybrid'
        : 'Remote';

    const employee_range = normalizeEmployeeRange('', g.sampleDescription, g.postings.length);
    const newest_posting_date = g.postings[0].posted_date;
    const oldest_posting_date = g.postings[g.postings.length - 1].posted_date;
    const spanDays = Math.max(1, Math.round((Date.parse(newest_posting_date) - Date.parse(oldest_posting_date)) / 86400000) + 1);
    const hiring_velocity = Number(Math.min(12, g.postings.length / Math.max(1, spanDays / 7)).toFixed(1));

    const { score, signal_strength, score_breakdown } = scoreTexasLead({
      open_sales_roles: g.postings.length,
      sdr_roles_count: sdrCount,
      work_mode,
      newest_posting_date,
      employee_range,
      industry: g.industry,
    });

    const primaryTitle = roleTitles[0] || 'Sales Development Representative';
    const metroLabel = g.metro === 'Austin' ? 'Austin (Silicon Hills)' : `DFW (${g.sub_hub})`;

    leads.push({
      id: `tx-${String(idx++).padStart(3, '0')}`,
      company_name: g.company_name,
      website: g.website,
      logo: {
        initials: getInitials(g.company_name),
        color: hashColor(g.company_name),
      },
      industry: g.industry,
      country: 'United States',
      region: 'US',
      metro: g.metro,
      sub_hub: g.sub_hub,
      work_mode,
      employee_range,
      open_sales_roles: g.postings.length,
      sdr_roles_count: Math.max(1, sdrCount),
      role_titles: roleTitles,
      newest_posting_date,
      oldest_posting_date,
      job_link: g.postings[0].url,
      all_job_links: g.postings,
      hiring_velocity,
      signal_strength,
      score,
      score_breakdown,
      target_contacts: [
        {
          title: 'SDR / BDR Manager',
          role_focus: 'Feels cold-call mock & call-review bottleneck daily',
          linkedin_search_url: buildLinkedInPeopleSearchUrl(g.company_name, 'SDR Manager'),
        },
        {
          title: 'Head of Sales Enablement',
          role_focus: 'Owns SDR onboarding, cold-call rubrics & ELG pilot',
          linkedin_search_url: buildLinkedInPeopleSearchUrl(g.company_name, 'Sales Enablement'),
        },
        {
          title: 'VP of Sales',
          role_focus: 'Owns pipeline creation & SDR-to-AE ramp speed',
          linkedin_search_url: buildLinkedInPeopleSearchUrl(g.company_name, 'VP of Sales'),
        },
      ],
      why_now: `${g.company_name} has ${g.postings.length} live ${work_mode.toLowerCase()} sales ${g.postings.length === 1 ? 'role' : 'roles'} in ${metroLabel} (${primaryTitle}), signaling an active Texas SDR bullpen expansion.`,
      pain_hypothesis: `Ramping new ${g.industry} SDRs/BDRs on a ${work_mode.toLowerCase()} ${g.metro} floor creates an immediate cold-call mock & call-review bottleneck for frontline SDR Managers.`,
      draft_opener: `Saw ${g.company_name} is hiring ${g.postings.length} ${work_mode.toLowerCase()} ${primaryTitle}${g.postings.length > 1 ? 's' : ''} in ${g.sub_hub} — congrats on growing the Texas floor.\nSDR leaders in ${g.metro} use Letsdojo's AI cold-call roleplay + auto call scoring to cut ramp in half; open to a free cold-call scoring link?`,
      opener_variant_index: 0,
      email_sequence: [
        {
          day: 1,
          label: 'Day 1 — Texas SDR Bullpen Opener',
          subject: `Ramping ${g.sub_hub} SDRs at ${g.company_name}`,
          body: `Hi there — noticed ${g.company_name} is actively hiring for ${primaryTitle} (${g.postings.length} open ${work_mode.toLowerCase()} sales ${g.postings.length === 1 ? 'role' : 'roles'}) in ${g.sub_hub}.\n\nWhen Texas SDR bullpens onboard new reps, SDR Managers usually lose 10+ hours/week to mock cold calls and random call spot-checks. Letsdojo lets new reps drill ${g.industry} cold-call objections with AI buyers before dialing live — and scores 100% of calls automatically.\n\nWant me to send a free cold-call scoring link your team can test on one recorded call (no login or CRM setup)?`,
        },
        {
          day: 4,
          label: 'Day 4 — SDR Manager Bottleneck Follow-up',
          subject: `Re: Ramping ${g.sub_hub} SDRs at ${g.company_name}`,
          body: `Quick follow-up — most ${g.metro} ${g.industry} sales leaders tell us their biggest hidden leak isn't hiring SDRs, it's reps burning live accounts during weeks 2–8.\n\nWith Letsdojo, new BDRs practice your exact opener and objection handling on AI buyers first, then get live in-call coaching cues on real dials.\n\nHappy to share a 60-second interactive call-scoring link if you'd like to benchmark one call.`,
        },
        {
          day: 9,
          label: 'Day 9 — Breakup + Human/AI SDR Benchmark',
          subject: `Closing the loop on ${g.company_name}'s ${g.metro} SDR ramp`,
          body: `I'll keep this short — if cold-call roleplay and automated call scoring aren't a priority for this hiring wave, no worries.\n\nWhenever you want to grade both human SDRs and AI voice agents on the exact same rubric, our self-serve call-scoring link is here.\n\nBest of luck with the ${g.sub_hub} expansion!`,
        },
      ],
      status: 'New',
      notes: '',
      is_sample: false,
    });
  }

  leads.sort((a, b) => b.score - a.score || b.open_sales_roles - a.open_sales_roles);
  return { leads, stats };
}

async function main() {
  const batches = printPlan();
  if (IS_DRY_RUN) {
    console.log('[Dry Run] Complete. Spent $0.00.');
    return;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  let rawItems = [];

  if (IS_REBUILD_ONLY) {
    const rawJson = JSON.parse(fs.readFileSync(RAW_JOBS_PATH, 'utf8'));
    rawItems = Array.isArray(rawJson) ? rawJson : rawJson.items || [];
    console.log(`[Rebuild] Loaded ${rawItems.length} raw postings from ${RAW_JOBS_PATH}.`);
  } else {
    const token = process.env.APIFY_TOKEN;
    if (!token || token.includes('your_token_here')) {
      console.error('[Error] APIFY_TOKEN missing in .env');
      process.exit(1);
    }

    for (const batch of batches) {
      const items = await runBatch(token, batch);
      rawItems.push(...items);
    }

    fs.writeFileSync(
      RAW_JOBS_PATH,
      JSON.stringify(
        {
          is_sample: false,
          niche: 'Texas (Austin + DFW) SDR/BDR Bullpens',
          actor: ACTOR_DISPLAY,
          fetched_at: new Date().toISOString(),
          total_items: rawItems.length,
          items: rawItems,
        },
        null,
        2
      )
    );
  }

  const { leads, stats } = buildValidatedTexasLeads(rawItems);
  const austinCount = leads.filter((l) => l.metro === 'Austin').length;
  const dfwCount = leads.filter((l) => l.metro === 'DFW').length;
  const inOffice = leads.filter((l) => l.work_mode === 'In-Office').length;
  const hybrid = leads.filter((l) => l.work_mode === 'Hybrid').length;
  const remote = leads.filter((l) => l.work_mode === 'Remote').length;

  const dataset = {
    meta: {
      is_sample: false,
      niche: 'Texas Beachhead — Austin + DFW B2B SDR/BDR Bullpens',
      generated_at: new Date().toISOString(),
      source: `Apify Live Texas Scrape (${ACTOR_DISPLAY})`,
      actor: ACTOR_DISPLAY,
      total_raw_jobs: rawItems.length,
      validation: stats,
      total_leads: leads.length,
    },
    leads,
  };

  fs.writeFileSync(LEADS_PATH, JSON.stringify(dataset, null, 2));

  console.log('\n============================================================');
  console.log('  DATA VALIDATION REPORT — TEXAS (AUSTIN + DFW)');
  console.log('============================================================');
  console.log(`  Raw postings scraped:    ${stats.raw}`);
  console.log(`  Duplicates removed:      -${stats.dupesDropped}`);
  console.log(`  Non-sales titles dropped:-${stats.nonSalesDropped}`);
  console.log(`  Non-B2B/retail dropped:  -${stats.nonB2bDropped}`);
  console.log(`  Non-Texas dropped:       -${stats.nonTexasDropped}`);
  console.log(`  Validated TX postings:   ${stats.accepted}`);
  console.log(`  Unique TX B2B companies: ${leads.length} (Austin: ${austinCount} | DFW: ${dfwCount})`);
  console.log(`  Work mode split:         In-Office: ${inOffice} | Hybrid: ${hybrid} | Remote: ${remote}`);
  console.log('============================================================');
  console.log('  Top 10 Validated Texas SDR/BDR Bullpens:');
  leads.slice(0, 10).forEach((l, i) => {
    console.log(
      `   ${String(i + 1).padStart(2)}. ${l.company_name.padEnd(26)} score=${l.score} (${l.signal_strength}) | ${l.metro}/${l.sub_hub} | ${l.work_mode} | ${l.open_sales_roles} roles | ${l.industry}`
    );
  });
  console.log('============================================================\n');
}

main().catch((err) => {
  console.error(`[Fatal] ${err.message}`);
  process.exit(1);
});
