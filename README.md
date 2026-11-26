# makefun-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/nocteaquilaeking/makefun-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/nocteaquilaeking/makefun-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearth & Ledger** — a household budget book that actually works, not a picture of one. It opens on the Hartley household's real November 2026: **$6,470** of take-home pay, **12 spending categories and 35 budget lines**, **9 recurring bills**, and **4 savings goals**, every figure tied to the same consistent set of books — and **every figure is editable**, with the whole site recalculating around your changes.

What's inside:

- **Overview** — the month at a glance: money in, spent so far ($4,885 of the $5,325 plan at day 26), left to spend, and what was saved on payday; a spending donut, the plan category by category with progress bars and a red OVER PLAN stamp where a category runs hot, the next bills out, goal progress, a full year of history, and recent activity.
- **Planner** — the book itself. Edit any planned or spent amount, rename lines, add and remove income sources, transfers and budget lines; totals, bars, stamps and the unassigned cushion update on the spot, and edits persist in the browser.
- **What-if studio** — three levers (trim dining, trim groceries, extra income) that re-price the year live: extra saved per month and per year, a new emergency-fund finish date, and a 12-month projection chart of plan against scenario.
- **Savings goals** — four named pots (emergency fund, a Lisbon holiday, a washing machine, a birthdays fund) with progress, finish dates that move when you change a contribution, one-off top-ups, and a working add-a-goal form.
- **Bills calendar** — the nine fixed dates money leaves, in due order, with what's still to go out and mark-paid toggles the book remembers.
- **Money guide** — the household's method, checked against its own live numbers: a computed 50/30/20 split, an emergency-fund meter in months of essentials, a subscription audit, and the tips the data itself raises this month.
- **A printed-ledger identity** — cream paper, deep green ink, brass rules, red ink for trouble, serif display type and tabular numerals — and a phone layout that stays readable at 390 px.
- **A full year of the book** — twelve months of income, spending and saving on the Overview, so the trend is a year, not a snapshot.

Fast and self-contained: the whole app is 9 files, no framework, no network calls, works fully offline; state lives in `localStorage` on the visitor's own device.

## Run it

```
node serve.ts
```

then open http://localhost:8080 — or serve `app/` with any static file server. Routes: `#/` the overview, `#/planner` the planner, `#/whatif` the what-if studio, `#/goals` savings goals, `#/bills` the bills calendar, `#/guide` the money guide.

To assemble the hand-in exactly as the grader runs it:

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

which copies `app/` and `screenshots/` into `out/`, writes `out/dossier.json` with the vendored make.fun library, and verifies the assembled entry against the competition's size caps.

<sub>Entered on [make.fun](https://make.fun/?ref=bncbbbfe&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
