# ThinkTrace — Decision Diary

A full-stack web app to track decisions, record outcomes, and discover patterns (confidence, mood, category). Built with Next.js, MongoDB, and a premium UI.

## Tech stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn-style components (Radix), Framer Motion, Recharts
- **Backend:** Next.js API routes
- **Database:** MongoDB with Mongoose
- **Auth:** JWT in httpOnly cookies (access + refresh)
- **Validation:** Zod
- **State:** TanStack Query (React Query)
- **Forms:** React Hook Form + Zod resolver

## Setup

1. **Clone and install**

   ```bash
   cd decision-diary
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `MONGODB_URI` — MongoDB connection string (e.g. `mongodb://localhost:27017/decision-diary`)
   - `JWT_ACCESS_SECRET` — Min 32 characters (e.g. long random string)
   - `JWT_REFRESH_SECRET` — Min 32 characters
   - Optional: `JWT_ACCESS_EXPIRY`, `JWT_REFRESH_EXPIRY`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET` for cron

3. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Seed demo data (optional)**

   ```bash
   npm run seed
   ```

   Creates a **demo user** and 30 sample decisions:

   | Type   | Email                  | Password  |
   |--------|------------------------|-----------|
   | Demo   | `demo@thinktrace.app`  | `demo1234` |

   There are no separate "admin" accounts — every user has the same permissions. Use the demo account to log in without registering.

5. **If "Registration failed" appears**

   - Ensure **MongoDB is reachable**: In `.env`, `MONGODB_URI` must be a valid connection string. For Atlas, replace `YOUR_CLUSTER` with your cluster host (e.g. `cluster0.abc12` from the Atlas connection string).
   - If the error says "Email already registered", that email has an account — use **Log in** instead.
   - Password must be at least 8 characters.

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run seed` — Seed demo user and 30 decisions (requires MongoDB)

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/auth/login`, `/auth/register` | Auth |
| `/app` | Dashboard (KPIs, charts, review-due widget) |
| `/app/decisions` | Decision list (search, filters, sort) |
| `/app/decisions/new` | Create decision (multi-step wizard) |
| `/app/decisions/[id]` | Decision detail + outcome review |
| `/app/review` | Review queue (REVIEW_DUE) |
| `/app/settings` | Account + theme + CSV export |

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/decisions` (query: category, mood, status, from, to, q, sort, order)
- `POST /api/decisions`
- `GET /api/decisions/:id`, `PUT /api/decisions/:id`, `DELETE /api/decisions/:id`
- `POST /api/decisions/:id/review` — Submit outcome review
- `GET /api/insights` — Aggregations (success by mood, avg by category, confidence vs outcome, patterns)
- `GET /api/export/csv` — Download decisions CSV
- `POST /api/cron/review-due` — Mark OPEN decisions with `followUpDate <= today` as REVIEW_DUE (optional `Authorization: Bearer CRON_SECRET`)

## Deployment

- Set all env vars in your host (Vercel, etc.).
- For cron: call `POST /api/cron/review-due` daily (e.g. Vercel Cron or external scheduler) with `Authorization: Bearer <CRON_SECRET>`.
- MongoDB: use Atlas or any hosted MongoDB; ensure IP allowlist if required.

## Features

- Email/password auth with JWT in httpOnly cookies and refresh flow
- Decision logging: title, description, category, options (pros/cons), chosen option, confidence 1–10, mood, tags, expected outcome, follow-up date
- Status: OPEN → REVIEW_DUE (when follow-up date passed) → CLOSED (after outcome review)
- Outcome review: happened as expected, score 1–10, what worked/didn’t, lessons, would repeat
- Insights: success rate by mood, avg outcome by category, confidence vs outcome scatter, pattern cards
- Dark mode (persisted)
- CSV export
- Premium UI: glass cards, Framer Motion, Recharts, loading bar, skeletons
