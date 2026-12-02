# Dojo Lead Radar

**Signal-based lead intelligence dashboard for Letsdojo.**

When a B2B company is actively hiring multiple SDRs, BDRs, and Account Executives, they are about to onboard a wave of new reps and will immediately feel ramp and call-coaching pressure. **Dojo Lead Radar** turns live sales job postings across the US and Europe into scored accounts, target buyer links (CRO, VP Sales, Head of Sales Enablement), and ready-to-send 3-email outbound sequences.

---

## Quick Start (Zero Setup — Sample Mode)

Works 100% offline out of the box with 60 realistic US & Europe sample accounts (`/data/sample_leads.json` & `/data/leads.json`):

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. No login, no database, and no API keys required.

---

## Live Data via Apify (Budget-Safe)

### Public Actor Used
- **Actor:** [`valig/linkedin-jobs-scraper`](https://apify.com/valig/linkedin-jobs-scraper) (Public Apify Store, 4.73★, Limited Permissions, no cookies/login required)
- **Pricing model:** Pay-per-event — **\$0.40 per 1,000 job postings** (\$0.0004/result) + \$0.001 actor start
- **Results per \$1:** **2,500 job postings**
- **Estimated cost per full run (450 postings — 220 US + 230 Europe across UK, DE, FR, NL, IE, SE):** **~\$0.19 USD**
- **Hard spend cap enforced in script:** `maxTotalChargeUsd` set on every API call (\$0.10 on `--test`, \$1.45 total across all 7 regional batches on main run), keeping **~\$4.80 of your \$5 free Apify credit in reserve**.
- **Enrichment cost:** **\$0.00** (LinkedIn people-search URLs + template openers; optional `LLM_API_KEY` only used if you set it).

### 1. Add your Apify token
Copy `.env.example` to `.env` and add your token from [Apify Integrations](https://console.apify.com/account/integrations):

```bash
cp .env.example .env
# Edit .env and set APIFY_TOKEN=apify_api_...
```

> Never commit `.env`. The token is only read server-side by `scripts/fetch_leads.js` and is never logged or exposed to the browser.

### 2. Run a Dry Run first ($0.00)
Prints the exact batch plan, `maxItems`, hard spend caps, and estimated cost without making any API calls:

```bash
npm run fetch -- --dry-run
```

### 3. Run the Tiny 10-Result Test (~$0.01)
Validates live fields before running the main scrape:

```bash
npm run fetch -- --test
```

### 4. Run the Main US + Europe Scrape (~$0.40)
Runs sequentially (never in parallel, never blind retries), saves raw postings to `/data/raw_jobs.json`, and compiles scored accounts to `/data/leads.json`:

```bash
npm run fetch
```

### 5. Rebuild locally without paying twice ($0.00)
If you tweak scoring or templates, rebuild `/data/leads.json` from your saved `/data/raw_jobs.json`:

```bash
npm run fetch -- --rebuild-only
```

---

## Switching Between Sample and Live Data

- Click the **Sample data / Live data** badge in the top header (or go to **Settings → Data Source**).
- If `/data/leads.json` contains a live scrape (`meta.is_sample: false`), you can toggle instantaneously between the 60-lead sample dataset and your live scraped dataset.
- All status updates, account notes, filter presets, deal size assumptions, and theme preferences persist in `localStorage`.

---

## Scoring Model (0–100)

| Factor | Max Points | Logic |
| --- | --- | --- |
| Open sales roles | 40 | Scales with active SDR/BDR/AE/Enablement postings |
| Freshness | 20 | 20 pts if newest posting ≤ 14 days |
| Company size | 20 | 20 pts for 50–1,000 employees (high-velocity B2B sweet spot) |
| B2B SaaS / Tech vertical | 20 | 20 pts for core B2B tech industries |

- **High Signal:** 70–100 (green)
- **Medium Signal:** 40–69 (amber)
- **Low Signal:** < 40 (grey)

---

## Keyboard Shortcuts

- `⌘K` / `Ctrl+K` — Open Command Palette (jump to any company or page)
- `/` — Focus Leads search bar
- `J` / `K` — Move down / up through lead rows
- `C` — Copy active row's 2-line opener
- `O` — Open active row's primary job posting in a new tab
- `Enter` — Open slide-over account brief
