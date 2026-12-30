# Single-Product WhatsApp Store + Hidden Admin Dashboard

A fast, zero-dependency **Single-Product E-Commerce Landing Page** built with pure Node.js (`http`, `fs`, `path`, `crypto`) and vanilla HTML/CSS/JS in a **Dark Botanical Luxury** theme.

- **100% Login-Free Customer Storefront (`/`)** — Zero login screens or admin links visible to customers.
- **3-Step Guided WhatsApp Checkout** — Product & Size → Delivery Address & Payment (COD / UPI) → Instant pre-filled WhatsApp Order Confirmation (`wa.me`).
- **Hidden Admin Dashboard (`/admin` or custom secret path)** — Upload product photos, edit prices/details, manage per-size stock, toggle COD/UPI, track orders, and update admin credentials.
- **Auto-Unique Security on First Run** — Starting `node server.js` without a `.env` file automatically generates a unique `ADMIN_ID`, strong `ADMIN_PASSWORD`, and `SESSION_SECRET` saved locally to `.env`.
- **Zero External Dependencies & Ready to Host** — No `npm install` needed (`Node.js >= 18`), includes `/health` endpoint and `render.yaml` for free live hosting.

---

## Option 1: Fastest End-to-End Setup with Antigravity (Recommended)

Open a new empty folder in **Antigravity**, paste the prompt from [`MASTER_PROMPT.md`](./MASTER_PROMPT.md), and Antigravity will guide you step-by-step to:
1. Clone this repository and detach it into your own fresh project
2. Generate your unique private Admin ID & Password in `.env`
3. Customize your Store Brand Name, WhatsApp Number, and UPI ID
4. Start & verify your storefront and hidden admin panel locally
5. Initialize Git and push your customized store to **your own GitHub repository**
6. Host your store **live online with HTTPS** on Render (Free) or Railway

---

## Option 2: Manual Local Run (2 Commands)

```bash
git clone https://github.com/johsolutions/ecommerce_demo.git my-whatsapp-store
cd my-whatsapp-store
node server.js
```

On the first run, the terminal prints your **Storefront URL**, **Hidden Admin URL**, and **auto-generated unique Admin ID & Password** (saved automatically to `.env`).

---

## Push Your Customized Store to Your Own GitHub

Before pushing to your own repository, remove the template `.git` folder so you start with a clean history:

**Windows (PowerShell):**
```powershell
Remove-Item -Recurse -Force .git
git init
git branch -M main
git add .
git commit -m "Initial commit: My Single-Product WhatsApp Store"
git remote add origin https://github.com/<your-username>/<your-new-repo>.git
git push -u origin main
```

**macOS / Linux:**
```bash
rm -rf .git
git init
git branch -M main
git add .
git commit -m "Initial commit: My Single-Product WhatsApp Store"
git remote add origin https://github.com/<your-username>/<your-new-repo>.git
git push -u origin main
```

---

## Host Live Online (Free HTTPS Hosting)

### Option A — Render (Free Tier, No Credit Card Needed)
This repository includes a ready-to-use [`render.yaml`](./render.yaml) Blueprint:

1. Push your customized store to your GitHub repository (steps above).
2. Go to [dashboard.render.com](https://dashboard.render.com) and sign in with GitHub.
3. Click **New + → Blueprint** (or **New + → Web Service**) and select your GitHub repo.
   - If using **Web Service** manually:
     - **Runtime:** `Node`
     - **Build Command:** *(leave empty)*
     - **Start Command:** `node server.js`
     - **Health Check Path:** `/health`
4. Set these **Environment Variables** (from your local `.env`):
   - `ADMIN_ID` → your unique Admin ID
   - `ADMIN_PASSWORD` → your strong Admin Password
   - `ADMIN_PATH` → `/admin` (or your custom secret path)
   - `SESSION_SECRET` → any 64-character random string *(auto-generated if using Blueprint)*
5. Click **Apply / Create Web Service** — within ~30 seconds your store is live at `https://<your-store>.onrender.com`!

> **Good to Know (Render Free Tier):** Render's free plan sleeps after 15 minutes of inactivity (~30s wake-up) and uses an ephemeral filesystem (changes saved only inside the live cloud Admin Panel reset on restart/redeploy). To make product text/photo updates permanent on the free plan, update `storage.js` / `public/uploads/` locally and `git push` (Render auto-redeploys).

### Option B — Always-On Hosting with Persistent Storage (Railway / Render Disk / VPS)
If you want **24/7 zero cold-starts** and want live Admin Panel photo uploads, stock edits, and order history to persist across restarts:
- **Railway:** Connect your GitHub repo, add the same 4 Environment Variables, and attach a persistent volume for `/app/data` and `/app/public/uploads`.
- **Render Paid Disk / VPS (Ubuntu + PM2 + Nginx):** Run `node server.js` with persistent storage directly on disk.

> **Security Note:** `.env`, `data/store.json`, and `data/orders.json` are already listed in `.gitignore`, so your private admin password and customer orders are **never** pushed to GitHub.
