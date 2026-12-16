# Orbit — Personal Life OS

Warm editorial planner for calendar, goals with milestones, Grok coaches, and exam marks — Sydney-timezone aware.

## Run locally

```bash
npm install
npm run dev -- -H 127.0.0.1 -p 4317
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

## What’s inside

- **Today** — next calendar block, open goal steps, coaches snapshot
- **My week** — TIMESLOTTING / GYM / Events / EXAMS week board
- **Goals** — milestone track, checkable steps, monthly pace bars, ahead/behind chips
- **Exams** — subject averages vs targets, assessment trail, editable marks
- **Coaches** — register and link Grok bots

Local data uses PGlite (`.pglite`). Published apps get Postgres via `cursor-app.json`. Google Calendar uses sample events until `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REFRESH_TOKEN` are bound.
