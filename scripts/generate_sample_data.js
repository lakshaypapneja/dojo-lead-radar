/**
 * Generates 60 realistic SAMPLE leads for Dojo Lead Radar.
 * Clearly flagged as sample data (is_sample: true).
 * Run with: node scripts/generate_sample_data.js
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');

const AVATAR_PALETTE = [
  '#6366f1', // indigo
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#0ea5e9', // sky
];

function hashColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function getInitials(name) {
  const parts = name.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function daysAgoIso(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function buildLinkedInPeopleSearchUrl(companyName, title) {
  const q = encodeURIComponent(`"${companyName}" "${title}"`);
  return `https://www.linkedin.com/search/results/people/?keywords=${q}`;
}

function scoreLead({ open_sales_roles, newest_days_ago, employee_range, industry }) {
  // Open sales roles: up to 40 points
  const roles = Math.min(40, Math.round((Math.min(open_sales_roles, 10) / 10) * 40));
  // Posted in last 14 days: 20 points (else partial decay)
  const freshness = newest_days_ago <= 14 ? 20 : newest_days_ago <= 21 ? 10 : 4;
  // Company size 50-1000 employees: 20 points
  const sweetSpotSizes = new Set(['50-100', '100-250', '250-500', '500-1000']);
  const size = sweetSpotSizes.has(employee_range) ? 20 : 10;
  // B2B SaaS / tech industry: 20 points
  const coreTech = new Set(['B2B SaaS', 'Cybersecurity', 'Fintech', 'HR Tech', 'MarTech', 'Logistics Tech']);
  const industryPts = coreTech.has(industry) ? 20 : 10;

  const score = Math.min(100, roles + freshness + size + industryPts);
  const signal_strength = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low';
  return { score, signal_strength, score_breakdown: { roles, freshness, size, industry: industryPts } };
}

const ROLE_POOL = [
  'Sales Development Representative (SDR)',
  'Enterprise Account Executive',
  'Mid-Market Account Executive',
  'Business Development Representative (BDR)',
  'Senior Account Executive',
  'Outbound SDR',
  'Commercial Account Executive',
  'Sales Enablement Manager',
  'Regional Sales Manager',
  'Strategic Account Executive',
  'Inbound BDR',
  'Revenue Enablement Specialist',
  'Enterprise BDR',
  'SMB Account Executive',
];

const COMPANIES = [
  // US Companies (32)
  { name: 'VantaPulse', domain: 'vantapulse.io', industry: 'Cybersecurity', country: 'United States', city: 'San Francisco, CA', region: 'US', size: '250-500', roles: 14, newest: 1, oldest: 24, status: 'Demo booked' },
  { name: 'LatticeFlow', domain: 'latticeflow.ai', industry: 'B2B SaaS', country: 'United States', city: 'New York, NY', region: 'US', size: '100-250', roles: 12, newest: 2, oldest: 27, status: 'Replied' },
  { name: 'RampGrid', domain: 'rampgrid.com', industry: 'Fintech', country: 'United States', city: 'New York, NY', region: 'US', size: '500-1000', roles: 11, newest: 1, oldest: 21, status: 'Contacted' },
  { name: 'SentinelCloud', domain: 'sentinelcloud.io', industry: 'Cybersecurity', country: 'United States', city: 'Austin, TX', region: 'US', size: '250-500', roles: 10, newest: 3, oldest: 25, status: 'New' },
  { name: 'HarborHR', domain: 'harborhr.com', industry: 'HR Tech', country: 'United States', city: 'Boston, MA', region: 'US', size: '100-250', roles: 9, newest: 2, oldest: 19, status: 'Demo booked' },
  { name: 'FreightOS Labs', domain: 'freightoslabs.io', industry: 'Logistics Tech', country: 'United States', city: 'Chicago, IL', region: 'US', size: '250-500', roles: 9, newest: 4, oldest: 28, status: 'Contacted' },
  { name: 'SignalStack', domain: 'signalstack.co', industry: 'MarTech', country: 'United States', city: 'San Francisco, CA', region: 'US', size: '100-250', roles: 8, newest: 1, oldest: 18, status: 'New' },
  { name: 'LedgerPilot', domain: 'ledgerpilot.com', industry: 'Fintech', country: 'United States', city: 'Miami, FL', region: 'US', size: '250-500', roles: 8, newest: 5, oldest: 26, status: 'Replied' },
  { name: 'CortexOps', domain: 'cortexops.ai', industry: 'B2B SaaS', country: 'United States', city: 'Seattle, WA', region: 'US', size: '500-1000', roles: 7, newest: 3, oldest: 22, status: 'New' },
  { name: 'ShieldMesh', domain: 'shieldmesh.io', industry: 'Cybersecurity', country: 'United States', city: 'Denver, CO', region: 'US', size: '100-250', roles: 7, newest: 2, oldest: 20, status: 'Contacted' },
  { name: 'QuotaCraft', domain: 'quotacraft.io', industry: 'B2B SaaS', country: 'United States', city: 'Austin, TX', region: 'US', size: '50-100', roles: 6, newest: 4, oldest: 23, status: 'New' },
  { name: 'PeopleOrbit', domain: 'peopleorbit.io', industry: 'HR Tech', country: 'United States', city: 'Atlanta, GA', region: 'US', size: '250-500', roles: 6, newest: 6, oldest: 29, status: 'New' },
  { name: 'RouteSync', domain: 'routesync.com', industry: 'Logistics Tech', country: 'United States', city: 'Dallas, TX', region: 'US', size: '500-1000', roles: 6, newest: 5, oldest: 21, status: 'Contacted' },
  { name: 'AttributionIQ', domain: 'attributioniq.com', industry: 'MarTech', country: 'United States', city: 'Boston, MA', region: 'US', size: '100-250', roles: 5, newest: 7, oldest: 25, status: 'New' },
  { name: 'VaultStream', domain: 'vaultstream.io', industry: 'Fintech', country: 'United States', city: 'San Francisco, CA', region: 'US', size: '1000-2500', roles: 9, newest: 2, oldest: 24, status: 'Replied' },
  { name: 'PipelineForge', domain: 'pipelineforge.com', industry: 'B2B SaaS', country: 'United States', city: 'New York, NY', region: 'US', size: '50-100', roles: 5, newest: 3, oldest: 17, status: 'New' },
  { name: 'ZeroTrustly', domain: 'zerotrustly.com', industry: 'Cybersecurity', country: 'United States', city: 'Reston, VA', region: 'US', size: '500-1000', roles: 5, newest: 8, oldest: 27, status: 'New' },
  { name: 'FleetBridge', domain: 'fleetbridge.io', industry: 'Logistics Tech', country: 'United States', city: 'Chicago, IL', region: 'US', size: '100-250', roles: 4, newest: 9, oldest: 26, status: 'New' },
  { name: 'ComplyBase', domain: 'complybase.io', industry: 'B2B SaaS', country: 'United States', city: 'San Diego, CA', region: 'US', size: '100-250', roles: 4, newest: 6, oldest: 19, status: 'Contacted' },
  { name: 'TalentPulse', domain: 'talentpulse.co', industry: 'HR Tech', country: 'United States', city: 'Los Angeles, CA', region: 'US', size: '50-100', roles: 4, newest: 11, oldest: 28, status: 'New' },
  { name: 'DemandLens', domain: 'demandlens.io', industry: 'MarTech', country: 'United States', city: 'New York, NY', region: 'US', size: '250-500', roles: 4, newest: 12, oldest: 29, status: 'New' },
  { name: 'ClearPay B2B', domain: 'clearpayb2b.com', industry: 'Fintech', country: 'United States', city: 'Charlotte, NC', region: 'US', size: '1000-2500', roles: 5, newest: 10, oldest: 25, status: 'New' },
  { name: 'CloudKube Systems', domain: 'cloudkube.io', industry: 'B2B SaaS', country: 'United States', city: 'Seattle, WA', region: 'US', size: '2500-5000', roles: 6, newest: 13, oldest: 28, status: 'Not a fit' },
  { name: 'BeaconSec', domain: 'beaconsec.ai', industry: 'Cybersecurity', country: 'United States', city: 'San Jose, CA', region: 'US', size: '50-100', roles: 3, newest: 4, oldest: 16, status: 'New' },
  { name: 'CargoMetric', domain: 'cargometric.io', industry: 'Logistics Tech', country: 'United States', city: 'Houston, TX', region: 'US', size: '250-500', roles: 3, newest: 16, oldest: 29, status: 'New' },
  { name: 'WorkdaySync', domain: 'workdaysync.io', industry: 'HR Tech', country: 'United States', city: 'Denver, CO', region: 'US', size: '100-250', roles: 3, newest: 18, oldest: 27, status: 'New' },
  { name: 'AdPulse AI', domain: 'adpulse.ai', industry: 'MarTech', country: 'United States', city: 'Austin, TX', region: 'US', size: '50-100', roles: 2, newest: 15, oldest: 24, status: 'New' },
  { name: 'FinLedger Pro', domain: 'finledgerpro.com', industry: 'Fintech', country: 'United States', city: 'Boston, MA', region: 'US', size: '2500-5000', roles: 2, newest: 19, oldest: 28, status: 'Not a fit' },
  { name: 'DocuFlow Enterprise', domain: 'docuflow.io', industry: 'B2B SaaS', country: 'United States', city: 'Salt Lake City, UT', region: 'US', size: '1000-2500', roles: 2, newest: 22, oldest: 29, status: 'New' },
  { name: 'PacketGuard', domain: 'packetguard.io', industry: 'Cybersecurity', country: 'United States', city: 'Raleigh, NC', region: 'US', size: '1000-2500', roles: 1, newest: 25, oldest: 25, status: 'New' },
  { name: 'ShiftWave', domain: 'shiftwave.co', industry: 'HR Tech', country: 'United States', city: 'Minneapolis, MN', region: 'US', size: '2500-5000', roles: 1, newest: 24, oldest: 24, status: 'Not a fit' },
  { name: 'ParcelAI', domain: 'parcelai.com', industry: 'Logistics Tech', country: 'United States', city: 'Columbus, OH', region: 'US', size: '1000-2500', roles: 2, newest: 23, oldest: 28, status: 'New' },

  // Europe Companies (28: UK, Germany, France, Netherlands, Ireland, Sweden)
  { name: 'MonzoScale', domain: 'monzoscale.co.uk', industry: 'Fintech', country: 'United Kingdom', city: 'London, UK', region: 'Europe', size: '500-1000', roles: 13, newest: 1, oldest: 23, status: 'Demo booked' },
  { name: 'PersonioFlow', domain: 'personioflow.de', industry: 'HR Tech', country: 'Germany', city: 'Munich, DE', region: 'Europe', size: '500-1000', roles: 11, newest: 2, oldest: 26, status: 'Replied' },
  { name: 'PayFit Velocity', domain: 'payfitvelocity.fr', industry: 'B2B SaaS', country: 'France', city: 'Paris, FR', region: 'Europe', size: '250-500', roles: 10, newest: 1, oldest: 20, status: 'Contacted' },
  { name: 'MollieOps', domain: 'mollieops.nl', industry: 'Fintech', country: 'Netherlands', city: 'Amsterdam, NL', region: 'Europe', size: '250-500', roles: 9, newest: 3, oldest: 24, status: 'New' },
  { name: 'KlaraPay', domain: 'klarapay.se', industry: 'Fintech', country: 'Sweden', city: 'Stockholm, SE', region: 'Europe', size: '500-1000', roles: 8, newest: 2, oldest: 21, status: 'Demo booked' },
  { name: 'DublinCloud', domain: 'dublincloud.ie', industry: 'B2B SaaS', country: 'Ireland', city: 'Dublin, IE', region: 'Europe', size: '250-500', roles: 8, newest: 4, oldest: 22, status: 'Contacted' },
  { name: 'CyberNordic', domain: 'cybernordic.se', industry: 'Cybersecurity', country: 'Sweden', city: 'Stockholm, SE', region: 'Europe', size: '100-250', roles: 7, newest: 3, oldest: 19, status: 'New' },
  { name: 'FortressUK', domain: 'fortressuk.io', industry: 'Cybersecurity', country: 'United Kingdom', city: 'London, UK', region: 'Europe', size: '100-250', roles: 7, newest: 5, oldest: 25, status: 'Replied' },
  { name: 'SpeditionAI', domain: 'spedition.ai', industry: 'Logistics Tech', country: 'Germany', city: 'Berlin, DE', region: 'Europe', size: '250-500', roles: 7, newest: 2, oldest: 20, status: 'New' },
  { name: 'LumiereCRM', domain: 'lumierecrm.fr', industry: 'MarTech', country: 'France', city: 'Paris, FR', region: 'Europe', size: '100-250', roles: 6, newest: 4, oldest: 23, status: 'Contacted' },
  { name: 'VanGuard Logistics', domain: 'vanguardlogistics.nl', industry: 'Logistics Tech', country: 'Netherlands', city: 'Rotterdam, NL', region: 'Europe', size: '250-500', roles: 6, newest: 6, oldest: 27, status: 'New' },
  { name: 'EmeraldHR', domain: 'emeraldhr.ie', industry: 'HR Tech', country: 'Ireland', city: 'Dublin, IE', region: 'Europe', size: '100-250', roles: 6, newest: 3, oldest: 18, status: 'New' },
  { name: 'ThamesData', domain: 'thamesdata.co.uk', industry: 'B2B SaaS', country: 'United Kingdom', city: 'London, UK', region: 'Europe', size: '100-250', roles: 5, newest: 7, oldest: 24, status: 'New' },
  { name: 'RheinSec', domain: 'rheinsec.de', industry: 'Cybersecurity', country: 'Germany', city: 'Frankfurt, DE', region: 'Europe', size: '250-500', roles: 5, newest: 5, oldest: 21, status: 'Contacted' },
  { name: 'AtelierGrowth', domain: 'ateliergrowth.fr', industry: 'MarTech', country: 'France', city: 'Lyon, FR', region: 'Europe', size: '50-100', roles: 5, newest: 8, oldest: 26, status: 'New' },
  { name: 'CanalTech', domain: 'canaltech.nl', industry: 'B2B SaaS', country: 'Netherlands', city: 'Amsterdam, NL', region: 'Europe', size: '100-250', roles: 5, newest: 4, oldest: 17, status: 'New' },
  { name: 'NordicHire', domain: 'nordichire.se', industry: 'HR Tech', country: 'Sweden', city: 'Gothenburg, SE', region: 'Europe', size: '50-100', roles: 4, newest: 6, oldest: 22, status: 'New' },
  { name: 'CelticPay', domain: 'celticpay.ie', industry: 'Fintech', country: 'Ireland', city: 'Dublin, IE', region: 'Europe', size: '500-1000', roles: 4, newest: 9, oldest: 25, status: 'Contacted' },
  { name: 'BritanniaMarTech', domain: 'britanniamartech.co.uk', industry: 'MarTech', country: 'United Kingdom', city: 'Manchester, UK', region: 'Europe', size: '100-250', roles: 4, newest: 11, oldest: 28, status: 'New' },
  { name: 'BavariaCloud', domain: 'bavariacloud.de', industry: 'B2B SaaS', country: 'Germany', city: 'Munich, DE', region: 'Europe', size: '1000-2500', roles: 5, newest: 10, oldest: 26, status: 'New' },
  { name: 'SeineFreight', domain: 'seinefreight.fr', industry: 'Logistics Tech', country: 'France', city: 'Paris, FR', region: 'Europe', size: '250-500', roles: 3, newest: 12, oldest: 27, status: 'New' },
  { name: 'LowlandsSec', domain: 'lowlandssec.nl', industry: 'Cybersecurity', country: 'Netherlands', city: 'Utrecht, NL', region: 'Europe', size: '50-100', roles: 3, newest: 14, oldest: 25, status: 'New' },
  { name: 'VikingFlow', domain: 'vikingflow.se', industry: 'B2B SaaS', country: 'Sweden', city: 'Stockholm, SE', region: 'Europe', size: '100-250', roles: 3, newest: 17, oldest: 28, status: 'New' },
  { name: 'LiffeyLogistics', domain: 'liffeylogistics.ie', industry: 'Logistics Tech', country: 'Ireland', city: 'Cork, IE', region: 'Europe', size: '100-250', roles: 2, newest: 16, oldest: 26, status: 'New' },
  { name: 'MayfairFintech', domain: 'mayfairfintech.co.uk', industry: 'Fintech', country: 'United Kingdom', city: 'London, UK', region: 'Europe', size: '1000-2500', roles: 3, newest: 19, oldest: 29, status: 'New' },
  { name: 'BerlinPeople', domain: 'berlinpeople.de', industry: 'HR Tech', country: 'Germany', city: 'Berlin, DE', region: 'Europe', size: '2500-5000', roles: 2, newest: 21, oldest: 29, status: 'Not a fit' },
  { name: 'ProvenanceFR', domain: 'provenance.fr', industry: 'B2B SaaS', country: 'France', city: 'Bordeaux, FR', region: 'Europe', size: '1000-2500', roles: 1, newest: 24, oldest: 24, status: 'New' },
  { name: 'TulipMetrics', domain: 'tulipmetrics.nl', industry: 'MarTech', country: 'Netherlands', city: 'Amsterdam, NL', region: 'Europe', size: '2500-5000', roles: 1, newest: 26, oldest: 26, status: 'Not a fit' },
];

function buildEmailSequence(company, rolesCount, primaryTitle) {
  return [
    {
      day: 1,
      label: 'Day 1 — Signal Opener',
      subject: `Ramping ${rolesCount} new sales hires at ${company.name}`,
      body: `Hi there — noticed ${company.name} has ${rolesCount} open sales postings right now (including ${primaryTitle}).\n\nWhen teams add that many reps in a single quarter, managers usually become the bottleneck on call reviews and roleplay. Letsdojo gives every rep unlimited AI buyer roleplays, automatic call scoring, and live call coaching — so new hires hit quota weeks faster.\n\nWant me to send a free call-scoring link your team can test on one recorded discovery call?`,
    },
    {
      day: 4,
      label: 'Day 4 — Ramp Bottleneck Follow-up',
      subject: `Re: Ramping ${rolesCount} new sales hires at ${company.name}`,
      body: `Quick follow-up — most ${company.industry} sales leaders we speak with say their biggest hidden cost during a hiring wave isn't recruiting, it's month 2–4 ramp time.\n\nWith Letsdojo, new ${primaryTitle}s practice your exact objection handling before they ever touch live pipeline, and your managers get 100% call coverage without listening to hours of recordings.\n\nOpen to a 12-minute look this week, or should I just send over the interactive call-scoring sandbox?`,
    },
    {
      day: 9,
      label: 'Day 9 — Breakup + Value Drop',
      subject: `Closing the loop on ${company.name}'s sales ramp`,
      body: `I'll keep this brief — if sales ramp and live coaching aren't on your radar for this hiring cohort, no worries at all.\n\nIf you'd like to benchmark how your human reps (and any AI voice agents) handle ${company.industry} objections against a single rubric, here's our self-serve scoring link whenever the timing is right.\n\nWishing the team a strong quarter!`,
    },
  ];
}

function generate() {
  const leads = [];
  const rawJobs = [];
  let jobCounter = 4102881000;

  COMPANIES.forEach((c, idx) => {
    const id = `lead-${String(idx + 1).padStart(3, '0')}`;
    const roleTitles = [];
    const allJobLinks = [];

    for (let r = 0; r < c.roles; r++) {
      const title = ROLE_POOL[(idx * 3 + r) % ROLE_POOL.length];
      if (!roleTitles.includes(title)) roleTitles.push(title);

      const span = Math.max(0, c.oldest - c.newest);
      const postedDaysAgo =
        c.roles === 1 ? c.newest : Math.round(c.newest + (span * r) / Math.max(1, c.roles - 1));
      const postedDate = daysAgoIso(postedDaysAgo);
      const jobId = jobCounter++;
      const url = `https://www.linkedin.com/jobs/view/${jobId}/?trk=dojo_sample_${id}`;

      allJobLinks.push({
        title,
        location: c.city,
        posted_date: postedDate,
        url,
      });

      rawJobs.push({
        id: String(jobId),
        title,
        companyName: c.name,
        companyWebsite: `https://${c.domain}`,
        location: c.city,
        country: c.country,
        postedDate,
        jobUrl: url,
        industry: c.industry,
        employeeRange: c.size,
        is_sample: true,
      });
    }

    allJobLinks.sort((a, b) => (a.posted_date < b.posted_date ? 1 : -1));
    const newest_posting_date = allJobLinks[0].posted_date;
    const oldest_posting_date = allJobLinks[allJobLinks.length - 1].posted_date;
    const spanWeeks = Math.max(1, (c.oldest - c.newest + 1) / 7);
    const hiring_velocity = Number(Math.min(12, c.roles / Math.min(4.2, spanWeeks)).toFixed(1));

    const { score, signal_strength, score_breakdown } = scoreLead({
      open_sales_roles: c.roles,
      newest_days_ago: c.newest,
      employee_range: c.size,
      industry: c.industry,
    });

    const primaryTitle = roleTitles[0];
    const target_contacts = [
      {
        title: 'VP of Sales',
        role_focus: 'Owns quota attainment & rep ramp speed',
        linkedin_search_url: buildLinkedInPeopleSearchUrl(c.name, 'VP of Sales'),
      },
      {
        title: 'Head of Sales Enablement',
        role_focus: 'Owns onboarding, roleplay & call coaching',
        linkedin_search_url: buildLinkedInPeopleSearchUrl(c.name, 'Head of Sales Enablement'),
      },
      {
        title: 'Chief Revenue Officer',
        role_focus: 'Executive sponsor for revenue productivity',
        linkedin_search_url: buildLinkedInPeopleSearchUrl(c.name, 'Chief Revenue Officer'),
      },
    ];

    const why_now = `${c.name} posted ${c.roles} open sales ${c.roles === 1 ? 'role' : 'roles'} in the last ${c.oldest} days (${hiring_velocity}/wk), signaling an active ${c.region === 'US' ? 'US' : c.country} GTM expansion wave.`;
    const pain_hypothesis = `Onboarding ${c.roles} new ${c.industry} reps at a ${c.size}-person org stretches frontline managers thin on call reviews, creating a 60–90 day ramp drag without scalable roleplay and live call coaching.`;
    const draft_opener = `Saw ${c.name} is hiring ${c.roles} sales reps right now (including ${primaryTitle}) — congrats on the GTM push.\nTeams ramping that fast use Letsdojo's AI roleplay + live call coaching to cut ramp time in half; happy to share a free call-scoring link?`;

    leads.push({
      id,
      company_name: c.name,
      website: `https://${c.domain}`,
      logo: {
        initials: getInitials(c.name),
        color: hashColor(c.name),
      },
      industry: c.industry,
      country: c.country,
      region: c.region,
      employee_range: c.size,
      open_sales_roles: c.roles,
      role_titles: roleTitles,
      newest_posting_date,
      oldest_posting_date,
      job_link: allJobLinks[0].url,
      all_job_links: allJobLinks,
      hiring_velocity,
      signal_strength,
      score,
      score_breakdown,
      target_contacts,
      why_now,
      pain_hypothesis,
      draft_opener,
      opener_variant_index: 0,
      email_sequence: buildEmailSequence(c, c.roles, primaryTitle),
      status: c.status,
      notes:
        c.status === 'Demo booked'
          ? 'Booked 20-min call-scoring walkthrough with Head of Sales Enablement.'
          : c.status === 'Replied'
            ? 'Asked about CRM/Gong integration and European language support.'
            : '',
      is_sample: true,
    });
  });

  leads.sort((a, b) => b.score - a.score || b.open_sales_roles - a.open_sales_roles);

  const dataset = {
    meta: {
      is_sample: true,
      generated_at: new Date().toISOString(),
      source: 'Sample Dataset (60 realistic US & EU B2B companies)',
      total_raw_jobs: rawJobs.length,
      total_leads: leads.length,
    },
    leads,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, 'sample_leads.json'), JSON.stringify(dataset, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'leads.json'), JSON.stringify(dataset, null, 2));
  fs.writeFileSync(
    path.join(DATA_DIR, 'raw_jobs.json'),
    JSON.stringify({ is_sample: true, generated_at: new Date().toISOString(), items: rawJobs }, null, 2)
  );

  console.log(`Generated ${leads.length} sample leads (${rawJobs.length} raw job postings) in ${DATA_DIR}`);
}

generate();
