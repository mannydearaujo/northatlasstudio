# North Atlas Studio

North Atlas Studio helps local service owners identify lost time and customers, implement a practical fix and train their team. The English site leads with AI consulting and the AI & Business Audit. The website audit is separate.

The static site includes 14 English and 12 Portuguese routes. Use `styles/studio.css` and `assets/site/` for English pages. The two languages and the dashboard share the mountain mark. See `docs/brand/BRAND-GUIDE.md`. Keep client records and internal planning files out of the public repo.

## Develop
Just open `index.html` in a browser — no build step.

## PageSpeed Insights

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
flags old naming, missing wording and `AGENTS.md` / `CLAUDE.md` drift.

## Deploy
Pushes to `main` publish through GitHub Pages from the repository root.
The custom domain is set by the root `CNAME` file:

```text
www.northatlasstudio.com
```

Namecheap DNS should point the apex domain to GitHub Pages `A` records and
`www` to Manny's GitHub Pages default domain, `mannydearaujo.github.io`.
