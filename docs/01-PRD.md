# Project Requirement Document (PRD): PULSE – THE LIVING CITY

**Challenge:** Mahi Global Innovations Private Limited (MGI) Creative Web Development Challenge – 01  
**Product Name:** PULSE – THE LIVING CITY  
**Tagline:** *"Every city has a heartbeat. See it. Feel it. Change it."*  
**Initial Pilot City:** Visakhapatnam (Vizag), Andhra Pradesh, India  
**Document Status:** Phase 1 – Finalized Baseline  

> **Disclaimer:** PULSE – THE LIVING CITY is an independent civic intelligence and community-reporting web platform created for the MGI Creative Web Development Challenge – 01. It is **not** affiliated with, endorsed by, or officially connected to the Greater Visakhapatnam Municipal Corporation (GVMC), the Government of Andhra Pradesh, or any government body.

---

## 1. Executive Summary & Vision

Urban environments generate constant signals—traffic bottlenecks, waterlogging, streetlight outages, waste overflow, air quality shifts, and community initiatives—yet citizens rarely have a unified, intuitive, and living interface to perceive and act on them.

**PULSE – THE LIVING CITY** transforms civic data and community reports into an immersive, real-time, spatial web experience. Starting with **Visakhapatnam**, citizens can explore an interactive 2D/3D representation of their city, inspect localized civic issues, submit geo-tagged reports with photo evidence, upvote/verify community reports, and monitor city health metrics on intelligent dashboards.

---

## 2. Problem Statement

1. **Fragmented Civic Visibility:** Citizens lack a single, engaging platform to view real-time hyper-local issues (potholes, drainage blocks, power/streetlight faults, coastal/environmental alerts) across Visakhapatnam's wards and landmarks.
2. **Low Engagement with Traditional Portals:** Conventional grievance portals are static, form-heavy, and offer poor spatial context or visual feedback, discouraging regular civic participation.
3. **Lack of Community Validation:** Without transparent upvoting, status tracking, and spatial clustering, duplicate reports pile up and residents cannot tell whether an issue is newly reported, verified, or resolved.
4. **Disconnected Environmental Context:** Civic issues rarely appear alongside real-world context such as weather, AQI, or ward-level hotspots.

---

## 3. Project Objectives

- **Immersive Spatial Exploration:** Provide an interactive MapLibre GL JS + Three.js 3D city experience centered on Visakhapatnam (e.g., RK Beach, MVP Colony, Gajuwaka, Madhurawada, NAD Junction, Rushikonda).
- **Frictionless Citizen Reporting:** Enable authenticated citizens to drop a pin, attach an image, categorize an issue, and submit a report in under 60 seconds.
- **Real-Time Community Pulse:** Reflect new reports, upvotes, comments, and status transitions live using Supabase Realtime—never fabricated or simulated as live data.
- **Transparent Moderation & Verification:** Provide a dedicated Admin/Moderator workflow to verify, triage, update status (`pending` → `verified` → `in_progress` → `resolved` / `rejected`), and prevent spam.
- **Accessible & Responsive Design:** Deliver a high-craft "Neon Organic Futurism" UI that remains readable, keyboard-navigable, and performant on both desktop and mobile viewports.

---

## 4. Target Users & Personas

| Persona | Description | Primary Goals |
| :--- | :--- | :--- |
| **Civic Explorer (Guest)** | Curious resident or visitor browsing Visakhapatnam's pulse. | Explore the 3D/2D city map, view verified issues, check public city health dashboards. |
| **Active Citizen (Authenticated User)** | Engaged Visakhapatnam resident. | Submit geo-tagged issue reports with photos, upvote existing reports, comment, track resolution progress. |
| **Community Moderator / Admin** | Platform reviewer / challenge evaluator. | Verify incoming reports, filter duplicates/spam, update issue lifecycle statuses, monitor analytics. |

---

## 5. Feature Classification

### 5.1 Core / Essential Features (MVP – Phases 2–7)
1. **Cinematic Landing & Storytelling Experience:** Scroll-driven introduction to PULSE and Visakhapatnam's urban pulse.
2. **Interactive 2D/3D City Map:** MapLibre GL JS map bounded/centered on Visakhapatnam with custom dark vector styling, issue markers, clustering, and Three.js / React Three Fiber 3D visualization layer.
3. **Authentication & Role Management:** Email/password & OAuth sign-in via Supabase Auth (`citizen` and `admin` roles).
4. **Civic Issue Reporting:** Geo-located report form (category, severity, title, description, photo upload to Supabase Storage, PostGIS point).
5. **Real-Time Feed & Live Updates:** Live map marker updates, report status changes, and community upvote counts via Supabase Realtime.
6. **Community Interaction:** Upvoting ("Pulse Boost") to prioritize issues, plus structured comments on report detail views.
7. **City Intelligence Dashboard:** Aggregated metrics derived strictly from real database records (open vs. resolved counts, category breakdown, ward/zone hotspots) and optional live third-party weather/AQI integration (when API keys and terms are configured).
8. **Admin Verification Console:** Moderation queue to approve, update status, or reject reports with audit timestamps.

### 5.2 Innovative / Value-Add Features (Phase 6 & Beyond)
- **Pulse Heatmap & Ward Health Index:** Dynamic spatial density layer computed from verified database reports.
- **3D Landmark & Pulse Pillar Visualization:** Elevated glowing data pillars in 3D space representing active issue density or resolution velocity.
- **Smart Duplicate Proximity Check:** PostGIS spatial query (`ST_DWithin`) warning users if a similar issue already exists within 100 meters before submitting.
- **Offline-Draft / Progressive Enhancement:** Saving unsent report drafts in `localStorage` if connectivity drops.

### 5.3 Optional Future Enhancements (Out of Scope for Challenge MVP)
- Native iOS/Android mobile apps.
- Multi-city expansion beyond Visakhapatnam.
- Automated AI image classification / pothole detection.
- Direct integration with official municipal ticketing systems (would require formal government partnership).
- Push notifications / SMS alerts.

---

## 6. Project Scope & Limitations

### Scope
- Geographic focus: **Visakhapatnam, Andhra Pradesh, India** (approx. `17.6868° N, 83.2185° E`).
- Web-first responsive application (desktop, tablet, mobile).
- Full-stack TypeScript monorepo (`client`, `server`, `database`, `docs`).

### Limitations & Constraints
- **No Fake Real-Time Data:** All metrics, charts, and map markers must reflect actual database state or clearly labeled seeded demo/test records during development—never randomized fake "live" streams.
- **No Government Affiliation:** The platform does not claim official municipal authority or guaranteed physical resolution by GVMC.
- **Third-Party Tier Limits:** Map tiles, Supabase free tier, Vercel/Render free tiers, and weather/AQI APIs have rate limits and terms of service that must be respected and verified prior to production deployment.
- **WebGL Performance:** 3D Three.js scenes must degrade gracefully or offer a 2D-only toggle for low-power mobile devices.
