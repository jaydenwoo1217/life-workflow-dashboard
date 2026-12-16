# Orbit — Personal Life OS

A clean command centre for school, goals, Grok bots, and exam marks — wired to your Google Calendar life in Sydney.

## What’s inside

- **Today** — next-up + daily timeline from your calendars
- **Goals** — progress sliders for study, gym, and life rituals
- **Calendar** — week view across TIMESLOTTING, GYM, Events, EXAMS
- **Exams** — subject-by-subject marks (separate from goals)
- **Bots** — register and open your Grok / Cursor agents

## Run locally

```bash
npm install
npm run dev -- -H 127.0.0.1 -p 4317
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

Local data uses PGlite (`.pglite/`). Production gets Postgres via `cursor-app.json`.

## Google Calendar live sync

Without secrets, Orbit shows a sample week built from your real schedule.

For live sync, set these app secrets (Google Cloud OAuth client + refresh token for Calendar API):

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN`

## Scripts

```bash
npm run build   # next build + migrate
npm run start
npm run lint
```
