# PULSE – THE LIVING CITY (Pilot Launch 1.0)

> **"Every city has a heartbeat. See it. Feel it. Change it."**  
> *One City. One Pulse. Infinite Possibilities.*

An immersive, real-time civic intelligence platform focused initially on **Visakhapatnam, Andhra Pradesh, India**, built for the **Mahi Global Innovations Private Limited (MGI) Creative Web Development Challenge – 01**.

> **Disclaimer:** PULSE – THE LIVING CITY is an independent civic technology project created for the MGI Creative Web Development Challenge – 01. It is **not** affiliated with, endorsed by, or officially connected to the Greater Visakhapatnam Municipal Corporation (GVMC) or any government agency.

---

## Signature Features (Pilot Launch 1.0)
- **Pilot Intro Sequence & Live City Heartbeat Monitor:** Documented BPM activity indicator separating real PostgreSQL data from demonstration baselines.
- **Interactive 2D/3D City Explorer:** MapLibre GL JS Visakhapatnam map (clustering, heatmaps, pilot corridor highlights) + lazy-loaded Three.js / React Three Fiber procedural 3D city.
- **Guided City Tour (`/city-tour`) & Pilot Demo Mode (`/pilot`):** Safe, isolated walkthroughs for judges and first-time visitors.
- **Real-Time Community Platform:** Snap & Report (photo upload, GPS/manual coordinates, AI-assisted categorization & duplicate check), live feed, confirmations, comments, report tracking (`PULSE-YYYYMMDD-XXXXXX`), private notifications, and Citizen Impact Passport.
- **City Intelligence & Time Machine:** Experimental City Health Index, cached Open-Meteo Weather & modeled US AQI, Past/Present/Future What-If Simulator, and **Before vs. After** comparison slider.
- **Admin Control Room (`/admin`):** Role-protected command center for report moderation, 8 municipal-domain departments, citizen management, analytics, and announcements.

---

## Tech Stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger, Three.js / React Three Fiber, MapLibre GL JS, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, Zod, Multer, `express-rate-limit`
- **Database & Cloud:** PostgreSQL + PostGIS, Supabase (Auth, Storage, Realtime)
- **Deployment Targets:** Vercel (`client/` + `client/vercel.json`), Render (`render.yaml`), Supabase Cloud

---

## Quickstart (Local Development)

### 1. Database Setup (Supabase PostgreSQL + PostGIS)
Run SQL files in order via Supabase SQL Editor:
1. `database/migrations/001_initial_schema.sql`
2. `database/migrations/002_phase5_realtime_community.sql`
3. `database/migrations/003_phase6_intelligence.sql`
4. `database/migrations/004_phase7_admin_departments.sql`
5. `database/policies/001_rls_and_storage.sql`
6. `database/seeds/001_pilot_neighborhoods.sql`

### 2. Backend (`server/`)
```powershell
cd server
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev        # http://localhost:5000
npm.cmd test           # Vitest API & workflow suite
npm.cmd run build      # TypeScript compile
```

### 3. Frontend (`client/`)
```powershell
cd client
Copy-Item .env.example .env
npm.cmd install
cd ..
npm.cmd run dev        # http://localhost:5173
cd client; npm.cmd run build
```

---

## Documentation Index
- [Phase 8 Completion Report](./docs/PHASE_8_COMPLETION.md)
- [Deployment Guide (Vercel, Render, Supabase)](./docs/DEPLOYMENT_GUIDE.md)
- [Pilot Launch 1.0 Guide](./docs/PILOT_LAUNCH_GUIDE.md)
- [Testing Report](./docs/TESTING_REPORT.md)
- [MGI Challenge Submission](./docs/MGI_SUBMISSION.md)
- [Judge Demo Script](./docs/DEMO_SCRIPT.md)
- [Phase 1–7 Architecture & API Plans](./docs/07-API_PLAN.md)
