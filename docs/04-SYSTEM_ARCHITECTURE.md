# System Architecture Document: PULSE – THE LIVING CITY

This document defines the high-level system, frontend, backend, database, and workflow architectures for **PULSE – THE LIVING CITY**.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    User["Citizen / Admin Browser"]

    subgraph Frontend["Vercel (React + Vite + TypeScript)"]
        UI["UI / Glassmorphic HUD"]
        Map["MapLibre GL JS (2D/2.5D)"]
        Three["Three.js / R3F (3D City)"]
        SupaClient["Supabase JS Client (Auth + Realtime + Storage)"]
    end

    subgraph Backend["Render (Node.js + Express + TypeScript)"]
        API["REST API Gateway"]
        AuthMW["JWT Auth & Role Middleware"]
        Services["Domain Services (Reports, Analytics, Weather Proxy)"]
    end

    subgraph Cloud["Supabase Cloud"]
        SupaAuth["Supabase Auth"]
        SupaStorage["Supabase Storage (Issue Photos)"]
        SupaRT["Supabase Realtime (WebSockets)"]
        PG["PostgreSQL + PostGIS"]
    end

    ExtAPI["External APIs (Map Tiles, Weather / AQI)"]

    User --> UI
    UI --> Map
    UI --> Three
    UI --> SupaClient
    UI -->|HTTPS JSON + Bearer JWT| API

    SupaClient <-->|Auth / WebSockets / Direct Upload| SupaAuth
    SupaClient <--> SupaStorage
    SupaClient <--> SupaRT

    API --> AuthMW --> Services
    Services -->|Drizzle ORM / SQL| PG
    Services -->|Server-side Fetch + Cache| ExtAPI
    Map -->|Vector Tiles| ExtAPI
    PG -->|WAL Changes| SupaRT
```

---

## 2. Frontend & Backend Architecture

### 2.1 Frontend Architecture (`client/src/`)
- **Presentation Layer (`pages/`, `components/`):** Route-level views (`Landing`, `ExploreMap`, `Pulse3D`, `Dashboard`, `ReportDetail`, `AdminConsole`) and reusable UI primitives (`GlassCard`, `PulseButton`, `Navbar`).
- **Spatial & 3D Layer (`components/map/`, `components/three/`):** Isolated MapLibre GL JS and React Three Fiber canvases with lazy loading (`React.lazy`) so the landing page loads fast.
- **State & Data Layer (`hooks/`, `services/`, `context/`):**
  - `AuthContext` wrapping Supabase Auth session state.
  - Custom hooks (`useReports`, `useRealtimeReports`, `useCityStats`) communicating with the Express API and Supabase Realtime.
- **Validation & Types (`types/`):** Shared TypeScript interfaces matching backend DTOs.

### 2.2 Backend Architecture (`server/src/`)
Layered Express.js architecture:
1. **Routes (`routes/`):** HTTP endpoint definitions (`/api/v1/reports`, `/api/v1/analytics`, `/api/v1/admin`, `/api/v1/environment`).
2. **Middlewares (`middlewares/`):**
   - `verifyAuth`: Validates Supabase JWT signature/claims and attaches `req.user`.
   - `requireAdmin`: Checks user role in `profiles` table.
   - `validateRequest`: Validates `body`, `query`, and `params` using Zod schemas.
   - `errorHandler`: Standardized JSON error responses without leaking stack traces in production.
3. **Controllers (`controllers/`):** Parse validated HTTP input and invoke services.
4. **Services (`services/`):** Business logic, PostGIS spatial queries via Drizzle ORM, and external API caching.

---

## 3. Core Workflows

### 3.1 Authentication Flow

```mermaid
sequenceDiagram
    actor U as User
    participant C as React Client
    participant SA as Supabase Auth
    participant API as Express Backend
    participant DB as PostgreSQL

    U->>C: Sign up / Sign in (Email or OAuth)
    C->>SA: Authenticate credentials
    SA-->>C: Access JWT + Refresh Token
    C->>API: GET /api/v1/auth/me (Authorization: Bearer JWT)
    API->>SA: Verify JWT / User
    API->>DB: Upsert/Fetch profile (role: citizen/admin)
    DB-->>API: Profile record
    API-->>C: User profile + role
```

### 3.2 Civic Report Submission Flow

```mermaid
sequenceDiagram
    actor Ctz as Citizen
    participant C as React Client
    participant ST as Supabase Storage
    participant API as Express Backend
    participant DB as PostgreSQL + PostGIS

    Ctz->>C: Select location on map + fill form + attach photo
    C->>API: GET /api/v1/reports/nearby?lat=...&lng=...
    API->>DB: PostGIS ST_DWithin(100m) check
    DB-->>API: Potential nearby duplicates (if any)
    Ctz->>C: Confirm submission
    C->>ST: Upload photo (authenticated bucket policy)
    ST-->>C: Public/Signed image URL
    C->>API: POST /api/v1/reports (payload + imageUrl + JWT)
    API->>DB: Insert report with ST_Point(lng, lat) & status='pending'
    DB-->>API: Created report
    API-->>C: 201 Created
```

### 3.3 Real-Time Report Update Flow

```mermaid
sequenceDiagram
    participant DB as PostgreSQL
    participant RT as Supabase Realtime
    participant C1 as Citizen Browser 1
    participant C2 as Citizen Browser 2

    DB->>RT: Postgres WAL (INSERT/UPDATE on reports or upvotes)
    RT-->>C1: WebSocket event (payload)
    RT-->>C2: WebSocket event (payload)
    C1->>C1: Update MapLibre GeoJSON source & UI state
    C2->>C2: Update MapLibre GeoJSON source & UI state
```

### 3.4 Admin Verification Workflow

```mermaid
flowchart LR
    P["Status: pending"] -->|Admin Reviews Evidence| D{"Valid Civic Issue?"}
    D -->|Yes - Verified| V["Status: verified"]
    D -->|Duplicate / Spam| R["Status: rejected"]
    V -->|Work/Action Tracked| IP["Status: in_progress"]
    IP -->|Issue Fixed| RS["Status: resolved"]
```

---

## 4. Third-Party API Integration Plan

| Integration | Purpose | Integration Pattern | Terms & Rate-Limit Strategy |
| :--- | :--- | :--- | :--- |
| **Vector Map Tiles** | Base map of Visakhapatnam | Loaded directly by MapLibre GL JS | Verify provider attribution & free-tier tile request limits before Phase 3. |
| **Weather & AQI API** | Live Vizag temperature, rain, AQI | Proxied & cached (15–30 min TTL) by Express backend | Prevents exposing API keys on client and stays within free-tier request quotas. |
| **Supabase Auth/Storage/RT** | Identity, images, WebSockets | Direct client SDK + Backend JWT verification | Configure strict Row-Level Security (RLS) and bucket file size/MIME limits (e.g., max 5MB JPEG/PNG/WebP). |
