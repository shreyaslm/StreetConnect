import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { createApp } from "./server.mjs";
import { generateQrMatrix } from "./qr.mjs";
import { signWebhookPayload, resolvePartnerEndpoint } from "./partner.mjs";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sc-test-"));
const { server, close } = createApp({ dataDir: tmpDir });

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

async function req(urlPath, { method = "GET", body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (cookie) headers["Cookie"] = cookie;
  const res = await fetch(baseUrl + urlPath, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  const setCookie = res.headers.get("set-cookie");
  const nextCookie = setCookie ? setCookie.split(";")[0] : cookie;
  return { status: res.status, headers: res.headers, text, json, cookie: nextCookie };
}

try {
  // 1. Validate frontend HTML, JS syntax, and removed sections
  const homeRes = await req("/");
  assert.equal(homeRes.status, 200);
  const scripts = [...homeRes.text.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/g)].filter((m) => m[1].trim().length > 0);
  const inlineScript = scripts[scripts.length - 1];
  assert.ok(inlineScript, "index.html must contain inline app <script>");
  new Function(inlineScript[1]);

  // Verify marked forms & vendor approvals section are completely removed
  assert.equal(homeRes.text.includes("Apply for a municipal vending licence"), false);
  assert.equal(homeRes.text.includes("Apply for municipal loan recommendation"), false);
  assert.equal(homeRes.text.includes("My approvals"), false);
  assert.equal(homeRes.text.includes('id="lcf"'), false);
  assert.equal(homeRes.text.includes('id="lf"'), false);

  // 2. Validate i18n.js completeness across all 6 languages
  const i18nRes = await req("/i18n.js");
  assert.equal(i18nRes.status, 200);
  const winCtx = { window: {} };
  vm.runInNewContext(i18nRes.text, winCtx);
  const i18n = winCtx.window.SC_I18N;
  assert.ok(i18n && Array.isArray(i18n.rows) && i18n.rows.length > 120);
  for (const row of i18n.rows) {
    assert.equal(row.length, 6, `Row missing languages: ${row[0]}`);
    for (let i = 0; i < 6; i++) assert.ok(row[i] && row[i].trim().length > 0, `Empty translation col ${i} for: ${row[0]}`);
  }
  for (const lang of ["en", "hi", "kn", "te", "ta", "ml"]) {
    assert.ok(i18n.tpl[lang], `Missing tpl for ${lang}`);
  }

  assert.ok(Array.isArray(i18n.addrTokens) && i18n.addrTokens.length >= 20, "Address token dictionary missing");
  for (const row of i18n.addrTokens) {
    assert.equal(row.length, 6, `Invalid addrTokens row length for: ${row[0]}`);
    for (let i = 0; i < 6; i++) assert.ok(row[i] && row[i].trim().length > 0);
  }
  // Verify every T("..."), toast("..."), placeholder="...", aria-label="..." literal in index.html exists in i18n.js
  const dictKeys = new Set(i18n.rows.map((r) => r[0].replace(/\s+/g, " ").trim().toLowerCase()));
  for (const match of inlineScript[1].matchAll(/\bT\(\s*(["'])(.*?)\1\s*\)/g)) {
    const key = match[2].replace(/\s+/g, " ").trim().toLowerCase();
    assert.ok(dictKeys.has(key), `Missing i18n translation for T(${match[1]}${match[2]}${match[1]})`);
  }
  for (const match of homeRes.text.matchAll(/toast\(\s*(["'])(.*?)\1\s*\)/g)) {
    const key = match[2].replace(/\s+/g, " ").trim().toLowerCase();
    assert.ok(dictKeys.has(key), `Missing i18n translation for toast(${match[2]})`);
  }
  for (const match of homeRes.text.matchAll(/aria-label="([^"]+)"/g)) {
    const key = match[1].replace(/\s+/g, " ").trim().toLowerCase();
    assert.ok(dictKeys.has(key), `Missing i18n translation for aria-label="${match[1]}"`);
  }
  assert.equal(homeRes.text.includes("StreetConnect AI"), false, "StreetConnect AI branding must be replaced with Help");
  assert.equal(homeRes.text.includes("Street Connect AI"), false, "Street Connect AI branding must be replaced with Help");
  assert.equal(homeRes.text.includes('id="dir-form"'), false, "Complicated directions form should be removed");
  assert.equal(homeRes.text.includes('id="orig-form"'), false, "Complicated origin form should be removed");
  assert.equal(homeRes.text.includes("V.track"), false, "Track orders page must be removed from customer interface");
  const uiHtml = scripts.length >= 3 ? homeRes.text.replace(scripts[0][1], "").replace(scripts[1][1], "") : homeRes.text;
  assert.equal(uiHtml.includes("Continue as guest"), false, "Customer guest bypass must be removed");
  assert.equal(uiHtml.includes("data-gst"), false, "Customer guest button must be removed");
  assert.equal(uiHtml.includes("Use demo credentials"), false, "Use demo credentials must be removed");
  assert.equal(uiHtml.includes("data-demo"), false, "Demo buttons must be removed");
  assert.equal(uiHtml.includes("Seeded "), false, "Seeded credential hints must be removed");
  assert.ok(homeRes.text.includes("::-ms-reveal"), "Browser duplicate password eye must be hidden");
  assert.ok(homeRes.text.includes("data-manual-loc"), "Manual location chooser button missing");
  assert.ok(homeRes.text.includes("@media (max-width: 640px)"), "Mobile responsive CSS missing");
  assert.ok(homeRes.text.includes("@media (min-width: 981px)"), "Desktop responsive CSS missing");
  assert.ok(homeRes.text.includes("goToDirections("), "Automatic GPS goToDirections missing");
  assert.equal(homeRes.text.includes("buildGoogleMapsDirUrl((S.customer"), false, "Directions must use live location, not saved customer address");
  assert.ok(homeRes.text.includes("<span>Help</span>"), "Help label missing");
  assert.ok(homeRes.text.includes('id="acc"'), "Theme accent switcher missing");

  // 3. Validate QR matrix & SVG endpoint
  const mat = generateQrMatrix("http://localhost:3000/#discover?vendor=V1002&src=qr");
  assert.ok(mat.length >= 25 && mat.length === mat[0].length);
  const qrRes = await req("/api/qr/V1002");
  assert.equal(qrRes.status, 200);
  assert.ok(qrRes.headers.get("content-type").includes("image/svg+xml"));

  // 4. Validate upload & path traversal protection
  const tinyPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  const upRes = await req("/api/upload", { method: "POST", body: { dataUrl: tinyPng } });
  assert.equal(upRes.status, 201);
  assert.equal((await req("/uploads/../server.mjs")).status, 404);

  // 5. Customer registration & duplicate check
  const custReg = await req("/api/auth/customer/register", {
    method: "POST",
    body: { name: "Test Customer", mobile: "9911223344", address: "MG Road", pin: "5678" }
  });
  assert.equal(custReg.status, 201);
  assert.equal((await req("/api/auth/customer/register", { method: "POST", body: { name: "Dup", mobile: "9911223344", pin: "5678" } })).status, 409);

  // 6. Newly registered vendor is IMMEDIATELY visible to customers! Duplicate mobile rejected, login via ID OR mobile works!
  const vendReg = await req("/api/auth/vendor/register", {
    method: "POST",
    body: { owner: "Kaveri", name: "Kaveri Snacks", cat: "Food", area: "HSR Layout", city: "Bengaluru", zip: "560102", mobile: "+91 99223-34455", pin: "4321", photo: upRes.json.url }
  });
  assert.equal(vendReg.status, 201);
  const vid = vendReg.json.id;
  assert.equal(vid, "V1006");
  assert.equal((await req("/api/auth/vendor/register", {
    method: "POST",
    body: { owner: "Dup", name: "Dup Stall", cat: "Food", area: "HSR", city: "Bengaluru", zip: "560102", mobile: "9922334455", pin: "4321" }
  })).status, 409);
  assert.equal((await req("/api/auth/vendor/login", { method: "POST", body: { id: "9922334455", pin: "4321" } })).status, 200);
  assert.equal((await req("/api/auth/vendor/login", { method: "POST", body: { id: vid.toLowerCase(), pin: "4321" } })).status, 200);
  assert.equal((await req("/api/auth/customer/login", { method: "POST", body: { mobile: "+91 9911223344", pin: "5678" } })).status, 200);

  const pubBoot = await req("/api/bootstrap");
  for (const dvId of ["V1001", "V1002", "V1003", "V1004", "V1005"]) {
    const dv = pubBoot.json.vendors.find((v) => v.id === dvId);
    assert.ok(dv && dv.lat && dv.lng, `Seeded vendor ${dvId} must have coordinates for directions`);
  }
  const kaveriPub = pubBoot.json.vendors.find((v) => v.id === vid);
  assert.ok(kaveriPub, "Newly registered vendor MUST immediately appear to customers!");
  assert.equal(kaveriPub.st, "approved");
  assert.equal(kaveriPub.open, true);

  // 7. Vendor adds product, saves 14-digit FSSAI, posts review reply, and order endpoints are completely removed (404)
  assert.equal((await req("/api/vendor/products", { method: "POST", body: { name: "Bonda Plate", price: 35, description: "4 pieces", veg: 1 }, cookie: vendReg.cookie })).status, 201);
  assert.equal((await req("/api/vendor/profile", { method: "PATCH", body: { fssai: "11223344556699" }, cookie: vendReg.cookie })).status, 200);
  assert.equal((await req("/api/analytics/event", { method: "POST", body: { vendorId: vid, eventType: "view", source: "share" } })).status, 200);
  assert.equal((await req("/api/analytics/event", { method: "POST", body: { vendorId: vid, eventType: "qr", source: "qr" } })).status, 200);

  // Confirm order-taking & delivery-app routes return 404
  assert.equal((await req("/api/orders", { method: "POST", body: { vendorId: vid }, cookie: custReg.cookie })).status, 404);
  assert.equal((await req("/api/webhooks/delivery", { method: "POST", body: {} })).status, 404);
  assert.equal((await req("/api/vendor/apps", { method: "POST", body: {}, cookie: vendReg.cookie })).status, 404);

  // Customer reviews vendor & vendor replies
  assert.equal((await req("/api/reviews", { method: "POST", body: { vendorId: vid, author: "Test Customer", rating: 5, comment: "Hot snacks!" } })).status, 201);
  const custBoot = await req("/api/bootstrap", { cookie: custReg.cookie });
  const kaveri = custBoot.json.vendors.find((v) => v.id === vid);
  assert.equal(kaveri.fssai, "11223344556699");
  assert.equal(kaveri.rev[0].author, "Test Customer");
  assert.equal((await req(`/api/vendor/reviews/${kaveri.rev[0].id}/reply`, { method: "POST", body: { reply: "Thank you!" }, cookie: vendReg.cookie })).status, 200);

  // 8. Municipality login, suspend vendor (hides from customers), then re-approve
  const muniLogin = await req("/api/auth/department/login", { method: "POST", body: { id: "DEPARTMENT", pin: "1234" } });
  assert.equal(muniLogin.status, 200);

  assert.equal((await req(`/api/muni/vendors/${vid}/decision`, { method: "POST", body: { decision: "rejected" }, cookie: muniLogin.cookie })).status, 200);
  assert.equal((await req("/api/bootstrap")).json.vendors.some((v) => v.id === vid), false);

  assert.equal((await req(`/api/muni/vendors/${vid}/decision`, { method: "POST", body: { decision: "approved" }, cookie: muniLogin.cookie })).status, 200);
  assert.equal((await req("/api/bootstrap")).json.vendors.some((v) => v.id === vid), true);

  // 9. Multi-role simultaneous session cookies (customer + vendor + municipality)
  const allCookies = `${custReg.cookie}; ${vendReg.cookie}; ${muniLogin.cookie}`;
  const bootCust = await req("/api/bootstrap?role=customer", { cookie: allCookies });
  const bootVend = await req("/api/bootstrap?role=vendor", { cookie: allCookies });
  const bootMuni = await req("/api/bootstrap?role=municipality", { cookie: allCookies });
  assert.equal(bootCust.json.session.role, "customer");
  assert.equal(bootVend.json.session.role, "vendor");
  assert.equal(bootMuni.json.session.role, "municipality");
  assert.ok(Array.isArray(bootVend.json.loans) && Array.isArray(bootVend.json.licences));
  assert.equal(bootVend.json.orders, undefined, "Bootstrap must not expose customer orders");
  assert.ok(bootVend.json.sessions.customer && bootVend.json.sessions.vendor && bootVend.json.sessions.municipality);

  // 10. Customer saved starting address & Vendor stall details/coordinates update
  const addrRes = await req("/api/customer/address", {
    method: "PATCH",
    body: { address: "Indiranagar 100 Feet Road, Bengaluru" },
    cookie: allCookies
  });
  assert.equal(addrRes.status, 200);
  const custAfterAddr = await req("/api/bootstrap?role=customer", { cookie: allCookies });
  assert.equal(custAfterAddr.json.customer.address, "Indiranagar 100 Feet Road, Bengaluru");

  const vdRes = await req("/api/vendor/details", {
    method: "PATCH",
    body: {
      name: "Kaveri Gourmet Snacks",
      cat: "Food",
      area: "HSR Sector 2",
      city: "Bengaluru",
      zip: "560102",
      mp: "Near BDA Complex, HSR Sector 2",
      lat: 12.9121,
      lng: 77.6446
    },
    cookie: allCookies
  });
  assert.equal(vdRes.status, 200);
  const updatedVend = (await req("/api/bootstrap")).json.vendors.find((v) => v.id === vid);
  assert.equal(updatedVend.name, "Kaveri Gourmet Snacks");
  assert.equal(updatedVend.mp, "Near BDA Complex, HSR Sector 2");
  assert.equal(String(updatedVend.lat), "12.9121");
  assert.equal(String(updatedVend.lng), "77.6446");

  // 10b. Customer gain offer / promo banner on vendor profile (shown live on Discover)
  const promoRes = await req("/api/vendor/profile", {
    method: "PATCH",
    body: { promo: "Free extra chutney with every combo" },
    cookie: allCookies
  });
  assert.equal(promoRes.status, 200);
  const pubAfterPromo = (await req("/api/bootstrap")).json.vendors.find((v) => v.id === vid);
  assert.equal(pubAfterPromo.promo, "Free extra chutney with every combo");

  // 10c. All 10 theme accent colours, daily customer gain channels, zero customer-ordering, and Vendor Partner API UI checks
  for (const col of ["cobalt", "emerald", "indigo", "sunset", "teal", "crimson", "amber", "plum", "cyan", "slate"]) {
    assert.ok(homeRes.text.includes(`value="${col}"`), `Missing accent theme option: ${col}`);
  }
  assert.ok(homeRes.text.includes("Customer gain (in days)") && homeRes.text.includes("data-cgd"));
  for (const removed of ["Place order", "Your orders here", "Most ordered items", "/api/orders", "Store page", "Public store URL", "Copy store link", "Owner App", "Onboarding readiness checklist", "Test API", "Rotate secret", "Enter Partner Key", "Your complaints"]) {
    assert.equal(uiHtml.includes(removed), false, `Removed/unnecessary string must not exist in HTML: ${removed}`);
  }
  for (const reqText of ["Delivery apps", "Live orders", "Connect apps", "1. Connect Swiggy &amp; Zomato", "2. Watch complete YouTube video guides", "Partner portal ↗", "Swiggy Partner complete website tutorial", "Zomato Partner complete website tutorial", "Out for delivery", "Hand to rider", "Track status in All status", "No applied services yet.", "Accept order", "Mark ready for pickup", "Print KOT", "Webhook URL", "All status", "Complaint status", "Tracking", "Open Google Maps ↗", "mt{s}.google.com", "output=embed", "Save FSSAI"]) {
    assert.ok(homeRes.text.includes(reqText), `Missing required UI element: ${reqText}`);
  }
  assert.ok(Array.isArray(bootVend.json.analytics.events) && bootVend.json.analytics.events.length > 0);
  assert.equal(bootCust.json.partnerIntegrations.length, 0, "Customer bootstrap must not receive vendor partner configs");

  // 10d. Real Swiggy & Zomato Partner Webhook + Outbound Callback API (with 14-digit FSSAI guard & multi-format schemas)
  const partnerHits = [];
  const mockPartnerSrv = http.createServer(async (pReq, pRes) => {
    const chunks = [];
    for await (const c of pReq) chunks.push(c);
    partnerHits.push({
      url: pReq.url,
      auth: pReq.headers.authorization || "",
      key: pReq.headers["x-partner-key"] || "",
      sig: pReq.headers["x-streetconnect-signature"] || "",
      body: JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")
    });
    pRes.writeHead(200, { "Content-Type": "application/json" });
    pRes.end(JSON.stringify({ ok: true, received: pReq.url }));
  });
  await new Promise((resolve) => mockPartnerSrv.listen(0, "127.0.0.1", resolve));
  const partnerBaseUrl = `http://127.0.0.1:${mockPartnerSrv.address().port}`;
  try {
    // Food stalls require 14-digit FSSAI before linking Swiggy or Zomato
    assert.equal((await req("/api/vendor/profile", { method: "PATCH", body: { fssai: "" }, cookie: vendReg.cookie })).status, 200);
    const preFssaiConn = await req("/api/vendor/partner/connect", {
      method: "POST",
      body: { app: "swiggy", outletId: "SWG-TEST-01", apiBaseUrl: partnerBaseUrl, apiKey: "pk_live_1234", apiSecret: "sec_live_9999" },
      cookie: vendReg.cookie
    });
    assert.equal(preFssaiConn.status, 400);

    const connRes = await req("/api/vendor/partner/connect", {
      method: "POST",
      body: {
        app: "swiggy",
        apiProvider: "Petpooja",
        outletId: "SWG-TEST-01",
        apiBaseUrl: partnerBaseUrl,
        apiKey: "pk_live_1234",
        apiSecret: "sec_live_9999",
        fssai: "11223344556677",
        prepMins: 14
      },
      cookie: vendReg.cookie
    });
    assert.equal(connRes.status, 200);
    assert.ok(connRes.json.webhookSecret && connRes.json.webhookSecret.startsWith("whsec_"));
    assert.ok(connRes.json.probe && connRes.json.probe.attempted && connRes.json.probe.ok);

    assert.equal(
      resolvePartnerEndpoint("https://pos-bridge.example.com/webhook?token=abc123", "/orders/accept"),
      "https://pos-bridge.example.com/webhook?token=abc123"
    );
    assert.equal(
      resolvePartnerEndpoint("https://pos-bridge.example.com/v1", "/orders/accept"),
      "https://pos-bridge.example.com/v1/orders/accept"
    );

    // Secrets are masked on read in bootstrap
    const vendBoot2 = await req("/api/bootstrap?role=vendor", { cookie: vendReg.cookie });
    const swInteg = vendBoot2.json.partnerIntegrations.find((x) => x.app === "swiggy");
    assert.ok(swInteg && swInteg.hasApiKey && swInteg.hasApiSecret);
    assert.equal(swInteg.apiKey, undefined);
    assert.equal(swInteg.apiSecret, undefined);
    assert.ok(swInteg.apiKeyMasked.includes("1234"));
    assert.equal((await req("/api/vendor/partner/swiggy/test-connection", { method: "POST", cookie: vendReg.cookie })).json.ok, true);

    // Incoming signed Webhook verification (401 bad signature, 201 valid HMAC, 200 duplicate idempotent, Bearer secret auth)
    const whPath = `/api/webhooks/partner/swiggy/${encodeURIComponent(vid)}`;
    const whPayload = JSON.stringify({
      externalOrderId: "EXT-SWG-998877",
      outletId: "SWG-TEST-01",
      customerName: "Ananya R",
      customerPhone: "9880098800",
      deliveryAddress: "19, 27th Main Rd, HSR Sector 1, Bengaluru",
      deliveryLat: "12.914100",
      deliveryLng: "77.641200",
      items: [{ name: "Chaat plate", qty: 2, price: 65 }],
      total: 130,
      notes: "Ring doorbell",
      riderName: "Ramesh",
      riderPhone: "9876501234"
    });
    const badSigRes = await fetch(baseUrl + whPath, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Hub-Signature-256": "sha256=" + "0".repeat(64) },
      body: whPayload
    });
    assert.equal(badSigRes.status, 401);

    const validSig = signWebhookPayload(connRes.json.webhookSecret, whPayload);
    const goodSigRes = await fetch(baseUrl + whPath, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Hub-Signature-256": validSig },
      body: whPayload
    });
    const goodJson = await goodSigRes.json();
    assert.equal(goodSigRes.status, 201);
    assert.ok(goodJson.id && goodJson.id.startsWith("SWG-"));

    // Idempotent duplicate check
    const dupRes = await fetch(baseUrl + whPath, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${connRes.json.webhookSecret}` },
      body: whPayload
    });
    assert.equal(dupRes.status, 200);
    assert.equal((await dupRes.json()).duplicate, true);

    // Accept -> Ready -> Dispatch (Out for delivery) -> Delivered lifecycle triggers real outbound Partner API callbacks
    const accRes = await req(`/api/vendor/partner/orders/${encodeURIComponent(goodJson.id)}/action`, {
      method: "POST",
      body: { action: "accept", prepMins: 20 },
      cookie: vendReg.cookie
    });
    assert.equal(accRes.status, 200);
    assert.equal(accRes.json.status, "accepted");
    assert.equal(accRes.json.syncState, "synced_partner_api");
    assert.equal((await req(`/api/vendor/partner/orders/${encodeURIComponent(goodJson.id)}/action`, { method: "POST", body: { action: "ready" }, cookie: vendReg.cookie })).json.status, "ready");
    assert.equal((await req(`/api/vendor/partner/orders/${encodeURIComponent(goodJson.id)}/action`, { method: "POST", body: { action: "dispatch" }, cookie: vendReg.cookie })).json.status, "dispatched");
    assert.equal((await req(`/api/vendor/partner/orders/${encodeURIComponent(goodJson.id)}/action`, { method: "POST", body: { action: "delivered" }, cookie: vendReg.cookie })).json.status, "delivered");
    assert.ok(partnerHits.some((h) => h.url === "/orders/accept" && h.body.prepMins === 20 && h.body.externalOrderId === "EXT-SWG-998877" && h.auth === "Bearer sec_live_9999"));
    assert.ok(partnerHits.some((h) => h.url === "/orders/ready"));
    assert.ok(partnerHits.some((h) => h.url === "/orders/dispatch"));
    assert.ok(partnerHits.some((h) => h.url === "/orders/delivered"));

    // Nested UrbanPiper-style schema works too
    const nestedPayload = JSON.stringify({
      order: {
        details: { order_id: "UP-NESTED-5511", order_total: 120, prep_time_mins: 18 },
        customer: { name: "Karthik S", phone: "9845112233" },
        delivery_address: { address_line1: "12 Cross", area: "HSR Layout", city: "Bengaluru", pin: "560102" },
        order_items: [{ title: "Masala chaat", quantity: 2, unit_price: 60 }]
      }
    });
    const nestedRes = await fetch(baseUrl + whPath, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Webhook-Secret": connRes.json.webhookSecret },
      body: nestedPayload
    });
    assert.equal(nestedRes.status, 201);

    // 1-click Demo Order generation + seeded demo orders for V1002
    const demoOrdRes = await req("/api/vendor/partner/demo-order", { method: "POST", body: {}, cookie: vendReg.cookie });
    assert.equal(demoOrdRes.status, 201);
    assert.ok(demoOrdRes.json.id);
    const v1002Boot = await req("/api/bootstrap?role=vendor", {
      cookie: (await req("/api/auth/vendor/login", { method: "POST", body: { id: "V1002", pin: "1234" } })).cookie
    });
    assert.ok(v1002Boot.json.partnerOrders.length >= 2, "Demo vendor V1002 must have seeded Swiggy/Zomato demo orders");
  } finally {
    mockPartnerSrv.close();
  }

  // 11. Geocode (Google Maps links/coords & worldwide places) & Help Assistant across roles & all 6 languages
  const geoRes = await req("/api/geocode?q=Jayanagar");
  assert.equal(geoRes.status, 200);
  assert.ok(Array.isArray(geoRes.json.results) && geoRes.json.results.length > 0);
  assert.ok(geoRes.json.results[0].lat && geoRes.json.results[0].lng && geoRes.json.results[0].mapsUrl);

  const gmapsLinkRes = await req(`/api/geocode?q=${encodeURIComponent("https://www.google.com/maps/place/Cubbon+Park/@12.9764,77.5929,17z")}`);
  assert.equal(gmapsLinkRes.status, 200);
  assert.ok(gmapsLinkRes.json.results.length > 0);
  assert.equal(gmapsLinkRes.json.results[0].lat, "12.976400");
  assert.equal(gmapsLinkRes.json.results[0].lng, "77.592900");

  const globalGeoRes = await req(`/api/geocode?q=${encodeURIComponent("Times Square New York")}`);
  assert.equal(globalGeoRes.status, 200);
  assert.ok(Array.isArray(globalGeoRes.json.results), "Global Google-style place search must respond cleanly");

  // Pasted messy multi-line address with door no., abbreviations & PIN code
  const pastedMessyRes = await req(`/api/geocode?q=${encodeURIComponent("#42, 2nd Floor, 100 Feet Rd\nNear Sony World, Indiranagar, Blr - 560038")}`);
  assert.equal(pastedMessyRes.status, 200);
  assert.ok(pastedMessyRes.json.results.length > 0, "Pasted multi-line messy address must track to a real location");
  assert.ok(pastedMessyRes.json.results[0].lat && pastedMessyRes.json.results[0].lng && pastedMessyRes.json.results[0].mapsUrl);

  // Full Google Plus Code, embedded Google Maps share text, biased global POI, & geo: URI resolution
  const shareTextRes = await req(`/api/geocode?q=${encodeURIComponent("Visit my shop https://www.google.com/maps/place/Cubbon+Park/@12.9764,77.5929,17z")}`);
  assert.equal(shareTextRes.status, 200);
  assert.equal(shareTextRes.json.results[0].lat, "12.976400");
  assert.equal(shareTextRes.json.results[0].lng, "77.592900");

  const poiRes = await req(`/api/geocode?q=${encodeURIComponent("Iskcon Temple Bengaluru")}&lat=12.9716&lng=77.5946`);
  assert.equal(poiRes.status, 200);
  assert.ok(poiRes.json.results.length > 0 && poiRes.json.results[0].lat && poiRes.json.results[0].lng, "POI search must resolve coordinates");

  const olcRes = await req(`/api/geocode?q=${encodeURIComponent("Stall near 849VCWC8+R9")}`);
  assert.equal(olcRes.status, 200);
  assert.ok(olcRes.json.results.length > 0);
  assert.ok(Math.abs(Number(olcRes.json.results[0].lat) - 37.422) < 0.005);
  assert.ok(Math.abs(Number(olcRes.json.results[0].lng) - (-122.084)) < 0.005);

  const geoUriRes = await req(`/api/geocode?q=${encodeURIComponent("geo:12.9716,77.5946")}`);
  assert.equal(geoUriRes.status, 200);
  assert.equal(geoUriRes.json.results[0].lat, "12.971600");
  assert.equal(geoUriRes.json.results[0].lng, "77.594600");

  const aiCases = [
    { role: "customer", view: "discover", query: "hi", lang: "en", cookie: allCookies },
    { role: "customer", view: "discover", query: "veg items under 50", lang: "en", userArea: "Indiranagar", cookie: allCookies },
    { role: "customer", view: "discover", query: "open stalls", lang: "kn", userArea: "Jayanagar", cookie: allCookies },
    { role: "customer", view: "discover", query: "guide this page", lang: "te", cookie: allCookies },
    { role: "customer", view: "services", query: "guide this page", lang: "ta", cookie: allCookies },
    { role: "vendor", view: "dash", query: "why is my stall not showing?", lang: "ml", cookie: allCookies },
    { role: "vendor", view: "delivery", query: "Live orders", lang: "en", cookie: allCookies },
    { role: "vendor", view: "delivery", query: "All options on this page", lang: "hi", cookie: allCookies },
    { role: "vendor", view: "visibility", query: "Customer gain & offers", lang: "en", cookie: allCookies },
    { role: "vendor", view: "dash", query: "All options on this page", lang: "en", cookie: allCookies },
    { role: "vendor", view: "support", subView: "licence", query: "guide this page", lang: "hi", cookie: allCookies },
    { role: "vendor", view: "support", subView: "loans", query: "PM SVANidhi & MUDRA", lang: "en", cookie: allCookies },
    { role: "vendor", view: "support", subView: "schemes", query: "All options on this page", lang: "kn", cookie: allCookies },
    { role: "vendor", view: "support", subView: "status", query: "All status summary", lang: "en", cookie: allCookies },
    { role: "vendor", view: "utilities", query: "water timing", lang: "hi", cookie: allCookies },
    { role: "municipality", view: "overview", query: "briefing", lang: "kn", cookie: allCookies },
    { role: "customer", view: "home", query: "All options on this page", lang: "ta", cookie: allCookies }
  ];
  for (const tc of aiCases) {
    const aiRes = await req("/api/assistant", {
      method: "POST",
      body: { role: tc.role, view: tc.view, subView: tc.subView || "", query: tc.query, lang: tc.lang, userArea: tc.userArea || "", history: [] },
      cookie: tc.cookie
    });
    assert.equal(aiRes.status, 200, `Help assistant failed for ${tc.role}/${tc.query}/${tc.lang}`);
    assert.ok(aiRes.json.reply && aiRes.json.reply.trim().length > 20, `Short Help reply for ${tc.role}/${tc.query}`);
    if (tc.query === "veg items under 50") {
      assert.ok(aiRes.json.reply.includes("Rs."), `Expected price matches for veg items under 50, got: ${aiRes.json.reply}`);
    }
    assert.equal(aiRes.json.reply.includes("StreetConnect AI"), false, "Reply must say Help, not StreetConnect AI");
    assert.ok(Array.isArray(aiRes.json.suggestions) && aiRes.json.suggestions.length > 0);
    for (const s of aiRes.json.suggestions) {
      assert.ok(dictKeys.has(s.toLowerCase()), `Help chip missing translation: ${s}`);
    }
    for (const a of (aiRes.json.actions || [])) {
      if (!a.vendorId) assert.ok(dictKeys.has(a.label.toLowerCase()), `Help action missing translation: ${a.label}`);
    }
  }

  // 12. Dynamic translation API (/api/translate) & SQLite translations_cache check (works for new reviews too)
  assert.ok(homeRes.text.includes("function Tr(") && homeRes.text.includes("/api/translate"));
  const trTestRes = await req("/api/translate", {
    method: "POST",
    body: { targetLang: "hi", texts: ["Brand new crispy masala dosa review!"] }
  });
  assert.equal(trTestRes.status, 200);
  assert.equal(trTestRes.json.targetLang, "hi");
  assert.ok(typeof trTestRes.json.translations["Brand new crispy masala dosa review!"] === "string");

  // 13. Role-scoped logout only logs out the requested role & clears legacy sc_sid if matching role
  assert.equal((await req("/api/auth/logout", { method: "POST", body: { role: "customer" }, cookie: allCookies })).status, 200);
  const afterLogoutCust = await req("/api/bootstrap?role=customer", { cookie: allCookies });
  assert.equal(afterLogoutCust.json.sessions.customer, null, "Customer session must be destroyed after logout");
  const afterLogoutVend = await req("/api/bootstrap?role=vendor", { cookie: `${vendReg.cookie}; ${muniLogin.cookie}` });
  assert.equal(afterLogoutVend.json.session.role, "vendor");

  // 14. Validate All-India municipalities, tenant isolation & self-contained GitHub Pages index.html / 404.html + static-api.js
  assert.ok(winCtx.window.SC_IN_MUNIS && Object.keys(winCtx.window.SC_IN_MUNIS).length === 36, "Must include all 28 States + 8 UTs of India");
  assert.ok(Array.isArray(winCtx.window.SC_IN_MUNI_LIST) && winCtx.window.SC_IN_MUNI_LIST.length >= 400, "Must include comprehensive India ULBs");

  const mysVendReg = await req("/api/auth/vendor/register", {
    method: "POST",
    body: { owner: "Raju M", name: "Mysuru Pak Hub", cat: "Food", area: "Devaraja Market", city: "Mysuru", zip: "570001", municipality: "Mysuru (MCC), Karnataka", mobile: "9845112200", pin: "2468" }
  });
  assert.equal(mysVendReg.status, 201);
  const mysLogin = await req("/api/auth/department/login", { method: "POST", body: { id: "DEPARTMENT", pin: "1234", municipality: "Mysuru (MCC), Karnataka" } });
  assert.equal(mysLogin.status, 200);
  const mysBoot = await req("/api/bootstrap?role=municipality", { cookie: mysLogin.cookie });
  assert.equal(mysBoot.json.session.municipality, "Mysuru (MCC), Karnataka");
  assert.ok(mysBoot.json.vendors.some((v) => v.id === mysVendReg.json.id));
  assert.equal(mysBoot.json.vendors.some((v) => v.id === "V1001"), false, "Mysuru municipality must NOT see Bengaluru vendors");
  assert.equal(mysBoot.json.complaints.some((c) => c.id === "T2001"), false, "Mysuru municipality must NOT see Bengaluru complaints");
  assert.equal((await req("/api/muni/vendors/V1001/decision", { method: "POST", body: { decision: "rejected" }, cookie: mysLogin.cookie })).status, 403);

  const blrBoot = await req("/api/bootstrap?role=municipality", { cookie: muniLogin.cookie });
  assert.equal(blrBoot.json.vendors.some((v) => v.id === mysVendReg.json.id), false, "Bengaluru municipality must NOT see Mysuru vendors");

  // Mysuru municipality updates water timing -> Mysuru customer & Mysuru vendor see it, Bengaluru customer does NOT
  assert.equal((await req("/api/muni/timings", { method: "POST", body: { kind: "water", areas: { "Devaraja Market": "5:30–7:30 AM" } }, cookie: mysLogin.cookie })).status, 200);
  const mysCustReg = await req("/api/auth/customer/register", {
    method: "POST",
    body: { name: "Mysuru Cust", mobile: "9845113300", municipality: "Mysuru (MCC), Karnataka", pin: "1234" }
  });
  assert.equal(mysCustReg.status, 201);
  const mysCustBoot = await req("/api/bootstrap?role=customer", { cookie: mysCustReg.cookie });
  assert.equal(mysCustBoot.json.tm.water["Devaraja Market"].t, "5:30–7:30 AM");
  const mysVendBoot = await req("/api/bootstrap?role=vendor", { cookie: mysVendReg.cookie });
  assert.equal(mysVendBoot.json.tm.water["Devaraja Market"].t, "5:30–7:30 AM");
  const blrCustBoot = await req("/api/bootstrap?role=customer", { cookie: custReg.cookie });
  assert.equal(blrCustBoot.json.tm.water["Devaraja Market"], undefined, "Bengaluru customer must NOT receive Mysuru utility timings");

  if (fs.existsSync(path.join(process.cwd(), "index.html"))) {
    const rootHtml = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
    const errHtml = fs.readFileSync(path.join(process.cwd(), "404.html"), "utf8");
    assert.equal(rootHtml, errHtml, "404.html must mirror index.html for zero-404 GitHub Pages routing");
    assert.equal(rootHtml.includes('<script src="/i18n.js">'), false, "Root index.html must be 100% self-contained without external /i18n.js");
    const rootScripts = [...rootHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.equal(rootScripts.length, 3, "Root index.html must inline i18n, static-api, and app scripts");
    rootScripts.forEach((m) => new Function(m[1]));
  }
  const staticCode = fs.readFileSync(path.join(process.cwd(), "public", "static-api.js"), "utf8");
  new Function(staticCode);
  const memStore = new Map();
  const sCtx = {
    window: {},
    location: { href: "https://example.github.io/streetconnect/" },
    localStorage: {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v))
    },
    URL
  };
  vm.runInNewContext(staticCode, sCtx);
  assert.equal(typeof sCtx.window.__SC_STATIC_API__, "function");
  const sBoot = await sCtx.window.__SC_STATIC_API__("/api/bootstrap?role=customer");
  assert.equal(sBoot.vendors.length, 5);
  await sCtx.window.__SC_STATIC_API__("/api/auth/vendor/login", { method: "POST", body: { id: "V1002", pin: "1234" } });
  const sVendBoot = await sCtx.window.__SC_STATIC_API__("/api/bootstrap?role=vendor");
  assert.equal(sVendBoot.partnerOrders.length, 3);
  assert.ok(sVendBoot.analytics && sVendBoot.analytics.totalViews >= 5 && sVendBoot.analytics.totalQr >= 1, "Static vendor bootstrap must expose realistic Customer Visibility numbers");
  await assert.rejects(
    sCtx.window.__SC_STATIC_API__("/api/auth/department/login", { method: "POST", body: { id: "MUNI-BLR", pin: "admin123" } }),
    /Wrong Department ID or password/
  );
  await sCtx.window.__SC_STATIC_API__("/api/auth/vendor/register", {
    method: "POST",
    body: { owner: "Meena", name: "Kochi Chai", cat: "Food", area: "Fort Kochi", city: "Kochi", zip: "682001", municipality: "Kochi, Kerala", mobile: "9847011223", pin: "1234" }
  });
  await sCtx.window.__SC_STATIC_API__("/api/auth/department/login", { method: "POST", body: { id: "DEPARTMENT", pin: "1234", municipality: "Kochi, Kerala" } });
  const sMuniKochi = await sCtx.window.__SC_STATIC_API__("/api/bootstrap?role=municipality");
  assert.equal(sMuniKochi.vendors.length, 1);
  assert.equal(sMuniKochi.vendors[0].municipality, "Kochi, Kerala");

  const sHelpHome = await sCtx.window.__SC_STATIC_API__("/api/assistant", { method: "POST", body: { role: "customer", view: "home", query: "All options on this page", lang: "en" } });
  assert.ok(sHelpHome.reply.includes("Home Page Guide") && sHelpHome.suggestions.includes("Switch role at top"));
  const sHelpKn = await sCtx.window.__SC_STATIC_API__("/api/assistant", { method: "POST", body: { role: "customer", view: "discover", query: "open stalls", lang: "kn" } });
  assert.ok(sHelpKn.reply.includes("ನಿಮಗಾಗಿ") && sHelpKn.suggestions.includes("Search & sort stalls"));
  const sHelpDlv = await sCtx.window.__SC_STATIC_API__("/api/assistant", { method: "POST", body: { role: "vendor", view: "delivery", query: "Live orders", lang: "en" } });
  assert.ok(sHelpDlv.reply.includes("Live status:") && sHelpDlv.actions.some((a) => a.go === "delivery"));
  const sHelpMuni = await sCtx.window.__SC_STATIC_API__("/api/assistant", { method: "POST", body: { role: "municipality", view: "overview", query: "briefing", lang: "en" } });
  assert.ok(sHelpMuni.reply.includes("Kochi, Kerala"));

  // Static /api/translate falls back to MyMemory when Google returns untranslated English
  const origStaticFetch = sCtx.fetch;
  sCtx.fetch = async (u) => {
    const s = String(u);
    if (s.includes("translate.googleapis.com")) return { ok: true, json: async () => [[["Chai Corner"]]] };
    if (s.includes("api.mymemory.translated.net")) return { ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: "ಚಾಯ್ ಕಾರ್ನರ್" } }) };
    throw new Error("Unexpected fetch: " + s);
  };
  const sTrRes = await sCtx.window.__SC_STATIC_API__("/api/translate", { method: "POST", body: { targetLang: "kn", texts: ["Chai Corner"] } });
  assert.equal(sTrRes.translations["Chai Corner"], "ಚಾಯ್ ಕಾರ್ನರ್");
  sCtx.fetch = origStaticFetch;
  assert.ok(homeRes.text.includes("translateBrowserBatch") && homeRes.text.includes("isValidDynTr"));

  // 15. Cross-device persistence, CORS preflight & token-header session isolation (Device A -> Device B)
  const optRes = await fetch(baseUrl + "/api/bootstrap", { method: "OPTIONS" });
  assert.equal(optRes.status, 204);
  assert.equal(optRes.headers.get("access-control-allow-origin"), "*");
  const healthRes = await req("/api/health");
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.json.ok, true);
  assert.ok(Array.isArray(healthRes.json.lanUrls));
  assert.ok(typeof healthRes.json.rev === "number" && healthRes.json.rev > 0);
  const revBefore = healthRes.json.rev;
  const headRoot = await fetch(baseUrl + "/", { method: "HEAD" });
  assert.equal(headRoot.status, 200);
  const getRoot = await fetch(baseUrl + "/");
  assert.equal(getRoot.status, 200);
  const getRootText = await getRoot.text();
  assert.ok(/<meta\s+name=["']sc-node-server["']/i.test(getRootText), "Node server must inject sc-node-server meta flag");
  const headHealth = await fetch(baseUrl + "/api/health", { method: "HEAD" });
  assert.equal(headHealth.status, 200);
  const favRes = await fetch(baseUrl + "/favicon.ico");
  assert.equal(favRes.status, 204);

  const devAReg = await req("/api/auth/vendor/register", {
    method: "POST",
    body: { owner: "DevA", name: "CrossDevice Dosa", cat: "Food", area: "JP Nagar", city: "Bengaluru", zip: "560078", municipality: "Bengaluru (BBMP), Karnataka", mobile: "9845998877", pin: "9090" }
  });
  assert.equal(devAReg.status, 201);
  assert.ok(devAReg.json.token, "Auth response must include token for cross-origin / multi-device clients");

  const devBLogin = await req("/api/auth/vendor/login", { method: "POST", body: { id: "9845998877", pin: "9090" } });
  assert.equal(devBLogin.status, 200);
  assert.ok(devBLogin.json.token && devBLogin.json.token !== devAReg.json.token);

  // Device B updates menu using X-SC-Sessions header ONLY (no cookies, simulating cross-origin GitHub Pages -> Node backend)
  const devBHeaders = { "Content-Type": "application/json", "X-SC-Sessions": JSON.stringify({ vendor: devBLogin.json.token }) };
  const addProdDevB = await fetch(baseUrl + "/api/vendor/products", {
    method: "POST", headers: devBHeaders, body: JSON.stringify({ name: "Ghee Roast", price: 75, veg: 1 })
  });
  assert.equal(addProdDevB.status, 201);

  // Device A immediately sees the menu item added on Device B and server rev incremented!
  const healthAfter = await req("/api/health");
  assert.ok(healthAfter.json.rev > revBefore, "Live sync server revision must advance after mutations");
  const devABoot = await req("/api/bootstrap?role=vendor", { cookie: devAReg.cookie });
  const devAVend = devABoot.json.vendors.find((v) => v.id === devAReg.json.id);
  assert.ok(devAVend && devAVend.prod.some((p) => p.name === "Ghee Roast"));

  // Customer registers on Device A, updates address, and logs in on Device B seeing stored updates
  const custAReg = await fetch(baseUrl + "/api/auth/customer/register", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Asha", mobile: "9880011223", municipality: "Mysuru (MCC), Karnataka", address: "Devaraja Market", pin: "2468" })
  });
  assert.equal(custAReg.status, 201);
  const custAData = await custAReg.json();
  const custAHeaders = { "Content-Type": "application/json", "X-SC-Sessions": JSON.stringify({ customer: custAData.token }) };
  const addrUpd = await fetch(baseUrl + "/api/customer/address", {
    method: "PATCH", headers: custAHeaders, body: JSON.stringify({ address: "Gokulam 2nd Stage, Mysuru" })
  });
  assert.equal(addrUpd.status, 200);
  const custBLogin = await fetch(baseUrl + "/api/auth/customer/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: "9880011223", pin: "2468" })
  });
  assert.equal(custBLogin.status, 200);
  const custBData = await custBLogin.json();
  const custBBoot = await fetch(baseUrl + "/api/bootstrap?role=customer", {
    headers: { "X-SC-Sessions": JSON.stringify({ customer: custBData.token }) }
  });
  const custBJson = await custBBoot.json();
  assert.equal(custBJson.customer.address, "Gokulam 2nd Stage, Mysuru");
  assert.equal(custBJson.customer.municipality, "Mysuru (MCC), Karnataka");

  // QR SVG generator supports ?base= for multi-device GitHub Pages + API links
  const qrBaseRes = await fetch(baseUrl + `/api/qr/${devAReg.json.id}?base=${encodeURIComponent("https://example.github.io/app/?api=https://api.example.com")}`);
  assert.equal(qrBaseRes.status, 200);
  const qrSvgText = await qrBaseRes.text();
  assert.ok(qrSvgText.includes("<svg"));

  // Logging out Device B via token header leaves Device A session intact
  await fetch(baseUrl + "/api/auth/logout", { method: "POST", headers: devBHeaders, body: JSON.stringify({ role: "vendor" }) });
  const devAAfter = await req("/api/bootstrap?role=vendor", { cookie: devAReg.cookie });
  assert.equal(devAAfter.json.session.uid, devAReg.json.id);

  // 16. Firebase Realtime Database multi-device sync verification (Device 1 <-> Firebase RTDB <-> Device 2)
  const fbStore = {};
  const fbSetPath = (segs, val) => {
    if (!segs.length) { Object.keys(fbStore).forEach((k) => delete fbStore[k]); Object.assign(fbStore, val || {}); return; }
    let cur = fbStore;
    for (let i = 0; i < segs.length - 1; i++) {
      if (!cur[segs[i]] || typeof cur[segs[i]] !== "object") cur[segs[i]] = {};
      cur = cur[segs[i]];
    }
    if (val === undefined) delete cur[segs[segs.length - 1]];
    else cur[segs[segs.length - 1]] = val;
  };
  const fbGetPath = (segs) => {
    let cur = fbStore;
    for (const s of segs) { if (!cur || typeof cur !== "object") return null; cur = cur[s]; }
    return cur === undefined ? null : cur;
  };
  const fbSrv = http.createServer((fReq, fRes) => {
    const uObj = new URL(fReq.url, "http://127.0.0.1");
    const rel = uObj.pathname.replace(/^\/firebase/, "").replace(/\.json$/, "");
    const segs = rel.split("/").filter(Boolean).map(decodeURIComponent);
    const chunks = [];
    fReq.on("data", (c) => chunks.push(c));
    fReq.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (fReq.method === "PUT") fbSetPath(segs, raw ? JSON.parse(raw) : null);
      else if (fReq.method === "DELETE") fbSetPath(segs, undefined);
      fRes.writeHead(200, { "Content-Type": "application/json" });
      fRes.end(JSON.stringify(fbGetPath(segs)));
    });
  });
  await new Promise((r) => fbSrv.listen(0, "127.0.0.1", r));
  try {
    const fbAddr = fbSrv.address();
    const fbBase = `http://127.0.0.1:${fbAddr.port}/firebase`;
    const makeFbClient = () => {
      const store = new Map();
      const c = {
        window: { SC_FB_CFG: { url: fbBase, bucket: "" } },
        location: { href: "https://example.github.io/streetconnect/" },
        localStorage: {
          getItem: (k) => (store.has(k) ? store.get(k) : null),
          setItem: (k, v) => store.set(k, String(v))
        },
        URL, fetch, atob, Blob
      };
      vm.runInNewContext(staticCode, c);
      return c;
    };
    const fbC1 = makeFbClient();
    const fbC2 = makeFbClient();
    assert.equal(fbC1.window.__SC_FB__.isFirebaseUrl("https://street-app-default-rtdb.firebaseio.com"), true);
    assert.equal(fbC1.window.__SC_FB__.isFirebaseUrl("https://street-app-default-rtdb.asia-southeast1.firebasedatabase.app"), true);
    assert.equal(fbC1.window.__SC_FB__.deriveBucket("https://street-app-default-rtdb.firebaseio.com"), "street-app.firebasestorage.app");

    await fbC1.window.__SC_FB__.testAndConnect(fbBase);
    const fbReg1 = await fbC1.window.__SC_STATIC_API__("/api/auth/vendor/register", {
      method: "POST",
      body: { owner: "Kiran", name: "Firebase Chai", cat: "Food", area: "Devaraja Market", city: "Mysuru", zip: "570001", municipality: "Mysuru (MCC), Karnataka", mobile: "9844012345", pin: "1122" }
    });
    assert.ok(fbReg1.id && fbReg1.municipality === "Mysuru (MCC), Karnataka");
    await fbC1.window.__SC_STATIC_API__("/api/vendor/products", { method: "POST", body: { name: "Filter Coffee", price: 30, veg: 1 } });

    // Separate Device 2 (fresh localStorage) sees newly registered Firebase vendor + menu immediately
    const fbBoot2 = await fbC2.window.__SC_STATIC_API__("/api/bootstrap?role=customer");
    const foundOn2 = fbBoot2.vendors.find((v) => v.id === fbReg1.id);
    assert.ok(foundOn2 && foundOn2.name === "Firebase Chai" && foundOn2.prod.some((p) => p.name === "Filter Coffee"));

    // Device 2 logs into same registered vendor account and saves about description
    await fbC2.window.__SC_STATIC_API__("/api/auth/vendor/login", { method: "POST", body: { id: "9844012345", pin: "1122" } });
    await fbC2.window.__SC_STATIC_API__("/api/vendor/profile", { method: "PATCH", body: { about: "Synced via Firebase" } });

    // Device 1 sees Device 2's edit immediately
    const fbBoot1After = await fbC1.window.__SC_STATIC_API__("/api/bootstrap?role=vendor");
    const foundOn1After = fbBoot1After.vendors.find((v) => v.id === fbReg1.id);
    assert.equal(foundOn1After.about, "Synced via Firebase");

    // Verify /api/qr-url and Firebase numeric PIN coercion safety
    const qrUrlRes = await fetch(baseUrl + `/api/qr-url?u=${encodeURIComponent("http://192.168.1.36:3000")}`);
    assert.equal(qrUrlRes.status, 200);
    assert.ok((await qrUrlRes.text()).includes("<svg"));
    fbStore.sc_v1.vendors[fbReg1.id].pin = 1122;
    const numPinLogin = await fbC2.window.__SC_STATIC_API__("/api/auth/vendor/login", { method: "POST", body: { id: "9844012345", pin: "1122" } });
    assert.equal(numPinLogin.id, fbReg1.id);

    // 17. Node server <-> Firebase RTDB snapshot persistence across fresh server restart
    const cloudSet = await req("/api/sync/cloud", { method: "POST", body: { url: fbBase } });
    assert.equal(cloudSet.status, 200);
    assert.equal(cloudSet.json.enabled, true);
    assert.ok(fbStore.sc_server_v1 && fbStore.sc_server_v1.snapshot && fbStore.sc_server_v1.snapshot.tables.vendors.some((v) => v.id === "V1006"));
    const prevEnvFb = process.env.FIREBASE_DB_URL;
    process.env.FIREBASE_DB_URL = fbBase;
    const tmpDir2 = fs.mkdtempSync(path.join(os.tmpdir(), "sc-restore-"));
    const srv2 = createApp({ dataDir: tmpDir2 });
    try {
      await new Promise((r) => srv2.server.listen(0, "127.0.0.1", r));
      const base2 = `http://127.0.0.1:${srv2.server.address().port}`;
      let restored = false;
      for (let i = 0; i < 15; i++) {
        const b2 = await (await fetch(base2 + "/api/bootstrap?role=customer")).json();
        if (b2.vendors.some((v) => v.id === "V1006")) { restored = true; break; }
        await new Promise((r) => setTimeout(r, 80));
      }
      assert.equal(restored, true, "Fresh Node server must restore registered vendors from Firebase cloud sync");
    } finally {
      if (prevEnvFb === undefined) delete process.env.FIREBASE_DB_URL;
      else process.env.FIREBASE_DB_URL = prevEnvFb;
      srv2.close();
      fs.rmSync(tmpDir2, { recursive: true, force: true });
    }
  } finally {
    fbSrv.close();
  }

  console.log("ALL INTEGRATION, TRANSLATION & WORKFLOW TESTS PASSED!");
} finally {
  close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
