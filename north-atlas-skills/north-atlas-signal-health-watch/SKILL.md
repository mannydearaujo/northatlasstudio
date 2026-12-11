---
name: north-atlas-signal-health-watch
allowed-tools: Read, Write, Edit, Bash
description: Pull real-lead GA4 events and Search Console performance for every property in scripts/signal-registry.json, compare against the last run, write current numbers into the vault's north-atlas-studio CURRENT-STATE.md, and raise anomalies (a lead-volume drop, a ranking/clicks drop) as new INBOX.md items for inbox-file to act on. Use when running the scheduled signal-loop job, or when Manny asks "how are the tracked properties doing" or "did anything drop this week."
metadata:
  updated: "2026-07-22"
---

# North Atlas Signal Health Watch

The "signal" stage of the capture → curate → store → execute → experience → signal AI-native loop
(see `../inbox-pull/references/ai-native-loop.md`). Pulls real GA4/Search Console
data via a service account (headless, no interactive OAuth — see `scripts/ga4-report.mjs` and
`scripts/search-console-report.mjs`), writes findings back into the brain, and flags anomalies as
triggers — closing the loop from "something changed in the market" back to "something to work on."

## Where things live (resolve before starting)

- **Vault paths** such as `01-projects/north-atlas-studio/...` are relative to the vault root. Read
  the vault root from `VAULT_PATH` in `~/Agentic OS Build/config/os.config` (or use the one the run
  prompt supplies). Never guess it.
- **Repo paths** such as `scripts/...`, `styles/...`, `clients/...` and `CLAUDE.md`/`AGENTS.md` are
  relative to the agency repo, `~/North Atlas Studio`. If the session started somewhere else,
  work from that folder.
- **Skill files** (`references/...`, `assets/...`, `../other-skill/...`) are relative to this
  skill's own folder.

## Prerequisites

- `GA4_SERVICE_ACCOUNT_KEY_PATH` set in `.env`, pointing at a service-account JSON key stored
  **outside this repo** (e.g. `~/.secrets/`).
- That service account granted Viewer access on each GA4 property (GA4 Admin > Property Access
  Management) and Restricted/Full access on each Search Console property (Settings > Users and
  permissions) listed in `scripts/signal-registry.json`.
- Verify access with `node scripts/ga4-report.mjs --list` and
  `node scripts/search-console-report.mjs --list` before trusting a run — if a property that should
  be visible isn't, stop and flag it rather than silently skipping it.

## Workflow

1. Read `scripts/signal-registry.json` for the list of watched properties (name, GA4 property ID,
   real-lead event names, Search Console site URL).
2. Read `01-projects/north-atlas-studio/SIGNAL-HISTORY.json` in the vault (create it, empty, if it
   doesn't exist yet — see `references/signal-history-format.md`).
3. For each property in the registry:
   a. Run `node scripts/ga4-report.mjs <ga4PropertyId> --events=<realLeadEvents joined by comma> --days=7 --format=json` from the repo root.
   b. Run `node scripts/search-console-report.mjs <searchConsoleSiteUrl> --dimensions= --days=28 --format=json` (empty `--dimensions=` returns one aggregate row for the period: total clicks/impressions/CTR/position).
   c. If either pull fails (auth error, property not found, API disabled), don't skip silently —
      this is itself a signal (the service account may have lost access). Record it as its own
      anomaly: "Signal pull failed for <property>: <error>".
   d. Compare this run's real-lead event counts and Search Console clicks against the last stored
      reading for that property. Flag an anomaly if:
      - A real-lead event that was previously non-zero drops to zero, or drops more than ~40%
        run-over-run.
      - Search Console clicks drop more than ~30% run-over-run.
      - Do not flag improvements — only regressions need a trigger.
   e. Update the history entry for that property with this run's numbers and timestamp.
   f. Baseline check: read the newest `10-outputs/reports/baselines/search-baseline-*.json` in the
      vault. If a Google core update has started since that baseline was taken (check the latest
      `10-outputs/briefs/ai-news-*.md` or Google's Search Status Dashboard), report this run's
      28-day clicks, average position and real-lead events against the baseline and name the
      update's start date, so movement is read against the update rather than recent site changes.
4. Rewrite (not append-forever) a "Signal Watch" section in
   `01-projects/north-atlas-studio/CURRENT-STATE.md` with the latest numbers per property and the
   run timestamp — this section always reflects the most recent pull, not a growing log.
5. For each anomaly found, append a new entry to `01-projects/north-atlas-studio/INBOX.md` under
   "Captured, unprocessed" (same file `inbox-pull` writes to), tagged as a signal
   trigger so `inbox-file` picks it up on its next pass like any other trigger — it
   still defaults to "needs Manny's go-ahead," never auto-acts.
6. Write `SIGNAL-HISTORY.json` back to the vault.
7. Report a short summary: current numbers per property, and call out any anomalies by name. If
   nothing changed meaningfully, say so plainly rather than padding the report.

## AI Overviews / AI Mode numbers

Search Console shows clicks, impressions and CTR from AI Overviews and AI Mode (Performance →
Generative AI features, added 2026-12-01). As of 2026-12-07 the Search Console **API does not expose
them**, so this skill cannot pull them with the service account. Do not estimate them. When a run's
summary mentions AI, say "AI numbers: Search Console website only" and leave them out of
`SIGNAL-HISTORY.json`. Record AI numbers by hand only in baselines and client reports.

Verified directly against the API on 2026-12-07, not assumed: `type` accepts only `web`, `image`,
`video`, `news`, `discover`, `googleNews` and `webMultimodal` — there is no AI type — and a query
grouped by `searchAppearance` returned no AI value on any of the three watched properties. Re-probe
before concluding the gap still exists; if a generative-AI type or appearance appears, add a 28-day
AI clicks/impressions/CTR pull per property here.

**Pulling the numbers by hand** (about a minute for all three). Deep link, no clicking through:

    https://search.google.com/u/<PROFILE>/search-console/performance/search-analytics/ai?resource_id=<url-encoded site>&num_of_days=<28|90>

The profile index matters, because the properties sit on two different Google accounts:

| Property | Profile | Account |
|---|---|---|
| North Atlas Studio | `/u/0/` | Manny's own Google account |
| AlphaGutterCo | `/u/0/` | Manny's own Google account |
| Golden Paws Pet Grooming | `/u/1/` | `goldenpawslexington@gmail.com` |

Using the wrong profile returns "Oops, you don't have access to this property" rather than an empty
report, which is easy to misread as "no AI data". Check the account before recording a zero.

What the AI report does and does not give you: clicks, impressions and CTR only — **no average
position**, and breakdowns by Pages, Countries, Devices and Days but **no queries**. Its data also
runs about a day ahead of the API-sourced rows in the same baseline, so note both windows rather
than presenting them as one period.

Two neighbouring API features, checked 2026-12-07 so nobody re-investigates them: `webMultimodal`
(Lens, Circle to Search, image uploads) works but is negligible here — 10, 5 and 4 impressions and
zero clicks across 90 days for the three properties. `brandedClassification` (BRANDED/NON_BRANDED)
returns no rows at all for these properties; it is volume-gated and they are too small to qualify.

## Guardrails

- This is internal signal only — it feeds the vault's own task/priority tracking, never a
  client-facing report. Weekly client reports still go through `report-to-client`.
- Apply the same measurement philosophy as everywhere else in this repo (see `CLAUDE.md`/`AGENTS.md`
  "Measurement Rules" and `BUSINESS-BLUEPRINT.md` "Proof Rules"): a phone tap is not a completed
  job or customer; don't editorialize beyond what the numbers actually show.
- Never make or draft a public/client-facing claim from a health-watch finding without going
  through the normal proof/approval process.
- This skill only ever writes to internal vault files (`CURRENT-STATE.md`, `INBOX.md`,
  `SIGNAL-HISTORY.json`) — already-approved territory per the vault's `APPROVAL-MATRIX.md`. It
  never sends, publishes, or acts on a flagged anomaly itself.
