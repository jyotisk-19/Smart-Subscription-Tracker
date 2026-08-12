# 📅 Subscription Manager v2

A full redesign of the original subscription tracker: a KPI-driven dashboard, interactive analytics, categories, multiple payment methods, a notification center, a color-coded calendar, budget tracking, AI-style savings suggestions, CSV/Excel/PDF export, CSV import, and a hardened authentication flow.

> Payment processing is intentionally **not** implemented — this app tracks subscriptions and spend, it doesn't move money.

## What's new in v2

- **Dashboard** — KPI cards (monthly/annual spend, active subscriptions, average cost), spend chart, category pie chart, upcoming renewals, recent activity feed, budget progress bar, savings recommendations.
- **Analytics** (`/analytics`) — line, bar, area, and pie charts over your subscription data.
- **Subscriptions** (`/subscriptions`) — search, filter (category, status, payment method), sort, and a dedicated **detail page** per subscription (`/subscriptions/[id]`).
- **Categories** (`/categories`) — default categories plus your own, each with an icon and color.
- **Calendar** (`/calendar`) — color-coded by category, one glance at what renews when.
- **Notifications** (`/notifications` + bell in the top bar) — auto-generated renewal and budget alerts.
- **Simulated email reminders** — a realistic "sent email" history for renewal reminders, viewable in Settings. No real emails are sent (there's no SMTP integration) — this is a UI simulation of what a reminder system would look like.
- **Settings** — profile & avatar, currency, dark/light mode, monthly budget, payment methods, category management, CSV import, CSV/Excel/PDF export.
- **Auth** — forgot/reset password (simulated email delivery, same pattern as reminders), password strength meter, "remember me", per-IP rate limiting, and account lockout after repeated failed logins.
- **Landing page** (`/`) — public marketing page; the app itself lives behind login.
- **Service logos** — 50+ popular subscription services (Netflix, Spotify, Notion, GitHub, etc.) auto-map to a logo, color, and suggested category when you type their name.

## Tech Stack

- Next.js (App Router) + React + TypeScript
- SQLite via Node's built-in `node:sqlite` module (no native compilation, no npm package — see **Database & deployment** below)
- Styled Components, Framer Motion, Recharts, Iconify
- `xlsx`, `jspdf`/`jspdf-autotable`, `papaparse` for export/import (client-side)
- `jose` for JWT, `bcryptjs` for password hashing

## Setup

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`. On first run it seeds a default account:

- **Username:** `admin`
- **Password:** `admin123`

Change this password immediately in a real deployment, or delete the `data/subscriptions.db` file and register your own account instead.

Optional: `GET /api/seed` populates a handful of realistic mock subscriptions for demoing the dashboard/analytics/calendar.

### Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `JWT_SECRET` | Signs auth tokens. **Set a strong random value in production.** | insecure fallback baked into the code |
| `NODE_ENV` | Enables secure cookies when `production` | — |

## Building for production

```bash
npm run build
npm start
```

## Database & deployment — please read

This app still uses **SQLite**, stored as a single file in `data/subscriptions.db`, but via Node's **built-in `node:sqlite` module** rather than the `sqlite3`/`better-sqlite3` npm packages. That means:

- **No native compilation, ever.** The old `sqlite3` package needed a prebuilt binary matching your exact OS/architecture/Node version, and frequently failed to install on Windows or on very new Node releases (this was the cause of the "Could not locate the bindings file" error some setups hit). `node:sqlite` ships inside the Node.js binary itself — nothing to compile, nothing to fail.
- **Requires Node.js 22.5.0 or later.** Check with `node -v`. If you're on an older Node, upgrade — there's no npm-install workaround for this one since the module is part of the runtime.

That part is now bulletproof across machines. The one requirement that's unrelated to any of this and still applies: **the filesystem must persist between requests/deploys**, because SQLite is a file on disk.

- ✅ **Render / Railway** — works well. `render.yaml` is included and mounts a persistent disk at the data directory. On Railway, attach a volume the same way.
- ❌ **Vercel** — Vercel's serverless functions have an ephemeral, read-only-except-`/tmp` filesystem, so a SQLite file will not persist between requests — this is true regardless of which SQLite driver is used. `vercel.json` is included for convenience, but if you deploy there, **you must swap the database layer for a hosted Postgres** (e.g. Vercel Postgres, Neon, Supabase) — this was flagged as an explicit next step, not done automatically, since it touches every query in `src/lib/db.ts` and every API route. The schema in `initializeDb()` is plain SQL and maps closely to Postgres if you take this on.
- 🐳 **Docker** — the existing `docker-compose.yml` mounting `./data:/app/data` still works unchanged.

## Notable limitations / simulated features (by design)

- **No payment gateway** — this was explicitly out of scope.
- **Email reminders and password-reset emails are simulated**, not actually sent. They're written to the database and surfaced in the UI (Settings → Email History, and a `devResetLink` returned from `/api/auth/forgot-password`) so the full flow is testable without SMTP. Wiring up a real provider (Resend, SendGrid, Postmark) would mean adding an API call in `src/app/api/email-reminders/route.ts` and `src/app/api/auth/forgot-password/route.ts`.
- **Duplicate detection and savings recommendations** (`/api/insights`) are rule-based heuristics (name similarity, billing-cycle math), not a trained ML model — the request called this "AI-powered," and this delivers the same practical value without a fabricated model dependency.
- **Rate limiting** is in-memory, fine for a single instance; a multi-instance deployment should swap it for a Redis-backed limiter (`src/lib/rateLimit.ts`).

## Project structure

```
src/app/(app)/        Authenticated pages sharing the sidebar/topbar shell
src/app/api/          REST API routes
src/components/       Shared UI components
src/lib/               Core logic: db.ts, auth.ts, dateUtils.ts, exportImport.ts, etc.
src/types/             Shared TypeScript types
```

Enjoy 🎉
