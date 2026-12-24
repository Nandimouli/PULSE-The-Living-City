# Database Planning Document: PULSE – THE LIVING CITY

**Database Engine:** PostgreSQL 15+ with **PostGIS** extension (hosted on Supabase)  
**ORM / Migration Tool:** Drizzle ORM + Drizzle Kit  

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    PROFILES ||--o{ REPORTS : submits
    PROFILES ||--o{ REPORT_UPVOTES : casts
    PROFILES ||--o{ REPORT_COMMENTS : writes
    PROFILES ||--o{ ADMIN_AUDIT_LOGS : performs
    REPORTS ||--o{ REPORT_UPVOTES : receives
    REPORTS ||--o{ REPORT_COMMENTS : has
    REPORTS ||--o{ ADMIN_AUDIT_LOGS : tracks
    ZONES ||--o{ REPORTS : contains

    PROFILES {
        uuid id PK "Matches auth.users.id"
        text full_name
        text avatar_url
        text role "citizen | admin"
        timestamptz created_at
    }

    ZONES {
        serial id PK
        text name "e.g. RK Beach, MVP Colony, Gajuwaka"
        geometry boundary "PostGIS Polygon/MultiPolygon (4326)"
    }

    REPORTS {
        uuid id PK
        uuid user_id FK
        integer zone_id FK "Nullable"
        text title
        text description
        text category "roads | water | lighting | waste | traffic | environment | other"
        text severity "low | medium | high | critical"
        text status "pending | verified | in_progress | resolved | rejected"
        double precision latitude
        double precision longitude
        geometry location "PostGIS Point (SRID 4326)"
        text address_label
        text image_url
        integer upvote_count "Denormalized counter"
        timestamptz created_at
        timestamptz updated_at
    }

    REPORT_UPVOTES {
        uuid report_id PK, FK
        uuid user_id PK, FK
        timestamptz created_at
    }

    REPORT_COMMENTS {
        uuid id PK
        uuid report_id FK
        uuid user_id FK
        text body
        timestamptz created_at
    }

    ADMIN_AUDIT_LOGS {
        uuid id PK
        uuid report_id FK
        uuid admin_id FK
        text previous_status
        text new_status
        text note
        timestamptz created_at
    }
```

---

## 2. Spatial & Performance Design (PostGIS)

1. **SRID 4326 (WGS 84):** All coordinates use standard GPS latitude/longitude (`SRID 4326`).
2. **Spatial Indexing:**
   - `CREATE INDEX idx_reports_location ON reports USING GIST (location);`
   - Enables fast map viewport queries (`ST_MakeEnvelope`) and 100-meter duplicate proximity checks (`ST_DWithin(location::geography, ST_MakePoint(lng, lat)::geography, 100)`).
3. **Standard B-Tree Indexes:**
   - `reports(status, category, created_at DESC)` for filtered feeds.
   - `reports(user_id)` for "My Reports" profile queries.

---

## 3. Security & Row-Level Security (RLS) Strategy

Even though write operations primarily go through the Express backend (or authenticated Supabase client), enabling RLS in PostgreSQL provides defense-in-depth:

- **`profiles`:** Publicly readable display name/avatar; users can only update their own `full_name` and `avatar_url` (never `role`).
- **`reports`:**
  - `SELECT`: Publicly readable for `verified`, `in_progress`, and `resolved` reports; authenticated users can also read their own `pending` / `rejected` reports; `admin` can read all.
  - `INSERT`: Authenticated users only (`auth.uid() = user_id`), initial status forced to `pending`.
  - `UPDATE` / `DELETE`: Only `admin` can change `status`, or owner can edit/delete while status is still `pending`.
- **`report_upvotes`:** Composite primary key `(report_id, user_id)` guarantees one upvote per user per report.
- **Storage Bucket (`report-images`):** Public read for verified report images; authenticated upload restricted to image MIME types (`image/jpeg`, `image/png`, `image/webp`) and max `5 MB`.

---

## 4. Realtime Publication

Supabase Realtime will listen to `INSERT` and `UPDATE` events on:
- `reports` (for live map markers, status transitions, and `upvote_count` updates)
- `report_comments` (for live comment threads on open report detail views)
