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
  const scripts = [...homeRes.text.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/g)];
  const inlineScript = scripts.find((m) => m[1].trim().length > 0);
  assert.ok(inlineScript, "index.html must contain inline <script>");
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
  assert.equal(homeRes.text.includes("Continue as guest"), false, "Customer guest bypass must be removed");
  assert.equal(homeRes.text.includes("data-gst"), false, "Customer guest button must be removed");
  assert.equal(homeRes.text.includes("Use demo credentials"), false, "Use demo credentials must be removed");
  assert.equal(homeRes.text.includes("data-demo"), false, "Demo buttons must be removed");
  assert.equal(homeRes.text.includes("Seeded "), false, "Seeded credential hints must be removed");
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
    assert.equal(homeRes.text.includes(removed), false, `Removed/unnecessary string must not exist in HTML: ${removed}`);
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

  // 14. Validate self-contained root index.html + public/static-api.js for 1-file GitHub Pages deployment
  const rootHtml = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
  assert.equal(rootHtml.includes('<script src="/i18n.js">'), false, "Root index.html must be 100% self-contained without external /i18n.js");
  const rootScripts = [...rootHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(rootScripts.length, 3, "Root index.html must inline i18n, static-api, and app scripts");
  rootScripts.forEach((m, idx) => new Function(m[1]));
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

  console.log("ALL INTEGRATION, TRANSLATION & WORKFLOW TESTS PASSED!");
} finally {
  close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
