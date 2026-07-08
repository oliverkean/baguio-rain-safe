# Baguio RainSafe

Baguio RainSafe is a rain, landslide, and road-risk preparedness prototype for Baguio residents, students, tourists, and local response teams.

## Features

- Rain risk dashboard using Open-Meteo weather data
- Barangay risk notes for location-aware preparedness
- Emergency checklist with local UI state
- Issue reporting for road and rain hazards
- Optional photo evidence for submitted reports
- Real-time report updates through Supabase Realtime
- Admin sign-in for protected review actions
- Offline app-shell caching after first visit
- Admin review states for pending, verified, and resolved reports
- Leaflet map with report, road-risk, and safe-place pins

## Stack

- React and Vite
- TypeScript
- Recharts
- Leaflet and OpenStreetMap
- Lucide React icons
- Supabase client with report persistence, storage, auth, and realtime updates
- Drizzle ORM schema
- Google Fonts through `src/index.css`

## Setup

```bash
npm install
npm run dev
```

Optional Supabase values are documented in `.env.example`. The app runs without them as a local prototype.

Use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for browser-safe Supabase client access. Use `DATABASE_URL` and `DIRECT_URL` only for server-side scripts, migrations, or database tooling.

## Database

Generate and run Drizzle-managed migrations after setting `DIRECT_URL` or `DATABASE_URL`:

```bash
npm run db:generate
npm run db:migrate
```

The Supabase SQL migrations live in `supabase/migrations`. They create report tables, admin profiles, storage bucket policies, grants, row level security policies, and the realtime publication entry for `issue_reports`. Apply them through the Supabase SQL editor or your Supabase CLI workflow.

Do not use `drizzle-kit push` against the Supabase database after RLS policies are applied. Drizzle schema sync can remove policies that are managed by SQL.

To allow a user to manage report status, insert their Supabase Auth user id into `admin_profiles`.

## Validation

```bash
npm run lint
npm run test
npm run build
```

## Architecture

The codebase structure and review rules are documented in `docs/architecture.md`. Security and performance notes are documented in `docs/security-performance.md`. Keep new work aligned with those boundaries.

## Current Limitations

- Reports use bundled sample records when browser-safe Supabase env vars are missing.
- Real-time report updates require `issue_reports` to be enabled in the `supabase_realtime` publication.
- Photo evidence requires the `report-evidence` Supabase Storage bucket from migration `0003`.
- Admin review requires a Supabase Auth user present in `admin_profiles`.
- Offline mode is app-shell caching, not a guarantee that weather or report data is current.
- Barangay risk notes must be validated against official sources before public use.
