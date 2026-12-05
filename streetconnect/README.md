# StreetConnect

Multi-user civic platform connecting **Customers**, **Street Vendors**, and **Municipalities** using Node.js 22+ built-in `node:http` + `node:sqlite` (`server.mjs`) and a zero-build frontend (`public/index.html`, `public/i18n.js`).

## Requirements
- **Node.js 22+** (`node:sqlite` built-in — zero `npm install` needed)

## Run & Test Locally
```bash
node test.mjs
node server.mjs
```
Open `http://localhost:3000`.

## Deploy via GitHub (Pages OR Render / Railway)

### Option A — Instant Free GitHub Pages (`index.html` at Root)
1. Push all files (including root `index.html` and `public/`) to your GitHub repository (`main` branch).
2. In your GitHub repository: **Settings → Pages → Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` · `/ (root)` → **Save**.
3. Your live website opens at `https://YOUR_USERNAME.github.io/streetconnect/` (`index.html` automatically runs with browser `localStorage` persistence so every Customer, Vendor, Swiggy/Zomato demo order, 6-language translator, and Municipality workflow works directly without a backend server!).

### Option B — Full Multi-User Backend via GitHub + Render (Node.js + SQLite + Webhooks)

### 1. Push Code to Your GitHub Repository
From inside the extracted project folder:
```bash
git init -b main
git add .
git commit -m "Deploy StreetConnect"
git remote add origin https://github.com/YOUR_USERNAME/streetconnect.git
git push -u origin main
```
GitHub Actions (`.github/workflows/ci.yml`) automatically runs syntax checks and `node test.mjs` on every push.

### 2. Go Live in 1 Click on Render from GitHub
1. Sign in to [render.com](https://render.com) with your **GitHub** account.
2. Click **New + → Blueprint** (uses `render.yaml` automatically) OR **New + → Web Service** and select your `streetconnect` GitHub repo.
3. Confirm settings:
   - **Runtime:** `Node` (Node >= 22 via `package.json`)
   - **Build Command:** *(leave empty — zero dependencies)*
   - **Start Command:** `node server.mjs`
   - **Environment Variables:** `HOST=0.0.0.0`, `DATA_DIR=/tmp/streetconnect-data` *(or a mounted persistent disk path on paid plans so SQLite survives redeploys)*
4. Click **Deploy** — you get a live public `https://your-app.onrender.com` URL.

### 3. Docker Self-Hosting
```bash
docker build -t streetconnect .
docker run -p 3000:3000 -v streetconnect_data:/app/data streetconnect
```

## Optional Environment Variables
- `PORT` (default `3000`)
- `HOST` (default `0.0.0.0`)
- `DATA_DIR` (directory for `streetconnect.db` & uploaded images; defaults to `./data`)
- `DELIVERY_WEBHOOK_SECRET` (optional fallback webhook signing secret)
- `GOOGLE_MAPS_API_KEY` (optional: enhances `/api/geocode`)
- `GEMINI_API_KEY` (optional: enhances `/api/assistant`)
