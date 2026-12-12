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

### Option A — Instant Free GitHub Pages + Firebase Multi-Device Cloud Sync (`index.html`)
1. Upload `index.html`, `404.html`, and `.nojekyll` to your GitHub repository (`main` branch) and enable **Settings → Pages → `main` / `(root)`**.
2. To sync registrations, logins, stalls, menus, photos, complaints, and utilities live across **all different phones and computers** using **Firebase**:
   - Create a free Firebase project at [console.firebase.google.com](https://console.firebase.google.com), enable **Realtime Database** (and optionally **Storage** for uploaded photos).
   - Paste your Firebase Realtime Database URL (`https://your-project-default-rtdb.firebaseio.com`) into `<meta name="sc-firebase-url" content="...">` (and optional `<meta name="sc-firebase-bucket" content="your-project.firebasestorage.app">`) inside `index.html` & `404.html` — **or** click footer **This device only** → enter the Firebase URL once and copy your `?fb=` multi-device link!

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

### 2. Go Live in 1 Click on Render from GitHub (Multi-Device Live Sync)
1. Sign in to [render.com](https://render.com) with your **GitHub** account.
2. Click **New + → Blueprint** (uses `render.yaml` automatically with Node `22.14.0` + `/api/health`) OR **New + → Web Service** and select your `deploy-render-node` / `streetconnect` GitHub repo.
3. Confirm settings:
   - **Runtime:** `Node` (`22.14.0` via `.node-version` & `render.yaml`)
   - **Build Command:** *(leave empty — zero `npm install` needed)*
   - **Start Command:** `node server.mjs`
   - **Health Check Path:** `/api/health`
   - **Environment Variables:** `NODE_VERSION=22.14.0`, `HOST=0.0.0.0`, `DATA_DIR=/tmp/streetconnect-data` *(attach a mounted persistent disk at e.g. `/var/data` and set `DATA_DIR=/var/data` so SQLite data survives restarts)*
4. Click **Deploy** — you get a live public URL like `https://streetconnect.onrender.com`.
5. **Use directly OR connect GitHub Pages**:
   - Open `https://streetconnect.onrender.com` on any phone/computer for immediate multi-device live sync (`🟢 Live sync`), **OR**
   - On GitHub Pages, click **Connect live server** (or set `<meta name="sc-api-base" content="https://streetconnect.onrender.com">` in `index.html` and `404.html` once) so every device syncs live automatically.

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
