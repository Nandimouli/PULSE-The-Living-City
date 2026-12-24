# API Planning & Documentation: PULSE – THE LIVING CITY

**Base URL:** `/api/v1`  
**Format:** JSON (`application/json`)  
**Authentication:** Bearer JWT issued by Supabase Auth (`Authorization: Bearer <token>`)

---

## 1. Standard Response Envelope

**Success:**
```json
{
  "success": true,
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error summary"
  }
}
```

---

## 2. Implemented Endpoints

### 2.1 Health
- `GET /api/v1/health` (Public) — Returns server status, DB connectivity, and Supabase configuration state.

### 2.2 Auth & Profile
- `GET /api/v1/auth/me` (Auth required) — Verifies Supabase JWT and returns current user + role (`citizen`, `moderator`, `admin`).
- `GET /api/v1/profile` (Auth required) — Fetches current user's profile.
- `PATCH /api/v1/profile` (Auth required) — Updates `full_name` or `avatar_url`.

### 2.3 Neighborhoods (Visakhapatnam Pilot)
- `GET /api/v1/neighborhoods` (Public) — Lists pilot neighborhoods with PostGIS coordinates & GeoJSON boundaries.
- `GET /api/v1/neighborhoods/:id` (Public) — Fetches single neighborhood details.
- `GET /api/v1/neighborhoods/:id/reports` (Public) — Lists public reports inside the neighborhood boundary.

### 2.4 Civic Reports & Community
- `POST /api/v1/reports` (Auth required, `multipart/form-data` with optional `photo` max 5MB JPEG/PNG/WebP) — Transactional report creation, optional Supabase Storage upload, tracking code generation, and initial audit event.
- `GET /api/v1/reports` (Public / optional auth) — Paginated list supporting `category`, `status`, `neighborhoodId`, `lat`/`lng`/`radiusMeters`, `sort`, and `format=json|geojson`.
- `GET /api/v1/reports/nearby` (Public) — PostGIS `ST_DWithin` query for reports near `lat`/`lng`.
- `GET /api/v1/reports/:id` (Public for public reports; owner/staff for private) — Full report details + audit event timeline.
- `PATCH /api/v1/reports/:id` (Owner only while `status = 'Submitted'`) — Updates `title`, `description`, or `category`.
- `POST /api/v1/reports/:id/confirm` (Auth required) — Prevents duplicate confirmations per user.
- `GET /api/v1/reports/:id/comments` (Public) / `POST /api/v1/reports/:id/comments` (Auth required)
- `POST /api/v1/reports/:id/follow` / `DELETE /api/v1/reports/:id/follow` (Auth required)

### 2.5 Admin & Moderation (`moderator` / `admin` role required)
- `GET /api/v1/admin/reports` — Lists all reports (including private/submitted).
- `PATCH /api/v1/admin/reports/:id/status` — Enforces controlled status transitions (`Submitted` → `Under Review` → `Verified` → `Assigned` → `In Progress` → `Resolved`, or `Rejected`/`Duplicate`), writes `report_events` audit log, and inserts `notifications`.
- `POST /api/v1/admin/reports/:id/assign` — Assigns report to staff and logs audit event.
- `GET /api/v1/admin/analytics` — Category, neighborhood, and status counts from PostgreSQL.
- `GET /api/v1/admin/audit-logs` — Recent report status audit events.
