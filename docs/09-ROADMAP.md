# Eight-Phase Development Roadmap: PULSE – THE LIVING CITY

This roadmap defines all eight phases of **PULSE – THE LIVING CITY**, including deliverables, dependencies, and objective completion criteria.

---

## Phase 1: Planning and Project Foundation *(Current Phase)*
- **Dependencies:** None.
- **Deliverables:**
  - PRD, Tech Stack, UI/UX Branding Guide, System Architecture, Folder Structure, Database Plan, API Plan, Environment Setup Guide, Roadmap, Phase 1 Checklist, `README.md`, `.gitignore`, `.env.example` templates, and initial `client/` & `server/` configs.
- **Completion Criteria:**
  - All 11 planning documents reviewed and saved in `docs/` & root.
  - Local Node.js, npm, and Git verified.
  - Monorepo structure and `.env.example` templates ready with zero hardcoded secrets.

---

## Phase 2: UI/UX Design and Frontend Development
- **Dependencies:** Phase 1 complete; `client/` dependencies installed.
- **Deliverables:**
  - Tailwind CSS theme tokens (Midnight Dark `#060913`, Electric Cyan `#00F0FF`, Violet `#8B5CF6`, Neon Green `#10B981`, Coral `#FF4D6D`).
  - Typography setup (`Space Grotesk`, `Inter`, `JetBrains Mono`).
  - Reusable glassmorphic components (`GlassCard`, `PulseButton`, `Navbar`, `MobileBottomNav`).
  - Cinematic Landing Page with GSAP + ScrollTrigger storytelling & Framer Motion transitions.
  - Responsive layout shell with `prefers-reduced-motion` and keyboard focus support.
- **Completion Criteria:**
  - Landing page, navigation, and shared UI kit render cleanly across mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) with zero TypeScript or build errors.

---

## Phase 3: Interactive Map and 3D City
- **Dependencies:** Phase 2 UI shell; verified vector map tile provider terms.
- **Deliverables:**
  - MapLibre GL JS interactive map centered on Visakhapatnam (`17.6868° N, 83.2185° E`) with custom dark styling and clustering.
  - Three.js / React Three Fiber 3D city visualization ("Pulse Pillars" & atmospheric scene) with graceful fallback / 2D toggle for low-power devices.
  - Interactive location picker for civic report coordinates.
- **Completion Criteria:**
  - Users can pan/zoom Visakhapatnam smoothly at 60fps on desktop, toggle 2D/3D views, and select coordinates accurately.

---

## Phase 4: Database and Backend Development
- **Dependencies:** Phase 1 DB/API plans; Supabase project provisioned.
- **Deliverables:**
  - PostgreSQL + PostGIS schema and Drizzle migrations in `database/`.
  - Express.js REST API (`server/`) with Zod validation, Supabase JWT verification, and error handling.
  - Supabase Storage bucket (`report-images`) with MIME/size policies.
  - Clearly labeled Visakhapatnam sample seed data for development testing.
- **Completion Criteria:**
  - `/api/v1/health` passes; authenticated users can create, fetch, and query reports spatially (`ST_DWithin`) against live Postgres.

---

## Phase 5: Real-Time Community Platform
- **Dependencies:** Phase 3 (Map) + Phase 4 (Backend/DB).
- **Deliverables:**
  - End-to-end Civic Report Submission flow (form + photo upload + map pin).
  - Supabase Realtime subscriptions updating map markers, status badges, and upvote counts live.
  - Upvote ("Pulse Boost") toggle and structured report comments.
- **Completion Criteria:**
  - Submitting or upvoting a report in one browser session updates another open session in real time without page reload.

---

## Phase 6: Smart Features and City Intelligence
- **Dependencies:** Phase 5 real-time data pipeline.
- **Deliverables:**
  - City Intelligence Dashboard driven by real PostgreSQL aggregations (open vs. resolved, category breakdown, ward/zone hotspots).
  - Spatial Pulse Heatmap layer on MapLibre.
  - Smart 100m duplicate proximity warning before report submission.
  - Optional live Visakhapatnam Weather/AQI widget (cached on backend, subject to verified API terms).
- **Completion Criteria:**
  - Dashboard metrics match database state 100% (no fake/hardcoded live numbers); duplicate warning triggers accurately for nearby coordinates.

---

## Phase 7: Admin Dashboard, Security and Testing
- **Dependencies:** Phase 5 & Phase 6.
- **Deliverables:**
  - Role-protected Admin Verification Console (`pending` → `verified` / `in_progress` / `resolved` / `rejected`) with audit logs.
  - Security hardening: Express rate limiting, CORS lockdown, Helmet headers, Supabase RLS verification.
  - Automated unit/integration tests for critical API routes and UI flows + accessibility & Lighthouse audit.
- **Completion Criteria:**
  - Non-admin users cannot access admin endpoints (`403 Forbidden`); all core flows pass tests; zero exposed secrets.

---

## Phase 8: Deployment and Final Submission
- **Dependencies:** Phase 7 passed.
- **Deliverables:**
  - Frontend deployed to **Vercel**; Backend deployed to **Render**; Database/Auth/Storage live on **Supabase**.
  - Production smoke tests across desktop and mobile.
  - Final challenge documentation, demo walkthrough, and MGI Creative Web Development Challenge – 01 submission package.
- **Completion Criteria:**
  - Live production URLs functional, responsive, and verified end-to-end with zero console/server errors.
