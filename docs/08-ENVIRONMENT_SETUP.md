# Environment Setup Guide: PULSE – THE LIVING CITY

This beginner-friendly guide walks you through verifying your tools, setting up Git & GitHub, and preparing the **client** and **server** environments for **PULSE – THE LIVING CITY**.

---

## 1. Required Software & Recommended Versions

| Tool | Recommended Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v20.x` LTS or `v24.x` (verified locally: `v24.19.0`) | Runs frontend build tools and Express backend |
| **npm** | `v10.x` or `v11.x` (verified locally: `11.17.0`) | Installs JavaScript/TypeScript packages |
| **Git** | `v2.40+` (verified locally: `2.54.0.windows.1`) | Version control and GitHub deployment |
| **Code Editor** | VS Code (recommended) | TypeScript IntelliSense, Tailwind & Prettier support |
| **Accounts** | GitHub, Supabase, Vercel, Render | Hosting, auth, database, and deployment |

---

## 2. Verify Local Tools

Open PowerShell or Terminal and run:

```powershell
node -v
npm -v
git --version
```

> [!NOTE]
> **Windows PowerShell Tip:** If `npm -v` reports *"running scripts is disabled on this system"*, either use `npm.cmd -v` (and `npm.cmd install`) or enable user-scoped local scripts once with:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

---

## 3. Git & GitHub Repository Setup

1. **Initialize Git locally** (if not already initialized):
   ```powershell
   git init
   git branch -M main
   ```
2. **Create a new repository on GitHub** (e.g., `pulse-the-living-city`) without a README/gitignore (since this workspace already has them).
3. **Connect and push your Phase 1 foundation:**
   ```powershell
   git remote add origin https://github.com/<your-username>/pulse-the-living-city.git
   git add .
   git commit -m "chore: phase 1 planning documents and initial monorepo setup"
   git push -u origin main
   ```

---

## 4. Environment Variables (`.env`)

Never commit `.env` files to GitHub. Copy each `.env.example` file to `.env` and fill in your real values later when services are provisioned:

- **Frontend (`client/.env`):**
  ```powershell
  Copy-Item client/.env.example client/.env
  ```
- **Backend (`server/.env`):**
  ```powershell
  Copy-Item server/.env.example server/.env
  ```
- **Database (`database/.env`):**
  ```powershell
  Copy-Item database/.env.example database/.env
  ```

---

## 5. Frontend Initialization & Package Installation (`client/`)

The `client/` workspace is pre-configured with `package.json` and `tsconfig.json` for React + Vite + TypeScript. When you are ready to install dependencies (starting Phase 2):

```powershell
cd client
npm.cmd install
```

**Core packages included in `client/package.json`:**
- `react`, `react-dom`, `react-router-dom`
- `framer-motion`, `gsap`
- `three`, `@react-three/fiber`, `@react-three/drei` (added in Phase 3)
- `maplibre-gl` (added in Phase 3)
- `@supabase/supabase-js` (added in Phase 4/5)
- Dev tools: `vite`, `typescript`, `tailwindcss`, `@tailwindcss/vite` (or `postcss`/`autoprefixer`)

To start the frontend dev server once installed:
```powershell
npm.cmd run dev
```

---

## 6. Backend Initialization & Package Installation (`server/`)

The `server/` workspace is pre-configured with `package.json` and `tsconfig.json` for Node.js + Express + TypeScript:

```powershell
cd server
npm.cmd install
```

**Core packages included in `server/package.json`:**
- `express`, `cors`, `helmet`, `dotenv`, `zod`
- `@supabase/supabase-js`, `drizzle-orm`, `pg` (added in Phase 4)
- Dev tools: `typescript`, `tsx`, `@types/node`, `@types/express`, `@types/cors`

To start the backend dev server once installed:
```powershell
npm.cmd run dev
```
