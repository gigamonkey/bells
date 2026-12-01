# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A web-based bell schedule tracker for Berkeley High School (BHS). Displays current period, countdowns, and year-completion progress in real-time. Live at https://gigamonkeys.com/misc/bhs/

## Commands

```bash
make build    # Bundle bells.js → out.js via esbuild (with sourcemap)
make watch    # esbuild in watch mode for development
make pretty   # Format JS with prettier, HTML with tidy
make lint     # ESLint validation
make all      # pretty + lint (default)
make serve    # Start the REST API server (server/index.js on port 3000)
make publish  # Deploy to ~/web/www.gigamonkeys.com/misc/bhs/
```

No test suite exists for the web app. Use `setOffset()` in `bells.js` to manipulate time for manual testing of future dates.

## Architecture

ES modules bundled by esbuild. The entry point is `bells.js`; `out.js` is the compiled output (gitignored).

**Module responsibilities:**
- `bells.js` — UI orchestration, update loop (runs every second), config panel, local storage
- `calendar.js` — Thin wrapper that loads the `@peterseibel/bells` library and wires up user config (optional periods, teacher mode) to return a `BellSchedule` via `getBellSchedule()`
- `datetime.js` — Lightweight display utilities only (formatting, countdown strings); date/time logic lives in the library
- `dom.js` — Thin DOM helpers (`$`, `$$`, element creation)
- `bhs-calendars/` — Per-year JSON files (`2022-2023.json` … `2025-2026.json`) published as `@peterseibel/bhs-calendars` on npm; imported individually by `calendar.js`
- `server/` — Express REST API server (`server/index.js`) wrapping `@peterseibel/bells` for HTTP access; has its own `package.json`. Endpoints: `GET /api/current`, `/api/schedule`, `/api/status`. All endpoints accept `calendar` (school id, default `bhs`), `role`, `includeTags`, `time`, and `date` query params. `PORT` and `CALENDARS_PATH` env vars configure the server.

**`@peterseibel/bells` library (`libs/ts/`):** Published to npm. Handles all schedule logic: time parsing, schedule selection, overlap validation. Key exports:
- `BellSchedule` — main class; `periodsForDate(instant)` returns periods for a given moment
- `Calendars` — loads calendar data from filesystem paths or URLs
- `validateCalendarData` — validates calendar JSON; `bells-validate` CLI wraps it
- Library uses `Temporal` as a global (set by consumer via `globalThis.Temporal = Temporal`)
- Tests: `cd libs/ts && npm test`
- Python and Java ports live in `libs/python/` and `libs/java/` (pytest / `mvn test`)

**Golden tests (`libs/golden/`):** Language-neutral fixtures asserting the three ports stay behaviorally identical; each port's normal test command runs them. Expected files are generated from the TS reference implementation via `make golden-generate` (regenerate + review diff after any intentional behavior change; change TS first, then bring Python/Java back to green). `make test-libs` runs all three suites. See `libs/golden/README.md`.

**Update loop:** Every second, `update()` recalculates the current interval, updates countdowns, progress bars, background color (red = last 10 min of period, blue = class, purple = passing, pink = summer), and year-completion percentage.

**Schedule selection:** Calendar data is purely data-driven. The correct schedule for a given date is determined by the library matching against per-year JSON entries — normal days, late-start variants, holidays, and special days are all defined there.

**User config:** Optional periods (0th, 7th, Ext) per weekday are stored in `localStorage`. A teacher/student toggle switches between teacher and student schedule views.

## Key Design Notes

- Timezone: everything renders in the selected calendar's `timezone` (from the calendar JSON, via `bellSchedule.timezone`), never the browser's. `now()` in `bells.js` is the true instant; convert with the calendar timezone for any wall-clock time or date. Time-travel input is interpreted as school wall-clock time.
- The `school-days.js` file in the repo root is a standalone untracked script (not part of the app bundle)
