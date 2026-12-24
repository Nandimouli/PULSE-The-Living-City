# Deployment Guide: PULSE – THE LIVING CITY

## 1. Supabase Setup (Database, Auth, Storage, Realtime)
1. Create a Supabase project and enable the **PostGIS** extension (`Database -> Extensions`).
2. Open **SQL Editor** and run in order:
   - `database/migrations/001_initial_schema.sql`
   - `database/migrations/002_phase5_realtime_community.sql`
   - `database/migrations/003_phase6_intelligence.sql`
   - `database/migrations/004_phase7_admin_departments.sql`
   - `database/policies/001_rls_and_storage.sql`
   - `database/seeds/001_pilot_neighborhoods.sql`
3. Under **Authentication -> URL Configuration**, add your Vercel production URL (e.g., `https://your-app.vercel.app`) to **Site URL** and **Redirect URLs**.

## 2. Backend Deployment (Render)
1. Connect your GitHub repository to Render using `render.yaml` (Root Directory: `server`).
2. Set environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `FRONTEND_URL=https://your-app.vercel.app`
   - `DATABASE_URL=<supabase-postgres-connection-string>`
   - `SUPABASE_URL=<supabase-project-url>`
   - `SUPABASE_ANON_KEY=<supabase-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>`
   - `OPENAI_API_KEY=` *(optional; rule-based fallback runs if omitted)*
3. Verify healthcheck at `https://your-api.onrender.com/api/v1/health`.

## 3. Frontend Deployment (Vercel)
1. Import the GitHub repository in Vercel and set **Root Directory** to `client`.
2. Build Command: `npm run build` · Output Directory: `dist`.
3. Add Environment Variables:
   - `VITE_API_URL=https://your-api.onrender.com/api/v1`
   - `VITE_SUPABASE_URL=<supabase-project-url>`
   - `VITE_SUPABASE_ANON_KEY=<supabase-anon-key>`
   - `VITE_MAP_STYLE_URL=https://tiles.openfreemap.org/styles/dark`
4. `client/vercel.json` automatically rewrites `/admin`, `/city-tour`, and `/pilot` to `/index.html`.
