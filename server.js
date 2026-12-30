const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  ROOT_DIR,
  UPLOADS_DIR,
  loadEnv,
  persistEnv,
  getStoreData,
  saveStoreData,
  getOrders,
  saveOrders,
  buildWhatsAppUrl,
} = require("./storage");

let config = loadEnv();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SESSION_COOKIE = "sp_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_BODY_BYTES = 12 * 1024 * 1024; // 12MB for base64 image uploads

// Simple in-memory rate limiting for admin login attempts
const loginAttempts = new Map();
const MAX_LOGIN_ATTEMPTS = 10;
const LOCK_WINDOW_MS = 10 * 60 * 1000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const ALLOWED_UPLOAD_MIME = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function safeEqual(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSession(adminId) {
  const payload = JSON.stringify({
    adminId,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", config.SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifySession(req) {
  const cookieHeader = req.headers.cookie || "";
  const cookies = {};
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  }

  const token = cookies[SESSION_COOKIE];
  if (!token || !token.includes(".")) return null;

  const [encoded, sig] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", config.SESSION_SECRET)
    .update(encoded)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    );
    if (!payload.exp || Date.now() > payload.exp) return null;
    if (!safeEqual(payload.adminId, config.ADMIN_ID)) return null;
    return payload;
  } catch {
    return null;
  }
}

function isHttpsRequest(req) {
  const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  return proto === "https" || Boolean(req.socket && req.socket.encrypted);
}

function setSessionCookie(req, res, token) {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const secureFlag = isHttpsRequest(req) ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${maxAge}${secureFlag}`
  );
}

function clearSessionCookie(req, res) {
  const secureFlag = isHttpsRequest(req) ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secureFlag}`
  );
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

function sendFile(res, filePath, cacheControl = "no-cache") {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    });
    res.end(content);
  });
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error("PAYLOAD_TOO_LARGE"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });
    req.on("error", () => reject(new Error("STREAM_ERROR")));
  });
}

function generateOrderId() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomInt(1000, 9999);
  return `ORD-${y}${m}${d}-${rand}`;
}

function getClientIp(req) {
  return (
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket.remoteAddress ||
    "local"
  );
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now - record.firstAt > LOCK_WINDOW_MS) {
    return { allowed: true };
  }
  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    const minsLeft = Math.ceil(
      (LOCK_WINDOW_MS - (now - record.firstAt)) / 60000
    );
    return { allowed: false, minsLeft };
  }
  return { allowed: true };
}

function recordFailedLogin(ip) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now - record.firstAt > LOCK_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAt: now });
  } else {
    record.count += 1;
  }
}

async function handleApi(req, res, pathname) {
  const method = req.method.toUpperCase();

  // ---------------- PUBLIC STOREFRONT API ----------------
  if (pathname === "/api/store" && method === "GET") {
    const data = getStoreData();
    return sendJson(res, 200, data);
  }

  if (pathname === "/api/orders" && method === "POST") {
    let body;
    try {
      body = await parseJsonBody(req);
    } catch (e) {
      return sendJson(res, 400, { error: "Invalid order request payload." });
    }

    const data = getStoreData();
    const { store, product } = data;

    if (!product.isActive) {
      return sendJson(res, 400, {
        error: "This product is currently unavailable.",
      });
    }

    const sizeLabel = String(body.size || "").trim();
    const quantity = Math.floor(Number(body.quantity) || 1);
    const paymentMethod = String(body.paymentMethod || "").toUpperCase();

    if (quantity < 1 || quantity > 20) {
      return sendJson(res, 400, { error: "Please choose a valid quantity." });
    }

    if (paymentMethod !== "COD" && paymentMethod !== "UPI") {
      return sendJson(res, 400, {
        error: "Please select either Cash on Delivery (COD) or UPI.",
      });
    }
    if (paymentMethod === "COD" && !store.codEnabled) {
      return sendJson(res, 400, {
        error: "Cash on Delivery is currently disabled.",
      });
    }
    if (paymentMethod === "UPI" && !store.upiEnabled) {
      return sendJson(res, 400, { error: "UPI payment is currently disabled." });
    }

    const sizeEntry = product.sizes.find((s) => s.label === sizeLabel);
    if (!sizeEntry) {
      return sendJson(res, 400, { error: "Please select a valid size." });
    }
    if (sizeEntry.stock < quantity) {
      return sendJson(res, 400, {
        error:
          sizeEntry.stock === 0
            ? `Size ${sizeLabel} is currently out of stock.`
            : `Only ${sizeEntry.stock} piece(s) left in size ${sizeLabel}.`,
      });
    }

    const customer = {
      name: String(body.customer?.name || "").trim().slice(0, 100),
      phone: String(body.customer?.phone || "").trim().slice(0, 20),
      address: String(body.customer?.address || "").trim().slice(0, 300),
      landmark: String(body.customer?.landmark || "").trim().slice(0, 120),
      city: String(body.customer?.city || "").trim().slice(0, 80),
      state: String(body.customer?.state || "").trim().slice(0, 80),
      pincode: String(body.customer?.pincode || "").trim().slice(0, 12),
      notes: String(body.customer?.notes || "").trim().slice(0, 240),
    };

    if (
      !customer.name ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.state ||
      !customer.pincode
    ) {
      return sendJson(res, 400, {
        error: "Please fill in all required address and contact details.",
      });
    }

    const subtotal = product.price * quantity;
    const deliveryCharge = Number(store.deliveryCharge) || 0;
    const codCharge = paymentMethod === "COD" ? Number(store.codCharge) || 0 : 0;
    const total = subtotal + deliveryCharge + codCharge;

    const order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      status: "Pending",
      productName: product.name,
      sku: product.sku,
      size: sizeLabel,
      quantity,
      unitPrice: product.price,
      subtotal,
      deliveryCharge,
      codCharge,
      total,
      paymentMethod,
      stockDeducted: Boolean(store.autoReduceStock),
      customer,
    };

    if (store.autoReduceStock) {
      sizeEntry.stock = Math.max(0, sizeEntry.stock - quantity);
      saveStoreData(data);
    }

    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);

    const whatsappUrl = buildWhatsAppUrl(store, product, order);

    return sendJson(res, 201, {
      orderId: order.id,
      order,
      whatsappUrl,
      sizes: data.product.sizes,
    });
  }

  // ---------------- HIDDEN ADMIN AUTH API ----------------
  if (pathname === "/api/admin/session" && method === "GET") {
    const session = verifySession(req);
    if (!session) {
      return sendJson(res, 200, { authenticated: false });
    }
    return sendJson(res, 200, {
      authenticated: true,
      adminId: session.adminId,
      adminPath: config.ADMIN_PATH,
    });
  }

  if (pathname === "/api/admin/login" && method === "POST") {
    const ip = getClientIp(req);
    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      return sendJson(res, 429, {
        error: `Too many failed attempts. Please wait ${rate.minsLeft} minute(s).`,
      });
    }

    let body;
    try {
      body = await parseJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: "Invalid request." });
    }

    const adminId = String(body.adminId || "").trim();
    const password = String(body.password || "");

    if (
      safeEqual(adminId, config.ADMIN_ID) &&
      safeEqual(password, config.ADMIN_PASSWORD)
    ) {
      loginAttempts.delete(ip);
      const token = signSession(config.ADMIN_ID);
      setSessionCookie(req, res, token);
      return sendJson(res, 200, {
        authenticated: true,
        adminId: config.ADMIN_ID,
      });
    }

    recordFailedLogin(ip);
    return sendJson(res, 401, { error: "Invalid Admin ID or Password." });
  }

  if (pathname === "/api/admin/logout" && method === "POST") {
    clearSessionCookie(req, res);
    return sendJson(res, 200, { ok: true });
  }

  // ---------------- PROTECTED ADMIN API ----------------
  const session = verifySession(req);
  if (!session) {
    return sendJson(res, 401, { error: "Unauthorized. Please sign in." });
  }

  if (pathname === "/api/admin/data" && method === "GET") {
    const storeData = getStoreData();
    const orders = getOrders();
    return sendJson(res, 200, {
      ...storeData,
      orders,
      adminId: config.ADMIN_ID,
      adminPath: config.ADMIN_PATH,
    });
  }

  if (pathname === "/api/admin/store" && method === "PUT") {
    let body;
    try {
      body = await parseJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: "Invalid payload." });
    }
    const existing = getStoreData();
    const merged = {
      store: { ...existing.store, ...(body.store || {}) },
      product: { ...existing.product, ...(body.product || {}) },
    };
    const saved = saveStoreData(merged);
    return sendJson(res, 200, saved);
  }

  if (pathname === "/api/admin/upload" && method === "POST") {
    let body;
    try {
      body = await parseJsonBody(req);
    } catch (e) {
      return sendJson(res, e.message === "PAYLOAD_TOO_LARGE" ? 413 : 400, {
        error:
          e.message === "PAYLOAD_TOO_LARGE"
            ? "Image file is too large (max 8MB)."
            : "Invalid image upload.",
      });
    }

    const mimeType = String(body.mimeType || "").toLowerCase();
    const ext = ALLOWED_UPLOAD_MIME[mimeType];
    if (!ext) {
      return sendJson(res, 400, {
        error: "Only JPG, PNG, WEBP, and GIF images are supported.",
      });
    }

    const base64Str = String(body.dataBase64 || "").replace(
      /^data:image\/[a-zA-Z0-9+.-]+;base64,/,
      ""
    );
    if (!base64Str) {
      return sendJson(res, 400, { error: "Missing image data." });
    }

    const buffer = Buffer.from(base64Str, "base64");
    if (buffer.length > 8 * 1024 * 1024) {
      return sendJson(res, 413, { error: "Image exceeds 8MB size limit." });
    }

    const filename = `prod-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    const destPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(destPath, buffer);

    const url = `/uploads/${filename}`;
    const data = getStoreData();
    data.product.images.push(url);
    const saved = saveStoreData(data);

    return sendJson(res, 201, { url, images: saved.product.images });
  }

  if (pathname === "/api/admin/images" && method === "DELETE") {
    let body;
    try {
      body = await parseJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: "Invalid request." });
    }
    const imageUrl = String(body.url || "").trim();
    const data = getStoreData();
    data.product.images = data.product.images.filter((img) => img !== imageUrl);
    const saved = saveStoreData(data);

    // Clean up local uploaded file (keep demo images untouched if needed, or remove prod-* files)
    if (imageUrl.startsWith("/uploads/prod-")) {
      const target = path.join(UPLOADS_DIR, path.basename(imageUrl));
      if (fs.existsSync(target)) {
        try {
          fs.unlinkSync(target);
        } catch {
          // ignore cleanup failure
        }
      }
    }

    return sendJson(res, 200, { images: saved.product.images });
  }

  if (pathname.startsWith("/api/admin/orders/")) {
    const orderId = decodeURIComponent(
      pathname.slice("/api/admin/orders/".length)
    );
    const orders = getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      return sendJson(res, 404, { error: "Order not found." });
    }

    if (method === "PATCH") {
      let body;
      try {
        body = await parseJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: "Invalid payload." });
      }

      const validStatuses = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];
      const nextStatus = String(body.status || "");
      if (!validStatuses.includes(nextStatus)) {
        return sendJson(res, 400, { error: "Invalid order status." });
      }

      const order = orders[idx];
      let updatedStore = null;

      // Restore stock automatically when cancelling an order whose stock was deducted
      if (
        nextStatus === "Cancelled" &&
        order.status !== "Cancelled" &&
        order.stockDeducted &&
        body.restoreStock !== false
      ) {
        const storeData = getStoreData();
        const sizeEntry = storeData.product.sizes.find(
          (s) => s.label === order.size
        );
        if (sizeEntry) {
          sizeEntry.stock += Number(order.quantity) || 1;
          updatedStore = saveStoreData(storeData);
          order.stockDeducted = false;
        }
      }

      order.status = nextStatus;
      order.updatedAt = new Date().toISOString();
      saveOrders(orders);

      return sendJson(res, 200, {
        order,
        sizes: updatedStore ? updatedStore.product.sizes : undefined,
      });
    }

    if (method === "DELETE") {
      orders.splice(idx, 1);
      saveOrders(orders);
      return sendJson(res, 200, { ok: true });
    }
  }

  if (pathname === "/api/admin/credentials" && method === "PUT") {
    let body;
    try {
      body = await parseJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: "Invalid payload." });
    }

    const currentPassword = String(body.currentPassword || "");
    if (!safeEqual(currentPassword, config.ADMIN_PASSWORD)) {
      return sendJson(res, 403, { error: "Current password is incorrect." });
    }

    const newAdminId = String(body.newAdminId || config.ADMIN_ID).trim();
    const newPassword = String(body.newPassword || "").trim();

    if (newAdminId.length < 3) {
      return sendJson(res, 400, {
        error: "Admin ID must be at least 3 characters.",
      });
    }
    if (newPassword && newPassword.length < 6) {
      return sendJson(res, 400, {
        error: "New password must be at least 6 characters.",
      });
    }

    config = persistEnv({
      ADMIN_ID: newAdminId,
      ADMIN_PASSWORD: newPassword || config.ADMIN_PASSWORD,
    });

    const newToken = signSession(config.ADMIN_ID);
    setSessionCookie(req, res, newToken);

    return sendJson(res, 200, {
      ok: true,
      adminId: config.ADMIN_ID,
      message: "Admin credentials updated successfully.",
    });
  }

  return sendJson(res, 404, { error: "API route not found." });
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname === "/health" || pathname === "/healthz") {
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith("/api/")) {
      return await handleApi(req, res, pathname);
    }

    // Customer Landing Page (Direct access, zero login shown)
    if (pathname === "/" || pathname === "/index.html") {
      return sendFile(res, path.join(PUBLIC_DIR, "index.html"));
    }

    // Hidden Admin Panel Route (only accessible on exact configured ADMIN_PATH)
    if (pathname === config.ADMIN_PATH || pathname === `${config.ADMIN_PATH}/`) {
      return sendFile(res, path.join(PUBLIC_DIR, "admin.html"));
    }

    // Block direct access to /admin.html so custom ADMIN_PATH stays secret
    if (pathname === "/admin.html") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    // Serve static files from /public safely
    const safeRelative = path
      .normalize(pathname)
      .replace(/^(\.\.(\/|\\|$))+/, "");
    const resolvedPath = path.join(PUBLIC_DIR, safeRelative);

    if (!resolvedPath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isFile()) {
      const cache = pathname.startsWith("/uploads/")
        ? "public, max-age=3600"
        : "no-cache";
      return sendFile(res, resolvedPath, cache);
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Page Not Found");
  } catch (err) {
    console.error("Server error:", err);
    sendJson(res, 500, { error: "Internal server error." });
  }
});

// Initialize default demo store data on startup
getStoreData();

const PORT = Number(config.PORT) || 4000;
const HOST = process.env.HOST || "0.0.0.0";
server.listen(PORT, HOST, () => {
  console.log(`\n========================================`);
  console.log(`  Storefront : http://localhost:${PORT}/`);
  console.log(`  Admin URL  : http://localhost:${PORT}${config.ADMIN_PATH}`);
  console.log(`  Admin ID   : ${config.ADMIN_ID}`);
  if (config._autoGenerated) {
    console.log(`  Admin Pass : ${config.ADMIN_PASSWORD}`);
    console.log(`  (Unique credentials generated & saved to .env)`);
  }
  console.log(`========================================\n`);
});
