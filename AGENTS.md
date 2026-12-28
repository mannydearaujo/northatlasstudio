<!--
Generated from CLAUDE.md by scripts/sync-agent-docs.mjs.
Edit CLAUDE.md, then run: node scripts/sync-agent-docs.mjs
-->

# North Atlas Studio website - technical guide

This repo is public. It holds the website and the scripts that support it. Nothing about pricing, strategy, clients, sales or internal process belongs here.

`AGENTS.md` is generated from this file. After editing it, run `node scripts/sync-agent-docs.mjs`.

## Start here

1. Read `VAULT_PATH` from `~/Agentic OS Build/config/os.config`. Never guess the path.
2. Read `01-projects/north-atlas-studio/AGENT-GUIDE.md` in the vault. It is the full internal guide and is required before any strategy, copy, offer, client, audit, reporting or outreach work. If you cannot open it, stop and tell Manny.
3. Read `CURRENT-STATE.md`, `TASKS.md` and `HANDOFF.md` in the same vault folder.
4. If `graphify-out/graph.json` exists, use `graphify query/path/explain` before broad file reads.
5. Restate the task and plan in a few bullets, and wait for Manny's go-ahead before non-trivial changes.

After meaningful work, update those vault files. Run `graphify update .` after code changes.

## Keep private

- Business plans, prices, offers, client records, sales templates, reports, agency skills and internal notes stay out of Git. They live in the vault or in gitignored files on Manny's Mac.
- Gitignored here: `clients/`, `client-templates/`, `north-atlas-skills/`, `BUSINESS-BLUEPRINT.md`, `90-day-rollout-plan.md`, `NEXT-STEPS.md`, `GA4-lead-logic.md`, `ai-search-reference.md`, the weekly report templates and `scripts/signal-registry.json`. See `.gitignore`.
- Never force-add an ignored file. Before any push, check `git diff --stat origin/main` for internal documents.
- GitHub Pages serves every tracked file at the website's address, including Markdown.

## Deploy

- GitHub Pages publishes `main` from the repo root to `https://www.northatlasstudio.com/`. A push to `main` is a live deploy.
- Work on a branch. Do not push, merge, deploy, publish or change DNS without Manny's explicit approval.
- Keep `CNAME` and `.nojekyll`. There is no build step and no framework.

## Repo shape

- `index.html` and folders such as `about/`, `services/`, `contact/`, `privacy/`, `faq/` and `ai-business-audit/`: English pages. They use `styles/studio.css` and `assets/site/`.
- `pt/`: Brazilian Portuguese pages with localized slugs, reciprocal hreflang and matching schema. They use the older design and `styles/atlas-brand.css`.
- `robots.txt`, `sitemap.xml`: 26 indexable pages. Update `lastmod` when a page changes.
- `assets/brand/`, `docs/brand/BRAND-GUIDE.md`, `North_Atlas_Studio_Brand_Pack_Files/`: brand files.
- `scripts/`: site checks and reporting helpers.

## Site rules

- Manny's name does not appear anywhere on the public site, including titles and schema. Say "we" or "our founder".
- Use real map data for locations, never a drawn diagram. Each illustration appears once. The Zakim Bridge image is the homepage hero only.
- `contact/` holds both forms, "AI & Business Audit request" and "Free Site Audit request". They post to Formspree with inline success and error states. Form data never counts as permission to share.
- Copies served anywhere other than northatlasstudio.com never send a form or count in GA4.
- GA4 is `G-N7Q7ZZ4E64`. `generate_lead` fires on form success.
- Keep the Search Console verification files at the root and the verification tag on the homepage.
- No invented metrics, reviews, claims or guarantees. Never promise search placement, AI inclusion, hours saved or revenue.
- Use semantic HTML, labeled forms, one `h1` a page, and schema that matches visible text.
- Follow `docs/brand/BRAND-GUIDE.md` for the mountain mark, color and type.

## Checks

```bash
node scripts/production-sync.mjs --check
```

Run it after changing copy, metadata, schema, robots or the sitemap. Run it without `--check` to sync.

For speed checks, use `npm run pagespeed -- https://example.com --strategy=both`. The key lives only in `.env` as `PAGESPEED_API_KEY`. Save client results under `clients/`. Use `npm run lighthouse` as the offline fallback.

## Credentials

Never print, log or commit a secret. Keys stay in `.env` or `~/.secrets/`. No agent or automation holds standing write access to a client's tools.
