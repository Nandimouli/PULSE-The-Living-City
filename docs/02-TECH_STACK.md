# Final Technology Stack Document: PULSE – THE LIVING CITY

This document finalizes the technology stack for **PULSE – THE LIVING CITY**, explaining the exact purpose of every tool and why it was selected while avoiding unnecessary dependencies.

---

## 1. Frontend Stack

| Technology | Purpose | Rationale for Selection |
| :--- | :--- | :--- |
| **React.js (v18/v19)** | Component-based UI library | Industry-standard ecosystem, strong TypeScript support, and seamless integration with React Three Fiber and Framer Motion. |
| **Vite** | Build tool & dev server | Near-instant HMR, native ESM, fast production bundling, and zero-config TypeScript support. |
| **TypeScript** | Static type safety | Prevents runtime contract mismatches between frontend, backend APIs, and database schemas. |
| **Tailwind CSS** | Utility-first styling | Enables rapid implementation of custom "Neon Organic Futurism" tokens, glassmorphism utilities, and responsive breakpoints without bloated CSS files. |
| **Framer Motion** | UI & state animations | Declarative micro-interactions, modal transitions, layout animations, and `prefers-reduced-motion` support. |
| **GSAP + ScrollTrigger** | Cinematic scroll storytelling | Frame-accurate timeline choreography for the landing narrative and scroll-linked transitions where Framer Motion is less suited. |
| **Three.js + React Three Fiber** | 3D visualization | Renders 3D city pulse pillars, glowing terrain/landmark abstractions, and atmospheric particles declaratively inside React. |
| **MapLibre GL JS** | Interactive 2D/2.5D vector maps | Open-source WebGL map engine (no proprietary Mapbox token lock-in), smooth vector tile rendering, custom dark themes, and GeoJSON clustering. |

---

## 2. Backend Stack

| Technology | Purpose | Rationale for Selection |
| :--- | :--- | :--- |
| **Node.js (v20+ / v24 LTS)** | JavaScript server runtime | Unified TypeScript language across frontend and backend; non-blocking I/O ideal for API orchestration. |
| **Express.js** | HTTP REST API framework | Lightweight, battle-tested, minimal boilerplate, and easy middleware composition (auth verification, validation, rate limiting, error handling). |
| **TypeScript** | Type-safe backend logic | Ensures strict request/response typing, DTO validation, and shared domain types. |
| **Zod** *(recommended minimal utility)* | Runtime request validation | Validates incoming JSON payloads and environment variables at runtime with zero-guesswork TypeScript inference. |

---

## 3. Database & Cloud Services

| Technology | Purpose | Rationale for Selection |
| :--- | :--- | :--- |
| **PostgreSQL + PostGIS** | Relational & geospatial database | PostGIS enables native spatial indexing (`GIST`), proximity duplicate detection (`ST_DWithin`), and bounding-box map queries (`ST_MakeEnvelope`). |
| **Supabase Authentication** | User identity & JWT auth | Handles email/password, OAuth, session refresh, and JWT issuance securely without building custom auth cryptography. |
| **Supabase Storage** | Civic issue photo uploads | S3-compatible object storage with bucket policies and CDN delivery for citizen-uploaded evidence photos. |
| **Supabase Realtime** | Live database subscriptions | Streams Postgres `INSERT`/`UPDATE` events over WebSockets to update map markers and upvote counts in real time. |
| **Drizzle ORM** *(Selected over Prisma)* | Type-safe SQL & migrations | **Selection Rationale:** Drizzle is lightweight, has zero binary engine overhead on Render's free/low-tier containers, offers SQL-like control for PostGIS `geometry`/`geography` queries, and generates clean SQL migrations. |

---

## 4. Deployment & DevOps

| Service | Purpose | Rationale for Selection |
| :--- | :--- | :--- |
| **GitHub** | Source control & CI triggers | Hosts the monorepo, manages pull requests, and triggers automatic deployments on Vercel and Render. |
| **Vercel** | Frontend hosting | Global edge CDN, automatic Vite builds, preview deployments per PR, and native SPA routing support. |
| **Render** | Backend API hosting | Straightforward Node.js/Express web service hosting with environment variable management and GitHub auto-deploy. |
| **Supabase Cloud** | Managed Postgres + Auth + Storage | Consolidates database, auth, storage, and realtime into a single managed platform. |

---

## 5. Third-Party Terms & Cost Verification Policy

> [!IMPORTANT]
> Do not assume any third-party API, map tile provider, or hosting tier is permanently free or unlimited. Before enabling external services in Phases 3–8, the team must verify current free-tier quotas, attribution requirements, and commercial/challenge usage terms on each provider's official pricing page:
> - **Supabase** (database size, egress, MAUs, realtime connections)
> - **Vercel** (bandwidth, build minutes)
> - **Render** (free web service spin-down behavior, active hours)
> - **Map Tiles** (e.g., OpenFreeMap / MapTiler / OSM-based vector tiles—verify attribution & rate limits)
> - **Weather / AQI API** (e.g., Open-Meteo or OpenWeatherMap—verify rate limits and non-commercial/attribution terms)
