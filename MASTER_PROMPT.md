# Reusable Antigravity Prompt — Single-Product WhatsApp Store (Clone, Customize, Push to GitHub & Host Live)

Share the **Recommended Prompt** below with anyone. When they open a fresh folder in **Antigravity** and paste it, Antigravity will walk them through the **exact same end-to-end workflow**:
1. Clone your exact GitHub template (pixel-identical **Dark Botanical Luxury** UI + 3 demo photos + zero dependencies)
2. Generate their own unique private Admin ID, strong Password & Session Secret in `.env`
3. Customize their Store Brand Name, WhatsApp Number & UPI ID
4. Start and verify both the login-free Storefront (`/`) and Hidden Admin Panel locally
5. Initialize a clean Git repo and **push their store to their own GitHub repository** (with `.env` safely ignored)
6. **Host their store live online with HTTPS** (Free on Render via `render.yaml`, or Always-On on Railway)

> **Ready to Share:** Copy the prompt block below and share it with anyone — it points directly to `https://github.com/johsolutions/ecommerce_demo.git`.

---

## Recommended Prompt (Copy & Share — Exact Same Git Push + Live Hosting Workflow)

````markdown
Set up my own **Single-Product WhatsApp E-Commerce Store + Hidden Admin Dashboard** from the GitHub template below, customize it for my brand, verify it locally, push my finished store to **my own GitHub repository**, and guide me to **host it live online** following the exact steps below.

### MY CONFIGURATION (Edit now or leave as `ASK_ME` and ask me cleanly)
- Template GitHub Repo URL: `https://github.com/johsolutions/ecommerce_demo.git`
- Store Brand Name: `ASK_ME`
- Store Tagline: `ASK_ME` (or keep default)
- Seller WhatsApp Number (country code + digits only, no `+`, e.g. `919876543210`): `ASK_ME`
- Store UPI ID (optional): `ASK_ME`
- Hidden Admin URL Path: `/admin` (or change to a secret path like `/manage-store-88`)
- My New GitHub Repo URL (where MY store will be pushed in Step 5): `ASK_ME`
- Hosting Preference: `Render Free` (or `Railway` / `VPS` / `Skip for now`)

---

### STEP 1 — Clone the Template & Detach Git History
1. Clone `Template GitHub Repo URL` into my current workspace root (if the folder is empty, clone directly into `.`; otherwise clone and move files cleanly to the workspace root).
2. Immediately delete the template's `.git` directory (`Remove-Item -Recurse -Force .git` on Windows PowerShell or `rm -rf .git` on macOS/Linux) so my store is completely detached from the template author's repository and starts fresh as my own project.

---

### STEP 2 — Generate My Own Unique Private `.env` Credentials
**MANDATORY SECURITY RULE:**
- Create a brand-new `.env` file specifically for me (NEVER reuse any default or shared Admin ID/Password).
- Auto-generate:
  - `PORT=3000`
  - `ADMIN_ID=admin_<6-random-alphanumeric-chars>`
  - `ADMIN_PASSWORD=<strong-unique-random-password>`
  - `ADMIN_PATH=<configured Hidden Admin URL Path>`
  - `SESSION_SECRET=<64-char-random-hex-string>`
- Verify `.env`, `data/orders.json`, `data/store.json`, and `*.mp4` are present in `.gitignore` so secrets and customer orders are NEVER committed to GitHub.

---

### STEP 3 — Customize Store Details (Keep Storefront 100% Login-Free)
1. If `Store Brand Name`, `Seller WhatsApp Number`, or `Store UPI ID` is `ASK_ME`, ask me in one concise message for those details (also let me know I can skip and keep the demo defaults for now, since everything can be changed anytime inside the Hidden Admin Panel).
2. Once confirmed, update my Brand Name, Tagline, WhatsApp Number, and UPI ID inside `storage.js` (`getDefaultStoreData()`) and the initial fallback text in `public/index.html` (and delete any stale `data/store.json` if needed so it regenerates cleanly with my details).
3. If `ADMIN_PATH` was customized to something other than `/admin`, also update the `ADMIN_PATH` value in `render.yaml` so Blueprint deployment matches automatically.
4. **STRICT RULE:** Never add any login button, admin link, or admin hint anywhere on the public storefront (`/`).

---

### STEP 4 — Run & Verify Locally (Zero Dependencies)
1. Start the server using `node server.js` (no `npm install` needed).
2. Verify:
   - `GET /` loads the storefront cleanly with my Brand Name and zero admin/login UI.
   - `GET /health` returns `200 {"ok":true}`.
   - `GET /api/store` returns my store & demo product JSON without leaking admin credentials.
   - My Hidden Admin URL (`http://localhost:3000<ADMIN_PATH>`) loads and successfully authenticates with my newly generated unique `ADMIN_ID` and `ADMIN_PASSWORD`.
3. Show ONLY to me a clear summary with:
   - Storefront URL (`http://localhost:3000/`)
   - Private Hidden Admin URL (`http://localhost:3000<ADMIN_PATH>`)
   - My Unique `ADMIN_ID` and `ADMIN_PASSWORD`
   - A reminder that I can upload my own product photos, change price/sizes/stock, and track orders directly inside the Hidden Admin Panel.

---

### STEP 5 — Initialize Git & Push to MY Own GitHub Repository
1. Run `git init` and rename the default branch to `main` (`git branch -M main`).
2. Run `git status` and **explicitly verify** that `.env`, `data/orders.json`, and `data/store.json` are ignored and NOT staged.
3. Stage all safe project files (including `render.yaml`) and commit:
   - `git add .`
   - `git commit -m "Initial commit: My Single-Product WhatsApp Store"`
4. If `My New GitHub Repo URL` is `ASK_ME`, pause and give me 2-line instructions to create a new **empty** repository on GitHub (without README or .gitignore) and paste its HTTPS URL here.
5. As soon as I provide my GitHub repository URL, run:
   - `git remote add origin <MY_NEW_GITHUB_REPO_URL>`
   - `git push -u origin main`
6. Confirm the push succeeded and share my live GitHub repository link.

---

### STEP 6 — Host Live Online with HTTPS (Free on Render or Always-On on Railway)
After Step 5 succeeds, walk me through hosting my newly pushed GitHub repository live:

1. **Print a ready-to-copy Environment Variables card** containing my private `ADMIN_ID`, `ADMIN_PASSWORD`, `ADMIN_PATH`, and `SESSION_SECRET` from my local `.env`.
2. **Primary Path — Free Live Hosting on Render (No Credit Card Required):**
   - Give me exact numbered click-by-click instructions:
     1. Open `https://dashboard.render.com` and sign in with GitHub.
     2. Click **New + → Blueprint** and select my new GitHub repository (`render.yaml` is already configured with `runtime: node`, `plan: free`, `startCommand: node server.js`, `healthCheckPath: /health`, and auto-generated `SESSION_SECRET`).
        *(Or click **New + → Web Service** → select repo → Runtime: `Node`, Build Command: empty, Start Command: `node server.js`, Instance Type: `Free`, Health Check Path: `/health`.)*
     3. Paste my `ADMIN_ID`, `ADMIN_PASSWORD`, and `ADMIN_PATH` (plus `SESSION_SECRET` if using Web Service) into Render's Environment Variables screen.
     4. Click **Apply / Deploy** and wait ~30 seconds for my live HTTPS URL (`https://<my-store>.onrender.com`).
   - Clearly note the **Render Free Tier tip**: Render Free sleeps after 15 min idle (~30s wake-up) and resets live disk edits on restart, so permanent product/photo changes should be committed & pushed to GitHub (auto-redeploys cleanly).
3. **Optional Always-On Upgrade (Railway / VPS):**
   - Mention that if I want **zero sleep + persistent live Admin Panel edits & orders 24/7**, I can deploy the exact same GitHub repo on **Railway** (attaching a persistent volume for `/app/data` and `/app/public/uploads`) or any Node.js VPS with the same 4 environment variables.
4. **Live Smoke Test (Optional):**
   - Invite me to paste my live `https://...` URL once deployed so you can verify `GET /`, `GET /health`, and confirm the live storefront is up and login-free!
````

---

## Alternative: Build From Scratch Prompt (Without Cloning a Template)

If someone prefers generating the entire app from scratch without cloning a repo (still ending with GitHub Push + Free Live Hosting):

````markdown
Build a complete, ready-to-run **Single-Product E-Commerce Landing Page with WhatsApp Checkout and a Hidden Admin Dashboard** in my current workspace using zero-dependency Node.js (`http`, `fs`, `path`, `crypto`) + clean HTML/CSS/JS so it starts immediately with `node server.js` (no external npm install required), then help me push it to my own GitHub repository and host it live online.

### 1. USER CONFIGURATION (Unique Per User — DO NOT REUSE DEFAULTS!)
- Store Brand Name: `ASK_ME` (or replace with your store name)
- Seller WhatsApp Number (with country code, digits only): `ASK_ME` (e.g. `919876543210`)
- Admin Login ID: `AUTO_GENERATE_UNIQUE`
- Admin Password: `AUTO_GENERATE_UNIQUE`
- Hidden Admin URL Path: `/admin` (or change to a custom secret path like `/manage-store-88`)
- My New GitHub Repo URL: `ASK_ME`

**MANDATORY CREDENTIAL RULE:**
- Generate a brand-new unique random `ADMIN_ID` (e.g. `admin_<6-random-chars>`), a strong unique `ADMIN_PASSWORD`, and a 64-char random `SESSION_SECRET`, and save them into `.env`.
- Also make `storage.js` auto-generate unique credentials on first run if `.env` is missing, so no hardcoded password ever exists in the code.
- NEVER hardcode Admin ID or Password in frontend HTML/JS files or public repo files.

### 2. CUSTOMER STOREFRONT REQUIREMENTS (`/` — Direct Landing Page, NO LOGIN SHOWN!)
- **STRICT RULE:** Customers visiting `/` MUST NEVER see any login button, login screen, or link/hint to the Admin Panel anywhere in the header, body, or footer.
- **Demo Product Preloaded:** Populate a realistic demo fashion dress product (with 3 generated studio dress photos in `public/uploads/`, title, subtitle, badge, SKU, selling price, original MRP with automatic `% OFF`, description, highlights, and sizes `S`, `M`, `L`, `XL`, `XXL` with sample stock including one out-of-stock size).
- **3-Step Guided Order Flow:**
  - **Step 1 — Product & Size Selection:** Editorial 3:4 portrait image gallery (thumbnails, prev/next arrows, lightbox zoom), price/MRP/discount/stock badges, size selector disabling out-of-stock sizes, stock-capped quantity picker, and **"Next: Delivery & Payment →"** button.
  - **Step 2 — Address, Details & Payment Method:** Sticky Order Summary card, delivery form (Full Name, Mobile/WhatsApp, Street Address, Landmark, City/District, State, Pincode, Note), payment radio cards (**Cash on Delivery (COD)** & **UPI Payment** with store UPI ID callout), and **"Confirm Order on WhatsApp"** button.
  - **Step 3 — Direct WhatsApp Handoff & Confirmation:** `POST /api/orders` validates stock, logs an Order ID (`ORD-YYMMDD-XXXX`), decrements stock if enabled, opens `https://wa.me/<WHATSAPP_NUMBER>?text=...` with complete formatted order details, and displays **"Open WhatsApp & Send Order"** + **"Copy Order Message"** buttons.

### 3. HIDDEN ADMIN PANEL REQUIREMENTS (`ADMIN_PATH`, default `/admin`)
- Accessible ONLY via `ADMIN_PATH` (block direct `/admin.html` access).
- Protected by server-side auth (`crypto.timingSafeEqual`, login rate-limiting, `HttpOnly; SameSite=Strict` HMAC-SHA256 signed cookies, adding `; Secure` automatically behind HTTPS proxies).
- Add a lightweight `GET /health` endpoint returning `200 {"ok":true}` for cloud health checks.
- **5 Dashboard Tabs:**
  1. **Photos & Product:** Upload photos from device (`public/uploads/`), add URL, set cover, delete, edit product details & Live/Sold-Out toggle.
  2. **Sizes & Stock:** Manage per-size quantities, chest/fit notes, add/remove sizes.
  3. **WhatsApp & Payment Settings:** Edit Brand Name, Tagline, WhatsApp Number, Greeting, Currency, Announcement Bar, Delivery/COD charges, COD/UPI toggles, UPI ID & note, Auto-reduce stock toggle.
  4. **Orders Log:** View orders, update statuses (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled` restoring stock), one-click **WhatsApp Customer** reply, delete test orders.
  5. **Admin ID & Security:** View & securely update Admin ID / Password (persisting to `.env`).

### 4. DESIGN & CSS ARCHITECTURE (Exact Dark Botanical Luxury Palette)
- Separate storefront styles (`public/css/store.css`) and admin styles (`public/css/admin.css`) with full desktop, tablet, and mobile responsiveness.
- **Exact 6-Color Palette:**
  - `#0F1F17` (Obsidian Forest canvas), `#1E3A2E` (Deep Pine elevated cards), `#3E5A3F` (Botanical Moss accents & ambient glow), `#6B7F67` (Muted Sage labels), `#C7CBB8` (Warm Alabaster Stone headings & pill CTAs), `#3D4337` (Charcoal Olive unselected chips).
- Typography: `Cormorant Garamond` display serif + `Plus Jakarta Sans` UI body font, vibrant emerald WhatsApp CTA button (`#25C264` → `#19974B`).

### 5. VERIFY LOCALLY, PUSH TO GITHUB & HOST LIVE
1. Add `render.yaml` configured for a Free Node.js Web Service (`startCommand: node server.js`, `healthCheckPath: /health`, `ADMIN_ID`/`ADMIN_PASSWORD` `sync: false`, `SESSION_SECRET` `generateValue: true`).
2. Start `node server.js` and verify `/`, `/health`, `GET /api/store`, hidden `ADMIN_PATH` auth, and `POST /api/orders`.
3. Print ONLY to me my Storefront URL, Hidden Admin URL, unique `ADMIN_ID`, and `ADMIN_PASSWORD`.
4. Add `.gitignore` covering `.env`, `node_modules/`, `data/orders.json`, `data/store.json`, `.DS_Store`, `*.mp4`.
5. Run `git init`, `git branch -M main`, verify `.env` is ignored, commit all safe files, ask me for my empty GitHub repo URL (if `ASK_ME`), add `origin`, and run `git push -u origin main`.
6. Guide me step-by-step to deploy my GitHub repository live for free on **Render** (`dashboard.render.com` → **New + → Blueprint** → enter my `.env` credentials) — or on **Railway** for always-on persistent storage — and offer to verify my live HTTPS URL once deployed.
````
