# Workout Tracker

A small personal workout tracker: set daily targets, log how much you've
actually done, see it on a calendar, and review your streaks and trends.

Everything is stored locally in your browser (`localStorage`) - there's no
backend or account. Export a JSON backup any time from the Targets tab.

## Features

- **Targets** - define any number of daily goals (e.g. "Push-ups: 50 reps",
  "Running: 5 km", "Water: 2 L"). Edit, archive, or delete them; archived
  targets stop showing up for new logging but keep their history.
- **Today** - a date-by-date log. Step through days, enter how much you did
  for each target, and see a live completion ring plus per-target progress
  bars.
- **Calendar** - a month grid heatmap. Darker cells mean a higher average
  completion that day; click any day to view or edit its log in place.
- **Statistics** - current/longest streaks, 7- and 30-day completion rates,
  a daily completion trend chart, and a per-target average breakdown, each
  with a table view for accessibility.
- Light / dark / system theme toggle.

## Getting started

Requires Node 18+.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Other scripts

```bash
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build locally
npm run typecheck # type-check only
```

## Data & backups

Your data lives in this browser's `localStorage`, scoped to whatever origin
you load the app from - it won't follow you to a different browser or
device automatically. Use **Targets -> Export backup** to download a JSON
snapshot, and **Import backup** to restore it (on this or another device/browser).

## Tech

Vite + React + TypeScript, no UI framework or chart library - plain CSS
(with light/dark design tokens) and hand-built SVG/HTML charts.

## Known issue

`npm audit` reports a moderate/high advisory in `esbuild`/`vite`'s dev
server (GHSA-67mh-4wv8-2f99). It only affects `npm run dev` on an untrusted
network (a malicious page could read dev-server responses) and does not
affect the production build in `dist/`. A fix requires the not-yet-released
Vite 8 line; upgrade later with `npm audit fix --force` if you want it now.
