# Security and Performance Notes

Use this as a review checklist before changing data access, auth, reporting, map behavior, or dashboard rendering.

## Data Security

- Never expose `DATABASE_URL`, `DIRECT_URL`, service role keys, or migration credentials to browser code.
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` may be read by React.
- Keep row level security enabled on `issue_reports`, `barangay_risk_notes`, and `admin_profiles`.
- Report inserts must default to `Pending`. Public users must not submit `Verified` or `Resolved` reports.
- Admin status updates must require an authenticated user present in `admin_profiles`.
- Treat report descriptions as untrusted user input. Render as plain text only.
- Avoid storing sensitive personal data in issue reports unless a retention policy exists.
- Warn users not to upload private documents or identifying photos as report evidence.
- Keep report evidence file limits enforced in both frontend validation and Supabase Storage bucket configuration.
- Do not log database URLs, tokens, full user objects, or raw auth sessions.

## App Security

- Client-side admin checks are only usability guards. Supabase RLS is the real authorization layer.
- Do not add frontend-only role checks without matching database policies.
- Keep dependency changes small and review `npm audit` output before production deployment.
- Validate report type, area, and description before sending data to Supabase.
- Keep map and weather requests read-only. Do not pass secrets to third-party tile or weather APIs.
- Admin sign-in is only an entry point. RLS and `admin_profiles` remain the authorization source.

## Supabase Operations

- Apply `supabase/migrations/0001_initial_rainsafe.sql` after schema changes that affect RLS.
- Do not run `drizzle-kit push` against the Supabase database after RLS policies are applied. It can remove policies managed outside Drizzle schema.
- Prefer reviewed SQL migrations for policy, grant, trigger, and auth-related changes.
- Keep `issue_reports` in the `supabase_realtime` publication for live dashboard, map, and report-list updates.
- Realtime payloads must be mapped in `src/services`, then merged with pure domain helpers. Do not process raw Supabase payloads inside UI components.
- Verify RLS after database changes:

```sql
select relname, relrowsecurity
from pg_class
where relname in ('issue_reports', 'barangay_risk_notes', 'admin_profiles');
```

## Performance

- Keep `Recharts` and `Leaflet` lazy-loaded. They are heavy and should not block the first dashboard render.
- Avoid moving map imports into `App.tsx` or shared layout files.
- Keep dashboard calculations pure and cheap. Risk scoring should stay in `src/domain`.
- Do not fetch weather or reports from multiple components. Fetch once at the page/service boundary.
- Keep one report realtime subscription at app orchestration level. Avoid per-component subscriptions for the same table.
- Service worker caching is for the app shell and static assets. Do not present cached weather or reports as fresh live data.
- Keep map markers bounded or add clustering before supporting large report volumes.
- Avoid adding large image assets unless they are optimized and necessary.
- Watch the production build output. The initial app chunk should stay well below the chart and map chunks.
- Run these checks before handoff:

```bash
npm run lint
npm run test
npm run build
```

## Current Known Gaps

- Browser-safe Supabase env values are not currently present in `.env`.
- Admin UI is wired, but production use needs a sign-in flow.
- Report data has no retention policy yet.
- Hazard reference data needs official validation before public release.
