# Single-Product WhatsApp Store + Hidden Admin Dashboard

A fast, zero-dependency **Single-Product E-Commerce Landing Page** built with pure Node.js (`http`, `fs`, `path`, `crypto`) and vanilla HTML/CSS/JS in a **Dark Botanical Luxury** theme.

- **100% Login-Free Customer Storefront (`/`)** — Zero login screens or admin links visible to customers.
- **3-Step Guided WhatsApp Checkout** — Product & Size → Delivery Address & Payment (COD / UPI) → Instant pre-filled WhatsApp Order Confirmation (`wa.me`).
- **Hidden Admin Dashboard (`/admin` or custom secret path)** — Upload product photos, edit prices/details, manage per-size stock, toggle COD/UPI, track orders, and update admin credentials.
- **Auto-Unique Security on First Run** — Starting `node server.js` without a `.env` file automatically generates a unique `ADMIN_ID`, strong `ADMIN_PASSWORD`, and `SESSION_SECRET` saved locally to `.env`.
- **Zero External Dependencies** — No `npm install` needed. Requires only Node.js `>= 18`.

---

## Option 1: Fastest Setup with Antigravity (Recommended)

Open a new empty folder in **Antigravity**, paste the prompt from [`MASTER_PROMPT.md`](./MASTER_PROMPT.md), and Antigravity will automatically:
1. Clone this repository and detach it into your own fresh project
2. Generate your unique private Admin ID & Password in `.env`
3. Customize your Store Brand Name, WhatsApp Number, and UPI ID
4. Start & verify your storefront and hidden admin panel locally
5. Initialize Git and push your customized store to **your own GitHub repository**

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

> **Security Note:** `.env`, `data/store.json`, and `data/orders.json` are already listed in `.gitignore`, so your private admin password and customer orders are **never** pushed to GitHub. When deploying to a host (Render, Railway, VPS, etc.), set `ADMIN_ID`, `ADMIN_PASSWORD`, `ADMIN_PATH`, and `SESSION_SECRET` in the host's Environment Variables.
