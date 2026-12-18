# EduTrack — 100% Free Live Deployment Guide (₹0 Setup)

Deploy **EduTrack** publicly on the internet with zero credit card or billing required using three free-tier services:

1. **Database:** [Neon](https://neon.tech) (Free PostgreSQL 16 with RLS support, no 90-day expiry)
2. **Backend API:** [Render](https://render.com) (Free Web Service using `render.yaml`, sleeps after 15 min idle)
3. **Frontend UI:** [Vercel](https://vercel.com) (Free React/Vite static CDN with SPA routing via `frontend/vercel.json`)

---

## Step 1: Create Free PostgreSQL on Neon
1. Sign in to **Neon** with GitHub (`mauryashivi199-ui`).
2. Create a project named `edutrack-db` (Region: AWS Singapore `ap-southeast-1` or closest).
3. Copy the **Connection String** (looks like `postgresql://neondb_owner:...@ep-...aws.neon.tech/neondb?sslmode=require`).

## Step 2: Deploy Backend API on Render (Free)
1. Push your latest `EduTrack` code to GitHub (`git push`).
2. Open **Render Dashboard -> New + -> Web Service** and connect `mauryashivi199-ui/EduTrack` (or use **Blueprint** to auto-read `render.yaml`).
3. Verify settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm run start:cloud` *(automatically runs `01_schema.sql`, `02_rls_policies.sql`, and `01_seed_core.sql` once if the database is empty)*
   - **Health Check Path:** `/api/v1/health/ready`
4. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `API_PREFIX` = `/api/v1`
   - `DATABASE_SSL` = `true`
   - `DATABASE_URL` = *(paste your Neon connection string)*
   - `JWT_ACCESS_SECRET` = *(any strong 32+ char random string)*
   - `JWT_REFRESH_SECRET` = *(any different strong 32+ char random string)*
   - `CORS_ORIGIN` = `https://<your-vercel-app>.vercel.app,https://*.vercel.app` *(you can update exact Vercel URL after Step 3)*
5. Wait for deploy to turn **Live**, then verify `https://<your-render-service>.onrender.com/api/v1/health/ready` returns `200 OK`.

## Step 3: Deploy Frontend on Vercel (Free)
1. Open **Vercel Dashboard -> Add New -> Project** and import `mauryashivi199-ui/EduTrack`.
2. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
3. Add Environment Variable:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/v1`
4. Click **Deploy**. Vercel automatically uses `frontend/vercel.json` so deep links like `/student`, `/faculty`, `/admin`, `/super-admin` work cleanly without 404s.

## Step 4: Update Exact `CORS_ORIGIN` on Render
Once Vercel gives your live URL (e.g., `https://edutrack-mgimt.vercel.app`), set `CORS_ORIGIN` on Render to:
```text
https://edutrack-mgimt.vercel.app
```

> **Note for Startup/Viva Demos:** Render free tier sleeps after 15 minutes of inactivity, so open your live URL 30–60 seconds before presenting on stage so the backend wakes up cleanly.
