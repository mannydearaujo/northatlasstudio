# North Atlas Studio

North Atlas Studio helps local service owners identify lost time and customers, implement a practical fix and train their team. The English site leads with AI consulting and the AI & Business Audit. The website audit is separate.

The static site includes 14 English and 12 Portuguese routes. Use `styles/studio.css` and `assets/site/` for English pages. The two languages and the dashboard share the mountain mark. See `docs/brand/BRAND-GUIDE.md`. Keep client records and internal planning files out of the public repo.

## Develop
Just open `index.html` in a browser — no build step.

## PageSpeed Insights

PageSpeed is available as a reusable agency command for any client or prospect.
For the first setup only, store the Google key in a local env file:

```bash
cp .env.example .env
```

Then set `PAGESPEED_API_KEY` inside `.env`. The real `.env` file is ignored by
git.

Run a quick mobile and desktop check:

```bash
npm run pagespeed -- https://goldenpawspetgrooming.com --strategy=both
```

Run mobile and desktop, then save compact JSON for a client audit:

```bash
npm run pagespeed -- https://goldenpawspetgrooming.com --strategy=both --out=clients/client-slug/audit/pagespeed.json
```

Use the `lighthouse-technical-seo-fixer` skill to turn the output into a
prioritized fix list. The PageSpeed Insights API runs Lighthouse under the hood,
so the same scores and audit checks are available through one endpoint.

Standard rule for future work: when PageSpeed, Lighthouse, Core Web Vitals,
performance scores, or technical SEO speed checks are requested for a
client/prospect, use this command. If the client has a workspace, save the JSON
to `clients/client-slug/audit/pagespeed.json`; otherwise print the summary.

Useful commands:

```bash
npm run pagespeed:goldenpaws
npm run check:pagespeed-tool
npm run check:production
```

## Production Sync
Run the production sync after changing homepage copy, metadata, schema, robots,
sitemap, offers, or proof:

```bash
npm run sync:production
```

To verify the business blueprint is still current without editing it:

```bash
npm run check:production
```

This keeps `BUSINESS-BLUEPRINT.md` aligned with the production-facing site and
flags old naming, placeholder proof metrics, missing positioning language,
`AGENTS.md` / `CLAUDE.md` drift, and agency skill mirror drift.

## Agency Skills

Reusable North Atlas workflows live in the shared skills repo `~/agent-skills/`, which is
symlinked into Codex (`~/.agents/skills/`) and Claude (`~/.claude/skills/`). `north-atlas-skills/`
here is a read-only snapshot. Future agency work should use the relevant skill for
prospecting, audits, GBP optimization, client builds, tracking, reporting,
launch QA, proof, and retainers.

Internal audit dashboards are diagnostic source material for Manny and should
not be sent to prospects as-is. Client-facing audit follow-ups, offer sheets,
and weekly reports should default to the North Atlas KPI dashboard HTML style:
compact score cards, selected findings, real-lead metrics, and plain-English
next steps. Export to PDF only when a client needs a static attachment or
print-ready file.

If a lead comes through the `/pt/` route or the owner prefers Portuguese, use
the `.pt-BR` client templates and produce client-facing materials in natural
Brazilian Portuguese. Internal notes may remain in English unless Manny asks
otherwise. Use a formal owner-friendly tone built around "sua empresa" and name
North Atlas Studio as the provider/sender.

Use `styles/atlas-brand.css` for existing Portuguese pages and report templates. Self-contained reports can inline the same tokens,
but the visual system should stay uniform project-wide.

## Tracking Rule

Track reusable operating infrastructure:

- `AGENTS.md`
- `CLAUDE.md`
- `README.md`
- `north-atlas-skills/`
- `client-templates/`
- `scripts/production-sync.mjs`
- `scripts/sync-agent-docs.mjs`

Keep internal strategy and deliverable artifacts local/gitignored:

- `clients/`
- `BUSINESS-BLUEPRINT.md`
- `90-day-rollout-plan.md`
- `NEXT-STEPS.md`
- `GA4-lead-logic.md`
- `weekly-report-template.md`
- `ai-search-reference.md`
- generated `ai-search-audit-*.html` reports
- design/sample/internal dashboard files

## New Client Workflow

For each new prospect/client, copy `client-templates/new-client/` into
`clients/client-slug/`, then fill `intake.md`, `task-list.md`,
`client-operating-manual.md`, and `crm.md`. The demo workspace at
`clients/demo-brighton-roofing/` shows the full local folder structure.

For Portuguese-speaking owners, use the parallel `.pt-BR` onboarding, access,
task-list, operating-manual, report, and offer guidance files alongside the
English originals.

Portuguese delivery assets now include sample report language, a branded offer
sheet HTML shell, proof/screenshot collection guidance, and a proposal/contract
style template under `client-templates/new-client/`.

For tracking, ask for GA4, GTM, Search Console, website/CMS, and domain/DNS
access during onboarding. If old analytics/search access cannot be recovered,
create a clean new setup, record the install date, and report only from that
point forward.

## Deploy
Pushes to `main` publish through GitHub Pages from the repository root.
The custom domain is set by the root `CNAME` file:

```text
www.northatlasstudio.com
```

Namecheap DNS should point the apex domain to GitHub Pages `A` records and
`www` to Manny's GitHub Pages default domain, `mannydearaujo.github.io`.
