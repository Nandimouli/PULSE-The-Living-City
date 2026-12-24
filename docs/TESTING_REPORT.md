# Testing Report: PULSE – THE LIVING CITY

## 1. Automated Backend Tests (`cd server; npm.cmd test`)
- **Framework:** Vitest + Supertest (`server/tests/api.test.ts`)
- **Coverage:**
  - `/api/v1/health` response & 404 JSON envelope
  - `401` auth enforcement on `/auth/me`, `/profile`, `/profile/passport`, `/reports` (POST), `/notifications`, `/time-machine/scenarios`, and all `/admin/*` endpoints
  - `400` Zod validation on `/reports/nearby`, `/reports/:id`, `/reports/track/:code`
  - `503 DATABASE_UNAVAILABLE` graceful handling when DB is unconfigured
  - Controlled report status workflow transitions & tracking code generation
  - City Health Index insufficient-data guard (`< 3` reports) & scoring
  - Deterministic what-if simulation & AI rule-based categorization fallback

## 2. TypeScript & Production Build Checks
- `cd server; npm.cmd run build` (`tsc`)
- `cd client; npm.cmd run build` (`tsc -b && vite build` with route-level code splitting for `AdminControlRoom`, `GuidedCityTour`, `PilotDemoPage`, and `CityScene`)

## 3. Externally Blocked / Manual Verification Items
- Live PostgreSQL + PostGIS persistence, Supabase Storage uploads, and cross-device Supabase Realtime sync require live `.env` Supabase credentials.
- Automated Chrome DevTools visual inspection was blocked locally (`DevToolsActivePort` ENOENT) and should be verified manually in Chrome at `1440px`, `1024px`, `768px`, `390px`, and `360px`.
