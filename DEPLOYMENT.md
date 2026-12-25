# Krishi-Kishan Production Deployment Guide

## 1. Recommended Architecture (Free / Low-Cost Solo Setup)

| Layer | Recommended Provider | Why |
|---|---|---|
| **Frontend** | **Vercel** (Free Hobby) or **Render Static Site** (Free) | Global CDN, automatic HTTPS, zero sleep, instant GitHub deploys |
| **Backend API** | **Render Web Service** (Free) | Native Python 3.13 + FastAPI support, automatic HTTPS, `/api/v1/health` checks |
| **PostgreSQL Database** | **Neon** (Free Tier, 0.5 GB, no 30-day expiry) | Managed PostgreSQL with SSL (`sslmode=require`), no 30-day deletion like Render Free Postgres |
| **Profile Photo Storage** | **Render Persistent Disk** (paid) or **Cloudflare R2 / Cloudinary** (free tier) | Free Render web containers use an ephemeral filesystem (uploads reset on redeploy) |

## 2. Build & Start Commands

- **Frontend (`frontend/`):**
  - Build command: `npm ci && npm run build`
  - Publish directory: `dist`
  - SPA fallback configured via [frontend/vercel.json](frontend/vercel.json) and [render.yaml](render.yaml).
- **Backend (`backend/`):**
  - Build command: `pip install -r requirements.txt`
  - Start command:
    ```bash
    alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips='*'
    ```
  - Health-check path: `/api/v1/health` (and `/health`)

## 3. Production Environment Variables Checklist

### Backend (set in Render / hosting dashboard — never commit)
- `APP_ENV=production`
- `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DB?sslmode=require`
- `SECRET_KEY=<strong-random-64-char-secret>`
- `AUTH_COOKIE_SECURE=true`
- `AUTH_COOKIE_SAMESITE=none` *(required when frontend and backend are on different HTTPS domains)*
- `BACKEND_CORS_ORIGINS=https://your-frontend-domain.vercel.app`
- `GROQ_API_KEY=<your-groq-key>`
- `GEMINI_API_KEY=<your-gemini-key>`
- `DATA_GOV_IN_API_KEY=<your-data-gov-in-key>`

### Frontend (public build-time variable)
- `VITE_API_BASE_URL=https://your-backend-service.onrender.com`

## 4. Database Migrations & Backups
- Migrations live in `backend/alembic/versions/` (`0001_initial_schema` -> `0002_enhance_farmer_profile`).
- `alembic upgrade head` runs automatically on backend startup in `render.yaml`.
- Use Neon/Supabase automated snapshots or `pg_dump` before schema changes.

## 5. Free-Tier Limitations & Operational Notes
- **Render Free Web Service** sleeps after 15 minutes of inactivity (~30–50s cold start on first request).
- **Ephemeral Container Filesystem:** Without a paid Render Persistent Disk (\$7/mo web service + disk) or external object storage (Cloudinary/R2/Supabase Storage), uploaded profile photos in `backend/uploads/profile_photos` are cleared on backend restarts/redeploys.
- **Market Intelligence:** Uses live `api.data.gov.in` with a 5s timeout and falls back to the verified local AGMARKNET CSV (`9ef84268-d588-465a-a308-a864a43d0070.csv`, dated `25/12/2026`).
