import crypto from "node:crypto";

export const PARTNER_APPS = new Set(["swiggy", "zomato"]);

export const API_PROVIDERS = [
  "Swiggy / Zomato Partner API",
  "Petpooja",
  "UrbanPiper",
  "Posist",
  "Custom POS Bridge"
];

export const APP_META = {
  swiggy: {
    id: "swiggy",
    label: "Swiggy Partner",
    short: "Swiggy",
    portalUrl: "https://partner.swiggy.com/"
  },
  zomato: {
    id: "zomato",
    label: "Zomato Partner",
    short: "Zomato",
    portalUrl: "https://www.zomato.com/partners"
  }
};

export function generateWebhookSecret() {
  return "whsec_" + crypto.randomBytes(16).toString("hex");
}

export function signWebhookPayload(secret, rawBody) {
  return "sha256=" + crypto.createHmac("sha256", String(secret || "")).update(rawBody || "").digest("hex");
}

export function verifyWebhookSignature(secret, rawBody, headerSig) {
  if (!secret || !headerSig) return false;
  const expected = signWebhookPayload(secret, rawBody);
  const raw = String(headerSig).trim();
  const normalized = raw.startsWith("sha256=") ? raw : `sha256=${raw}`;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(normalized, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function validateHttpsOrLocalUrl(rawUrl) {
  let s = String(rawUrl || "").trim();
  if (!s) return { ok: true, url: "" };
  if (!/^[a-z]+:\/\//i.test(s) && /^[a-z0-9.-]+/i.test(s)) s = "https://" + s;
  try {
    const u = new URL(s);
    const isLocal = ["localhost", "127.0.0.1", "::1"].includes(u.hostname);
    if (u.protocol !== "https:" && !(u.protocol === "http:" && isLocal)) {
      return { ok: false, error: "Partner API Callback Base URL must use HTTPS" };
    }
    return { ok: true, url: u.toString() };
  } catch {
    return { ok: false, error: "Invalid Partner API Callback Base URL" };
  }
}

export function resolvePartnerEndpoint(baseUrl, actionPath) {
  const base = String(baseUrl || "").trim();
  if (!base) return "";
  try {
    const u = new URL(base);
    if (u.search || /\/(webhook|hook|callback|notify|events?)$/i.test(u.pathname)) {
      return u.toString();
    }
    return base.replace(/\/+$/, "") + actionPath;
  } catch {
    return base.replace(/\/+$/, "") + actionPath;
  }
}

export async function callPartnerApi(integ, actionPath, payload) {
  const base = String((integ && (integ.api_base_url || integ.apiBaseUrl)) || "").trim();
  if (!base) {
    return { attempted: false, ok: false, status: 0, detail: "Saved locally · Add Callback API URL to sync back" };
  }
  const url = resolvePartnerEndpoint(base, actionPath);
  const body = JSON.stringify({
    app: integ.app,
    outletId: integ.outlet_id || integ.outletId || "",
    action: actionPath.replace(/^\//, ""),
    timestamp: Date.now(),
    ...payload
  });
  const apiKey = String(integ.api_key || integ.apiKey || "").trim();
  const apiSecret = String(integ.api_secret || integ.apiSecret || "").trim();
  const whSecret = String(integ.webhook_secret || integ.webhookSecret || "").trim();

  const headers = { "Content-Type": "application/json" };
  if (apiSecret) headers.Authorization = `Bearer ${apiSecret}`;
  if (apiKey) headers["X-Partner-Key"] = apiKey;
  if (whSecret) headers["X-StreetConnect-Signature"] = signWebhookPayload(whSecret, body);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(6000)
    });
    const detail = `HTTP ${res.status}${res.ok ? " OK" : ""}`;
    return { attempted: true, ok: res.ok, status: res.status, detail };
  } catch (err) {
    return { attempted: true, ok: false, status: 0, detail: err.message || "Network error" };
  }
}

export function parsePartnerWebhookPayload(app, rawPayload) {
  const p = rawPayload && typeof rawPayload === "object" ? rawPayload : {};
  // Support Direct REST, UrbanPiper nested (`order.*`), and Petpooja nested (`properties.Order.*`)
  const ord = (p.order && typeof p.order === "object") ? p.order
    : (p.properties && p.properties.Order && typeof p.properties.Order === "object") ? p.properties.Order
    : p;
  const det = (ord.details && typeof ord.details === "object") ? ord.details : ord;
  const cust = (ord.customer && typeof ord.customer === "object") ? ord.customer
    : (p.properties && p.properties.Customer && typeof p.properties.Customer === "object") ? p.properties.Customer
    : p;
  const addrObj = (ord.delivery_address && typeof ord.delivery_address === "object") ? ord.delivery_address
    : (p.deliveryAddress && typeof p.deliveryAddress === "object") ? p.deliveryAddress
    : null;
  const rider = (ord.rider && typeof ord.rider === "object") ? ord.rider : p;

  const externalOrderId = String(
    p.externalOrderId || p.external_order_id || det.order_id || det.orderId || p.orderId || p.order_id || p.orderID || ""
  ).trim().slice(0, 80);

  const outletId = String(
    p.outletId || p.outlet_id || det.merchant_ref_id || det.restaurant_id || p.restaurantId || ""
  ).trim().slice(0, 80);

  const customerName = String(
    p.customerName || cust.name || cust.customer_name || p.customer_name || "Online customer"
  ).trim().slice(0, 100);

  const customerPhone = String(
    p.customerPhone || cust.phone || cust.mobile || p.customer_phone || ""
  ).trim().slice(0, 30);

  const deliveryAddress = addrObj
    ? [addrObj.address_line1, addrObj.address_line2, addrObj.area, addrObj.city, addrObj.pin]
        .filter(Boolean).map((x) => String(x).trim()).join(", ")
    : String(p.deliveryAddress || p.delivery_address || ord.address || "").trim().slice(0, 300);

  const deliveryLat = String(p.deliveryLat || p.delivery_lat || (addrObj && addrObj.lat) || "").trim().slice(0, 24);
  const deliveryLng = String(p.deliveryLng || p.delivery_lng || (addrObj && addrObj.lng) || "").trim().slice(0, 24);

  const rawItems = Array.isArray(p.items) ? p.items
    : Array.isArray(ord.order_items) ? ord.order_items
    : Array.isArray(ord.items) ? ord.items
    : (p.properties && Array.isArray(p.properties.OrderItem)) ? p.properties.OrderItem
    : [];

  const items = rawItems
    .map((it) => ({
      name: String(it.name || it.title || it.item_name || "Item").trim().slice(0, 120),
      qty: Math.max(1, Math.min(99, Math.round(Number(it.qty ?? it.quantity ?? 1) || 1))),
      price: Math.max(0, Math.round(Number(it.price ?? it.unit_price ?? it.total ?? 0) || 0))
    }))
    .filter((it) => it.name);

  const calcTotal = items.reduce((sum, it) => sum + it.qty * it.price, 0);
  const total = Math.max(0, Math.round(Number(p.total ?? det.order_total ?? det.total ?? calcTotal) || calcTotal));
  const prepMins = Math.max(5, Math.min(90, Math.round(Number(p.prepMins ?? det.prep_time_mins ?? 15) || 15)));
  const notes = String(p.notes || det.instructions || det.special_instructions || p.instructions || "").trim().slice(0, 300);
  const riderName = String(p.riderName || rider.rider_name || (ord.rider ? rider.name : "") || "").trim().slice(0, 80);
  const riderPhone = String(p.riderPhone || rider.rider_phone || (ord.rider ? rider.phone : "") || "").trim().slice(0, 30);

  return {
    app,
    externalOrderId,
    outletId,
    customerName,
    customerPhone,
    deliveryAddress,
    deliveryLat,
    deliveryLng,
    items,
    total,
    prepMins,
    notes,
    riderName,
    riderPhone
  };
}

export function maskSecret(val) {
  const s = String(val || "").trim();
  if (!s) return "";
  if (s.length <= 4) return "••••";
  return "•".repeat(Math.min(8, s.length - 4)) + s.slice(-4);
}

export function sanitizePartnerIntegration(row) {
  return {
    vendorId: row.vendor_id,
    app: row.app,
    outletId: row.outlet_id || "",
    apiProvider: row.api_provider || "Swiggy / Zomato Partner API",
    apiBaseUrl: row.api_base_url || "",
    hasApiKey: Boolean(row.api_key),
    apiKeyMasked: maskSecret(row.api_key),
    hasApiSecret: Boolean(row.api_secret),
    apiSecretMasked: maskSecret(row.api_secret),
    webhookSecret: row.webhook_secret || "",
    prepMins: row.prep_mins || 15,
    updatedAt: row.updated_at || 0
  };
}
