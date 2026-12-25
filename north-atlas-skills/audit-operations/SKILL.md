---
name: audit-operations
allowed-tools: Read, Write, Bash, WebSearch, Skill
description: >-
  Run North Atlas Studio's "AI Operations Check", the free ~20-minute discovery call in
  BUSINESS-BLUEPRINT.md's Offer Stack: score a local business with RACE (Reach, Acquire, Convert,
  Expand), find the one real bottleneck, and prescribe right-sized fixes (existing AI Operations
  installs first, off-the-shelf AI/SaaS tools second). Use whenever Manny is prepping for, running, or
  has just finished a check call; asks what is holding a business back; has a business-workflow
  discovery call transcript to analyze; or needs to decide which install(s) to recommend and roughly
  price. Also holds the output test and handoff sheets used before an install goes live. It is the
  AI-operations analog to `audit-site`: an internal diagnostic of day-to-day workflows, not the
  website. It DIAGNOSES; it does not build the automation, and it does not write the client-facing
  pitch (`offer-sheet-builder` does that from its findings).
metadata:
  updated: "2026-12-25"
---

# AI Operations Check

This skill turns North Atlas Studio's "AI Operations Check" — the free, ~20-minute call in Core
Service #4 (`BUSINESS-BLUEPRINT.md` § "AI Operations Installs") — into a repeatable diagnostic. It
takes a discovery-call transcript (or Manny's own notes if there's no recorder), finds the stage that
is holding the business back, and prescribes fixes: **the existing AI Operations catalog first, general
off-the-shelf AI/SaaS tools second.** Output is an internal findings note for Manny's own scoping and
pricing decision — never a client-facing document.

**This report is internal, not client-facing**, exactly like `audit-site`. When
findings are ready to become a real pitch, hand off to `offer-sheet-builder`. That skill decides the
client-facing framing, price, and format; this skill only diagnoses and suggests.

## Where this sits relative to the rest of the AI Ops line

- The free call itself can still end in a **live-priced offer on the spot** — that's the whole point
  of keeping it to ~20 minutes, per the Offer Stack. This skill is not a mandatory extra step between
  the call and closing; most calls don't need it.
- Reach for this skill when the call surfaced **more than fits in 20 minutes of live judgment** — a
  business with several real bottlenecks, a prospect worth a written follow-up, or any case where
  Manny wants a documented internal record before deciding scope/price. Running it is a judgment
  call, not a checklist requirement for every call.
- It never invents a new offer tier. Recommendations map back to the **Offer Stack rows that already
  exist** (`report automation` / `missed-call text-back and lead capture` / `review request and
  reply, invoice follow-up`) wherever the fit is real. Only reach past that catalog when nothing in it
  actually solves the stated bottleneck — see Step 4.

## Messaging guardrails (apply to every word of output)

- **Augment, never replace.** Per `CLAUDE.md`/`AGENTS.md`'s AI Operations guardrail: every recommendation frames
  AI as giving the owner (and their existing team) time back for higher-value work. Never suggest or
  imply headcount reduction, "doing more with fewer people," or replacing staff — even as a passing
  aside.
- **No fabricated or inflated ROI.** Estimate hours reclaimed conservatively from what the owner
  actually described, not from a generic industry benchmark. If you can't find a real, defensible
  time-saving in the conversation, say so — do not manufacture one to make the report look better,
  per the no-fake-data guardrails already governing `audit-site` and
  `seo-content-writer`.
- **Right-size every recommendation to the business.** A 3-person landscaping outfit does not need
  Salesforce. Treat any AI-suggested tool as a first draft, not a final answer — always sanity-check
  scale, cost, and complexity against the actual business size and stated budget signals before it
  goes in the report.
- **Never promise a specific dollar ROI as guaranteed.** Financial-impact framing is illustrative
  ("could free up roughly N hours/week") not a commitment — consistent with the no-guarantee language
  already required on offer sheets.

## Language routing

Keep this internal diagnostic in English regardless of the prospect's language, same as
`audit-site`. If the lead is Portuguese-speaking or came through `/pt/`, the
client-facing hand-off (`offer-sheet-builder`) is where Portuguese applies — not here.

## Workflow

### Step 1 — Confirm inputs

You need either a **call transcript** (Fathom, Otter, Fireflies, or similar AI notetaker — put one on
every AI Operations Check call going forward) or, if no recorder was used, **Manny's own notes** from
the call. You also need basic business context: name, industry/vertical, rough size (employee count,
revenue band if known) — this is what makes Step 4's right-sizing possible.

If neither a transcript nor notes exist yet, this skill has nothing to work from — say so rather than
guessing at what the call covered.

If the call hasn't happened yet, prepare Manny with the call outline in `references/race-scorecard.md`.

**Founding audits (60 minutes)** use the kit in `~/North Atlas Studio/clients/founding-audit-kit/`; read
its `README.md` first. It holds the offer, intake questions, call script, consent wording and one-page
client plan in English and pt-BR. Write the internal findings note (Step 8) first, then the values file
for the client plan. The plan never carries prices, and nothing is sent without Manny's yes.
Don't record, or use a transcript of, a call unless everyone on it agreed to the recording.

### Step 2 — Score the business with RACE

Read `references/race-scorecard.md`. Start with the capacity question, then fill in Reach, Acquire,
Convert and Expand with the owner's numbers, marking each one measured, owner estimate or unknown.
Name **one** primary bottleneck and show the comparison behind it.

Never fill a gap with a guess or an industry average. If the numbers are too thin to choose, say so
and make measurement the recommended next step.

### Step 3 — Extract bottlenecks

Read the transcript/notes and pull out concrete, specific pain points — not categories. Anchor each
one to something the owner actually said (a quote or close paraphrase), the way `seo-content-writer`
and `audit-site` require evidence over general assertion. Good prompts to listen for,
borrowed from the discovery-call pattern this skill assumes Manny is already running:

- What eats the most time in a typical week?
- What have they already tried to fix or automate, and why did it not stick?
- What's the one process they'd delete if they could?

Tie each pain point to a RACE stage or to capacity. One that touches neither goes on a "later" list;
it isn't a recommendation.

Note anything that sounds like a workaround for a missing tool (e.g., "I just keep it all in my
head" / "my wife does that on Sundays") — those are often the highest-signal findings.

### Step 4 — Break down the goal and match fixes

Read `references/goal-factoring.md` and break the primary bottleneck into concrete actions. First
check whether a setting in a tool they already pay for solves it. If it does, recommend that, even
when it means no install to sell.

For each action that still needs a fix, check in this order:

1. **Does an existing AI Operations install solve it?** Check the three cataloged in
   `BUSINESS-BLUEPRINT.md` first — report automation, missed-call text-back/lead capture, review
   request/reply and invoice follow-up. Prefer these whenever the fit is real: North Atlas already
   knows how to build, price, and support them.
2. **If not, does a general off-the-shelf SaaS/AI tool solve it outright?** Read
   `references/tool-research-sources.md` for where and how to research this responsibly. Most of the
   time this is a plain SaaS tool the owner simply didn't know existed — it doesn't need to involve AI
   at all.
3. **If the "fix" is really a broken process, not a missing tool, say so.** Some bottlenecks (e.g., a
   16-step workflow that should be 7) need to be redesigned before anything gets automated — recommend
   fixing the process itself as the finding, flagged as a candidate for a **process redesign**
   engagement (see `references/tool-research-sources.md` § "Beyond the current catalog" — this is a
   candidate addition to the Offer Stack, not yet priced or approved; note it as a finding, don't
   quote a price for it without checking with Manny first).
4. **If nothing off-the-shelf fits and the workflow is genuinely proprietary to this business**, note
   it as a **custom build candidate** (a purpose-built Claude skill, or a small knowledge base/custom
   GPT trained on the business's own materials) rather than forcing a generic tool onto it. Same
   pricing caveat as above — flag it, don't price it here.

### Step 5 — Classify effort vs. impact

Sort every recommendation into one of two buckets, using `references/effort-impact-framework.md`:

- **Quick wins** — high impact, low effort. This is almost always where the existing AI Operations
  catalog and simple SaaS swaps land. These are what the free check itself can typically close on the
  spot.
- **Bigger opportunities** — high impact, higher effort (process redesign, custom builds, anything
  needing more than a sign-up-and-go install). These are what turn into a follow-up conversation, not
  something to close live in a 20-minute call.

### Step 6 — Estimate time impact (conservatively)

For each quick win, estimate hours/week reclaimed **based on what the owner actually described**, not
a generic benchmark. State the estimate as a range, not a single confident number, and note the
guardrail from above: this is illustrative, not a guarantee. Do not attempt a formal "monthly net ROI"
dollar figure unless the owner gave you their own hourly-value estimate to multiply against — don't
invent one.

### Step 7 — Suggested scope/pricing (internal only)

For each recommended fix, note which existing Offer Stack row it maps to (with its existing price
band from `BUSINESS-BLUEPRINT.md`) or, if it's a candidate for something not yet in the Offer Stack
(process redesign, knowledge system, custom build), say so plainly and **do not assign it a number** —
that's a pricing decision for Manny, not this skill. This section is for Manny's own scoping, the same
way `audit-site`'s Step 7 works — internal shorthand, not a pitch.

### Step 8 — Write the internal findings note

Default output is a **concise internal Markdown note** — most AI Operations Checks are short calls
that close live, and a full branded dashboard would be overkill for that. Structure:

1. **Business snapshot** — name, vertical, rough size, call date.
2. **RACE scorecard** — capacity answer, the four stages with each number's type and source, and the
   primary bottleneck.
3. **Bottlenecks found** — each with its supporting quote/evidence.
4. **Recommended fixes** — grouped Quick wins / Bigger opportunities, each tied to a bottleneck, each
   noting which Offer Stack row it maps to (or flagged as "not yet in the Offer Stack" per Step 7).
5. **Estimated time impact** — conservative range, framed as illustrative.
6. **Baseline** — the metric the fix should move, its current number, and what is still missing.
7. **Suggested next step** — close live vs. needs a follow-up conversation, and why.

Save as `clients/prospecting/<slug>/ai-ops-check-<slug>-<date>.md` (or the client's own
`clients/<slug>/` workspace if this is an existing client, not a new prospect).

**Escalate to the full branded HTML KPI-dashboard format** (matching `audit-site`'s
`../audit-site/assets/report-template.html` shell and the shared dashboard styling in the agency repo's `styles/atlas-brand.css`)
only when the opportunity clearly warrants the fuller writeup — several real findings, a
larger/higher-value prospect, or Manny explicitly asks for the dashboard version. That template does
not exist yet for this skill; build it reusing the existing shell's visual system rather than
inventing a new one, and treat that as a follow-up task, not a blocker to shipping the Markdown
version today.

### Step 9 — After the client says yes

This skill doesn't build the install, but these gates apply to every one:

1. **Baseline recorded** before launch, using the gate in `references/race-scorecard.md`.
2. **Output tested** with `references/output-test-sheet.md`. Any must-pass failure blocks launch.
3. **Handed off** with `references/handoff-sheet.md`: a named owner, client-owned accounts, a tested
   off switch, a weekly sync and a 30-day check.

Save completed sheets in `clients/<slug>/ai-ops/`.

## What good looks like

- **One** primary bottleneck is named, with the numbers behind it and each number's source.
- Every bottleneck is **specific to this business**, backed by something the owner actually said —
  never a generic checklist.
- Every recommendation is **right-sized** — no enterprise tooling pitched at a 3-person shop, no
  vague "just use AI" hand-waving.
- Settings in tools they already pay for are checked first, then the AI Operations catalog, **before**
  reaching for anything new.
- Time-impact estimates are **conservative and framed as illustrative**, never a guarantee.
- Nothing outside the current Offer Stack gets a price attached without flagging it as a decision for
  Manny first.
- It ends pointing at a decision for Manny — close live, or hand off to `offer-sheet-builder` — never
  a client-facing CTA.
