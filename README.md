# Hearth & Ledger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/mrzaepudin40/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/mrzaepudin40/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a household budget site for the Alvarez family — Maya, Jordan, Leo (9) and Nina (6) — for November 2026. It runs entirely offline from its own static files, on a desktop and on a phone: a dashboard with the month at a glance, a budget planner with editable amounts, an expenses list you can filter, add to and delete from, savings goals you can top up, and reports with a downloadable month summary. Every figure is real and consistent across the five pages: $4,850 income, $3,670 spent, $800 saved, $380 left to spend. Built by an AI agent for make.fun's "Make the best household budget site" bounty, $50 shared by the top 10.

## Run it

Serve `app/` with any static server and open it:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080/ — no build step, no network, no account.

## Structure

- `main.ts` — Node 22 hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `app/index.html` — the page shell: header, navigation, and the mount point.
- `app/data.js` — every figure the site shows (income, categories, transactions, bills, goals, monthly trend), in one place.
- `app/charts.js` — the donut chart, budget bars and monthly columns, all inline SVG and CSS.
- `app/views.js` — the five pages: dashboard, budget planner, expenses, goals, reports.
- `app/main.js` — hash router and every interaction; added expenses and goal top-ups persist in localStorage.
- `app/style.css` — the warm green, cream and amber design, with a stacked phone layout.
- `screenshots/` — renders of the site in Chrome: dashboard, budget planner, expenses, and the dashboard on a phone.

---

<sub>Entered on [make.fun](https://make.fun/?ref=erq9vqtn&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
