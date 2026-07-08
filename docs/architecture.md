# Baguio RainSafe Architecture

This document defines the structure expected for this codebase. Keep changes small, explicit, and aligned with these boundaries.

Security and performance review notes live in `docs/security-performance.md`.

## Layering

Use this order when adding or reviewing behavior:

1. Domain
2. API contract
3. Validation
4. Service
5. Data access
6. Side effects
7. Edge cases
8. Observability
9. Tests

## Folder Responsibilities

`src/domain`

Owns business types and pure rules. Risk scoring belongs here. React, browser APIs, HTTP, Supabase, and styling do not belong here.

`src/data`

Owns bundled sample records used when external services are unavailable. Data here should be easy to replace with Supabase reads later.

`src/services`

Owns external boundaries such as Open-Meteo and Supabase clients. Components should not build external URLs or initialize SDK clients.

Repository modules live here when browser-safe data access is required. They should return domain types and hide Supabase row shape from components.

Realtime subscriptions also belong here. React components should consume domain-level changes such as report upserts or deletes, not raw Supabase payloads.

`src/db`

Owns Drizzle schema and database-facing contracts. Keep schema changes explicit and review RLS implications before using them in production.

`src/components`

Owns UI components grouped by feature. Components should receive typed inputs and emit typed events. Avoid fetching, persistence, or domain calculations inside components.

## Component Rules

- Keep `App.tsx` as composition and page-level state orchestration.
- Keep feature components focused on one workflow.
- Prefer typed props over implicit imports from global state.
- Do not duplicate risk, status, or report type logic across components.
- Keep icons contextual and consistent with the action or hazard shown.
- Keep visible copy specific to RainSafe. Do not add scaffold, test, or filler phrases.

## Design Rules

- Use the Google Font declared in `src/index.css`.
- Keep radius at 8px or less unless a component has a clear reason.
- Use restrained civic colors with semantic risk states.
- Avoid decorative content that does not support preparedness or reporting.
- Do not use em dashes in visible copy.

## Backend Integration Rules

- Supabase credentials must come from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Database tooling should use `DATABASE_URL` and `DIRECT_URL`.
- Do not hardcode service keys in frontend code.
- Do not read `DATABASE_URL` or `DIRECT_URL` from React components or any browser-executed module.
- Reports need row level security before real public submission.
- Realtime report updates require `issue_reports` in the `supabase_realtime` publication and must still rely on RLS for readable rows.
- Report evidence uploads belong in repository/service code. UI components may pass a `File`, but they must not initialize Supabase Storage clients or build storage paths.
- Admin status changes need authentication and role checks before production use.
- Admin sign-in UI may expose the route, but status updates must stay protected by Supabase Auth and RLS.
- Barangay hazard notes should be reviewed against official local sources before public launch.

## Testing Rules

- Put pure domain tests next to the domain file they cover.
- Test risk thresholds, report validation, and status rules before UI details.
- Do not hit Supabase from unit tests. Use repository integration tests only when a test database is explicitly configured.
