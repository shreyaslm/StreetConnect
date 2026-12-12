import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { createDb, hashPin, verifyPin, DEFAULT_MUNI } from "./db.mjs";
const normMuni = (s) => String(s || "").trim();
const sameMuni = (a, b) => (normMuni(a) || DEFAULT_MUNI).toLowerCase() === (normMuni(b) || DEFAULT_MUNI).toLowerCase();
import { generateQrSvg } from "./qr.mjs";
import { runAssistant } from "./assistant.mjs";
import { resolveGeocode } from "./geocode.mjs";
import {
  PARTNER_APPS,
  API_PROVIDERS,
  generateWebhookSecret,
  verifyWebhookSignature,
  validateHttpsOrLocalUrl,
  callPartnerApi,
  parsePartnerWebhookPayload,
  sanitizePartnerIntegration
} from "./partner.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATS = new Set(["Food", "Vegetables", "Fruits", "Flowers", "Clothing", "Other"]);
const EM = { Food: "🍛", Vegetables: "🥬", Fruits: "🥭", Flowers: "🌼", Clothing: "👕", Other: "🛍️" };

function parseCookies(req) {
  const hdr = req.headers.cookie || "";
  const out = {};
  for (const part of hdr.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try { out[k] = decodeURIComponent(v); } catch { out[k] = v; }
    }
  }
  return out;
}

function readRawBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error("Payload too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function readJsonBody(req, maxBytes = 256 * 1024) {
  return readRawBody(req, maxBytes).then((raw) => {
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch {
      throw Object.assign(new Error("Invalid JSON body"), { status: 400 });
    }
  });
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-SC-Sessions, Authorization",
  "Access-Control-Max-Age": "86400"
};

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    ...CORS_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...extraHeaders
  });
  res.end(body);
}

const ROLE_COOKIE = {
  customer: "sc_sid_customer",
  vendor: "sc_sid_vendor",
  municipality: "sc_sid_municipality"
};

function setSessionCookie(role, rawToken, maxAgeSec = 60 * 60 * 24 * 7) {
  const name = ROLE_COOKIE[role] || "sc_sid";
  return `${name}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function clearSessionCookie(role) {
  const name = ROLE_COOKIE[role] || "sc_sid";
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function createApp({ dataDir = process.env.DATA_DIR || path.join(__dirname, "data"), publicDir = path.join(__dirname, "public") } = {}) {
  const uploadsDir = path.join(dataDir, "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const { db, isoD, getSession, createSession, destroySession, getPublicVendors, exportSnapshot, importSnapshot } = createDb(path.join(dataDir, "streetconnect.db"));

  // SSE clients, live revision, rate limit & optional Firebase RTDB server persistence
  const sseClients = new Set();
  const loginAttempts = new Map();
  let serverRev = Date.now();
  let closed = false;
  let cloudPushTimer = null;
  let cloudPollTimer = null;
  let cloudLastRev = 0;

  const normalizeCloudUrl = (raw) => {
    const clean = String(raw || "").trim().replace(/\/sc_server_v1.*\.json$/i, "").replace(/\/sc_v1.*\.json$/i, "").replace(/\.json$/i, "").replace(/\/+$/, "");
    return /^https?:\/\/[^/\s]+/i.test(clean) ? clean : "";
  };
  const savedCloudMeta = db.prepare("SELECT v FROM meta WHERE k = 'cloud_sync_url'").get();
  let cloudSyncUrl = normalizeCloudUrl(process.env.FIREBASE_DB_URL || process.env.CLOUD_SYNC_URL || (savedCloudMeta && savedCloudMeta.v) || "");

  async function cloudPushNow() {
    if (closed || !cloudSyncUrl) return;
    try {
      const payload = { rev: serverRev, updatedAt: Date.now(), snapshot: exportSnapshot() };
      const r = await fetch(`${cloudSyncUrl}/sc_server_v1.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000)
      });
      if (r.ok) cloudLastRev = Math.max(cloudLastRev, serverRev);
    } catch {}
  }

  async function cloudPullOnce(applyNotify = true) {
    if (closed || !cloudSyncUrl) return false;
    try {
      const revRes = await fetch(`${cloudSyncUrl}/sc_server_v1/rev.json`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (!revRes.ok) return false;
      const remoteRev = Number(await revRes.json().catch(() => 0)) || 0;
      if (!remoteRev || remoteRev <= cloudLastRev) return false;
      const fullRes = await fetch(`${cloudSyncUrl}/sc_server_v1.json`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!fullRes.ok) return false;
      const data = await fullRes.json().catch(() => null);
      if (data && data.snapshot && importSnapshot(data.snapshot)) {
        cloudLastRev = remoteRev;
        serverRev = Math.max(serverRev + 1, remoteRev);
        if (applyNotify) {
          const msg = `event: update\ndata: ${JSON.stringify({ ts: Date.now(), rev: serverRev, kind: "cloud_sync" })}\n\n`;
          for (const client of sseClients) {
            try { client.write(msg); } catch { sseClients.delete(client); }
          }
        }
        return true;
      }
    } catch {}
    return false;
  }

  if (cloudSyncUrl) {
    cloudPullOnce(false).then((pulled) => { if (!pulled) cloudPushNow(); }).catch(() => {});
    cloudPollTimer = setInterval(() => { cloudPullOnce(true).catch(() => {}); }, 5000);
  }

  function broadcast(event = "update", payload = {}) {
    serverRev += 1;
    const msg = `event: ${event}\ndata: ${JSON.stringify({ ts: Date.now(), rev: serverRev, ...payload })}\n\n`;
    for (const client of sseClients) {
      try { client.write(msg); } catch { sseClients.delete(client); }
    }
    if (cloudSyncUrl && !closed) {
      clearTimeout(cloudPushTimer);
      cloudPushTimer = setTimeout(() => { cloudPushNow().catch(() => {}); }, 500);
    }
  }

  function checkRateLimit(key) {
    const now = Date.now();
    const rec = loginAttempts.get(key) || { count: 0, blockedUntil: 0 };
    if (rec.blockedUntil > now) {
      return Math.ceil((rec.blockedUntil - now) / 1000);
    }
    return 0;
  }

  function recordLoginFailure(key) {
    const now = Date.now();
    const rec = loginAttempts.get(key) || { count: 0, blockedUntil: 0 };
    rec.count += 1;
    if (rec.count >= 5) {
      rec.count = 0;
      rec.blockedUntil = now + 30000;
    }
    loginAttempts.set(key, rec);
  }

  function clearLoginFailure(key) {
    loginAttempts.delete(key);
  }

  function buildAnalytics(vendorId) {
    const events = db.prepare("SELECT event_type, source, created_at FROM analytics_events WHERE vendor_id = ?").all(vendorId);
    const totalViews = events.filter((e) => e.event_type === "view").length;
    const totalQr = events.filter((e) => e.event_type === "qr").length;
    const bySource = { search: 0, qr: 0, share: 0 };
    for (const e of events) {
      if (e.event_type === "view") {
        const src = e.source in bySource ? e.source : "search";
        bySource[src] += 1;
      }
    }
    return { totalViews, totalQr, bySource, events };
  }

  function buildBootstrap(sessions, requestedRole = "customer") {
    const role = ["customer", "vendor", "municipality"].includes(requestedRole) ? requestedRole : "customer";
    const session = sessions[role] || null;
    const isMuni = Boolean(sessions.municipality) && role === "municipality";
    const isVendor = Boolean(sessions.vendor) && role === "vendor";
    const muniScope = isMuni ? (normMuni(sessions.municipality.municipality) || DEFAULT_MUNI) : "";

    const vendorsAll = getPublicVendors(Boolean(sessions.municipality || sessions.vendor));
    const vendors = vendorsAll.filter((v) => {
      if (isMuni) return sameMuni(v.municipality, muniScope);
      return v.st === "approved" || (sessions.vendor && v.id === sessions.vendor.uid);
    });

    const customer = sessions.customer
      ? db.prepare("SELECT id, name, mobile, address, municipality, created_at FROM customers WHERE id = ?").get(sessions.customer.uid) || null
      : null;

    const myVendorRow = sessions.vendor
      ? db.prepare("SELECT id, municipality FROM vendors WHERE id = ?").get(sessions.vendor.uid)
      : null;
    const activeScopeMuni = isMuni
      ? muniScope
      : isVendor && myVendorRow
        ? (normMuni(myVendorRow.municipality) || DEFAULT_MUNI)
        : customer
          ? (normMuni(customer.municipality) || DEFAULT_MUNI)
          : DEFAULT_MUNI;

    let complaints = [];
    if (isMuni) {
      complaints = db.prepare("SELECT * FROM complaints ORDER BY created_at DESC").all()
        .filter((c) => sameMuni(c.municipality, muniScope));
    } else if (isVendor) {
      complaints = db.prepare("SELECT * FROM complaints WHERE vendor_id = ? ORDER BY created_at DESC").all(sessions.vendor.uid);
    } else if (sessions.customer) {
      complaints = db.prepare("SELECT * FROM complaints WHERE customer_id = ? OR vendor_id = '' ORDER BY created_at DESC").all(sessions.customer.uid);
    } else {
      complaints = db.prepare("SELECT * FROM complaints WHERE vendor_id = '' ORDER BY created_at DESC").all();
    }

    const muniVendorIds = isMuni ? new Set(vendors.map((v) => v.id)) : null;
    let loans = [];
    if (isMuni) loans = db.prepare("SELECT * FROM loans ORDER BY rowid DESC").all().filter((l) => muniVendorIds.has(l.vendor_id));
    else if (isVendor) loans = db.prepare("SELECT * FROM loans WHERE vendor_id = ? ORDER BY rowid DESC").all(sessions.vendor.uid);

    let licences = [];
    if (isMuni) licences = db.prepare("SELECT * FROM licences ORDER BY rowid DESC").all().filter((l) => muniVendorIds.has(l.vendor_id));
    else if (isVendor) licences = db.prepare("SELECT * FROM licences WHERE vendor_id = ? ORDER BY rowid DESC").all(sessions.vendor.uid);

    const notices = db.prepare("SELECT id, message, kind, municipality, created_at FROM notices ORDER BY id DESC").all()
      .filter((n) => sameMuni(n.municipality, activeScopeMuni));
    const timingsRows = db.prepare("SELECT municipality, kind, area, timing, updated_date FROM utility_timings").all()
      .filter((r) => sameMuni(r.municipality, activeScopeMuni));
    const tm = { water: {}, electricity: {}, waste: {} };
    for (const r of timingsRows) {
      if (tm[r.kind]) tm[r.kind][r.area] = { t: r.timing, d: r.updated_date };
    }

    const siteFeedback = db.prepare("SELECT id, name, rating, comment, created_at FROM site_feedback ORDER BY id DESC LIMIT 50").all();
    const loginHistory = session
      ? db.prepare("SELECT role, uid, name, logged_in_at, logged_out_at FROM login_history WHERE role = ? AND uid = ? ORDER BY id DESC LIMIT 30").all(session.role, session.uid)
      : [];

    const analytics = sessions.vendor ? buildAnalytics(sessions.vendor.uid) : null;

    let partnerIntegrations = [];
    let partnerOrders = [];
    if (isVendor) {
      partnerIntegrations = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? ORDER BY app ASC")
        .all(sessions.vendor.uid)
        .map(sanitizePartnerIntegration);
      partnerOrders = db.prepare("SELECT * FROM partner_orders WHERE vendor_id = ? ORDER BY created_at DESC LIMIT 100")
        .all(sessions.vendor.uid)
        .map((o) => ({
          id: o.id,
          externalOrderId: o.external_order_id,
          app: o.app,
          customerName: o.customer_name,
          customerPhone: o.customer_phone,
          deliveryAddress: o.delivery_address,
          deliveryLat: o.delivery_lat,
          deliveryLng: o.delivery_lng,
          items: JSON.parse(o.items_json || "[]"),
          total: o.total,
          prepMins: o.prep_mins,
          notes: o.notes,
          riderName: o.rider_name,
          riderPhone: o.rider_phone,
          status: o.status,
          declineReason: o.decline_reason,
          syncState: o.sync_state,
          syncNote: o.sync_note,
          createdAt: o.created_at,
          updatedAt: o.updated_at
        }));
    }

    return {
      session: session ? { role: session.role, uid: session.uid, name: session.name, municipality: session.municipality || "" } : null,
      sessions: {
        customer: sessions.customer ? { role: "customer", uid: sessions.customer.uid, name: sessions.customer.name } : null,
        vendor: sessions.vendor ? { role: "vendor", uid: sessions.vendor.uid, name: sessions.vendor.name } : null,
        municipality: sessions.municipality ? { role: "municipality", uid: sessions.municipality.uid, name: sessions.municipality.name, municipality: sessions.municipality.municipality || DEFAULT_MUNI } : null
      },
      customer,
      vendors,
      complaints: complaints.map((c) => ({
        id: c.id, vid: c.vendor_id, cid: c.customer_id, cn: c.customer_name, cat: c.cat,
        top: c.topic, ar: c.area, municipality: c.municipality || DEFAULT_MUNI, u: c.urgency, n: c.description, ph: c.photo, s: c.status,
        log: JSON.parse(c.log_json || "[]"), pg: JSON.parse(c.pg_json || "[]"), createdAt: c.created_at
      })),
      loans: loans.map((l) => ({
        id: l.id, vid: l.vendor_id, t: l.stage, a: l.amount, p: l.purpose, s: l.status, d: l.created_date
      })),
      licences: licences.map((l) => ({
        id: l.id, vid: l.vendor_id, type: l.type, zone: l.zone, docs: JSON.parse(l.docs_json || "[]"),
        s: l.status, rj: Boolean(l.rejected), rem: l.remark, no: l.licence_no, exp: l.expires_at, date: l.created_date
      })),
      notices,
      tm,
      siteFeedback,
      loginHistory,
      analytics,
      partnerIntegrations,
      partnerOrders
    };
  }

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      const pathname = urlObj.pathname;
      const method = req.method || "GET";
      if (method === "OPTIONS") {
        res.writeHead(204, CORS_HEADERS);
        res.end();
        return;
      }
      const cookies = parseCookies(req);
      let hdrTokens = {};
      if (req.headers["x-sc-sessions"]) {
        try { hdrTokens = JSON.parse(String(req.headers["x-sc-sessions"])) || {}; } catch {}
      }
      const legacySession = getSession(cookies.sc_sid);
      const sessions = {
        customer: getSession(cookies[ROLE_COOKIE.customer]) || getSession(hdrTokens.customer) || (legacySession?.role === "customer" ? legacySession : null),
        vendor: getSession(cookies[ROLE_COOKIE.vendor]) || getSession(hdrTokens.vendor) || (legacySession?.role === "vendor" ? legacySession : null),
        municipality: getSession(cookies[ROLE_COOKIE.municipality]) || getSession(hdrTokens.municipality) || (legacySession?.role === "municipality" ? legacySession : null)
      };
      const clientIp = req.socket.remoteAddress || "local";

      // 1. Static homepage (also support flat GitHub web-upload fallback without public/ + HEAD probes)
      const findFrontendFile = (name) => {
        const p1 = path.join(publicDir, name);
        if (fs.existsSync(p1)) return p1;
        const p2 = path.join(__dirname, name);
        if (fs.existsSync(p2)) return p2;
        return null;
      };
      if ((method === "GET" || method === "HEAD") && (pathname === "/" || pathname === "/index.html")) {
        const htmlPath = findFrontendFile("index.html");
        if (!htmlPath) { sendJson(res, 404, { error: "index.html not found" }); return; }
        let html = fs.readFileSync(htmlPath, "utf8");
        if (!/<meta\s+name=["']sc-node-server["']/i.test(html)) {
          html = html.replace(/<head>/i, '<head>\n  <meta name="sc-node-server" content="1">');
        }
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "SAMEORIGIN"
        });
        res.end(method === "HEAD" ? undefined : html);
        return;
      }

      if ((method === "GET" || method === "HEAD") && pathname === "/favicon.ico") {
        res.writeHead(204, { "Cache-Control": "public, max-age=86400" });
        res.end();
        return;
      }

      if ((method === "GET" || method === "HEAD") && (pathname === "/i18n.js" || pathname === "/static-api.js")) {
        const jsName = pathname.slice(1);
        const jsPath = findFrontendFile(jsName);
        const js = jsPath ? fs.readFileSync(jsPath) : Buffer.from(`/* ${jsName} bundled */\n`, "utf8");
        res.writeHead(200, {
          ...CORS_HEADERS,
          "Content-Type": "application/javascript; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        });
        res.end(method === "HEAD" ? undefined : js);
        return;
      }

      if (method === "GET" && pathname === "/api/sync/cloud") {
        sendJson(res, 200, { enabled: Boolean(cloudSyncUrl), rev: serverRev });
        return;
      }

      if (method === "POST" && pathname === "/api/sync/cloud") {
        const b = await readJsonBody(req);
        const nextUrl = normalizeCloudUrl(b.url || "");
        if (!nextUrl) {
          cloudSyncUrl = "";
          clearInterval(cloudPollTimer);
          db.prepare("DELETE FROM meta WHERE k = 'cloud_sync_url'").run();
          sendJson(res, 200, { ok: true, enabled: false });
          return;
        }
        const testRes = await fetch(`${nextUrl}/sc_server_v1/rev.json`, { cache: "no-store", signal: AbortSignal.timeout(6000) }).catch(() => null);
        if (!testRes || !testRes.ok) {
          sendJson(res, 400, { error: "Could not reach cloud sync database URL" });
          return;
        }
        cloudSyncUrl = nextUrl;
        cloudLastRev = 0;
        db.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('cloud_sync_url', ?)").run(nextUrl);
        clearInterval(cloudPollTimer);
        cloudPollTimer = setInterval(() => { cloudPullOnce(true).catch(() => {}); }, 5000);
        const pulled = await cloudPullOnce(true);
        if (!pulled) await cloudPushNow();
        sendJson(res, 200, { ok: true, enabled: true, rev: serverRev });
        return;
      }

      if ((method === "GET" || method === "HEAD") && pathname === "/api/health") {
        const port = Number(process.env.PORT || 3000);
        const lanUrls = [];
        try {
          const ifaces = os.networkInterfaces();
          for (const entries of Object.values(ifaces)) {
            for (const info of entries || []) {
              if (info && info.family === "IPv4" && !info.internal && info.address) {
                lanUrls.push(`http://${info.address}:${port}`);
              }
            }
          }
        } catch {}
        if (method === "HEAD") {
          res.writeHead(200, { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" });
          res.end();
          return;
        }
        sendJson(res, 200, { ok: true, mode: "node-sqlite", rev: serverRev, cloudSync: Boolean(cloudSyncUrl), lanUrls, ts: Date.now() });
        return;
      }

      // 2. Uploaded image static serving (strict filename check)
      if (method === "GET" && pathname.startsWith("/uploads/")) {
        const file = pathname.slice("/uploads/".length);
        if (!/^[a-f0-9-]{8,64}\.(jpg|jpeg|png|webp)$/.test(file)) {
          sendJson(res, 404, { error: "Not found" });
          return;
        }
        const full = path.join(uploadsDir, file);
        if (!fs.existsSync(full)) {
          sendJson(res, 404, { error: "Not found" });
          return;
        }
        const ext = path.extname(file).slice(1);
        const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
        res.writeHead(200, {
          ...CORS_HEADERS,
          "Content-Type": mime,
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff"
        });
        fs.createReadStream(full).pipe(res);
        return;
      }

      // 3. Real scannable QR SVG generator
      if (method === "GET" && pathname.startsWith("/api/qr/")) {
        const vid = decodeURIComponent(pathname.slice("/api/qr/".length)).replace(/[^A-Za-z0-9_-]/g, "");
        if (!vid) {
          sendJson(res, 400, { error: "Invalid vendor ID" });
          return;
        }
        const proto = String(req.headers["x-forwarded-proto"] || "http").split(",")[0].trim();
        const origin = `${proto}://${req.headers.host || "localhost"}`;
        const rawBase = String(urlObj.searchParams.get("base") || "").trim();
        const safeBase = /^https?:\/\/[^<>"'\s]+$/i.test(rawBase) ? rawBase.replace(/\/+$/, "") : origin;
        const sep = (safeBase.endsWith("/") || safeBase.includes("?")) ? "" : "/";
        const targetUrl = `${safeBase}${sep}#discover?vendor=${encodeURIComponent(vid)}&src=qr`;
        let svg;
        try {
          svg = generateQrSvg(targetUrl);
        } catch {
          svg = generateQrSvg(`${origin}/#discover?vendor=${encodeURIComponent(vid)}&src=qr`);
        }
        res.writeHead(200, {
          ...CORS_HEADERS,
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff"
        });
        res.end(svg);
        return;
      }

      if (method === "GET" && pathname === "/api/qr-url") {
        const target = String(urlObj.searchParams.get("u") || "").trim();
        if (!/^https?:\/\/[^<>"'\s]{4,125}$/i.test(target)) {
          sendJson(res, 400, { error: "Invalid URL" });
          return;
        }
        const svg = generateQrSvg(target);
        res.writeHead(200, {
          ...CORS_HEADERS,
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff"
        });
        res.end(svg);
        return;
      }

      // 4. Server-Sent Events (SSE) for real-time cross-browser updates
      if (method === "GET" && pathname === "/api/events") {
        res.writeHead(200, {
          ...CORS_HEADERS,
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache",
          Connection: "keep-alive"
        });
        res.write(`retry: 2000\nevent: connected\ndata: ${JSON.stringify({ ok: true, rev: serverRev })}\n\n`);
        sseClients.add(res);
        const keepAlive = setInterval(() => {
          try { res.write(": ping\n\n"); } catch { clearInterval(keepAlive); }
        }, 25000);
        req.on("close", () => {
          clearInterval(keepAlive);
          sseClients.delete(res);
        });
        return;
      }

      // 5. Bootstrap snapshot
      if (method === "GET" && pathname === "/api/bootstrap") {
        const reqRole = urlObj.searchParams.get("role") || (sessions.customer ? "customer" : sessions.vendor ? "vendor" : sessions.municipality ? "municipality" : "customer");
        sendJson(res, 200, buildBootstrap(sessions, reqRole));
        return;
      }

      // 5b. Multi-Stage Address & Google Maps Link / Plus Code Geocode Endpoint
      if (method === "GET" && pathname === "/api/geocode") {
        const q = String(urlObj.searchParams.get("q") || "").trim();
        const biasLat = urlObj.searchParams.get("lat");
        const biasLng = urlObj.searchParams.get("lng");
        const lang = ["en", "hi", "kn", "te", "ta", "ml"].includes(urlObj.searchParams.get("lang")) ? urlObj.searchParams.get("lang") : "en";
        sendJson(res, 200, await resolveGeocode(q, { biasLat, biasLng, lang }));
        return;
      }

      // 5c. Help Assistant Endpoint
      if (method === "POST" && pathname === "/api/assistant") {
        const b = await readJsonBody(req);
        const result = await runAssistant({
          db,
          sessions,
          role: String(b.role || "customer"),
          view: String(b.view || "home"),
          subView: String(b.subView || ""),
          query: String(b.query || ""),
          lang: String(b.lang || "en"),
          userArea: String(b.userArea || ""),
          history: Array.isArray(b.history) ? b.history.slice(-8) : []
        });
        sendJson(res, 200, result);
        return;
      }

      // 5d. Live Multi-Language Translation Endpoint (persisted in SQLite translations_cache)
      if (method === "POST" && pathname === "/api/translate") {
        const b = await readJsonBody(req);
        const VALID_LANGS = new Set(["en", "hi", "kn", "te", "ta", "ml"]);
        const targetLang = VALID_LANGS.has(String(b.targetLang || "")) ? String(b.targetLang) : "en";
        const rawTexts = Array.isArray(b.texts) ? b.texts : [];
        const unique = [...new Set(rawTexts.map((x) => String(x || "").trim()).filter((s) => s && s.length <= 500 && !/^[\d\s.,:#₹-]+$/.test(s)))].slice(0, 60);
        const translations = {};
        const getCache = db.prepare("SELECT translated_text FROM translations_cache WHERE source_text = ? AND target_lang = ?");
        const putCache = db.prepare("INSERT OR REPLACE INTO translations_cache (source_text, target_lang, translated_text, updated_at) VALUES (?, ?, ?, ?)");

        const isUsableTranslation = (orig, val) => {
          const v = String(val || "").trim();
          if (!v || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(v)) return false;
          if (v === String(orig || "").trim() && (targetLang === "en" ? /[^\x00-\x7F]/.test(orig) : /[A-Za-z]/.test(orig))) return false;
          return true;
        };
        const detectSrc = (t) => (/[\u0900-\u097F]/.test(t) ? "hi" : /[\u0C80-\u0CFF]/.test(t) ? "kn" : /[\u0C00-\u0C7F]/.test(t) ? "te" : /[\u0B80-\u0BFF]/.test(t) ? "ta" : /[\u0D00-\u0D7F]/.test(t) ? "ml" : "en");

        const missing = [];
        for (const s of unique) {
          const hit = getCache.get(s, targetLang);
          if (hit && isUsableTranslation(s, hit.translated_text)) translations[s] = hit.translated_text;
          else missing.push(s);
        }

        const translateOne = async (text) => {
          try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
            const trRes = await fetch(url, { signal: AbortSignal.timeout(3500) });
            if (trRes.ok) {
              const json = await trRes.json();
              if (Array.isArray(json) && Array.isArray(json[0])) {
                const joined = json[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || "") : "")).join("").trim();
                if (isUsableTranslation(text, joined)) return joined;
              }
            }
          } catch {}
          const src = detectSrc(text);
          if (src !== targetLang) {
            try {
              const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(targetLang)}`;
              const mmRes = await fetch(mmUrl, { signal: AbortSignal.timeout(4000) });
              if (mmRes.ok) {
                const mm = await mmRes.json();
                const out = mm && Number(mm.responseStatus || 200) < 400 && mm.responseData ? String(mm.responseData.translatedText || "").trim() : "";
                if (isUsableTranslation(text, out)) return out;
              }
            } catch {}
          }
          return text;
        };

        for (let i = 0; i < missing.length; i += 6) {
          const chunk = missing.slice(i, i + 6);
          const results = await Promise.all(chunk.map(translateOne));
          const now = Date.now();
          chunk.forEach((orig, idx) => {
            const out = results[idx] || orig;
            translations[orig] = out;
            if (isUsableTranslation(orig, out) && out !== orig) putCache.run(orig, targetLang, out, now);
          });
        }

        sendJson(res, 200, { targetLang, translations });
        return;
      }

      // 6. Image Upload (base64 dataURL -> file on disk)
      if (method === "POST" && pathname === "/api/upload") {
        const body = await readJsonBody(req, 5 * 1024 * 1024);
        const m = String(body.dataUrl || "").match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!m) {
          sendJson(res, 400, { error: "Invalid image format (JPEG, PNG, or WebP required)" });
          return;
        }
        const ext = m[1] === "jpeg" ? "jpg" : m[1];
        const buf = Buffer.from(m[2], "base64");
        if (buf.length > 3 * 1024 * 1024) {
          sendJson(res, 413, { error: "Image must be under 3 MB" });
          return;
        }
        const filename = `${crypto.randomUUID()}.${ext}`;
        fs.writeFileSync(path.join(uploadsDir, filename), buf);
        sendJson(res, 201, { url: `/uploads/${filename}` });
        return;
      }

      // 6b. Real Incoming Swiggy / Zomato / POS Aggregator Order Webhook (HMAC-SHA256 or Bearer Secret verified)
      if (method === "POST" && /^\/api\/webhooks\/partner\/(swiggy|zomato)\/[A-Za-z0-9_-]+$/.test(pathname)) {
        const parts = pathname.split("/");
        const app = parts[4];
        const targetVid = decodeURIComponent(parts[5]).toUpperCase();
        const vend = db.prepare("SELECT id, cat, fssai FROM vendors WHERE id = ?").get(targetVid);
        if (!vend) {
          sendJson(res, 404, { error: "Vendor not found" });
          return;
        }
        const integ = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? AND app = ?").get(targetVid, app);
        if (!integ) {
          sendJson(res, 404, { error: `${app.toUpperCase()} partner integration not linked for this vendor` });
          return;
        }

        const rawBody = await readRawBody(req);
        const secret = integ.webhook_secret || process.env.DELIVERY_WEBHOOK_SECRET || "";
        const sigHdr = req.headers["x-hub-signature-256"] || req.headers["x-signature-256"] || req.headers["x-streetconnect-signature"] || "";
        const bearerHdr = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
        const rawSecHdr = String(req.headers["x-webhook-secret"] || bearerHdr || "").trim();

        let authed = verifyWebhookSignature(secret, rawBody, sigHdr);
        if (!authed && secret && rawSecHdr) {
          const a = Buffer.from(secret, "utf8");
          const b = Buffer.from(rawSecHdr, "utf8");
          authed = a.length === b.length && crypto.timingSafeEqual(a, b);
        }
        if (!authed) {
          sendJson(res, 401, { error: "Invalid or missing webhook signature" });
          return;
        }

        let payload = {};
        try {
          payload = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          sendJson(res, 400, { error: "Invalid JSON webhook payload" });
          return;
        }

        const parsed = parsePartnerWebhookPayload(app, payload);
        if (parsed.externalOrderId) {
          const existing = db.prepare("SELECT id, status FROM partner_orders WHERE vendor_id = ? AND app = ? AND external_order_id = ?")
            .get(targetVid, app, parsed.externalOrderId);
          if (existing) {
            sendJson(res, 200, { ok: true, id: existing.id, status: existing.status, duplicate: true });
            return;
          }
        }

        const prefix = app === "zomato" ? "ZMT" : "SWG";
        const oid = `${prefix}-${Date.now().toString().slice(-5)}${crypto.randomInt(10, 99)}`;
        const now = Date.now();
        db.prepare(`
          INSERT INTO partner_orders (
            id, external_order_id, vendor_id, app, customer_name, customer_phone,
            delivery_address, delivery_lat, delivery_lng, items_json, total, prep_mins,
            notes, rider_name, rider_phone, status, decline_reason, sync_state, sync_note, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'incoming', '', 'webhook_verified', 'Received via HTTPS webhook', ?, ?)
        `).run(
          oid, parsed.externalOrderId || oid, targetVid, app, parsed.customerName, parsed.customerPhone,
          parsed.deliveryAddress, parsed.deliveryLat, parsed.deliveryLng, JSON.stringify(parsed.items),
          parsed.total, parsed.prepMins || integ.prep_mins || 15, parsed.notes, parsed.riderName, parsed.riderPhone,
          now, now
        );

        broadcast("update", { kind: "partner_order", vendorId: targetVid, app, id: oid });
        sendJson(res, 201, { ok: true, id: oid, externalOrderId: parsed.externalOrderId || oid, status: "incoming" });
        return;
      }

      const normalizeMobile = (raw) => {
        let s = String(raw || "").replace(/[\s\-()]/g, "");
        if (s.startsWith("+91")) s = s.slice(3);
        else if (s.startsWith("91") && s.length === 12) s = s.slice(2);
        else if (s.startsWith("0") && s.length === 11) s = s.slice(1);
        return s;
      };

      // 7. Authentication Routes
      if (method === "POST" && pathname === "/api/auth/customer/register") {
        const b = await readJsonBody(req);
        const name = String(b.name || "").trim();
        const mobile = normalizeMobile(b.mobile);
        const address = String(b.address || "").trim();
        const municipality = normMuni(b.municipality) || DEFAULT_MUNI;
        const pin = String(b.pin || "").trim();
        if (name.length < 2 || !/^[6-9]\d{9}$/.test(mobile) || !/^\d{4}$/.test(pin)) {
          sendJson(res, 400, { error: "Valid name, 10-digit mobile number, and 4-digit PIN are required" });
          return;
        }
        if (db.prepare("SELECT id FROM customers WHERE mobile = ?").get(mobile)) {
          sendJson(res, 409, { error: "Mobile number is already registered. Please log in." });
          return;
        }
        let nextRow = db.prepare("SELECT v FROM meta WHERE k = 'next_customer_num'").get();
        let num = Number(nextRow?.v || 0);
        if (!num) {
          const allIds = db.prepare("SELECT id FROM customers").all().map((r) => Number(String(r.id).replace(/\D/g, "")) || 5000);
          num = Math.max(5001, ...allIds) + 1;
        }
        const id = "C" + num;
        db.prepare("INSERT INTO meta (k, v) VALUES ('next_customer_num', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").run(String(num + 1));
        const { salt, hash } = hashPin(pin);
        db.prepare("INSERT INTO customers (id, name, mobile, address, municipality, pin_hash, pin_salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
          id, name, mobile, address, municipality, hash, salt, Date.now()
        );
        if (cookies[ROLE_COOKIE.customer]) destroySession(cookies[ROLE_COOKIE.customer]);
        const { rawToken } = createSession("customer", id, name, municipality);
        broadcast("update", { kind: "customer_registered" });
        sendJson(res, 201, { id, name, municipality, token: rawToken }, { "Set-Cookie": setSessionCookie("customer", rawToken) });
        return;
      }

      if (method === "POST" && pathname === "/api/auth/customer/login") {
        const b = await readJsonBody(req);
        const mobile = normalizeMobile(b.mobile);
        const pin = String(b.pin || "").trim();
        const rlKey = `cust:${clientIp}:${mobile}`;
        const waitSec = checkRateLimit(rlKey);
        if (waitSec > 0) {
          sendJson(res, 429, { error: `Too many login attempts. Try again in ${waitSec}s.` });
          return;
        }
        if (!/^[6-9]\d{9}$/.test(mobile) || !/^\d{4}$/.test(pin)) {
          sendJson(res, 400, { error: "Enter a valid 10-digit mobile number and 4-digit PIN" });
          return;
        }
        const u = db.prepare("SELECT * FROM customers WHERE mobile = ?").get(mobile);
        if (!u || !verifyPin(pin, u.pin_salt, u.pin_hash)) {
          recordLoginFailure(rlKey);
          sendJson(res, 401, { error: "Wrong mobile number or PIN" });
          return;
        }
        clearLoginFailure(rlKey);
        if (cookies[ROLE_COOKIE.customer]) destroySession(cookies[ROLE_COOKIE.customer]);
        const { rawToken } = createSession("customer", u.id, u.name, u.municipality || DEFAULT_MUNI);
        sendJson(res, 200, { id: u.id, name: u.name, municipality: u.municipality || DEFAULT_MUNI, token: rawToken }, { "Set-Cookie": setSessionCookie("customer", rawToken) });
        return;
      }

      if (method === "POST" && pathname === "/api/auth/vendor/register") {
        const b = await readJsonBody(req);
        const owner = String(b.owner || "").trim();
        const name = String(b.name || "").trim();
        const cat = CATS.has(b.cat) ? b.cat : "Other";
        const area = String(b.area || "").trim();
        const city = String(b.city || "").trim();
        const zip = String(b.zip || "").trim();
        const municipality = normMuni(b.municipality) || DEFAULT_MUNI;
        const email = String(b.email || "").trim();
        const mobile = normalizeMobile(b.mobile);
        const pin = String(b.pin || "").trim();
        if (
          owner.length < 2 || name.length < 2 || !area || !city ||
          !/^\d{6}$/.test(zip) || !/^[6-9]\d{9}$/.test(mobile) || !/^\d{4}$/.test(pin) ||
          (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        ) {
          sendJson(res, 400, { error: "All required registration fields must be valid" });
          return;
        }
        if (db.prepare("SELECT id FROM vendors WHERE mobile = ?").get(mobile)) {
          sendJson(res, 409, { error: "Mobile number is already registered. Please log in." });
          return;
        }
        const nextRow = db.prepare("SELECT v FROM meta WHERE k = 'next_vendor_num'").get();
        const maxVendNum = db.prepare("SELECT id FROM vendors").all().reduce((mx, r) => Math.max(mx, Number(String(r.id).replace(/\D/g, "")) || 1005), 1005);
        const num = Math.max(Number(nextRow?.v || 1006), maxVendNum + 1);
        const id = "V" + num;
        db.prepare("INSERT INTO meta (k, v) VALUES ('next_vendor_num', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").run(String(num + 1));

        const { salt, hash } = hashPin(pin);
        const today = isoD(0);
        db.prepare(`
          INSERT INTO vendors (id, name, owner, cat, area, city, zip, municipality, email, mobile, pin_hash, pin_salt, lat, lng, mp, open, st, rd, ad, photo)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'approved', ?, ?, ?)
        `).run(
          id, name, owner, cat, area, city, zip, municipality, email, mobile, hash, salt,
          String(b.lat || ""), String(b.lng || ""), String(b.mp || "").trim(), today, today, String(b.photo || "")
        );
        if (cookies[ROLE_COOKIE.vendor]) destroySession(cookies[ROLE_COOKIE.vendor]);
        const { rawToken } = createSession("vendor", id, name, municipality);
        broadcast("update", { kind: "vendor_registered" });
        sendJson(res, 201, { id, name, mobile, municipality, token: rawToken }, { "Set-Cookie": setSessionCookie("vendor", rawToken) });
        return;
      }

      if (method === "POST" && pathname === "/api/auth/vendor/login") {
        const b = await readJsonBody(req);
        const rawIdent = String(b.id || "").trim();
        const pin = String(b.pin || "").trim();
        const isVid = /^v\d+$/i.test(rawIdent);
        const ident = isVid ? rawIdent.toUpperCase() : normalizeMobile(rawIdent);
        const rlKey = `vend:${clientIp}:${ident}`;
        const waitSec = checkRateLimit(rlKey);
        if (waitSec > 0) {
          sendJson(res, 429, { error: `Too many login attempts. Try again in ${waitSec}s.` });
          return;
        }
        if ((!isVid && !/^[6-9]\d{9}$/.test(ident)) || !/^\d{4}$/.test(pin)) {
          sendJson(res, 400, { error: "Enter a valid Vendor ID or mobile number and 4-digit PIN" });
          return;
        }
        const v = isVid
          ? db.prepare("SELECT * FROM vendors WHERE id = ?").get(ident)
          : db.prepare("SELECT * FROM vendors WHERE mobile = ? ORDER BY id DESC LIMIT 1").get(ident);
        if (!v || !verifyPin(pin, v.pin_salt, v.pin_hash)) {
          recordLoginFailure(rlKey);
          sendJson(res, 401, { error: "Wrong Vendor ID / mobile or PIN" });
          return;
        }
        clearLoginFailure(rlKey);
        if (cookies[ROLE_COOKIE.vendor]) destroySession(cookies[ROLE_COOKIE.vendor]);
        const { rawToken } = createSession("vendor", v.id, v.name, v.municipality || DEFAULT_MUNI);
        sendJson(res, 200, { id: v.id, name: v.name, municipality: v.municipality || DEFAULT_MUNI, token: rawToken }, { "Set-Cookie": setSessionCookie("vendor", rawToken) });
        return;
      }

      if (method === "POST" && pathname === "/api/auth/department/login") {
        const b = await readJsonBody(req);
        const id = String(b.id || "").trim().toUpperCase();
        const pin = String(b.pin || "");
        const municipality = normMuni(b.municipality) || DEFAULT_MUNI;
        const rlKey = `dept:${clientIp}`;
        const waitSec = checkRateLimit(rlKey);
        if (waitSec > 0) {
          sendJson(res, 429, { error: `Too many login attempts. Try again in ${waitSec}s.` });
          return;
        }
        const staff = db.prepare("SELECT * FROM department_staff WHERE id = ?").get(id);
        if (!staff || !verifyPin(pin, staff.pin_salt, staff.pin_hash)) {
          recordLoginFailure(rlKey);
          sendJson(res, 401, { error: "Wrong Department ID or password" });
          return;
        }
        clearLoginFailure(rlKey);
        if (cookies[ROLE_COOKIE.municipality]) destroySession(cookies[ROLE_COOKIE.municipality]);
        const { rawToken } = createSession("municipality", staff.id, staff.name, municipality);
        sendJson(res, 200, { id: staff.id, name: staff.name, municipality, token: rawToken }, { "Set-Cookie": setSessionCookie("municipality", rawToken) });
        return;
      }

      if (method === "POST" && pathname === "/api/auth/logout") {
        const b = await readJsonBody(req);
        const r = b && b.role && ROLE_COOKIE[b.role] ? b.role : null;
        if (r) {
          if (cookies[ROLE_COOKIE[r]]) destroySession(cookies[ROLE_COOKIE[r]]);
          if (hdrTokens[r]) destroySession(hdrTokens[r]);
          const setHeaders = [clearSessionCookie(r)];
          if (cookies.sc_sid) {
            if (!legacySession || legacySession.role === r) {
              destroySession(cookies.sc_sid);
              setHeaders.push("sc_sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
            }
          }
          sendJson(res, 200, { ok: true }, { "Set-Cookie": setHeaders });
        } else {
          const cleared = [];
          for (const k of Object.keys(ROLE_COOKIE)) {
            if (cookies[ROLE_COOKIE[k]]) destroySession(cookies[ROLE_COOKIE[k]]);
            if (hdrTokens[k]) destroySession(hdrTokens[k]);
            cleared.push(clearSessionCookie(k));
          }
          if (cookies.sc_sid) destroySession(cookies.sc_sid);
          cleared.push("sc_sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
          sendJson(res, 200, { ok: true }, { "Set-Cookie": cleared });
        }
        return;
      }

      // 8. Public / Customer Actions
      if (method === "POST" && pathname === "/api/analytics/event") {
        const b = await readJsonBody(req);
        const vid = String(b.vendorId || "");
        const evType = b.eventType === "qr" ? "qr" : "view";
        const source = ["search", "qr", "app", "share"].includes(b.source) ? b.source : "search";
        if (db.prepare("SELECT id FROM vendors WHERE id = ?").get(vid)) {
          db.prepare("INSERT INTO analytics_events (vendor_id, event_type, source, created_at) VALUES (?, ?, ?, ?)").run(
            vid, evType, source, Date.now()
          );
          broadcast("update", { kind: "analytics", vendorId: vid });
        }
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === "POST" && pathname === "/api/site-feedback") {
        const b = await readJsonBody(req);
        const comment = String(b.comment || "").trim().slice(0, 300);
        const rating = Math.max(1, Math.min(5, Number(b.rating) || 5));
        const name = String(b.name || "").trim().slice(0, 40);
        if (!comment) {
          sendJson(res, 400, { error: "Review text is required" });
          return;
        }
        db.prepare("INSERT INTO site_feedback (name, rating, comment, created_at) VALUES (?, ?, ?, ?)").run(
          name, rating, comment, Date.now()
        );
        broadcast("update", { kind: "site_feedback" });
        sendJson(res, 201, { ok: true });
        return;
      }

      if (method === "POST" && pathname === "/api/reviews") {
        const b = await readJsonBody(req);
        const vid = String(b.vendorId || "");
        const author = String(b.author || "").trim().slice(0, 60);
        const rating = Math.max(1, Math.min(5, Number(b.rating) || 5));
        const comment = String(b.comment || "").trim().slice(0, 400);
        if (!vid || !author || !comment || !db.prepare("SELECT id FROM vendors WHERE id = ? AND st = 'approved'").get(vid)) {
          sendJson(res, 400, { error: "Valid vendor, name, and review are required" });
          return;
        }
        db.prepare("INSERT INTO reviews (vendor_id, author, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)").run(
          vid, author, rating, comment, Date.now()
        );
        broadcast("update", { kind: "review", vendorId: vid });
        sendJson(res, 201, { ok: true });
        return;
      }

      if (method === "PATCH" && pathname === "/api/customer/address") {
        const custSession = sessions.customer;
        if (!custSession) {
          sendJson(res, 401, { error: "Customer login required" });
          return;
        }
        const b = await readJsonBody(req);
        const addr = String(b.address || "").trim().slice(0, 300);
        db.prepare("UPDATE customers SET address = ? WHERE id = ?").run(addr, custSession.uid);
        broadcast("update", { kind: "customer_address" });
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === "POST" && pathname === "/api/complaints") {
        const b = await readJsonBody(req);
        const isVendor = Boolean(sessions.vendor) && b.by !== "c";
        const custSession = sessions.customer;
        const cat = String(b.cat || "").trim();
        const topic = String(b.topic || cat).trim();
        const area = String(b.area || "").trim();
        const urgency = ["Low", "Medium", "High"].includes(b.urgency) ? b.urgency : "Medium";
        const desc = String(b.description || "").trim();
        const cn = isVendor ? "" : String(b.customerName || (custSession ? custSession.name : "Citizen")).trim();
        if (!cat || !area || !desc) {
          sendJson(res, 400, { error: "Category, location, and description are required" });
          return;
        }
        let muni = normMuni(b.municipality);
        if (isVendor) {
          const vRow = db.prepare("SELECT municipality FROM vendors WHERE id = ?").get(sessions.vendor.uid);
          if (vRow?.municipality) muni = normMuni(vRow.municipality);
        } else if (!muni && custSession) {
          const cRow = db.prepare("SELECT municipality FROM customers WHERE id = ?").get(custSession.uid);
          if (cRow?.municipality) muni = normMuni(cRow.municipality);
        }
        muni = muni || DEFAULT_MUNI;
        const maxCompNum = db.prepare("SELECT id FROM complaints").all().reduce((mx, r) => Math.max(mx, Number(String(r.id).replace(/\D/g, "")) || 2000), 2000);
        const id = "T" + (maxCompNum + 1);
        db.prepare(`
          INSERT INTO complaints (id, vendor_id, customer_id, customer_name, cat, topic, area, municipality, urgency, description, photo, status, log_json, pg_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, '[]', ?)
        `).run(
          id,
          isVendor ? sessions.vendor.uid : "",
          !isVendor && custSession ? custSession.uid : "",
          cn, cat, topic, area, muni, urgency, desc, String(b.photo || ""),
          JSON.stringify([[0, isoD(0)]]), Date.now()
        );
        broadcast("update", { kind: "complaint", id });
        sendJson(res, 201, { id });
        return;
      }

      // 8b. Vendor Authenticated Actions
      if (pathname.startsWith("/api/vendor/") || (method === "POST" && (pathname === "/api/loans" || pathname === "/api/licences"))) {
        const vendSession = sessions.vendor;
        if (!vendSession) {
          sendJson(res, 401, { error: "Vendor login required" });
          return;
        }
        const vid = vendSession.uid;
        const vendor = db.prepare("SELECT * FROM vendors WHERE id = ?").get(vid);
        if (!vendor) {
          sendJson(res, 404, { error: "Vendor not found" });
          return;
        }

        if (method === "PATCH" && pathname === "/api/vendor/details") {
          const b = await readJsonBody(req);
          const name = String(b.name || vendor.name).trim();
          const cat = CATS.has(b.cat) ? b.cat : vendor.cat;
          const area = String(b.area || vendor.area).trim();
          const city = String(b.city || vendor.city).trim();
          const zip = String(b.zip || vendor.zip).trim();
          const municipality = normMuni(b.municipality) || vendor.municipality || DEFAULT_MUNI;
          const mp = String(b.mp ?? vendor.mp).trim();
          const lat = String(b.lat ?? vendor.lat).trim();
          const lng = String(b.lng ?? vendor.lng).trim();
          if (!name || !area || !city || !/^\d{6}$/.test(zip)) {
            sendJson(res, 400, { error: "Valid stall name, area, city, and 6-digit postal code required" });
            return;
          }
          db.prepare("UPDATE vendors SET name = ?, cat = ?, area = ?, city = ?, zip = ?, municipality = ?, mp = ?, lat = ?, lng = ? WHERE id = ?").run(
            name, cat, area, city, zip, municipality, mp, lat, lng, vid
          );
          broadcast("update", { kind: "vendor_details", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "PATCH" && pathname === "/api/vendor/profile") {
          const b = await readJsonBody(req);
          if ("open" in b) {
            if (vendor.st !== "approved") {
              sendJson(res, 403, { error: "Only approved stalls can be opened" });
              return;
            }
            db.prepare("UPDATE vendors SET open = ? WHERE id = ?").run(b.open ? 1 : 0, vid);
          }
          if ("about" in b) db.prepare("UPDATE vendors SET about = ? WHERE id = ?").run(String(b.about || "").trim(), vid);
          if ("promo" in b) db.prepare("UPDATE vendors SET promo = ? WHERE id = ?").run(String(b.promo || "").trim().slice(0, 120), vid);
          if ("photo" in b) db.prepare("UPDATE vendors SET photo = ? WHERE id = ?").run(String(b.photo || ""), vid);
          if ("gal" in b && Array.isArray(b.gal)) db.prepare("UPDATE vendors SET gal_json = ? WHERE id = ?").run(JSON.stringify(b.gal.slice(-6)), vid);
          if ("fssai" in b) {
            const f = String(b.fssai || "").trim();
            if (f && !/^\d{14}$/.test(f)) {
              sendJson(res, 400, { error: "FSSAI must be 14 digits" });
              return;
            }
            db.prepare("UPDATE vendors SET fssai = ? WHERE id = ?").run(f, vid);
          }
          broadcast("update", { kind: "vendor_profile", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && pathname === "/api/vendor/products") {
          const b = await readJsonBody(req);
          const name = String(b.name || "").trim();
          const price = Number(b.price);
          if (!name || !Number.isFinite(price) || price <= 0) {
            sendJson(res, 400, { error: "Valid product name and positive price required" });
            return;
          }
          const icon = EM[vendor.cat] || "🛍️";
          db.prepare("INSERT INTO products (vendor_id, name, price, description, veg, icon, photo, sold_out) VALUES (?, ?, ?, ?, ?, ?, ?, 0)").run(
            vid, name, Math.round(price), String(b.description || "").trim(), b.veg === 0 ? 0 : 1, icon, String(b.photo || "")
          );
          broadcast("update", { kind: "products", vendorId: vid });
          sendJson(res, 201, { ok: true });
          return;
        }

        if (method === "PATCH" && /^\/api\/vendor\/products\/\d+$/.test(pathname)) {
          const pid = Number(pathname.split("/").pop());
          const b = await readJsonBody(req);
          db.prepare("UPDATE products SET sold_out = ? WHERE id = ? AND vendor_id = ?").run(b.soldOut ? 1 : 0, pid, vid);
          broadcast("update", { kind: "products", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "DELETE" && /^\/api\/vendor\/products\/\d+$/.test(pathname)) {
          const pid = Number(pathname.split("/").pop());
          db.prepare("DELETE FROM products WHERE id = ? AND vendor_id = ?").run(pid, vid);
          broadcast("update", { kind: "products", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/vendor\/reviews\/\d+\/reply$/.test(pathname)) {
          const rid = Number(pathname.split("/")[4]);
          const b = await readJsonBody(req);
          const reply = String(b.reply || "").trim();
          if (!reply) { sendJson(res, 400, { error: "Reply text required" }); return; }
          db.prepare("UPDATE reviews SET reply = ? WHERE id = ? AND vendor_id = ?").run(reply, rid, vid);
          broadcast("update", { kind: "review_reply", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        // Vendor Swiggy & Zomato Partner Integration + Live Order Actions
        if (method === "POST" && pathname === "/api/vendor/partner/connect") {
          const b = await readJsonBody(req);
          const app = String(b.app || "").trim().toLowerCase();
          if (!PARTNER_APPS.has(app)) {
            sendJson(res, 400, { error: "Select Swiggy or Zomato" });
            return;
          }
          const outletId = String(b.outletId || "").trim().slice(0, 80);
          if (!outletId || outletId.length < 3) {
            sendJson(res, 400, { error: "Valid delivery app and Partner Restaurant / Outlet ID required" });
            return;
          }
          const apiProvider = API_PROVIDERS.includes(String(b.apiProvider || "")) ? String(b.apiProvider) : API_PROVIDERS[0];
          const urlRes = validateHttpsOrLocalUrl(b.apiBaseUrl || "");
          if (!urlRes.ok) { sendJson(res, 400, { error: urlRes.error }); return; }

          if (b.fssai !== undefined) {
            const fVal = String(b.fssai || "").trim();
            if (fVal && !/^\d{14}$/.test(fVal)) {
              sendJson(res, 400, { error: "FSSAI registration must be 14 digits" });
              return;
            }
            if (fVal) db.prepare("UPDATE vendors SET fssai = ? WHERE id = ?").run(fVal, vid);
          }
          const freshVendor = db.prepare("SELECT cat, fssai FROM vendors WHERE id = ?").get(vid);
          if (freshVendor.cat === "Food" && !/^\d{14}$/.test(freshVendor.fssai || "")) {
            sendJson(res, 400, { error: "Food stalls need a valid 14-digit FSSAI registration before linking Swiggy or Zomato" });
            return;
          }

          const existing = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? AND app = ?").get(vid, app);
          const apiKey = String(b.apiKey || "").trim() || (existing ? existing.api_key : "");
          const apiSecret = String(b.apiSecret || "").trim() || (existing ? existing.api_secret : "");
          const webhookSecret = (existing && existing.webhook_secret) || generateWebhookSecret();
          const prepMins = Math.max(5, Math.min(90, Math.round(Number(b.prepMins ?? existing?.prep_mins ?? 15) || 15)));
          const now = Date.now();

          db.prepare(`
            INSERT INTO partner_integrations (
              vendor_id, app, mode, outlet_id, api_provider, api_base_url, api_key, api_secret,
              webhook_secret, store_url, paused, auto_sync_menu, prep_mins, last_sync_at, last_sync_status, updated_at
            ) VALUES (?, ?, 'api', ?, ?, ?, ?, ?, ?, '', 0, 1, ?, ?, '', ?)
            ON CONFLICT(vendor_id, app) DO UPDATE SET
              mode = 'api',
              outlet_id = excluded.outlet_id,
              api_provider = excluded.api_provider,
              api_base_url = excluded.api_base_url,
              api_key = excluded.api_key,
              api_secret = excluded.api_secret,
              webhook_secret = excluded.webhook_secret,
              prep_mins = excluded.prep_mins,
              updated_at = excluded.updated_at
          `).run(vid, app, outletId, apiProvider, urlRes.url, apiKey, apiSecret, webhookSecret, prepMins, now, now);

          const saved = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? AND app = ?").get(vid, app);
          const probe = urlRes.url ? await callPartnerApi(saved, "/ping", { event: "partner_ping" }) : { attempted: false };
          broadcast("update", { kind: "partner_config", vendorId: vid, app });
          sendJson(res, 200, { ok: true, webhookSecret, probe });
          return;
        }

        if (method === "POST" && /^\/api\/vendor\/partner\/(swiggy|zomato)\/test-connection$/.test(pathname)) {
          const app = pathname.split("/")[4];
          const integ = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? AND app = ?").get(vid, app);
          if (!integ) { sendJson(res, 404, { error: "Not linked" }); return; }
          if (!integ.api_base_url) { sendJson(res, 400, { error: "Add Partner API Callback Base URL first" }); return; }
          const probe = await callPartnerApi(integ, "/ping", { event: "partner_ping" });
          sendJson(res, 200, probe);
          return;
        }

        if (method === "POST" && /^\/api\/vendor\/partner\/(swiggy|zomato)\/rotate-secret$/.test(pathname)) {
          const app = pathname.split("/")[4];
          const integ = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? AND app = ?").get(vid, app);
          if (!integ) { sendJson(res, 404, { error: "Not linked" }); return; }
          const nextSec = generateWebhookSecret();
          db.prepare("UPDATE partner_integrations SET webhook_secret = ?, updated_at = ? WHERE vendor_id = ? AND app = ?").run(nextSec, Date.now(), vid, app);
          broadcast("update", { kind: "partner_config", vendorId: vid, app });
          sendJson(res, 200, { ok: true, webhookSecret: nextSec });
          return;
        }

        if (method === "DELETE" && /^\/api\/vendor\/partner\/(swiggy|zomato)$/.test(pathname)) {
          const app = pathname.split("/")[4];
          db.prepare("DELETE FROM partner_integrations WHERE vendor_id = ? AND app = ?").run(vid, app);
          broadcast("update", { kind: "partner_disconnect", vendorId: vid, app });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/vendor\/partner\/orders\/[A-Za-z0-9_-]+\/action$/.test(pathname)) {
          const oid = decodeURIComponent(pathname.split("/")[5]);
          const ord = db.prepare("SELECT * FROM partner_orders WHERE id = ? AND vendor_id = ?").get(oid, vid);
          if (!ord) { sendJson(res, 404, { error: "Order not found" }); return; }

          const b = await readJsonBody(req);
          const action = String(b.action || "").trim().toLowerCase();
          const TRANSITIONS = {
            accept: { from: new Set(["incoming"]), next: "accepted" },
            decline: { from: new Set(["incoming"]), next: "declined" },
            ready: { from: new Set(["accepted"]), next: "ready" },
            dispatch: { from: new Set(["accepted", "ready"]), next: "dispatched" },
            delivered: { from: new Set(["accepted", "ready", "dispatched"]), next: "delivered" }
          };
          const spec = TRANSITIONS[action];
          if (!spec || !spec.from.has(ord.status)) {
            sendJson(res, 400, { error: "Invalid order status transition" });
            return;
          }

          const prepMins = action === "accept" && b.prepMins ? Math.max(5, Math.min(90, Math.round(Number(b.prepMins) || ord.prep_mins))) : ord.prep_mins;
          const declineReason = action === "decline" ? String(b.reason || "Item out of stock").trim().slice(0, 120) : ord.decline_reason;
          const now = Date.now();

          const integ = db.prepare("SELECT * FROM partner_integrations WHERE vendor_id = ? AND app = ?").get(vid, ord.app);
          let syncState = "saved_local";
          let syncNote = "Saved locally · Add Callback API URL to sync back";
          if (integ && integ.api_base_url) {
            const apiRes = await callPartnerApi(integ, `/orders/${action}`, {
              orderId: ord.id,
              externalOrderId: ord.external_order_id,
              status: spec.next,
              prepMins,
              reason: declineReason
            });
            syncState = apiRes.ok ? "synced_partner_api" : "partner_api_error";
            syncNote = apiRes.detail;
          }

          db.prepare(`
            UPDATE partner_orders
            SET status = ?, prep_mins = ?, decline_reason = ?, sync_state = ?, sync_note = ?, updated_at = ?
            WHERE id = ? AND vendor_id = ?
          `).run(spec.next, prepMins, declineReason, syncState, syncNote, now, oid, vid);

          broadcast("update", { kind: "partner_order_update", vendorId: vid, id: oid, status: spec.next });
          sendJson(res, 200, { ok: true, id: oid, status: spec.next, syncState, syncNote });
          return;
        }

        if (method === "POST" && pathname === "/api/vendor/partner/demo-order") {
          const b = await readJsonBody(req);
          const count = db.prepare("SELECT COUNT(*) AS c FROM partner_orders WHERE vendor_id = ?").get(vid).c;
          const app = ["swiggy", "zomato"].includes(String(b.app || "").toLowerCase())
            ? String(b.app).toLowerCase()
            : (count % 2 === 0 ? "swiggy" : "zomato");
          const prods = db.prepare("SELECT name, price FROM products WHERE vendor_id = ? AND sold_out = 0 ORDER BY id ASC LIMIT 2").all(vid);
          const items = prods.length
            ? prods.map((p, idx) => ({ name: p.name, qty: idx === 0 ? 2 : 1, price: p.price }))
            : [{ name: "Masala chai", qty: 2, price: 15 }, { name: "Bun maska", qty: 1, price: 25 }];
          const total = items.reduce((sum, it) => sum + it.qty * it.price, 0);
          const vendRow = db.prepare("SELECT area, city, lat, lng FROM vendors WHERE id = ?").get(vid);
          const prefix = app === "zomato" ? "ZMT" : "SWG";
          const oid = `${prefix}-${Date.now().toString().slice(-5)}${crypto.randomInt(10, 99)}`;
          const extId = `${prefix}-DEMO-${crypto.randomInt(10000, 99999)}`;
          const now = Date.now();
          const addr = [vendRow?.area || "Jayanagar", vendRow?.city || "Bengaluru"].filter(Boolean).join(", ");
          const custNames = ["Ananya R", "Rahul M", "Priya S", "Karthik S"];
          const notesPool = ["Less sugar in chai please", "Extra garlic chutney", ""];
          db.prepare(`
            INSERT INTO partner_orders (
              id, external_order_id, vendor_id, app, customer_name, customer_phone,
              delivery_address, delivery_lat, delivery_lng, items_json, total, prep_mins,
              notes, rider_name, rider_phone, status, decline_reason, sync_state, sync_note, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 15, ?, ?, ?, 'incoming', '', 'demo', 'Demo order', ?, ?)
          `).run(
            oid, extId, vid, app, custNames[count % custNames.length], "9880098800",
            addr, vendRow?.lat || "12.927900", vendRow?.lng || "77.582900", JSON.stringify(items), total,
            notesPool[count % notesPool.length], app === "zomato" ? "Suresh M" : "Kiran Kumar", "9845011223",
            now, now
          );
          broadcast("update", { kind: "partner_order", vendorId: vid, app, id: oid });
          sendJson(res, 201, { ok: true, id: oid, app });
          return;
        }

        if (method === "POST" && pathname === "/api/loans") {
          const b = await readJsonBody(req);
          const stage = String(b.stage || "").trim();
          const amount = Number(b.amount);
          const purpose = String(b.purpose || "").trim();
          if (!stage || !Number.isFinite(amount) || amount < 1000 || !purpose) {
            sendJson(res, 400, { error: "Valid stage, amount (>= 1000), and purpose required" });
            return;
          }
          const maxLoanNum = db.prepare("SELECT id FROM loans").all().reduce((mx, r) => Math.max(mx, Number(String(r.id).replace(/\D/g, "")) || 0), 0);
          const id = "LN-" + (maxLoanNum + 1);
          db.prepare("INSERT INTO loans (id, vendor_id, stage, amount, purpose, status, created_date) VALUES (?, ?, ?, ?, ?, 'Pending', ?)").run(
            id, vid, stage, Math.round(amount), purpose, isoD(0)
          );
          broadcast("update", { kind: "loan" });
          sendJson(res, 201, { id });
          return;
        }

        if (method === "POST" && pathname === "/api/licences") {
          const b = await readJsonBody(req);
          const type = String(b.type || "").trim();
          const zone = String(b.zone || "").trim();
          const docs = Array.isArray(b.docs) ? b.docs.map(String) : [];
          if (!type || !zone || docs.length < 2) {
            sendJson(res, 400, { error: "Type, zone, and required documents must be provided" });
            return;
          }
          const active = db.prepare("SELECT id FROM licences WHERE vendor_id = ? AND rejected = 0").get(vid);
          if (active) {
            sendJson(res, 400, { error: "You already have an active or issued licence application" });
            return;
          }
          const maxLicNum = db.prepare("SELECT id FROM licences").all().reduce((mx, r) => Math.max(mx, Number(String(r.id).replace(/\D/g, "")) || 3000), 3000);
          const id = "L" + (maxLicNum + 1);
          db.prepare("INSERT INTO licences (id, vendor_id, type, zone, docs_json, status, created_date) VALUES (?, ?, ?, ?, ?, 0, ?)").run(
            id, vid, type, zone, JSON.stringify(docs), isoD(0)
          );
          broadcast("update", { kind: "licence" });
          sendJson(res, 201, { id });
          return;
        }
      }

      // 10. Municipality Authenticated Actions
      if (pathname.startsWith("/api/muni/")) {
        if (!sessions.municipality) {
          sendJson(res, 401, { error: "Municipality department login required" });
          return;
        }
        const muniScope = normMuni(sessions.municipality.municipality) || DEFAULT_MUNI;

        if (method === "POST" && /^\/api\/muni\/vendors\/[^/]+\/decision$/.test(pathname)) {
          const vid = decodeURIComponent(pathname.split("/")[4]);
          const target = db.prepare("SELECT id, municipality FROM vendors WHERE id = ?").get(vid);
          if (!target) { sendJson(res, 404, { error: "Vendor not found" }); return; }
          if (!sameMuni(target.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          const b = await readJsonBody(req);
          const approvedFlag = b.decision === "approved";
          const st = approvedFlag ? "approved" : "rejected";
          if (approvedFlag) {
            db.prepare("UPDATE vendors SET st = ?, ad = ? WHERE id = ?").run(st, isoD(0), vid);
          } else {
            db.prepare("UPDATE vendors SET st = ?, open = 0, ad = ? WHERE id = ?").run(st, isoD(0), vid);
          }
          broadcast("update", { kind: "vendor_decision", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/muni\/vendors\/[^/]+\/hygiene$/.test(pathname)) {
          const vid = decodeURIComponent(pathname.split("/")[4]);
          const target = db.prepare("SELECT id, municipality FROM vendors WHERE id = ?").get(vid);
          if (!target) { sendJson(res, 404, { error: "Vendor not found" }); return; }
          if (!sameMuni(target.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          const b = await readJsonBody(req);
          const score = Math.max(1, Math.min(5, Number(b.score) || 3));
          db.prepare("UPDATE vendors SET hyg = ?, hd = ?, hv = ? WHERE id = ?").run(score, isoD(0), isoD(90), vid);
          broadcast("update", { kind: "hygiene", vendorId: vid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/muni\/loans\/[^/]+\/decision$/.test(pathname)) {
          const lid = decodeURIComponent(pathname.split("/")[4]);
          const lrow = db.prepare("SELECT l.id, v.municipality FROM loans l JOIN vendors v ON v.id = l.vendor_id WHERE l.id = ?").get(lid);
          if (!lrow) { sendJson(res, 404, { error: "Not found" }); return; }
          if (!sameMuni(lrow.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          const b = await readJsonBody(req);
          const st = b.decision === "Approved" ? "Approved" : "Rejected";
          db.prepare("UPDATE loans SET status = ? WHERE id = ?").run(st, lid);
          broadcast("update", { kind: "loan_decision", id: lid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/muni\/licences\/[^/]+\/stage$/.test(pathname)) {
          const lid = decodeURIComponent(pathname.split("/")[4]);
          const lrow = db.prepare("SELECT l.id, v.municipality FROM licences l JOIN vendors v ON v.id = l.vendor_id WHERE l.id = ?").get(lid);
          if (!lrow) { sendJson(res, 404, { error: "Not found" }); return; }
          if (!sameMuni(lrow.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          const b = await readJsonBody(req);
          const stage = Math.max(0, Math.min(3, Number(b.stage) || 0));
          if (stage === 3) {
            const issuedCount = db.prepare("SELECT COUNT(*) AS c FROM licences WHERE licence_no != ''").get().c;
            const no = `SC-LIC-${new Date().getFullYear()}-${String(issuedCount + 1).padStart(4, "0")}`;
            db.prepare("UPDATE licences SET status = 3, licence_no = ?, expires_at = ? WHERE id = ?").run(no, isoD(365), lid);
          } else {
            db.prepare("UPDATE licences SET status = ? WHERE id = ?").run(stage, lid);
          }
          broadcast("update", { kind: "licence_stage", id: lid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/muni\/licences\/[^/]+\/reject$/.test(pathname)) {
          const lid = decodeURIComponent(pathname.split("/")[4]);
          const lrow = db.prepare("SELECT l.id, v.municipality FROM licences l JOIN vendors v ON v.id = l.vendor_id WHERE l.id = ?").get(lid);
          if (!lrow) { sendJson(res, 404, { error: "Not found" }); return; }
          if (!sameMuni(lrow.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          db.prepare("UPDATE licences SET rejected = 1, remark = ? WHERE id = ?").run(
            "Rejected after review. Please correct the documents and apply again.", lid
          );
          broadcast("update", { kind: "licence_reject", id: lid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/muni\/complaints\/[^/]+\/status$/.test(pathname)) {
          const tid = decodeURIComponent(pathname.split("/")[4]);
          const b = await readJsonBody(req);
          const st = Math.max(0, Math.min(3, Number(b.status) || 0));
          const row = db.prepare("SELECT log_json, municipality FROM complaints WHERE id = ?").get(tid);
          if (!row) { sendJson(res, 404, { error: "Not found" }); return; }
          if (!sameMuni(row.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          const log = JSON.parse(row.log_json || "[]");
          log.push([st, isoD(0)]);
          db.prepare("UPDATE complaints SET status = ?, log_json = ? WHERE id = ?").run(st, JSON.stringify(log), tid);
          broadcast("update", { kind: "complaint_status", id: tid });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && /^\/api\/muni\/complaints\/[^/]+\/progress$/.test(pathname)) {
          const tid = decodeURIComponent(pathname.split("/")[4]);
          const b = await readJsonBody(req);
          const note = String(b.note || "").trim();
          const row = db.prepare("SELECT pg_json, municipality FROM complaints WHERE id = ?").get(tid);
          if (!row) { sendJson(res, 404, { error: "Not found" }); return; }
          if (!sameMuni(row.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          if (note) {
            const pg = JSON.parse(row.pg_json || "[]");
            pg.push({ n: note, ph: String(b.photo || ""), d: isoD(0) });
            db.prepare("UPDATE complaints SET pg_json = ? WHERE id = ?").run(JSON.stringify(pg), tid);
            broadcast("update", { kind: "complaint_progress", id: tid });
          }
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && pathname === "/api/muni/timings") {
          const b = await readJsonBody(req);
          const kind = ["water", "electricity", "waste"].includes(b.kind) ? b.kind : null;
          if (!kind || typeof b.areas !== "object") {
            sendJson(res, 400, { error: "Invalid timing payload" });
            return;
          }
          const stmt = db.prepare(`
            INSERT INTO utility_timings (municipality, kind, area, timing, updated_date)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(municipality, kind, area) DO UPDATE SET timing = excluded.timing, updated_date = excluded.updated_date
          `);
          for (const [area, timing] of Object.entries(b.areas)) {
            if (area && timing) stmt.run(muniScope, kind, area, String(timing).trim(), isoD(0));
          }
          broadcast("update", { kind: "timings" });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === "POST" && pathname === "/api/muni/notices") {
          const b = await readJsonBody(req);
          const msg = String(b.message || "").trim();
          const kind = ["Notice", "Water", "Waste"].includes(b.kind) ? b.kind : "Notice";
          if (!msg) { sendJson(res, 400, { error: "Notice text required" }); return; }
          db.prepare("INSERT INTO notices (message, kind, municipality, created_at) VALUES (?, ?, ?, ?)").run(msg, kind, muniScope, Date.now());
          broadcast("update", { kind: "notice" });
          sendJson(res, 201, { ok: true });
          return;
        }

        if (method === "DELETE" && /^\/api\/muni\/notices\/\d+$/.test(pathname)) {
          const nid = Number(pathname.split("/").pop());
          const nrow = db.prepare("SELECT id, municipality FROM notices WHERE id = ?").get(nid);
          if (nrow && !sameMuni(nrow.municipality, muniScope)) { sendJson(res, 403, { error: "Municipality access mismatch" }); return; }
          db.prepare("DELETE FROM notices WHERE id = ?").run(nid);
          broadcast("update", { kind: "notice" });
          sendJson(res, 200, { ok: true });
          return;
        }
      }

      sendJson(res, 404, { error: "Endpoint not found" });
    } catch (err) {
      const status = err.status || 500;
      sendJson(res, status, { error: err.message || "Internal server error" });
    }
  });

  return {
    server,
    db,
    close: () => {
      closed = true;
      clearTimeout(cloudPushTimer);
      clearInterval(cloudPollTimer);
      for (const c of sseClients) try { c.end(); } catch {}
      try { db.exec("PRAGMA wal_checkpoint(TRUNCATE);"); } catch {}
      server.close();
      db.close();
    }
  };
}

// Start server if invoked directly
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const PORT = Number(process.env.PORT || 3000);
  const HOST = process.env.HOST || "0.0.0.0";
  const { server, close } = createApp();
  server.listen(PORT, HOST, () => {
    console.log(`StreetConnect server listening at http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
  });
  const shutdown = () => { try { close(); } catch {} process.exit(0); };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
