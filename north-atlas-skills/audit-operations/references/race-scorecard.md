# RACE scorecard

Finds the one stage that is holding the business back, using the owner's own numbers. A business
moves only as fast as its slowest stage, so a fix anywhere else changes little. The idea comes from
Goldratt's *The Goal*; the RACE labels come from Nick Saraev's AI consulting method.

## Ask about capacity first

> "If you got 20% more jobs next month, could you handle them?"

- **Yes:** go through RACE below.
- **No:** the bottleneck is capacity, usually the owner's time. More leads would make things worse.
  Look for the weekly work that takes the owner away from customers. Report automation or a process
  fix belongs here.

Back-office work is a valid bottleneck only when it passes this test: the hours it takes are stopping
the owner from answering, quoting, booking or doing paid work. Otherwise note it and move on.

## The four stages

| Stage | Question for the owner | Number to get | Where to check it |
|---|---|---|---|
| **Reach** | How do people find you, and how many see you? | Views or visits | Google Business Profile, Search Console, GA4, ad account |
| **Acquire** | How many call, text, book or fill in a form? How many get a reply, and how fast? | Enquiries, and enquiries answered | Phone log, GA4 key events, inbox, booking software |
| **Convert** | Of those you talk to, how many become paying jobs? | Jobs booked | Booking software, quotes, invoices |
| **Expand** | How many come back, and how much do they spend over time? | Repeat customers, average value | Booking software, QuickBooks, Square |

Use the same period for every number, the last 90 days if possible. Mark each one:

- **Measured:** read from a system. Name the system and the dates.
- **Owner estimate:** said on the call. Never present it as measured.
- **Unknown:** nobody can say. That is a finding too.

**Check what a number counts before relying on it.** Read the column's definition or test it on a few
records. Booking software may count upcoming or cancelled appointments as visits, which can make
rebooking look far worse than it is. Be suspicious of any rate near 0% or 100%.

To measure return visits, follow the same customers between two dated exports. Keep customer files
on this computer and save totals only.

## Pick the bottleneck

1. Work out the rate from each stage to the next.
2. Ask for the owner's own best realistic level at each stage ("what was it in a good month?").
   Compare against that. Don't quote an industry average without a source you have checked.
3. For each stage, work out how many extra jobs reaching that level would bring, holding the other
   stages where they are. The largest gain is the bottleneck. For Expand, or when job values differ a
   lot, compare dollars instead, using the owner's average job value.
4. If two stages are close, pick the one that is cheaper to fix and easier to measure.

With fewer than about 30 enquiries in the period, rates swing a lot. Say the result is a direction,
not a conclusion, and look at a longer period.

If the stage that looks worst is **Unknown**, the next step is measurement. Use
`lead-tracking-installer`, or have staff keep a simple tally for two weeks.

### Worked example (made-up business)

A gutter company, last 90 days: 2,400 views, 120 enquiries, 84 answered, 27 jobs.

| Stage | Now | Owner's good level | Extra jobs if fixed |
|---|---|---|---|
| Reach | 2,400 views | 2,600 views | about 2 |
| Acquire | 70% of enquiries answered | 90% answered | about 8 |
| Convert | 32% of answered become jobs | 35% | about 2 |

The bottleneck is **Acquire**: calls go unanswered. Missed-call text-back fits. More ads would not.

These are comparisons for choosing what to fix. Never show them to a client as a forecast.

## Baseline gate

**Nothing goes live without a baseline.** An offer can still close on the call; the number must be
recorded before the system is switched on.

| Field | Example |
|---|---|
| Metric | Enquiries answered within 1 hour |
| Number | 84 of 120 |
| Period | 90 days, with start and end dates |
| Source | Phone log export |
| Type | Measured or owner estimate |
| Check again on | 30 days after launch |

If only an owner estimate exists, collect at least two weeks of real counts before launch.

## Suggested shape for the 20-minute call

| Minutes | Topic |
|---|---|
| 0-3 | What the business does, team size, tools in use |
| 3-5 | The capacity question |
| 5-13 | RACE, one stage at a time, asking for numbers |
| 13-17 | Dig into the weakest stage: who does it today, what goes wrong, what they have tried |
| 17-20 | Repeat the problem back in their words, then one next step |
