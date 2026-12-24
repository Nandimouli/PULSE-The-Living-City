# Project Folder Structure: PULSE – THE LIVING CITY

This monorepo cleanly separates the **client**, **server**, **database**, and **documentation** layers so each part can be developed, tested, and deployed independently.

---

## 1. Monorepo Tree

```text
PULSE-The Living City/
├── .gitignore                      # Root ignore rules (node_modules, .env, build artifacts)
├── README.md                       # Project overview, quickstart, and disclaimers
│
├── client/                         # Frontend (React + Vite + TypeScript + Tailwind)
│   ├── .env.example                # Frontend environment variable template
│   ├── index.html                  # HTML entry point & Google Fonts links
│   ├── package.json                # Frontend dependencies and scripts
│   ├── tsconfig.json               # TypeScript compiler configuration
│   ├── vite.config.ts              # Vite bundler & path alias configuration
│   ├── public/                     # Static assets (favicon, og-image, 3D models if any)
│   └── src/
│       ├── main.tsx                # React DOM root mount
│       ├── App.tsx                 # Top-level router and providers
│       ├── styles/                 # Global CSS, Tailwind directives, glassmorphism utilities
│       ├── components/             # Reusable UI components
│       │   ├── common/             # GlassCard, PulseButton, Badge, Modal
│       │   ├── layout/             # Navbar, Footer, MobileBottomNav
│       │   ├── map/                # MapLibre GL JS canvas, markers, clustering
│       │   ├── three/              # Three.js / React Three Fiber 3D city & pulse pillars
│       │   └── reports/            # ReportCard, ReportForm, CommentList
│       ├── pages/                  # Route-level views (Landing, Explore, Dashboard, Admin)
│       ├── hooks/                  # Custom React hooks (useReports, useRealtime, useAuth)
│       ├── context/                # React Context providers (AuthContext, Theme/Motion)
│       ├── services/               # Typed HTTP API clients & Supabase client wrapper
│       ├── types/                  # Shared frontend TypeScript interfaces
│       └── utils/                  # Formatters, coordinate helpers, constants
│
├── server/                         # Backend (Node.js + Express + TypeScript)
│   ├── .env.example                # Backend environment variable template
│   ├── package.json                # Backend dependencies and scripts
│   ├── tsconfig.json               # Node/Express TypeScript configuration
│   └── src/
│       ├── index.ts                # Server entry point & graceful shutdown
│       ├── app.ts                  # Express app setup (CORS, helmet, JSON parser, routes)
│       ├── config/                 # Env validation (Zod), Supabase admin & DB pool setup
│       ├── middlewares/            # verifyAuth, requireAdmin, validateRequest, errorHandler
│       ├── routes/                 # Express route definitions (/api/v1/*)
│       ├── controllers/            # Request/response handlers
│       ├── services/               # Business logic, spatial queries, external API caching
│       ├── validators/             # Zod request schemas
│       └── types/                  # Express request extensions & DTOs
│
├── database/                       # Database schemas, migrations & seeds
│   ├── .env.example                # Database CLI connection template
│   ├── drizzle.config.ts           # Drizzle Kit configuration (Phase 4)
│   ├── schema/                     # Drizzle table & PostGIS definitions
│   ├── migrations/                 # Versioned SQL migration files
│   └── seeds/                      # Clearly labeled sample Visakhapatnam seed data
│
└── docs/                           # Phase 1+ architecture & planning documentation
    ├── 01-PRD.md
    ├── 02-TECH_STACK.md
    ├── 03-UI_UX_BRANDING.md
    ├── 04-SYSTEM_ARCHITECTURE.md
    ├── 05-FOLDER_STRUCTURE.md
    ├── 06-DATABASE_PLAN.md
    ├── 07-API_PLAN.md
    ├── 08-ENVIRONMENT_SETUP.md
    ├── 09-ROADMAP.md
    └── 10-PHASE1_CHECKLIST.md
```

---

## 2. Responsibility Boundaries

- **Never put backend secrets in `client/`:** Only `VITE_*` public variables (Supabase URL, Supabase Anon Key, Backend API URL) belong in `client/.env`.
- **Database ownership:** All schema definitions and SQL migrations live in `database/` so both `server/` and Drizzle Kit reference a single source of truth.
- **Documentation ownership:** All architectural decisions, API contracts, and phase checklists live in `docs/`.
