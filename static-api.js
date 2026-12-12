(() => {
  "use strict";
  const DB_KEY = "sc_static_db_v1";
  const SESS_KEY = "sc_static_sess_v1";
  const FB_URL_KEY = "sc_fb_url";
  const FB_BUCKET_KEY = "sc_fb_bucket";
  const DEFAULT_MUNI = "Bengaluru (BBMP), Karnataka";
  const normMuni = (s) => String(s || "").trim();
  const sameMuni = (a, b) => (normMuni(a) || DEFAULT_MUNI).toLowerCase() === (normMuni(b) || DEFAULT_MUNI).toLowerCase();
  const isoD = (n = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const normMob = (raw) => {
    let s = String(raw || "").replace(/[\s\-()]/g, "");
    if (s.startsWith("+91")) s = s.slice(3);
    else if (s.startsWith("91") && s.length === 12) s = s.slice(2);
    else if (s.startsWith("0") && s.length === 11) s = s.slice(1);
    return s;
  };

  function seedDefaultAnalytics(now = Date.now()) {
    const evs = [];
    const vids = ["V1001", "V1002", "V1003", "V1004", "V1005"];
    const srcs = ["search", "search", "share", "search", "share", "search", "search"];
    for (const vid of vids) {
      for (let d = 0; d < 7; d++) {
        const ts = now - 86400000 * d - (d === 0 ? 1200000 : 0);
        evs.push({ vid, t: "view", s: srcs[d % srcs.length], ts });
        if (d % 2 === 0) evs.push({ vid, t: "view", s: "search", ts: ts - 600000 });
        if (d <= 2) {
          evs.push({ vid, t: "qr", s: "qr", ts: ts - 300000 });
          evs.push({ vid, t: "view", s: "qr", ts: ts - 300000 });
        }
      }
    }
    return evs;
  }
  function defaultDb() {
    const now = Date.now();
    return {
      nextVend: 1006,
      nextProd: 20,
      nextRev: 20,
      nextComp: 2002,
      vendors: [
        {
          id: "V1001", name: "Anita’s Fresh Vegetables", owner: "Anita K", cat: "Vegetables",
          area: "Malleshwaram", city: "Bengaluru", zip: "560003", mobile: "9845001001", pin: "1234",
          lat: "13.003100", lng: "77.564300", mp: "8th Cross Market, Malleshwaram",
          open: true, st: "approved", fssai: "", hyg: 4.6, hd: isoD(-15), hv: isoD(75), rd: isoD(-60), ad: isoD(-55),
          about: "Fresh vegetables sourced daily from farms around Bengaluru, sold at fair prices.", promo: "", photo: "", gal: [],
          prod: [
            { id: 1, name: "Tomato 1 kg", price: 32, description: "Farm-fresh ripe tomatoes, picked this morning.", veg: 1, icon: "🍅", soldOut: false },
            { id: 2, name: "Onion 1 kg", price: 38, description: "Firm red onions, good for curries and salads.", veg: 1, icon: "🧅", soldOut: false },
            { id: 3, name: "Spinach bunch", price: 12, description: "Tender leaves, washed and bundled.", veg: 1, icon: "🥬", soldOut: false }
          ],
          rev: [
            { id: 1, author: "Ravi", rating: 5, comment: "Fresh and fairly priced.", reply: "", createdAt: now - 86400000 * 3 },
            { id: 2, author: "Meera", rating: 4, comment: "Good quality, opens early.", reply: "", createdAt: now - 86400000 * 2 }
          ]
        },
        {
          id: "V1002", name: "Chai & Bun Corner", owner: "Suresh R", cat: "Food",
          area: "Jayanagar", city: "Bengaluru", zip: "560011", mobile: "9845001002", pin: "1234",
          lat: "12.927900", lng: "77.582900", mp: "4th Block Shopping Complex, Jayanagar",
          open: true, st: "approved", fssai: "11223344556677", hyg: 4.2, hd: isoD(-22), hv: isoD(68), rd: isoD(-70), ad: isoD(-66),
          about: "Roadside chai and bun corner serving hot snacks from early morning.", promo: "", photo: "", gal: [],
          prod: [
            { id: 4, name: "Masala chai", price: 15, description: "Strong tea simmered with ginger, cardamom and spices.", veg: 1, icon: "☕", soldOut: false },
            { id: 5, name: "Bun maska", price: 25, description: "Soft bun toasted with a thick layer of butter.", veg: 1, icon: "🍞", soldOut: false },
            { id: 6, name: "Vada pav", price: 30, description: "Spicy potato fritter in a pav with garlic chutney.", veg: 1, icon: "🥪", soldOut: false }
          ],
          rev: [
            { id: 3, author: "Divya", rating: 5, comment: "Best chai on the street!", reply: "", createdAt: now - 86400000 * 3 },
            { id: 4, author: "Arun", rating: 4, comment: "Great roadside snacks!", reply: "", createdAt: now - 86400000 * 2 }
          ]
        },
        {
          id: "V1003", name: "Mango Cart", owner: "Lakshmi D", cat: "Fruits",
          area: "Basavanagudi", city: "Bengaluru", zip: "560004", mobile: "9845001003", pin: "1234",
          lat: "12.944500", lng: "77.571200", mp: "Gandhi Bazaar Main Rd, Basavanagudi",
          open: false, st: "approved", fssai: "", hyg: 4.0, hd: isoD(-100), hv: isoD(-10), rd: isoD(-80), ad: isoD(-76),
          about: "Seasonal fruits sold by the kilo, sorted by ripeness.", promo: "", photo: "", gal: [],
          prod: [
            { id: 7, name: "Mango 1 kg", price: 90, description: "Sweet, juicy mangoes of the season.", veg: 1, icon: "🥭", soldOut: false },
            { id: 8, name: "Banana dozen", price: 48, description: "Ripe yelakki bananas, small and sweet.", veg: 1, icon: "🍌", soldOut: false }
          ],
          rev: [{ id: 5, author: "Kiran", rating: 4, comment: "Sweet mangoes.", reply: "", createdAt: now - 86400000 * 3 }]
        },
        {
          id: "V1004", name: "Rani Flower Stall", owner: "Rani M", cat: "Flowers",
          area: "Shivajinagar", city: "Bengaluru", zip: "560001", mobile: "9845001004", pin: "1234",
          lat: "12.984900", lng: "77.605600", mp: "Russell Market Square, Shivajinagar",
          open: true, st: "approved", fssai: "", hyg: 4.4, hd: isoD(-10), hv: isoD(80), rd: isoD(-50), ad: isoD(-46),
          about: "Hand-strung flowers for pooja and celebrations.", promo: "", photo: "", gal: [],
          prod: [
            { id: 9, name: "Jasmine strand", price: 20, description: "Fragrant fresh jasmine, strung by hand.", veg: 1, icon: "🌼", soldOut: false },
            { id: 10, name: "Rose bunch", price: 60, description: "A bunch of fresh pink roses.", veg: 1, icon: "🌹", soldOut: false }
          ],
          rev: [{ id: 6, author: "Sneha", rating: 5, comment: "Always fresh.", reply: "", createdAt: now - 86400000 * 3 }]
        },
        {
          id: "V1005", name: "Dosa Express", owner: "Mohan P", cat: "Food",
          area: "Indiranagar", city: "Bengaluru", zip: "560038", mobile: "9845001005", pin: "1234",
          lat: "12.978400", lng: "77.640800", mp: "100 Feet Rd, Indiranagar",
          open: true, st: "approved", fssai: "", hyg: 3.9, hd: isoD(-18), hv: isoD(72), rd: isoD(-45), ad: isoD(-42),
          about: "South Indian tiffin cooked hot on a tawa, served all day.", promo: "", photo: "", gal: [],
          prod: [
            { id: 11, name: "Masala dosa", price: 60, description: "Crisp golden dosa filled with spiced potato.", veg: 1, icon: "🥞", soldOut: false },
            { id: 12, name: "Idli plate", price: 40, description: "Three steamed rice cakes with sambar and chutney.", veg: 1, icon: "🍚", soldOut: false },
            { id: 13, name: "Egg dosa", price: 70, description: "Dosa topped with a spiced egg.", veg: 0, icon: "🍳", soldOut: true }
          ],
          rev: [{ id: 7, author: "Anil", rating: 4, comment: "Crisp dosas.", reply: "", createdAt: now - 86400000 * 3 }]
        }
      ],
      customers: [
        { id: "C1001", name: "Priya N", mobile: "9845009999", pin: "1234", address: "14, 4th Cross, 4th Block, Jayanagar, Bengaluru 560011", created_at: now - 86400000 * 10 }
      ],
      complaints: [
        {
          id: "T2001", vid: "V1002", cid: "", cn: "", cat: "Water supply", top: "Water supply",
          ar: "Jayanagar", u: "High", n: "No water at the stall tap since morning.", ph: "", s: 1,
          log: [[0, isoD(-2)], [1, isoD(-1)]], pg: [], createdAt: now - 172800000
        }
      ],
      loans: [],
      licences: [],
      notices: [
        { id: 1, message: "Water supply in Jayanagar will be delayed on Friday 6–8 AM.", kind: "Water", created_at: now - 86400000 },
        { id: 2, message: "Vending zone survey camp at Town Vending Committee office this week.", kind: "Notice", created_at: now - 43200000 }
      ],
      tm: {
        water: { Malleshwaram: { t: "6–8 AM", d: isoD(-2) }, Jayanagar: { t: "6–8 AM", d: isoD(-2) }, Basavanagudi: { t: "6–8 AM", d: isoD(-2) }, Shivajinagar: { t: "6–8 AM", d: isoD(-2) }, Indiranagar: { t: "6–8 AM", d: isoD(-2) } },
        electricity: { Malleshwaram: { t: "No planned cut", d: isoD(-2) }, Jayanagar: { t: "No planned cut", d: isoD(-2) }, Basavanagudi: { t: "No planned cut", d: isoD(-2) }, Shivajinagar: { t: "No planned cut", d: isoD(-2) }, Indiranagar: { t: "No planned cut", d: isoD(-2) } },
        waste: { Malleshwaram: { t: "7:30 AM", d: isoD(-2) }, Jayanagar: { t: "7:30 AM", d: isoD(-2) }, Basavanagudi: { t: "7:30 AM", d: isoD(-2) }, Shivajinagar: { t: "7:30 AM", d: isoD(-2) }, Indiranagar: { t: "7:30 AM", d: isoD(-2) } }
      },
      siteFeedback: [
        { id: 1, name: "Meera K", rating: 5, comment: "Easy to check which stalls are open before heading out.", created_at: now - 172800000 }
      ],
      partnerIntegrations: [
        { vendorId: "V1002", app: "swiggy", outletId: "SWG-BLR-40192", webhookSecret: "whsec_demo_swiggy_v1002", updatedAt: now - 1800000 },
        { vendorId: "V1002", app: "zomato", outletId: "ZMT-BLR-88310", webhookSecret: "whsec_demo_zomato_v1002", updatedAt: now - 3600000 }
      ],
      partnerOrders: [
        {
          id: "SWG-90412", externalOrderId: "SWG-DEMO-90412", vendorId: "V1002", app: "swiggy",
          customerName: "Ananya R", customerPhone: "9880098800", deliveryAddress: "19, 27th Main Rd, HSR Sector 1, Bengaluru",
          deliveryLat: "12.914100", deliveryLng: "77.641200",
          items: [{ name: "Masala chai", qty: 2, price: 15 }, { name: "Bun maska", qty: 2, price: 25 }],
          total: 80, prepMins: 15, notes: "Less sugar in chai please", riderName: "Kiran Kumar", riderPhone: "9845011223",
          status: "incoming", declineReason: "", syncState: "demo", createdAt: now - 600000, updatedAt: now - 600000
        },
        {
          id: "ZMT-81305", externalOrderId: "ZMT-DEMO-81305", vendorId: "V1002", app: "zomato",
          customerName: "Rahul M", customerPhone: "9845098450", deliveryAddress: "42, 11th Cross Rd, Jayanagar 3rd Block, Bengaluru",
          deliveryLat: "12.931200", deliveryLng: "77.582100",
          items: [{ name: "Vada pav", qty: 3, price: 30 }, { name: "Masala chai", qty: 2, price: 15 }],
          total: 120, prepMins: 15, notes: "Extra garlic chutney", riderName: "Suresh M", riderPhone: "9900122334",
          status: "accepted", declineReason: "", syncState: "demo", createdAt: now - 1320000, updatedAt: now - 900000
        },
        {
          id: "SWG-90388", externalOrderId: "SWG-DEMO-90388", vendorId: "V1002", app: "swiggy",
          customerName: "Deepika N", customerPhone: "9740097400", deliveryAddress: "8, South End Circle, Basavanagudi, Bengaluru",
          deliveryLat: "12.941500", deliveryLng: "77.575800",
          items: [{ name: "Bun maska", qty: 2, price: 25 }],
          total: 50, prepMins: 15, notes: "", riderName: "Manoj K", riderPhone: "9845198451",
          status: "delivered", declineReason: "", syncState: "demo", createdAt: now - 5400000, updatedAt: now - 4200000
        }
      ],
      analytics: seedDefaultAnalytics(now),
      loginHistory: []
    };
  }

  function loadDb() {
    let d = null;
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) d = JSON.parse(raw);
    } catch {}
    if (!d) {
      d = defaultDb();
      saveDb(d);
    }
    let dirty = false;
    (d.vendors || []).forEach((v) => { if (!v.municipality) { v.municipality = DEFAULT_MUNI; dirty = true; } });
    (d.customers || []).forEach((c) => { if (!c.municipality) { c.municipality = DEFAULT_MUNI; dirty = true; } });
    (d.complaints || []).forEach((c) => { if (!c.municipality) { c.municipality = DEFAULT_MUNI; dirty = true; } });
    (d.notices || []).forEach((n) => { if (!n.municipality) { n.municipality = DEFAULT_MUNI; dirty = true; } });
    if (!d.tmByMuni) { d.tmByMuni = { [DEFAULT_MUNI]: d.tm || { water: {}, electricity: {}, waste: {} } }; dirty = true; }
    if (!Array.isArray(d.analytics) || d.analytics.length === 0) { d.analytics = seedDefaultAnalytics(Date.now()); dirty = true; }
    if (dirty) saveDb(d);
    return d;
  }
  function saveDb(d) { try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch {} }
  function loadSess() {
    try { return JSON.parse(localStorage.getItem(SESS_KEY) || "{}") || {}; } catch { return {}; }
  }
  function saveSess(s) { try { localStorage.setItem(SESS_KEY, JSON.stringify(s)); } catch {} }

  function fail(msg) { throw new Error(msg); }

  // =========================================================
  // Firebase Realtime Database + Firebase Storage Cloud Sync
  // =========================================================
  const fbSafeKey = (s) => String(s || "_").replace(/[.#$\[\]/]/g, "_");
  const isFirebaseUrl = (u) => {
    const s = String(u || "").trim();
    return /^https?:\/\/[^/\s]+/i.test(s) && (/\.(?:firebaseio\.com|firebasedatabase\.app)(?:$|\/|\?)/i.test(s) || /\/firebase(?:$|\/)/i.test(s));
  };
  const deriveFbBucket = (fbUrl) => {
    try {
      const u = new URL(fbUrl);
      const host = u.hostname || "";
      if (host.includes(".firebaseio.com") || host.includes(".firebasedatabase.app")) {
        const proj = host.split(".")[0].replace(/-default-rtdb$/, "");
        if (proj) return `${proj}.firebasestorage.app`;
      }
    } catch {}
    return "";
  };
  const getFbCfg = () => {
    if (window.SC_FB_CFG && window.SC_FB_CFG.url) {
      return { url: String(window.SC_FB_CFG.url).replace(/\/+$/, ""), bucket: String(window.SC_FB_CFG.bucket || "").trim() };
    }
    try {
      const url = (localStorage.getItem(FB_URL_KEY) || "").trim().replace(/\/+$/, "");
      const bucket = (localStorage.getItem(FB_BUCKET_KEY) || "").trim() || (url ? deriveFbBucket(url) : "");
      return { url, bucket };
    } catch { return { url: "", bucket: "" }; }
  };
  const asArr = (val) => {
    if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined);
    if (val && typeof val === "object") return Object.values(val).filter((x) => x !== null && x !== undefined);
    return [];
  };
  const normVendor = (v) => ({
    ...v,
    municipality: v.municipality || DEFAULT_MUNI,
    gal: asArr(v.gal),
    prod: asArr(v.prod),
    rev: asArr(v.rev)
  });
  function maxIdNum(list, prefix, minVal) {
    return list.reduce((mx, x) => Math.max(mx, Number(String((x && x.id) || "").replace(prefix, "").replace(/\D/g, "")) || 0), minVal);
  }
  function fbToDb(raw) {
    const base = defaultDb();
    const vendors = asArr(raw && raw.vendors).map(normVendor);
    const customers = asArr(raw && raw.customers).map((c) => ({ ...c, municipality: c.municipality || DEFAULT_MUNI }));
    const complaints = asArr(raw && raw.complaints).map((c) => ({
      ...c,
      municipality: c.municipality || DEFAULT_MUNI,
      log: asArr(c.log),
      pg: asArr(c.pg)
    })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const loans = asArr(raw && raw.loans);
    const licences = asArr(raw && raw.licences).map((l) => ({ ...l, docs: asArr(l.docs) }));
    const notices = asArr(raw && raw.notices).map((n) => ({ ...n, municipality: n.municipality || DEFAULT_MUNI }))
      .sort((a, b) => (b.id || 0) - (a.id || 0));
    const tmByMuni = {};
    if (raw && raw.tmByMuni && typeof raw.tmByMuni === "object") {
      for (const mObj of Object.values(raw.tmByMuni)) {
        if (mObj && mObj.municipality) {
          tmByMuni[mObj.municipality] = {
            water: (mObj.water && typeof mObj.water === "object") ? mObj.water : {},
            electricity: (mObj.electricity && typeof mObj.electricity === "object") ? mObj.electricity : {},
            waste: (mObj.waste && typeof mObj.waste === "object") ? mObj.waste : {}
          };
        }
      }
    }
    if (!tmByMuni[DEFAULT_MUNI]) tmByMuni[DEFAULT_MUNI] = base.tm;
    const analytics = asArr(raw && raw.analytics);
    const partnerIntegrations = asArr(raw && raw.partnerIntegrations);
    const partnerOrders = asArr(raw && raw.partnerOrders).map((o) => ({ ...o, items: asArr(o.items) }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const siteFeedback = asArr(raw && raw.siteFeedback).sort((a, b) => (b.id || 0) - (a.id || 0));
    const loginHistory = asArr(raw && raw.loginHistory).sort((a, b) => (b.logged_in_at || 0) - (a.logged_in_at || 0));

    const vList = vendors.length ? vendors : base.vendors;
    const allProds = vList.flatMap((v) => v.prod || []);
    const allRevs = vList.flatMap((v) => v.rev || []);
    return {
      nextVend: maxIdNum(vList, "V", 1005) + 1,
      nextProd: maxIdNum(allProds, "", 19) + 1,
      nextRev: maxIdNum(allRevs, "", 19) + 1,
      nextComp: maxIdNum(complaints, "T", 2000) + 1,
      vendors: vList,
      customers: customers.length ? customers : base.customers,
      complaints,
      loans,
      licences,
      notices,
      tm: tmByMuni[DEFAULT_MUNI] || base.tm,
      tmByMuni,
      siteFeedback,
      partnerIntegrations,
      partnerOrders,
      analytics: analytics.length ? analytics : base.analytics,
      loginHistory
    };
  }
  function dbToFb(d) {
    const mapById = (arr, keyFn = (x, idx) => fbSafeKey(x.id ?? idx)) => {
      const o = {};
      (arr || []).forEach((x, idx) => { o[keyFn(x, idx)] = x; });
      return o;
    };
    const tmByMuni = {};
    const srcTm = d.tmByMuni || { [DEFAULT_MUNI]: d.tm || { water: {}, electricity: {}, waste: {} } };
    for (const [muniName, obj] of Object.entries(srcTm)) {
      tmByMuni[fbSafeKey(muniName)] = { municipality: muniName, water: obj.water || {}, electricity: obj.electricity || {}, waste: obj.waste || {} };
    }
    return {
      meta: { seeded: true, rev: Date.now() },
      vendors: mapById(d.vendors),
      customers: mapById(d.customers),
      complaints: mapById(d.complaints),
      loans: mapById(d.loans),
      licences: mapById(d.licences),
      notices: mapById(d.notices),
      tmByMuni,
      partnerIntegrations: mapById(d.partnerIntegrations, (x) => fbSafeKey(`${x.vendorId}__${x.app}`)),
      partnerOrders: mapById(d.partnerOrders),
      analytics: mapById(d.analytics, (x, idx) => fbSafeKey(x.id || `${x.ts || Date.now()}_${idx}`)),
      siteFeedback: mapById(d.siteFeedback),
      loginHistory: mapById((d.loginHistory || []).slice(0, 60), (x, idx) => fbSafeKey(`${x.logged_in_at || Date.now()}_${x.uid || idx}`))
    };
  }
  async function fbReq(fbUrl, pathSuffix, method = "GET", body) {
    const res = await fetch(`${fbUrl}/sc_v1${pathSuffix}.json`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        throw new Error("Firebase rules blocked access. Enable Realtime Database read/write rules.");
      }
      throw new Error(`Firebase request failed (${res.status})`);
    }
    return res.json().catch(() => null);
  }
  async function syncFromCloud(explicitUrl = "") {
    const fbUrl = explicitUrl || getFbCfg().url;
    if (!fbUrl) return loadDb();
    const raw = await fbReq(fbUrl, "");
    if (!raw || !raw.meta || !raw.meta.seeded) {
      const initial = loadDb();
      await fbReq(fbUrl, "", "PUT", dbToFb(initial));
      return initial;
    }
    const db = fbToDb(raw);
    saveDb(db);
    return db;
  }
  async function fbPersistOps(ops) {
    const { url } = getFbCfg();
    if (!url || !ops || !ops.length) return;
    await Promise.all([
      ...ops.map(([pathSuffix, method, val]) => fbReq(url, pathSuffix, method, val)),
      fbReq(url, "/meta/rev", "PUT", Date.now())
    ]);
  }
  async function fbUploadImage(dataUrl) {
    const { bucket } = getFbCfg();
    const m = String(dataUrl || "").match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!bucket || !m) return dataUrl;
    const ext = m[1].endsWith("png") ? "png" : m[1].endsWith("webp") ? "webp" : "jpg";
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: m[1] });
    const fileName = `streetconnect/${Date.now()}_${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const upUrl = `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o?uploadType=media&name=${encodeURIComponent(fileName)}`;
    try {
      const r = await fetch(upUrl, { method: "POST", headers: { "Content-Type": m[1] }, body: blob });
      if (!r.ok) return dataUrl;
      const meta = await r.json();
      const tok = meta.downloadTokens ? `&token=${encodeURIComponent(String(meta.downloadTokens).split(",")[0])}` : "";
      return `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o/${encodeURIComponent(meta.name || fileName)}?alt=media${tok}`;
    } catch {
      return dataUrl;
    }
  }
  window.__SC_FB__ = {
    isFirebaseUrl,
    deriveBucket: deriveFbBucket,
    deriveFbBucket,
    testAndConnect: async (fbUrl) => {
      const clean = String(fbUrl || "").trim().replace(/\/+$/, "");
      await fbReq(clean, "/meta/lastPing", "PUT", Date.now());
      await syncFromCloud(clean);
      return true;
    },
    syncFromCloud
  };

const TR = {
  en: {
    roles: { customer: "Customer", vendor: "Vendor", municipality: "Municipality" },
    greet: "Hi! I'm StreetConnect Help. I know every button, filter, form, and live database record on your current screen. Tap any option chip below or ask me anything in your own words!",
    thanks: "You're welcome! Ask anytime if you want help with any option on this page.",
    openNow: "Here is what I found live for you:",
    noOpenMatch: "No matching open stalls/items found right now. Try clearing filters or searching items like chai, dosa, tomato, onion, mango, or jasmine.",
    noComplaints: "No complaints recorded for your account yet. Use Complaints to submit one with facility, urgency, location, and optional photo.",
    yourComplaints: "Your latest complaints:",
    muniBrief: "Municipality live briefing:",
    muniActiveV: "Active vendors",
    muniSusp: "suspended",
    muniOpenC: "Open complaints",
    muniHigh: "high urgency",
    muniHygDue: "Hygiene inspections due/expired",
    muniHighList: "High urgency",
    stallAuditOk: "Your stall profile is 100% optimised! All visibility checks are complete.",
    stallAuditTitle: "Live Help audit for {name} (Visibility {score}/100):",
    pts: "pts",
    auditChecks: [
      "Add a main stall photo in My dashboard.",
      "Write your stall description in My dashboard.",
      "Add at least 3 menu items with descriptions.",
      "Add a photo to at least one menu item.",
      "Open your stall so customers see you as Open.",
      "Request a fresh hygiene inspection from the municipality.",
      "Reply to unanswered customer reviews in Customer visibility."
    ],
    vendorVisibleYes: "Your stall \"{name}\" ({id}) IS live and visible to customers on Discover (Approved & Open).",
    vendorVisibleClosed: "Your stall \"{name}\" ({id}) is Approved, but currently CLOSED. Tap 'Open stall' on My dashboard so customers see you as Open.",
    vendorVisibleSusp: "Your stall \"{name}\" ({id}) is currently Suspended by the municipality and hidden until re-approved.",
    howLoginVend: "To sign in as a Vendor: enter your Vendor ID (e.g. V1002) OR your 10-digit registered mobile number + 4-digit PIN. Use the eye icon to verify your PIN, or switch to Register to create a new stall.",
    howLoginCust: "Customer login requires your 10-digit mobile number and 4-digit PIN (or create a new account under Register). Once signed in, Discover, Water & waste, Complaints, and Complaint status unlock.",
    howLocation: "Location options:\n• Customers (Discover): Tap '🧭 Get directions' on any stall — it asks location access once and opens Google Maps directly from your current location.\n• Manual Google Maps Picker ('🗺️ Choose location manually'): Switch between Google Map, Satellite, and Google Embed views, search ANY place/landmark/pincode worldwide, drag the pin onto your exact spot, OR paste a Google Maps link / Plus Code to capture exact coordinates!",
    qrExplain: "On My dashboard → QR panel:\n• Customers scan the QR code to jump straight to your stall.\n• Download QR SVG: saves a printable vector QR.\n• Copy stall link: copies your direct share URL.\n• Print QR poster: opens a clean print-ready poster for your cart!",
    openToggleExplain: "Open / Close stall (top-left card on My dashboard) immediately updates your live status badge for customers on Discover. Keep it Open during operating hours.",
    menuExplain: "Products & prices (bottom of My dashboard):\n• Fill Item name, Price, description, optional photo, and Veg/Non-veg toggle → click 'Add item'.\n• Each item has 'Mark sold out / Mark available' and 'Remove'.",
    fssaiExplain: "Food vendors need a valid 14-digit FSSAI registration before linking Swiggy or Zomato. Enter and save your 14-digit FSSAI number directly in Delivery apps or Services → Licences (apply at foscos.fssai.gov.in).",
    partnerExplain: "Delivery apps (Swiggy & Zomato Partner Integration):\n• Live orders: Search & filter orders, view customer, delivery address, Google Maps pin, rider, items & notes, try '+ Demo order', Print KOT, and click Accept / Mark ready / Mark delivered / Decline.\n• Connect apps: Step 1 — Open Swiggy/Zomato Partner portal ↗ and save your Partner Restaurant / Outlet ID (expand 'Webhook URL & signing secret' to link a POS). Step 2 — Watch complete YouTube video guides in English or your local language.",
    visibilityExplain: "On Customer visibility:\n• 4 live stat cards (Profile views, QR scans, Total reviews, Average rating).\n• Customer gain (in days): daily statistics & trend bars comparing Search & Directory, QR Scans, and Shared Links across Last 7 / 14 / 30 days.\n• 100-point Visibility Score checklist showing exact missing points.\n• Customer gain & growth tools: publish 'Today's customer offer' (shown live on Discover!), share on WhatsApp, copy customer invite, print QR poster, and verify Google Maps pin.\n• Customer reviews section where you can reply directly.",
    tvcExplain: "On Services → Licences:\n1. Pick your city in the Town Vending Committee dropdown (Bengaluru, Mysuru, Mumbai, Delhi, Chennai, Hyderabad, Pune, Kolkata, Ahmedabad, or Other).\n2. Review the full required documents checklist.\n3. Open the official authority website or Watch video guide in English/your local language.",
    schemeDetails: "Official Schemes & Loans:\n• PM SVANidhi: Rs. 15,000 → Rs. 25,000 → Rs. 50,000 collateral-free working capital + RuPay credit card + up to Rs. 1,600 UPI cashback.\n• PM MUDRA: Shishu up to Rs. 50,000, Kishor Rs. 50k–5L, Tarun Rs. 5L–10L.\n• e-Shram: 12-digit UAN & accident cover.\n• Ayushman Bharat PM-JAY: Rs. 5 lakh/year health cover.",
    allStatusExplain: "On Services → All status:\n• View counters and filter ONLY services you actually applied for or saved: Complaints (full 4-stage progress tracker & notes), Licences (applied licences + saved 14-digit FSSAI), and Loans (submitted loan applications).",
    utilKind: { water: "Water supply", electricity: "Electricity", waste: "Waste pickup" },
    updatedWord: "updated",
    open: "Open",
    closed: "Closed",
    newLabel: "New",
    noticesHead: "Latest municipal notices:",
    noNotices: "No active municipal notices right now.",
    themeLangExplain: "Top Header Controls:\n• Language dropdown: Switches EVERY label, option, toast, and Help answer cleanly across English, Hindi, Kannada, Telugu, Tamil, and Malayalam.\n• Accent palette dropdown: Choose Cobalt, Emerald, Indigo, or Sunset.\n• Light/Dark toggle: Switch day/night mode.\n• Top Role Bar / Hamburger (📱 mobile): Switch between Home, Customer, Vendor, and Municipality anytime.",
    rateExplain: "Rate your experience (Home page bottom): Enter optional name, choose 1★–5★ rating, write your feedback, and click 'Submit review' to publish it live under 'What people say'.",
    discoverSortSearchExplain: "Discover Filters & Sorting:\n• Search bar filters stalls in real time by stall name, area, city, category, or menu item.\n• Sort dropdown orders by Top rated, Highest hygiene, or Lowest avg price.\n• 'Open now' pill hides closed stalls; Category pills filter Food, Vegetables, Fruits, Flowers, Clothing, or Other.",
    complaintFormExplain: "How to file a Complaint:\n1. Select Facility / service (or choose 'Other' to type a custom issue).\n2. Enter Location and Urgency (Low / Medium / High).\n3. Describe the problem and optionally attach a photo → click Submit complaint. Track municipality progress & photos under Complaint status / All status.",
    muniOverviewExplain: "Municipality Overview:\n• Monitor 4 KPI cards (Active vendors, Suspended/Pending, Open complaints, Resolved).\n• Review High urgency complaints.\n• Broadcast a public Notice (Notice / Water / Waste) or Delete existing notices.\n• Update vendor Hygiene scores (1–5, valid for 90 days).",
    muniVendorsExplain: "Municipality → Vendors:\n• Filter All / Approved / Suspended / Pending vendors.\n• Click 'Suspend' to hide a non-compliant stall from Customers immediately, or 'Approve' to restore visibility.",
    muniComplaintsExplain: "Municipality → Complaints & Tracking:\n• Change complaint status dropdown (Submitted → Under review → In progress → Resolved).\n• Post progress notes and optional photo updates visible live to the reporter.\n• Tracking tab visualizes resolution rate %, stages, and facility breakdowns.",
    cst: ["Submitted", "Under review", "In progress", "Resolved"],
    fallback: "I'm StreetConnect Help ({role} · {view}). Tap any option chip below to learn about each control on this page, or ask me a question!"
  },
  hi: {
    roles: { customer: "ग्राहक", vendor: "विक्रेता", municipality: "नगर पालिका" },
    greet: "नमस्ते! मैं StreetConnect सहायता हूँ। मुझे इस पेज के हर बटन, फ़िल्टर और विकल्प की पूरी जानकारी है। नीचे दिए विकल्प चुनें या कोई भी सवाल पूछें!",
    thanks: "आपका स्वागत है! इस पेज के किसी भी विकल्प के बारे में कभी भी पूछें।",
    openNow: "लाइव परिणाम:",
    noOpenMatch: "अभी कोई मेल खाता स्टॉल नहीं मिला। कृपया चाय, डोसा, टमाटर या आम जैसा आइटम खोजें।",
    noComplaints: "अभी कोई शिकायत दर्ज नहीं है। शिकायतें टैब से नई शिकायत दर्ज करें।",
    yourComplaints: "आपकी हालिया शिकायतें:",
    muniBrief: "नगर पालिका लाइव रिपोर्ट:",
    muniActiveV: "सक्रिय विक्रेता",
    muniSusp: "निलंबित",
    muniOpenC: "खुली शिकायतें",
    muniHigh: "उच्च प्राथमिकता",
    muniHygDue: "स्वच्छता निरीक्षण देय/समाप्त",
    muniHighList: "उच्च प्राथमिकता",
    stallAuditOk: "आपकी दुकान की प्रोफ़ाइल 100% तैयार है!",
    stallAuditTitle: "{name} के लिए लाइव ऑडिट (स्कोर {score}/100):",
    pts: "अंक",
    auditChecks: [
      "मेरे डैशबोर्ड में मुख्य दुकान फोटो जोड़ें।",
      "मेरे डैशबोर्ड में अपनी दुकान का विवरण लिखें।",
      "विवरण के साथ कम से कम 3 मेनू आइटम जोड़ें।",
      "कम से कम एक मेनू आइटम पर फोटो जोड़ें।",
      "अपनी दुकान खोलें ताकि ग्राहकों को आप 'खुला' दिखें।",
      "नगर पालिका से नया स्वच्छता निरीक्षण करवाएँ।",
      "ग्राहक दृश्यता में ग्राहकों की समीक्षाओं का उत्तर दें।"
    ],
    vendorVisibleYes: "आपकी दुकान \"{name}\" ({id}) स्वीकृत और खुली है, और खोजें पेज पर ग्राहकों को दिख रही है।",
    vendorVisibleClosed: "आपकी दुकान \"{name}\" ({id}) स्वीकृत है लेकिन अभी बंद है। मेरे डैशबोर्ड पर 'दुकान खोलें' दबाएँ।",
    vendorVisibleSusp: "आपकी दुकान \"{name}\" ({id}) निलंबित है।",
    howLoginVend: "विक्रेता लॉगिन: अपनी विक्रेता आईडी (जैसे V1002) या 10 अंकों का मोबाइल नंबर और 4 अंकों का पिन डालें।",
    howLoginCust: "ग्राहक लॉगिन: अपने 10 अंकों के मोबाइल और 4 अंकों के पिन से लॉग इन करें या नया खाता पंजीकृत करें।",
    howLocation: "लोकेशन विकल्प:\n• ग्राहक: किसी भी स्टॉल पर '🧭 रास्ता देखें' दबाने पर आपकी वर्तमान लोकेशन से Google Maps मार्ग खुलता है।\n• विक्रेता: '📍 मेरा वर्तमान स्थान उपयोग करें' या '🗺️ मैन्युअल रूप से स्थान चुनें' से स्थान सेट करें।",
    qrExplain: "मेरे डैशबोर्ड में QR विकल्प:\n• QR SVG डाउनलोड करें, दुकान का लिंक कॉपी करें, या 'QR पोस्टर प्रिंट करें' से प्रिंट-रेडी पोस्टर निकालें।",
    openToggleExplain: "दुकान खोलें/बंद करें बटन से ग्राहकों को आपकी लाइव स्थिति तुरंत दिखती है।",
    menuExplain: "उत्पाद और कीमतें: आइटम का नाम, कीमत, विवरण, फोटो और शाकाहारी/मांसाहारी चुनकर जोड़ें। आप किसी भी आइटम को 'बिका हुआ' या 'उपलब्ध' कर सकते हैं।",
    fssaiExplain: "खाद्य विक्रेता सेवाएँ → लाइसेंस पेज पर अपना 14 अंकों का FSSAI नंबर सहेज सकते हैं।",
    visibilityExplain: "ग्राहक दृश्यता: व्यू, QR स्कैन, कुल समीक्षाएँ, औसत रेटिंग, दैनिक विज़िट, 100-अंक स्कोर चेकलिस्ट और समीक्षाओं के उत्तर यहाँ प्रबंधित करें।",
    tvcExplain: "सेवाएँ → लाइसेंस: शहर की नगर विक्रय समिति (TVC) चुनें, आवश्यक दस्तावेज़ सूची देखें, आधिकारिक वेबसाइट या स्थानीय भाषा में वीडियो गाइड खोलें।",
    schemeDetails: "सरकारी योजनाएँ व ऋण:\n• PM SVANidhi: रु. 15,000 → 25,000 → 50,000 बिना गारंटी ऋण।\n• PM MUDRA: शिशु (50k), किशोर (50k–5L), तरुण (5L–10L)।\n• e-Shram व आयुष्मान भारत PM-JAY लाभ भी उपलब्ध हैं।",
    allStatusExplain: "सेवाएँ → सभी स्थिति: यहाँ एक साथ शिकायतें, लाइसेंस (TVC व FSSAI), ऋण (PM SVANidhi/MUDRA) और सभी 6 सरकारी योजनाओं की स्थिति देख सकते हैं।",
    utilKind: { water: "पानी की आपूर्ति", electricity: "बिजली", waste: "कचरा संग्रहण" },
    updatedWord: "अपडेट",
    open: "खुला",
    closed: "बंद",
    newLabel: "नया",
    noticesHead: "ताज़ा नगर पालिका सूचनाएँ:",
    noNotices: "अभी कोई सक्रिय सूचना नहीं है।",
    themeLangExplain: "ऊपरी हेडर से 6 भाषाएँ, 4 थीम रंग (Cobalt, Emerald, Indigo, Sunset), लाइट/डार्क मोड और भूमिका (ग्राहक/विक्रेता/नगर पालिका) बदलें।",
    rateExplain: "होम पेज के नीचे अपना अनुभव रेट करें और समीक्षा सबमिट करें।",
    discoverSortSearchExplain: "खोजें पेज: नाम/क्षेत्र/वस्तु से खोजें, रेटिंग/स्वच्छता/कीमत से क्रमबद्ध करें, 'अभी खुले' और श्रेणी फ़िल्टर लगाएँ।",
    complaintFormExplain: "शिकायत दर्ज करना: सुविधा चुनें ('अन्य' पर कस्टम विषय लिखें), स्थान, प्राथमिकता व फोटो जोड़कर सबमिट करें।",
    muniOverviewExplain: "नगर पालिका सारांश: सक्रिय/निलंबित विक्रेता, उच्च प्राथमिकता शिकायतें, सूचना प्रसारण और 1–5 स्वच्छता स्कोर अपडेट करें।",
    muniVendorsExplain: "विक्रेता पृष्ठ: विक्रेताओं को 'स्वीकृत करें' या 'निलंबित करें' बटन से प्रबंधित करें।",
    muniComplaintsExplain: "शिकायत पृष्ठ: स्थिति बदलें और फोटो सहित प्रगति अपडेट जोड़ें।",
    cst: ["जमा हुआ", "समीक्षाधीन", "प्रगति पर", "हल हुआ"],
    fallback: "मैं StreetConnect सहायता हूँ ({role} · {view})। इस पेज के हर विकल्प की जानकारी के लिए नीचे दिए बटन दबाएँ!"
  },
  kn: {
    roles: { customer: "ಗ್ರಾಹಕ", vendor: "ವ್ಯಾಪಾರಿ", municipality: "ನಗರಪಾಲಿಕೆ" },
    greet: "ನಮಸ್ಕಾರ! ನಾನು StreetConnect ಸಹಾಯ. ಈ ಪುಟದ ಪ್ರತಿಯೊಂದು ಬಟನ್, ಫಿಲ್ಟರ್ ಮತ್ತು ಆಯ್ಕೆಯ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ನನ್ನಲ್ಲಿದೆ. ಕೆಳಗಿನ ಆಯ್ಕೆಗಳನ್ನು ಒತ್ತಿ ಅಥವಾ ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಕೇಳಿ!",
    thanks: "ಧನ್ಯವಾದಗಳು! ಈ ಪುಟದ ಯಾವುದೇ ಆಯ್ಕೆಯ ಬಗ್ಗೆ ಯಾವಾಗ ಬೇಕಾದರೂ ಕೇಳಿ.",
    openNow: "ನಿಮಗಾಗಿ ಸಿಕ್ಕಿದ ಮಾಹಿತಿ:",
    noOpenMatch: "ಯಾವುದೇ ಅಂಗಡಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಚಾಯ್, ದೋಸೆ, ಟೊಮೆಟೊ ಅಥವಾ ಮಾವು ಎಂದು ಹುಡುಕಿ.",
    noComplaints: "ಯಾವುದೇ ದೂರುಗಳು ದಾಖಲಾಗಿಲ್ಲ.",
    yourComplaints: "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ದೂರುಗಳು:",
    muniBrief: "ನಗರಪಾಲಿಕೆ ಲೈವ್ ವರದಿ:",
    muniActiveV: "ಸಕ್ರಿಯ ವ್ಯಾಪಾರಿಗಳು",
    muniSusp: "ಅಮಾನತು",
    muniOpenC: "ತೆರೆದ ದೂರುಗಳು",
    muniHigh: "ತುರ್ತು",
    muniHygDue: "ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ಬಾಕಿ/ಮುಗಿದಿದೆ",
    muniHighList: "ಅತಿ ತುರ್ತು",
    stallAuditOk: "ನಿಮ್ಮ ಅಂಗಡಿ ಪ್ರೊಫೈಲ್ 100% ಸಿದ್ಧವಾಗಿದೆ!",
    stallAuditTitle: "{name} ಗಾಗಿ ಲೈವ್ ಪರಿಶೀಲನೆ (ಸ್ಕೋರ್ {score}/100):",
    pts: "ಅಂಕಗಳು",
    auditChecks: [
      "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಮುಖ್ಯ ಅಂಗಡಿ ಫೋಟೋ ಸೇರಿಸಿ.",
      "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಅಂಗಡಿಯ ವಿವರಣೆ ಬರೆಯಿರಿ.",
      "ವಿವರಣೆಯೊಂದಿಗೆ ಕನಿಷ್ಠ 3 ಮೆನು ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ.",
      "ಕನಿಷ್ಠ ಒಂದು ಮೆನು ಐಟಂಗೆ ಫೋಟೋ ಸೇರಿಸಿ.",
      "ಗ್ರಾಹಕರಿಗೆ ತೆರೆದಿದೆ ಎಂದು ಕಾಣಲು ನಿಮ್ಮ ಅಂಗಡಿ ತೆರೆಯಿರಿ.",
      "ನಗರಪಾಲಿಕೆಯಿಂದ ಹೊಸ ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ಪಡೆಯಿರಿ.",
      "ಗ್ರಾಹಕರ ಗೋಚರತೆಯಲ್ಲಿ ವಿಮರ್ಶೆಗಳಿಗೆ ಉತ್ತರಿಸಿ."
    ],
    vendorVisibleYes: "ನಿಮ್ಮ ಅಂಗಡಿ \"{name}\" ({id}) ಅನುಮೋದಿತವಾಗಿದ್ದು ತೆರೆದಿದೆ ಮತ್ತು ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತಿದೆ.",
    vendorVisibleClosed: "ನಿಮ್ಮ ಅಂಗಡಿ \"{name}\" ({id}) ಅನುಮೋದಿತವಾಗಿದೆ ಆದರೆ ಮುಚ್ಚಿದೆ. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ 'ಅಂಗಡಿ ತೆರೆಯಿರಿ' ಒತ್ತಿರಿ.",
    vendorVisibleSusp: "ನಿಮ್ಮ ಅಂಗಡಿ \"{name}\" ({id}) ಅಮಾನತುಗೊಂಡಿದೆ.",
    howLoginVend: "ವ್ಯಾಪಾರಿ ಲಾಗಿನ್: ವ್ಯಾಪಾರಿ ಐಡಿ ಅಥವಾ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4 ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.",
    howLoginCust: "ಗ್ರಾಹಕ ಲಾಗಿನ್: 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಮತ್ತು ಪಿನ್ ನೀಡಿ ಲಾಗಿನ್ ಆಗಿ ಅಥವಾ ಹೊಸ ಖಾತೆ ರಚಿಸಿ.",
    howLocation: "ಸ್ಥಳ ಆಯ್ಕೆಗಳು:\n• ಗ್ರಾಹಕರು: '🧭 ದಾರಿ ತೋರಿಸಿ' ಒತ್ತಿದರೆ ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳದಿಂದ Google Maps ತೆರೆಯುತ್ತದೆ.\n• ವ್ಯಾಪಾರಿಗಳು: '📍 ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ' ಅಥವಾ '🗺️ ಸ್ಥಳವನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ' ಬಳಸಿ.",
    qrExplain: "QR ಆಯ್ಕೆಗಳು: QR SVG ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಅಂಗಡಿ ಲಿಂಕ್ ನಕಲಿಸಿ, ಅಥವಾ 'QR ಪೋಸ್ಟರ್ ಪ್ರಿಂಟ್ ಮಾಡಿ' ಬಳಸಿ.",
    openToggleExplain: "'ಅಂಗಡಿ ತೆರೆಯಿರಿ / ಮುಚ್ಚಿ' ಬಟನ್ ಗ್ರಾಹಕರಿಗೆ ನಿಮ್ಮ ಲೈವ್ ಸ್ಥಿತಿಯನ್ನು ತಕ್ಷಣ ತೋರಿಸುತ್ತದೆ.",
    menuExplain: "ಉತ್ಪನ್ನಗಳು: ಐಟಂ ಹೆಸರು, ಬೆಲೆ, ವಿವರಣೆ, ಫೋಟೋ, ಸಸ್ಯಾಹಾರಿ/ಮಾಂಸಾಹಾರಿ ಸೇರಿಸಿ. ಖಾಲಿಯಾದರೆ ಗುರುತಿಸಿ.",
    fssaiExplain: "ಆಹಾರ ವ್ಯಾಪಾರಿಗಳು 14 ಅಂಕಿಯ FSSAI ಸಂಖ್ಯೆಯನ್ನು ಸೇವೆಗಳು → ಪರವಾನಗಿಗಳು ಪುಟದಲ್ಲಿ ಉಳಿಸಬಹುದು.",
    visibilityExplain: "ಪ್ರೊಫೈಲ್ ವೀಕ್ಷಣೆಗಳು, QR ಸ್ಕ್ಯಾನ್, ದೈನಂದಿನ ಭೇಟಿಗಳು, 100-ಅಂಕ ಸ್ಕೋರ್ ಪಟ್ಟಿ ಮತ್ತು ಗ್ರಾಹಕರ ವಿಮರ್ಶೆಗಳಿಗೆ ಉತ್ತರಗಳನ್ನು ಇಲ್ಲಿ ನೋಡಿ.",
    tvcExplain: "ನಗರದ TVC ಆಯ್ಕೆಮಾಡಿ, ಅಗತ್ಯ ದಾಖಲೆಗಳ ಪಟ್ಟಿ, ಅಧಿಕೃತ ಸೈಟ್ ಮತ್ತು ಕನ್ನಡ ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ.",
    schemeDetails: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: PM SVANidhi (ರೂ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram ಮತ್ತು Ayushman Bharat ವಿವರಗಳು.",
    allStatusExplain: "ಎಲ್ಲಾ ಸ್ಥಿತಿ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ದೂರುಗಳು, ಪರವಾನಗಿಗಳು, ಸಾಲಗಳು ಮತ್ತು ಎಲ್ಲಾ 6 ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಸ್ಥಿತಿಯನ್ನು ಒಂದೇ ಕಡೆ ನೋಡಿ.",
    utilKind: { water: "ನೀರು ಸರಬರಾಜು", electricity: "ವಿದ್ಯುತ್", waste: "ಕಸ ಸಂಗ್ರಹ" },
    updatedWord: "ನವೀಕರಿಸಲಾಗಿದೆ",
    open: "ತೆರೆದಿದೆ",
    closed: "ಮುಚ್ಚಿದೆ",
    newLabel: "ಹೊಸದು",
    noticesHead: "ನಗರಪಾಲಿಕೆ ಸೂಚನೆಗಳು:",
    noNotices: "ಸದ್ಯಕ್ಕೆ ಸೂಚನೆಗಳಿಲ್ಲ.",
    themeLangExplain: "ಮೇಲಿನ ಬಾರ್‌ನಿಂದ 6 ಭಾಷೆಗಳು, 4 ಥೀಮ್ ಬಣ್ಣಗಳು, ತಿಳಿ/ಗಾಢ ಮೋಡ್ ಮತ್ತು ಪಾತ್ರವನ್ನು ಬದಲಿಸಿ.",
    rateExplain: "ಮುಖಪುಟದ ಕೆಳಗೆ ನಿಮ್ಮ ಅನುಭವಕ್ಕೆ ರೇಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಿ.",
    discoverSortSearchExplain: "ಹೆಸರು/ಪ್ರದೇಶ/ಉತ್ಪನ್ನದಿಂದ ಹುಡುಕಿ, ರೇಟಿಂಗ್/ಸ್ವಚ್ಛತೆ/ಬೆಲೆ ಪ್ರಕಾರ ವಿಂಗಡಿಸಿ ಮತ್ತು 'ಈಗ ತೆರೆದಿದೆ' ಫಿಲ್ಟರ್ ಬಳಸಿ.",
    complaintFormExplain: "ಸೌಲಭ್ಯ, ಸ್ಥಳ, ತುರ್ತು ಮತ್ತು ಫೋಟೋ ಸೇರಿಸಿ ದೂರು ಸಲ್ಲಿಸಿ; ದೂರಿನ ಸ್ಥಿತಿಯಲ್ಲಿ ಪ್ರಗತಿ ನೋಡಿ.",
    muniOverviewExplain: "ಸಕ್ರಿಯ ವ್ಯಾಪಾರಿಗಳು, ತುರ್ತು ದೂರುಗಳು, ಸೂಚನೆ ಪ್ರಕಟಣೆ ಮತ್ತು 1–5 ಸ್ವಚ್ಛತಾ ಅಂಕ ನವೀಕರಿಸಿ.",
    muniVendorsExplain: "ವ್ಯಾಪಾರಿಗಳನ್ನು ಅನುಮೋದಿಸಿ ಅಥವಾ ಅಮಾನತುಗೊಳಿಸಿ.",
    muniComplaintsExplain: "ದೂರಿನ ಸ್ಥಿತಿ ನವೀಕರಿಸಿ ಮತ್ತು ಪ್ರಗತಿ ಟಿಪ್ಪಣಿ/ಫೋಟೋ ಸೇರಿಸಿ.",
    cst: ["ಸಲ್ಲಿಸಲಾಗಿದೆ", "ಪರಿಶೀಲನೆಯಲ್ಲಿ", "ಪ್ರಗತಿಯಲ್ಲಿದೆ", "ಪರಿಹರಿಸಲಾಗಿದೆ"],
    fallback: "ನಾನು StreetConnect ಸಹಾಯ ({role} · {view}). ಈ ಪುಟದ ಪ್ರತಿಯೊಂದು ಆಯ್ಕೆಗಾಗಿ ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ!"
  },
  te: {
    roles: { customer: "కస్టమర్", vendor: "వ్యాపారి", municipality: "మున్సిపాలిటీ" },
    greet: "నమస్కారం! నేను StreetConnect సహాయం. ఈ పేజీలోని ప్రతి బటన్, ఫిల్టర్ మరియు ఎంపిక గురించి పూర్తి సమాచారం నా దగ్గర ఉంది. క్రింది చిప్స్ నొక్కండి లేదా ఏదైనా అడగండి!",
    thanks: "ధన్యవాదాలు! ఈ పేజీలోని ఏ ఎంపిక గురించి అయినా ఎప్పుడైనా అడగండి.",
    openNow: "లైవ్ ఫలితాలు:",
    noOpenMatch: "సరిపోయే స్టాళ్లు లేవు. చాయ్, దోస, టమోటా లేదా మామిడి అని వెతకండి.",
    noComplaints: "మీ ఖాతాలో ఫిర్యాదులు నమోదు కాలేదు.",
    yourComplaints: "మీ ఇటీవలి ఫిర్యాదులు:",
    muniBrief: "మున్సిపాలిటీ లైవ్ నివేదిక:",
    muniActiveV: "యాక్టివ్ వ్యాపారులు",
    muniSusp: "సస్పెండ్",
    muniOpenC: "తెరిచిన ఫిర్యాదులు",
    muniHigh: "అత్యవసరం",
    muniHygDue: "పరిశుభ్రత తనిఖీలు బాకీ/ముగిసినవి",
    muniHighList: "అత్యవసర ఫిర్యాదులు",
    stallAuditOk: "మీ స్టాల్ ప్రొఫైల్ 100% సిద్ధంగా ఉంది!",
    stallAuditTitle: "{name} కోసం లైవ్ ఆడిట్ (స్కోర్ {score}/100):",
    pts: "పాయింట్లు",
    auditChecks: [
      "నా డ్యాష్‌బోర్డ్‌లో ప్రధాన స్టాల్ ఫోటోను జోడించండి.",
      "నా డ్యాష్‌బోర్డ్‌లో మీ స్టాల్ వివరణను వ్రాయండి.",
      "వివరణతో కనీసం 3 మెనూ ఐటమ్స్ జోడించండి.",
      "కనీసం ఒక మెనూ ఐటమ్‌కు ఫోటో జోడించండి.",
      "కస్టమర్లకు కనిపించడానికి మీ స్టాల్‌ను తెరవండి.",
      "మున్సిపాలిటీ నుండి కొత్త పరిశుభ్రత తనిఖీ పొందండి.",
      "కస్టమర్ దృశ్యమానతలో సమీక్షలకు ప్రత్యుత్తరం ఇవ్వండి."
    ],
    vendorVisibleYes: "మీ స్టాల్ \"{name}\" ({id}) ఆమోదించబడింది మరియు కస్టమర్లకు కనిపిస్తోంది.",
    vendorVisibleClosed: "మీ స్టాల్ \"{name}\" ({id}) ఆమోదించబడింది కానీ మూసి ఉంది. డ్యాష్‌బోర్డ్‌లో 'స్టాల్ తెరవండి' నొక్కండి.",
    vendorVisibleSusp: "మీ స్టాల్ \"{name}\" ({id}) సస్పెండ్ చేయబడింది.",
    howLoginVend: "వ్యాపారి లాగిన్: వ్యాపారి ఐడి లేదా 10 అంకెల మొబైల్ నంబర్ మరియు 4 అంకెల పిన్ నమోదు చేయండి.",
    howLoginCust: "కస్టమర్ లాగిన్: మొబైల్ నంబర్ మరియు పిన్‌తో లాగిన్ అవ్వండి లేదా కొత్త ఖాతా నమోదు చేయండి.",
    howLocation: "స్థాన ఎంపికలు: కస్టమర్లు '🧭 దారి చూపండి' ద్వారా Google Maps తెరవగలరు. వ్యాపారులు GPS లేదా '🗺️ మాన్యువల్‌గా స్థానం ఎంచుకోండి' ఉపయోగించవచ్చు.",
    qrExplain: "QR SVG డౌన్‌లోడ్ చేయండి, స్టాల్ లింక్ కాపీ చేయండి లేదా QR పోస్టర్ ప్రింట్ చేయండి.",
    openToggleExplain: "'స్టాల్ తెరవండి / మూయండి' బటన్ కస్టమర్లకు తక్షణమే చూపిస్తుంది.",
    menuExplain: "మెనూ ఐటమ్ పేరు, ధర, వివరణ, ఫోటో, శాకాహారం/మాంసాహారం జోడించండి మరియు లభ్యత మార్చండి.",
    fssaiExplain: "ఆహార వ్యాపారులు సేవలు → లైసెన్సులు పేజీలో 14 అంకెల FSSAI నంబర్ సేవ్ చేయవచ్చు.",
    visibilityExplain: "వీక్షణలు, QR స్కాన్లు, 100-పాయింట్ల స్కోరు మరియు సమీక్షల ప్రత్యుత్తరాలు చూడండి.",
    tvcExplain: "నగర TVC ఎంచుకోండి, అవసరమైన పత్రాలు, అధికారిక సైట్ మరియు తెలుగు వీడియో గైడ్ చూడండి.",
    schemeDetails: "ప్రభుత్వ పథకాలు: PM SVANidhi (రూ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram మరియు Ayushman Bharat.",
    allStatusExplain: "అన్ని స్థితిగతుల ట్యాబ్‌లో ఫిర్యాదులు, లైసెన్సులు, రుణాలు మరియు పథకాల స్థితి చూడండి.",
    utilKind: { water: "నీటి సరఫరా", electricity: "విద్యుత్", waste: "చెత్త సేకరణ" },
    updatedWord: "నవీకరించబడింది",
    open: "తెరిచి ఉంది",
    closed: "మూసివేయబడింది",
    newLabel: "కొత్తది",
    noticesHead: "తాజా మున్సిపల్ నోటీసులు:",
    noNotices: "ప్రస్తుతం సక్రియ నోటీసులు లేవు.",
    themeLangExplain: "పై బార్ నుండి 6 భాషలు, 4 థీమ్ రంగులు, లైట్/డార్క్ మరియు పాత్రను మార్చండి.",
    rateExplain: "హోమ్ పేజీ క్రింద మీ సమీక్షను సమర్పించండి.",
    discoverSortSearchExplain: "పేరు/ప్రాంతం/వస్తువుతో వెతకండి, రేటింగ్/పరిశుభ్రత/ధర ప్రకారం క్రమబద్ధీకరించండి.",
    complaintFormExplain: "సౌకర్యం, స్థానం, అత్యవసర స్థాయి మరియు ఫోటోతో ఫిర్యాదు సమర్పించండి.",
    muniOverviewExplain: "యాక్టివ్ వ్యాపారులు, అత్యవసర ఫిర్యాదులు, నోటీసులు మరియు పరిశుభ్రత స్కోర్లు నిర్వహించండి.",
    muniVendorsExplain: "వ్యాపారులను ఆమోదించండి లేదా సస్పెండ్ చేయండి.",
    muniComplaintsExplain: "ఫిర్యాదు స్థితి నవీకరించి పురోగతి జోడించండి.",
    cst: ["సమర్పించబడింది", "పరిశీలనలో ఉంది", "పురోగతిలో ఉంది", "పరిష్కరించబడింది"],
    fallback: "నేను StreetConnect సహాయం ({role} · {view}). ఈ పేజీలోని ప్రతి ఎంపిక కోసం క్రింది బటన్లను నొక్కండి!"
  },
  ta: {
    roles: { customer: "வாடிக்கையாளர்", vendor: "வியாபாரி", municipality: "நகராட்சி" },
    greet: "வணக்கம்! நான் StreetConnect உதவி. இந்தப் பக்கத்தில் உள்ள ஒவ்வொரு பொத்தான், வடிகட்டி மற்றும் விருப்பத்தைப் பற்றிய முழுத் தகவலும் என்னிடம் உள்ளது. கீழே உள்ள விருப்பங்களைத் தட்டவும் அல்லது கேளுங்கள்!",
    thanks: "நன்றி! இந்தப் பக்கத்தின் எந்த விருப்பத்தைப் பற்றியும் எப்போது வேண்டுமானாலும் கேளுங்கள்.",
    openNow: "நேரலை முடிவுகள்:",
    noOpenMatch: "பொருந்தும் கடைகள் இல்லை. சாய், தோசை, தக்காளி, மாம்பழம் எனத் தேடுங்கள்.",
    noComplaints: "உங்கள் கணக்கில் புகார்கள் இல்லை.",
    yourComplaints: "உங்கள் சமீபத்திய புகார்கள்:",
    muniBrief: "நகராட்சி நேரலை அறிக்கை:",
    muniActiveV: "செயலில் உள்ள வியாபாரிகள்",
    muniSusp: "இடைநீக்கம்",
    muniOpenC: "திறந்த புகார்கள்",
    muniHigh: "அதிக அவசரம்",
    muniHygDue: "சுகாதார ஆய்வு நிலுவை/காலாவதி",
    muniHighList: "அதிக அவசரம்",
    stallAuditOk: "உங்கள் கடை சுயவிவரம் 100% தயாராக உள்ளது!",
    stallAuditTitle: "{name} க்கான நேரலை தணிக்கை (மதிப்பெண் {score}/100):",
    pts: "புள்ளிகள்",
    auditChecks: [
      "என் முகப்புப் பலகையில் முதன்மை கடைப் படத்தைச் சேர்க்கவும்.",
      "என் முகப்புப் பலகையில் கடை விளக்கத்தை எழுதுங்கள்.",
      "விளக்கத்துடன் குறைந்தது 3 மெனு பொருட்களைச் சேர்க்கவும்.",
      "குறைந்தது ஒரு மெனு பொருளில் படத்தைச் சேர்க்கவும்.",
      "வாடிக்கையாளர்கள் பார்க்க கடையைத் திறந்து வைக்கவும்.",
      "நகராட்சியிடம் புதிய சுகாதார ஆய்வுக்குக் கோரவும்.",
      "வாடிக்கையாளர் பார்வையில் மதிப்புரைகளுக்குப் பதிலளிக்கவும்."
    ],
    vendorVisibleYes: "உங்கள் கடை \"{name}\" ({id}) அங்கீகரிக்கப்பட்டு திறந்துள்ளது, வாடிக்கையாளர்களுக்குத் தெரிகிறது.",
    vendorVisibleClosed: "உங்கள் கடை \"{name}\" ({id}) அங்கீகரிக்கப்பட்டது ஆனால் மூடப்பட்டுள்ளது. 'கடையைத் திற' என்பதை அழுத்தவும்.",
    vendorVisibleSusp: "உங்கள் கடை \"{name}\" ({id}) இடைநீக்கம் செய்யப்பட்டுள்ளது.",
    howLoginVend: "வியாபாரி உள்நுழைவு: வியாபாரி எண் அல்லது 10 இலக்க கைபேசி எண் மற்றும் 4 இலக்க பின் உள்ளிடவும்.",
    howLoginCust: "வாடிக்கையாளர் உள்நுழைவு: கைபேசி மற்றும் பின் மூலம் உள்நுழையவும் அல்லது பதிவு செய்யவும்.",
    howLocation: "இட விருப்பங்கள்: வாடிக்கையாளர்கள் '🧭 வழி காட்டு' மூலம் Google Maps திறக்கலாம். வியாபாரிகள் GPS அல்லது '🗺️ கைமுறையாக இடத்தைத் தேர்ந்தெடு' பயன்படுத்தலாம்.",
    qrExplain: "QR SVG பதிவிறக்கவும், கடை இணைப்பை நகலெடுக்கவும் அல்லது QR போஸ்டரை அச்சிடவும்.",
    openToggleExplain: "'கடையைத் திற / மூடு' பொத்தான் நேரலை நிலையை உடனே மாற்றும்.",
    menuExplain: "பொருளின் பெயர், விலை, விளக்கம், படம், சைவம்/அசைவம் சேர்க்கவும் மற்றும் இருப்பை மாற்றவும்.",
    fssaiExplain: "உணவு வியாபாரிகள் சேவைகள் → உரிமங்கள் பக்கத்தில் 14 இலக்க FSSAI எண்ணைச் சேமிக்கலாம்.",
    visibilityExplain: "பார்வைகள், QR ஸ்கேன்கள், 100-புள்ளி மதிப்பெண் மற்றும் மதிப்புரை பதில்களைப் பார்க்கவும்.",
    tvcExplain: "நகர TVC தேர்ந்தெடுக்கவும், தேவையான ஆவணங்கள், அதிகாரப்பூர்வ தளம் மற்றும் தமிழ் வீடியோ வழிகாட்டி பார்க்கவும்.",
    schemeDetails: "அரசு திட்டங்கள்: PM SVANidhi (ரூ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram மற்றும் Ayushman Bharat.",
    allStatusExplain: "அனைத்து நிலைகள் தாவலில் புகார்கள், உரிமங்கள், கடன்கள் மற்றும் திட்டங்களின் நிலைகளைப் பார்க்கவும்.",
    utilKind: { water: "தண்ணீர் விநியோகம்", electricity: "மின்சாரம்", waste: "கழிவு சேகரிப்பு" },
    updatedWord: "புதுப்பிக்கப்பட்டது",
    open: "திறந்துள்ளது",
    closed: "மூடப்பட்டது",
    newLabel: "புதியது",
    noticesHead: "சமீபத்திய நகராட்சி அறிவிப்புகள்:",
    noNotices: "தற்போது அறிவிப்புகள் இல்லை.",
    themeLangExplain: "மேலே உள்ள பட்டியில் 6 மொழிகள், 4 தீம் நிறங்கள், வெளிச்சம்/இருள் மற்றும் பாத்திரத்தை மாற்றலாம்.",
    rateExplain: "முகப்புப் பக்கத்தின் கீழே உங்கள் மதிப்புரையைச் சமர்ப்பிக்கவும்.",
    discoverSortSearchExplain: "பெயர்/பகுதி/பொருள் மூலம் தேடி மதிப்பீடு/சுகாதாரம்/விலை வாரியாக வரிசைப்படுத்தவும்.",
    complaintFormExplain: "வசதி, இடம், அவசரம் மற்றும் புகைப்படத்துடன் புகார் சமர்ப்பிக்கவும்.",
    muniOverviewExplain: "செயலில் உள்ள வியாபாரிகள், அவசர புகார்கள், அறிவிப்புகள் மற்றும் சுகாதார மதிப்பெண்களை நிர்வகிக்கவும்.",
    muniVendorsExplain: "வியாபாரிகளை அங்கீகரிக்கவும் அல்லது இடைநீக்கவும்.",
    muniComplaintsExplain: "புகார் நிலையைப் புதுப்பித்து முன்னேற்றத்தைச் சேர்க்கவும்.",
    cst: ["சமர்ப்பிக்கப்பட்டது", "பரிசீலனையில்", "செயல்பாட்டில்", "தீர்க்கப்பட்டது"],
    fallback: "நான் StreetConnect உதவி ({role} · {view}). இந்தப் பக்கத்தின் ஒவ்வொரு விருப்பத்தையும் அறிய கீழே தட்டவும்!"
  },
  ml: {
    roles: { customer: "ഉപഭോക്താവ്", vendor: "വ്യാപാരി", municipality: "നഗരസഭ" },
    greet: "നമസ്കാരം! ഞാൻ StreetConnect സഹായമാണ്. ഈ പേജിലെ എല്ലാ ബട്ടണുകളെയും ഫിൽട്ടറുകളെയും കുറിച്ചുള്ള പൂർണ്ണ വിവരങ്ങൾ എനിക്കറിയാം. താഴെയുള്ള ഓപ്ഷനുകൾ തിരഞ്ഞെടുക്കുകയോ ചോദ്യം ചോദിക്കുകയോ ചെയ്യുക!",
    thanks: "സ്വാഗതം! ഈ പേജിലെ ഏത് ഓപ്ഷനെക്കുറിച്ചും എപ്പോൾ വേണമെങ്കിലും ചോദിക്കാം.",
    openNow: "തത്സമയ ഫലങ്ങൾ:",
    noOpenMatch: "അനുയോജ്യമായ കടകൾ കണ്ടെത്തിയില്ല. ചായ, ദോശ, തക്കാളി, മാങ്ങ എന്നിവ തിരയുക.",
    noComplaints: "നിങ്ങളുടെ അക്കൗണ്ടിൽ പരാതികളൊന്നുമില്ല.",
    yourComplaints: "നിങ്ങളുടെ അടുത്തകാലത്തെ പരാതികൾ:",
    muniBrief: "നഗരസഭ ലൈവ് റിപ്പോർട്ട്:",
    muniActiveV: "സജീവ വ്യാപാരികൾ",
    muniSusp: "സസ്പെൻഡ്",
    muniOpenC: "തുറന്ന പരാതികൾ",
    muniHigh: "അടിയന്തരം",
    muniHygDue: "ശുചിത്വ പരിശോധന ബാക്കി/കാലഹരണപ്പെട്ടത്",
    muniHighList: "അടിയന്തരം",
    stallAuditOk: "നിങ്ങളുടെ കടയുടെ പ്രൊഫൈൽ 100% പൂർണ്ണമാണ്!",
    stallAuditTitle: "{name} എന്നതിനുള്ള ലൈവ് ഓഡിറ്റ് (സ്കോർ {score}/100):",
    pts: "പോയിന്റ്",
    auditChecks: [
      "എന്റെ ഡാഷ്ബോർഡിൽ പ്രധാന കട ഫോട്ടോ ചേർക്കുക.",
      "എന്റെ ഡാഷ്ബോർഡിൽ കടയെക്കുറിച്ചുള്ള വിവരണം എഴുതുക.",
      "വിവരണത്തോടെ കുറഞ്ഞത് 3 മെനു ഇനങ്ങൾ ചേർക്കുക.",
      "കുറഞ്ഞത് ഒരു മെനു ഇനത്തിനെങ്കിലും ഫോട്ടോ ചേർക്കുക.",
      "ഉപഭോക്താക്കൾക്ക് കാണാൻ കട തുറന്നിടുക.",
      "നഗരസഭയിൽ നിന്ന് പുതിയ ശുചിത്വ പരിശോധന നേടുക.",
      "ഉപഭോക്തൃ ദൃശ്യതയിൽ അവലോകനങ്ങൾക്ക് മറുപടി നൽകുക."
    ],
    vendorVisibleYes: "നിങ്ങളുടെ കട \"{name}\" ({id}) അംഗീകൃതവും തുറന്നതുമാണ്, ഉപഭോക്താക്കൾക്ക് കാണാം.",
    vendorVisibleClosed: "നിങ്ങളുടെ കട \"{name}\" ({id}) അംഗീകൃതമാണ് പക്ഷേ അടച്ചിരിക്കുകയാണ്. 'കട തുറക്കുക' അമർത്തുക.",
    vendorVisibleSusp: "നിങ്ങളുടെ കട \"{name}\" ({id}) സസ്പെൻഡ് ചെയ്തിരിക്കുകയാണ്.",
    howLoginVend: "വ്യാപാരി ലോഗിൻ: വ്യാപാരി ഐഡി അല്ലെങ്കിൽ 10 അക്ക മൊബൈൽ നമ്പറും 4 അക്ക പിന്നും നൽകുക.",
    howLoginCust: "ഉപഭോക്തൃ ലോഗിൻ: മൊബൈലും പിന്നും ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക അല്ലെങ്കിൽ രജിസ്റ്റർ ചെയ്യുക.",
    howLocation: "ലൊക്കേഷൻ ഓപ്ഷനുകൾ: ഉപഭോക്താക്കൾക്ക് '🧭 വഴി കാണിക്കുക' വഴി Google Maps തുറക്കാം. വ്യാപാരികൾക്ക് GPS അല്ലെങ്കിൽ '🗺️ സ്ഥലം സ്വമേധയാ തിരഞ്ഞെടുക്കുക' ഉപയോഗിക്കാം.",
    qrExplain: "QR SVG ഡൗൺലോഡ് ചെയ്യുക, ലിങ്ക് പകർത്തുക, അല്ലെങ്കിൽ QR പോസ്റ്റർ പ്രിന്റ് ചെയ്യുക.",
    openToggleExplain: "'കട തുറക്കുക / അടയ്ക്കുക' ബട്ടൺ തത്സമയ നില മാറ്റുന്നു.",
    menuExplain: "ഇനത്തിന്റെ പേര്, വില, വിവരണം, ഫോട്ടോ, വെജ്/നോൺ-വെജ് എന്നിവ ചേർക്കുക.",
    fssaiExplain: "ഭക്ഷണ വ്യാപാരികൾക്ക് 14 അക്ക FSSAI നമ്പർ സേവനങ്ങൾ → ലൈസൻസുകൾ പേജിൽ സേവ് ചെയ്യാം.",
    visibilityExplain: "കാഴ്ചകൾ, QR സ്കാനുകൾ, 100-പോയിന്റ് സ്കോർ, അവലോകന മറുപടികൾ എന്നിവ കാണുക.",
    tvcExplain: "നഗര TVC തിരഞ്ഞെടുക്കുക, ആവശ്യമായ രേഖകൾ, ഔദ്യോഗിക സൈറ്റ്, മലയാളം വീഡിയോ ഗൈഡ് എന്നിവ കാണുക.",
    schemeDetails: "സർക്കാർ പദ്ധതികൾ: PM SVANidhi (രൂ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram, Ayushman Bharat.",
    allStatusExplain: "എല്ലാ നിലകളും ടാബിൽ പരാതികൾ, ലൈസൻസുകൾ, വായ്പകൾ, പദ്ധതികൾ എന്നിവയുടെ നില കാണാം.",
    utilKind: { water: "ജലവിതരണം", electricity: "വൈദ്യുതി", waste: "മാലിന്യ ശേഖരണം" },
    updatedWord: "അപ്ഡേറ്റ് ചെയ്തു",
    open: "തുറന്നിരിക്കുന്നു",
    closed: "അടച്ചു",
    newLabel: "പുതിയത്",
    noticesHead: "പുതിയ നഗരസഭാ അറിയിപ്പുകൾ:",
    noNotices: "നിലവിൽ അറിയിപ്പുകളില്ല.",
    themeLangExplain: "മുകളിൽ നിന്ന് 6 ഭാഷകൾ, 4 തീം നിറങ്ങൾ, ലൈറ്റ്/ഡാർക്ക് മോഡ്, റോൾ എന്നിവ മാറ്റുക.",
    rateExplain: "ഹോം പേജിന്റെ താഴെ നിങ്ങളുടെ അവലോകനം സമർപ്പിക്കുക.",
    discoverSortSearchExplain: "പേര്/പ്രദേശം/ഉൽപ്പന്നം തിരയുക, റേറ്റിംഗ്/ശുചിത്വം/വില അനുസരിച്ച് ക്രമീകരിക്കുക.",
    complaintFormExplain: "സൗകര്യം, സ്ഥലം, അടിയന്തരാവസ്ഥ, ഫോട്ടോ എന്നിവ നൽകി പരാതി സമർപ്പിക്കുക.",
    muniOverviewExplain: "സജീവ വ്യാപാരികൾ, അടിയന്തര പരാതികൾ, അറിയിപ്പുകൾ, ശുചിത്വ സ്കോർ എന്നിവ കൈകാര്യം ചെയ്യുക.",
    muniVendorsExplain: "വ്യാപാരികളെ അംഗീകരിക്കുകയോ സസ്പെൻഡ് ചെയ്യുകയോ ചെയ്യുക.",
    muniComplaintsExplain: "പരാതി നില അപ്ഡേറ്റ് ചെയ്ത് പുരോഗതി ചേർക്കുക.",
    cst: ["സമർപ്പിച്ചു", "പരിശോധനയിൽ", "പുരോഗതിയിൽ", "പരിഹരിച്ചു"],
    fallback: "ഞാൻ StreetConnect സഹായമാണ് ({role} · {view}). ഈ പേജിലെ എല്ലാ ഓപ്ഷനുകളും അറിയാൻ താഴെ ടാപ്പ് ചെയ്യുക!"
  }
};

const PAGE_GUIDES = {
  en: {
    home: "Home Page Guide — All Options:\n• Role Switcher (top): Switch between Home, Customer, Vendor, and Municipality.\n• Controls (top-right): 6 Languages, 4 Theme Accents (Cobalt/Emerald/Indigo/Sunset), Light/Dark toggle.\n• Hero CTAs: 'Register as Vendor →' and 'Explore Vendors'.\n• Live Metrics + 3 Role Cards + 'Rate your experience' feedback box.",
    discover: "Customer → Discover — All Options:\n• Top Green Pill: Total open stalls right now + live municipal notices banner.\n• Search & Filter Bar: Search vendor/item/area, Sort (Top rated / Highest hygiene / Lowest avg price), 'Open now' toggle, Category pills (Food, Vegetables, Fruits, Flowers, Clothing, Other).\n• Each Stall Card: Hygiene score badge, 'View & review' (full menu, gallery photos & post review), and '🧭 Get directions' (one-tap current GPS → Google Maps).",
    services: "Customer → Water & waste — All Options:\n• Live neighbourhood tables for Water supply 💧, Electricity ⚡, and Waste pickup 🗑️ published by the Municipality, plus latest Municipal notices.",
    support_c: "Customer → Complaints — All Options:\n• Your name, Facility / service dropdown (select 'Other' for a custom topic), Location, Urgency (Low/Medium/High), Description, optional Issue photo upload, and Submit complaint.",
    about_c: "Customer → Complaint status — All Options:\n• Summary counters across all 4 stages (Submitted → Under review → In progress → Resolved) + live cards showing municipality notes and photo updates.",
    clogin: "Customer Login — All Options:\n• Switch tab between Customer login and Register.\n• Enter your 10-digit mobile number and 4-digit PIN (tap eye icon to show/hide PIN) → Log in to unlock Discover, Water & waste, and Complaints.",
    cregister: "Customer Registration — All Options:\n• Enter Full name, 10-digit Indian mobile number, optional Saved address, Create 4-digit PIN & Confirm PIN → Register immediately creates and signs in your account.",
    login: "Vendor Login — All Options:\n• Switch tab between Vendor login and Register.\n• Sign in with either Vendor ID (e.g. V1002) OR your 10-digit registered mobile number + 4-digit PIN (with eye toggle).",
    register: "Vendor Registration — All Options:\n• Fill Owner Name, Stall Name, Category, Area, City, 6-digit Postal Code, 10-digit Mobile, optional Email, Create & Confirm 4-digit PIN.\n• Stall Location: '📍 Use my current location' (GPS) OR '🗺️ Choose location manually' (street/market search).\n• Optional stall photo → Submit receives your Vendor ID and publishes live immediately.",
    dash: "Vendor → My dashboard — All Options:\n• Status & Open/Close Stall toggle + Vendor ID.\n• QR Panel: Download QR SVG, Copy stall link, Print QR poster.\n• Stall Photos: Add/remove main photo & up to 6 gallery photos.\n• About My Stall & Edit Stall Details (GPS or Manual Location).\n• Products & Prices: Add items (Veg/Non-veg + photo), Mark sold out / available, or Remove.",
    delivery: "Vendor → Delivery apps (Swiggy & Zomato) — 2 Simple Tabs:\n• Live orders: View incoming, in-kitchen & completed orders, try '+ Demo order', Print KOT, open delivery Google Maps ↗, and click Accept / Mark ready / Mark delivered / Decline.\n• Connect apps: 1. Enter your Swiggy & Zomato Partner Restaurant ID & open official Partner portals (plus collapsible Webhook URL for POS). 2. Watch complete YouTube video guides.",
    visibility: "Vendor → Customer visibility — All Options:\n• 4 Live Counters: Profile views, QR scans, Total reviews, Average rating.\n• Customer gain (in days): daily Search & Directory, QR Scans, and Shared Links counts & visual bars (7 / 14 / 30 days).\n• Visibility Score (out of 100) + 'How to grow' action list & Traffic sources chart.\n• Customer gain & growth tools: publish Today's customer offer (shows on Discover), Share on WhatsApp, Copy customer invite, Print QR poster, Open Google Maps pin.\n• Customer reviews list with direct Reply boxes.",
    utilities: "Vendor → Water, waste & electricity — All Options:\n• Live area-wise Water 💧, Electricity ⚡, and Waste 🗑️ timings published by the municipality + Civic notices banner.",
    "support_v:complaints": "Services → Complaints Tab — All Options:\n• Full-screen Services workspace with '← Back' button and 5 Services tabs.\n• File a new facility complaint (choose 'Other' for custom issue, urgency, location, optional photo) — once submitted, view its live progress in All status.",
    "support_v:licence": "Services → Licences Tab — All Options:\n• Food vendors can enter and save their 14-digit FSSAI registration number.\n• Choose your City in the Town Vending Committee dropdown, inspect required documents, open the official city authority website, and watch step-by-step video guides.",
    "support_v:loans": "Services → Loans Tab — All Options:\n• Browse official collateral-free schemes (PM SVANidhi & PM MUDRA Yojana) with exact loan tranches, eligibility, documents checklist, official portals, and video guides.",
    "support_v:schemes": "Services → Schemes Tab — All Options:\n• Filter official government programs (All, Loans, Insurance & pension, Registration & licences, Health), expand cards for full eligibility/docs/steps, and launch official portals.",
    "support_v:status": "Services → All status Tab — Applied Services Only:\n• Displays only applied/submitted Complaints, saved Licences/FSSAI, and submitted Loan applications with live progress tracking. Filter cleanly at the top.",
    dlogin: "Department Login — All Options:\n• Sign in with municipality Department ID and password (eye icon toggles visibility) to open Overview, Vendors, Utilities, Complaints, and Tracking.",
    overview: "Municipality → Overview — All Options:\n• 4 KPI summary cards (Active vendors, Suspended/Pending, Open complaints, Resolved).\n• High-urgency complaints queue + 'Manage all complaints'.\n• Broadcast Notice form (Notice / Water / Waste) & Delete notices.\n• Hygiene Inspections table: update any vendor's score (1–5) live.",
    approvals: "Municipality → Vendors — All Options:\n• Vendor status summary + Filter pills (All / Approved / Suspended / Pending).\n• Table actions: 'Suspend' removes a vendor from Customers immediately; 'Approve' restores live customer visibility.",
    muni_tm: "Municipality → Water / Electricity / Waste — All Options:\n• Edit today's timing strings for every area and click 'Save timings' — updates sync in real time to all Vendors and Customers.",
    complaints_m: "Municipality → Complaints — All Options:\n• Inspect citizen/vendor issue details & photos, advance status dropdown (Submitted → Under review → In progress → Resolved), and add progress notes with optional photo.",
    about_m: "Municipality → Tracking — All Options:\n• Live complaint metrics (Open complaints, Resolution rate %, Active vendors, Active notices) + visual progress bars by Stage and by Facility."
  },
  hi: {
    home: "होम पेज के सभी विकल्प: ऊपर भूमिका स्विचर, 6 भाषाएँ, 4 थीम रंग, लाइट/डार्क बटन, 'विक्रेता के रूप में पंजीकरण', 'विक्रेताओं को देखें', लाइव आँकड़े और अनुभव समीक्षा फ़ॉर्म।",
    discover: "खोजें पेज के सभी विकल्प: खोज बार, क्रमबद्ध मेन्यू (रेटिंग/स्वच्छता/कीमत), 'अभी खुले' फ़िल्टर, श्रेणी बटन, स्वच्छता बैज, 'देखें और समीक्षा करें' और '🧭 रास्ता देखें' (ऑटो GPS Google Maps)।",
    services: "पानी और कचरा के सभी विकल्प: हर क्षेत्र का आज का पानी, बिजली व कचरा समय और नगर पालिका सूचनाएँ।",
    support_c: "शिकायतें के सभी विकल्प: नाम, सुविधा ('अन्य' पर कस्टम विषय), स्थान, प्राथमिकता, विवरण और वैकल्पिक फोटो।",
    about_c: "शिकायत स्थिति के सभी विकल्प: 4 चरणों की संख्या और नगर पालिका के लाइव अपडेट।",
    clogin: "ग्राहक लॉगिन के सभी विकल्प: लॉगिन/पंजीकरण स्विच, 10 अंकों का मोबाइल, 4 अंकों का पिन (आँख आइकन सहित)।",
    cregister: "ग्राहक पंजीकरण के सभी विकल्प: नाम, मोबाइल, डिलीवरी पता, पिन बनाएँ व पुष्टि करें।",
    login: "विक्रेता लॉगिन के सभी विकल्प: विक्रेता आईडी या 10 अंकों का मोबाइल नंबर और 4 अंकों का पिन।",
    register: "विक्रेता पंजीकरण के सभी विकल्प: मालिक व दुकान विवरण, '📍 मेरा वर्तमान स्थान उपयोग करें' (GPS) और '🗺️ मैन्युअल रूप से स्थान चुनें', फोटो, पिन और तुरंत लाइव आईडी।",
    dash: "मेरे डैशबोर्ड के सभी विकल्प: दुकान खोलें/बंद करें, QR SVG डाउनलोड/लिंक कॉपी/पोस्टर प्रिंट, फोटो गैलरी, विवरण व स्थान संपादन, और मेनू आइटम प्रबंधन।",
    delivery: "डिलीवरी ऐप (Swiggy व Zomato): 1. लाइव ऑर्डर में ग्राहक, पता व आइटम देखें, '+ डेमो ऑर्डर' आज़माएँ और स्वीकार/तैयार करें। 2. ऐप जोड़ें में पार्टनर पोर्टल खोलें, आउटलेट आईडी सहेजें और संपूर्ण YouTube वीडियो गाइड देखें।",
    visibility: "ग्राहक दृश्यता के सभी विकल्प: व्यू, QR स्कैन, कुल समीक्षाएँ, रेटिंग, 100-अंक स्कोर, ट्रैफ़िक स्रोत और समीक्षाओं के उत्तर।",
    utilities: "पानी, कचरा और बिजली के सभी विकल्प: अपने क्षेत्र के आज के सरकारी समय और सूचनाएँ।",
    "support_v:complaints": "सेवाएँ → शिकायतें टैब: '← वापस' बटन, ऊपर 5 टैब और नई शिकायत फ़ॉर्म (जमा करने के बाद सभी स्थिति में ट्रैक करें)।",
    "support_v:licence": "सेवाएँ → लाइसेंस टैब: शहर चुनें, आवश्यक दस्तावेज़ देखें, आधिकारिक वेबसाइट और हिंदी/अंग्रेज़ी वीडियो गाइड खोलें।",
    "support_v:loans": "सेवाएँ → ऋण टैब: PM SVANidhi और PM MUDRA ऋण चरण, पात्रता, दस्तावेज़ और आधिकारिक पोर्टल।",
    "support_v:schemes": "सेवाएँ → योजनाएँ टैब: श्रेणी फ़िल्टर (ऋण, बीमा, पंजीकरण, स्वास्थ्य), पात्रता व आवेदन चरण।",
    "support_v:status": "सेवाएँ → सभी स्थिति टैब: केवल आपकी दर्ज शिकायतें, सहेजे गए लाइसेंस/FSSAI और जमा ऋण आवेदन।",
    dlogin: "विभाग लॉगिन: नगर पालिका विभाग आईडी और पासवर्ड।",
    overview: "नगर पालिका सारांश: 4 प्रमुख कार्ड, उच्च प्राथमिकता शिकायतें, सूचना प्रसारण और 1–5 स्वच्छता स्कोर।",
    approvals: "विक्रेता पृष्ठ: सभी/स्वीकृत/निलंबित/लंबित फ़िल्टर और स्वीकृत/निलंबित कार्रवाई।",
    muni_tm: "समय प्रबंधन: हर क्षेत्र का पानी, बिजली व कचरा समय अपडेट कर सहेजें।",
    complaints_m: "शिकायत प्रबंधन: स्थिति अपडेट करें और फोटो के साथ प्रगति जोड़ें।",
    about_m: "ट्रैकिंग: समाधान दर %, चरण और सुविधा-वार चार्ट।"
  },
  kn: {
    home: "ಮುಖಪುಟದ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಮೇಲಿನ ಪಾತ್ರ ಬದಲಾವಣೆ, 6 ಭಾಷೆಗಳು, 4 ಥೀಮ್ ಬಣ್ಣಗಳು, ತಿಳಿ/ಗಾಢ ಮೋಡ್, ನೋಂದಣಿ/ಅನ್ವೇಷಣೆ ಬಟನ್‌ಗಳು, ಅಂಕಿಅಂಶಗಳು ಮತ್ತು ವಿಮರ್ಶೆ ಫಾರ್ಮ್.",
    discover: "ಹುಡುಕಿ ಪುಟದ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಹುಡುಕಾಟ, ವಿಂಗಡಣೆ, 'ಈಗ ತೆರೆದಿದೆ' ಮತ್ತು ವರ್ಗದ ಫಿಲ್ಟರ್‌ಗಳು, ಸ್ವಚ್ಛತಾ ಬ್ಯಾಡ್ಜ್, 'ನೋಡಿ ಮತ್ತು ವಿಮರ್ಶಿಸಿ' ಮತ್ತು '🧭 ದಾರಿ ತೋರಿಸಿ' (ಸ್ವಯಂ GPS Google Maps).",
    services: "ನೀರು ಮತ್ತು ಕಸದ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಪ್ರದೇಶವಾರು ಇಂದಿನ ನೀರು, ವಿದ್ಯುತ್, ಕಸ ಸಂಗ್ರಹ ಸಮಯ ಮತ್ತು ಸೂಚನೆಗಳು.",
    support_c: "ದೂರುಗಳ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಸೌಲಭ್ಯ ('ಇತರೆ' ಆಯ್ಕೆಯಲ್ಲಿ ಕಸ್ಟಮ್ ವಿಷಯ), ಸ್ಥಳ, ತುರ್ತು ಮತ್ತು ಫೋಟೋ.",
    about_c: "ದೂರಿನ ಸ್ಥಿತಿಯ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: 4 ಹಂತಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ನಗರಪಾಲಿಕೆ ಪ್ರಗತಿ ಟಿಪ್ಪಣಿಗಳು.",
    clogin: "ಗ್ರಾಹಕ ಲಾಗಿನ್ ಆಯ್ಕೆಗಳು: ಲಾಗಿನ್/ನೋಂದಣಿ ಟ್ಯಾಬ್, 10 ಅಂಕಿಯ ಮೊಬೈಲ್, 4 ಅಂಕಿಯ ಪಿನ್ (ಕಣ್ಣಿನ ಐಕಾನ್).",
    cregister: "ಗ್ರಾಹಕ ನೋಂದಣಿ ಆಯ್ಕೆಗಳು: ಹೆಸರು, ಮೊಬೈಲ್, ವಿಳಾಸ, ಪಿನ್ ರಚನೆ ಮತ್ತು ದೃಢೀಕರಣ.",
    login: "ವ್ಯಾಪಾರಿ ಲಾಗಿನ್ ಆಯ್ಕೆಗಳು: ವ್ಯಾಪಾರಿ ಐಡಿ ಅಥವಾ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4 ಅಂಕಿಯ ಪಿನ್.",
    register: "ವ್ಯಾಪಾರಿ ನೋಂದಣಿ ಆಯ್ಕೆಗಳು: ಅಂಗಡಿ ವಿವರ, '📍 ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ' ಮತ್ತು '🗺️ ಸ್ಥಳವನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ', ಫೋಟೋ ಮತ್ತು ಪಿನ್.",
    dash: "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಆಯ್ಕೆಗಳು: ಅಂಗಡಿ ತೆರೆಯಿರಿ/ಮುಚ್ಚಿ, QR SVG/ಲಿಂಕ್/ಪೋಸ್ಟರ್ ಪ್ರಿಂಟ್, ಫೋಟೋ ಗ್ಯಾಲರಿ, ವಿವರ/ಸ್ಥಳ ತಿದ್ದುಪಡಿ ಮತ್ತು ಮೆನು ಐಟಂಗಳು.",
    delivery: "ಡೆಲಿವರಿ ಆ್ಯಪ್‌ಗಳು (Swiggy & Zomato): 1. ಲೈವ್ ಆರ್ಡರ್‌ಗಳಲ್ಲಿ ಗ್ರಾಹಕರು, ವಿಳಾಸ ಮತ್ತು ಐಟಂ ನೋಡಿ, '+ ಡೆಮೊ ಆರ್ಡರ್' ಪ್ರಯತ್ನಿಸಿ ಮತ್ತು ಸ್ವೀಕರಿಸಿ. 2. ಆ್ಯಪ್‌ಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಔಟ್‌ಲೆಟ್ ಐಡಿ ಉಳಿಸಿ ಮತ್ತು YouTube ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ.",
    visibility: "ಗ್ರಾಹಕರ ಗೋಚರತೆ ಆಯ್ಕೆಗಳು: ವೀಕ್ಷಣೆಗಳು, QR ಸ್ಕ್ಯಾನ್, ವಿಮರ್ಶೆಗಳು, 100-ಅಂಕ ಸ್ಕೋರ್, ಟ್ರಾಫಿಕ್ ಮೂಲಗಳು ಮತ್ತು ವಿಮರ್ಶೆ ಉತ್ತರಗಳು.",
    utilities: "ನೀರು, ಕಸ ಮತ್ತು ವಿದ್ಯುತ್ ಆಯ್ಕೆಗಳು: ನಿಮ್ಮ ಪ್ರದೇಶದ ಇಂದಿನ ಸಮಯಗಳು ಮತ್ತು ಸೂಚನೆಗಳು.",
    "support_v:complaints": "ಸೇವೆಗಳು → ದೂರುಗಳು ಟ್ಯಾಬ್: '← ಹಿಂದೆ' ಬಟನ್, 5 ಟ್ಯಾಬ್‌ಗಳು ಮತ್ತು ದೂರು ಸಲ್ಲಿಕೆ ಫಾರ್ಮ್ (ಸಲ್ಲಿಸಿದ ನಂತರ ಎಲ್ಲಾ ಸ್ಥಿತಿಯಲ್ಲಿ ನೋಡಿ).",
    "support_v:licence": "ಸೇವೆಗಳು → ಪರವಾನಗಿಗಳು ಟ್ಯಾಬ್: ನಗರದ TVC ಆಯ್ಕೆಮಾಡಿ, ಅಗತ್ಯ ದಾಖಲೆಗಳು, ಅಧಿಕೃತ ಸೈಟ್ ಮತ್ತು ಕನ್ನಡ ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ.",
    "support_v:loans": "ಸೇವೆಗಳು → ಸಾಲ ಟ್ಯಾಬ್: PM SVANidhi ಮತ್ತು PM MUDRA ಸಾಲದ ವಿವರ, ಅರ್ಹತೆ ಮತ್ತು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳು.",
    "support_v:schemes": "ಸೇವೆಗಳು → ಯೋಜನೆಗಳು ಟ್ಯಾಬ್: ವರ್ಗದ ಫಿಲ್ಟರ್ ಮತ್ತು ಎಲ್ಲಾ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ.",
    "support_v:status": "ಸೇವೆಗಳು → ಎಲ್ಲಾ ಸ್ಥಿತಿ ಟ್ಯಾಬ್: ನೀವು ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ ದೂರುಗಳು, ಪರವಾನಗಿ/FSSAI ಮತ್ತು ಸಾಲದ ಅರ್ಜಿಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ.",
    dlogin: "ಇಲಾಖೆ ಲಾಗಿನ್: ಇಲಾಖೆ ಐಡಿ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್.",
    overview: "ನಗರಪಾಲಿಕೆ ಸಾರಾಂಶ: 4 ಕಾರ್ಡ್‌ಗಳು, ತುರ್ತು ದೂರುಗಳು, ಸೂಚನೆ ಪ್ರಕಟಣೆ ಮತ್ತು 1–5 ಸ್ವಚ್ಛತಾ ಅಂಕ.",
    approvals: "ವ್ಯಾಪಾರಿಗಳು: ಫಿಲ್ಟರ್ ಮತ್ತು ಅನುಮೋದಿಸಿ/ಅಮಾನತುಗೊಳಿಸಿ ಬಟನ್‌ಗಳು.",
    muni_tm: "ಸಮಯ ಸಂಪಾದನೆ: ನೀರು, ವಿದ್ಯುತ್ ಮತ್ತು ಕಸ ಸಂಗ್ರಹ ಸಮಯ ಉಳಿಸಿ.",
    complaints_m: "ದೂರು ನಿರ್ವಹಣೆ: ಸ್ಥಿತಿ ಬದಲಿಸಿ ಮತ್ತು ಪ್ರಗತಿ ಫೋಟೋ/ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ.",
    about_m: "ಟ್ರ್ಯಾಕಿಂಗ್: ಪರಿಹಾರ ದರ %, ಹಂತಗಳು ಮತ್ತು ಸೌಲಭ್ಯವಾರು ಪಟ್ಟಿ."
  },
  te: {
    home: "హోమ్ పేజీ ఎంపికలు: పాత్ర మార్పు, 6 భాషలు, 4 థీమ్ రంగులు, లైట్/డార్క్, నమోదు/వెతకండి మరియు సమీక్ష ఫారమ్.",
    discover: "వెతకండి ఎంపికలు: శోధన, క్రమబద్ధీకరణ, ఇప్పుడు తెరిచినవి, వర్గాలు, పరిశుభ్రత బ్యాడ్జ్, మెనూ & Google Maps 'దారి చూపండి'.",
    services: "నీరు & చెత్త ఎంపికలు: నేటి నీరు, విద్యుత్, చెత్త సమయాలు మరియు నోటీసులు.",
    support_c: "ఫిర్యాదులు ఎంపికలు: సౌకర్యం, స్థానం, అత్యవసర స్థాయి, ఫోటో మరియు సమర్పణ.",
    about_c: "ఫిర్యాదు స్థితి ఎంపికలు: 4 దశల సంఖ్య మరియు మున్సిపల్ అప్‌డేట్స్.",
    clogin: "కస్టమర్ లాగిన్ ఎంపికలు: లాగిన్/నమోదు ట్యాబ్, మొబైల్, 4 అంకెల పిన్.",
    cregister: "కస్టమర్ నమోదు ఎంపికలు: పూర్తి పేరు, మొబైల్, చిరునామా మరియు పిన్.",
    login: "వ్యాపారి లాగిన్ ఎంపికలు: వ్యాపారి ఐడి లేదా మొబైల్ నంబర్ మరియు 4 అంకెల పిన్.",
    register: "వ్యాపారి నమోదు ఎంపికలు: స్టాల్ వివరాలు, '📍 నా ప్రస్తుత స్థానాన్ని ఉపయోగించు' మరియు '🗺️ మాన్యువల్‌గా స్థానం ఎంచుకోండి', ఫోటో.",
    dash: "నా డ్యాష్‌బోర్డ్ ఎంపికలు: స్టాల్ తెరవండి/మూయండి, QR డౌన్‌లోడ్/ప్రింట్, ఫోటోలు, స్థలం సవరణ, మెనూ ఐటమ్స్.",
    delivery: "డెలివరీ యాప్స్ (Swiggy & Zomato): 1. లైవ్ ఆర్డర్లలో '+ డెమో ఆర్డర్' ప్రయత్నించి ఆమోదించండి. 2. యాప్స్ కనెక్ట్ చేయండి లో మీ అవుట్‌లెట్ ఐడి సేవ్ చేసి పూర్తి YouTube వీడియో గైడ్‌లు చూడండి.",
    visibility: "కస్టమర్ దృశ్యమానత ఎంపికలు: వీక్షణలు, QR స్కాన్లు, 100-పాయింట్ల స్కోరు, ట్రాఫిక్ & సమీక్షల సమాధానం.",
    utilities: "నీరు, చెత్త & విద్యుత్ ఎంపికలు: మీ ప్రాంత నేటి సమయాలు.",
    "support_v:complaints": "సేవలు → ఫిర్యాదులు ట్యాబ్: '← వెనుకకు' బటన్, 5 ట్యాబ్‌లు మరియు ఫిర్యాదు ఫారమ్ (అన్ని స్థితిగతులలో స్థితి చూడండి).",
    "support_v:licence": "సేవలు → లైసెన్సులు ట్యాబ్: నగర TVC ఎంచుకోండి, పత్రాలు, అధికారిక సైట్ మరియు వీడియో గైడ్.",
    "support_v:loans": "సేవలు → రుణాలు ట్యాబ్: PM SVANidhi & PM MUDRA రుణ వివరాలు.",
    "support_v:schemes": "సేవలు → పథకాలు ట్యాబ్: వర్గ ఫిల్టర్లు మరియు అన్ని ప్రభుత్వ పథకాలు.",
    "support_v:status": "సేవలు → అన్ని స్థితిగతులు ట్యాబ్: మీరు దరఖాస్తు చేసిన ఫిర్యాదులు, లైసెన్సులు/FSSAI & రుణాలను మాత్రమే చూపిస్తుంది.",
    dlogin: "విభాగం లాగిన్: ఐడి మరియు పాస్‌వర్డ్.",
    overview: "మున్సిపాలిటీ సారాంశం: గణాంకాలు, అత్యవసర ఫిర్యాదులు, నోటీసు ప్రచురణ, పరిశుభ్రత స్కోర్లు.",
    approvals: "వ్యాపారులు: ఆమోదించండి లేదా సస్పెండ్ చేయండి.",
    muni_tm: "సమయాలు: ప్రాంతాల వారీగా నీరు, విద్యుత్, చెత్త సమయాలు సేవ్ చేయండి.",
    complaints_m: "ఫిర్యాదులు: స్థితి నవీకరించి పురోగతి జోడించండి.",
    about_m: "ట్రాకింగ్: పరిష్కార రేటు మరియు దశల వారీ వివరాలు."
  },
  ta: {
    home: "முகப்புப் பக்க விருப்பங்கள்: பாத்திரம், 6 மொழிகள், 4 தீம் நிறங்கள், வெளிச்சம்/இருள், பதிவு/தேடல் மற்றும் மதிப்புரைப் படிவம்.",
    discover: "தேடுங்கள் விருப்பங்கள்: தேடல், வரிசைப்படுத்தல், திறந்த கடைகள், வகைகள், சுகாதாரம், மெனு & Google Maps 'வழி காட்டு'.",
    services: "தண்ணீர் & கழிவு விருப்பங்கள்: இன்றைய தண்ணீர், மின்சாரம், கழிவு நேரங்கள் மற்றும் அறிவிப்புகள்.",
    support_c: "புகார்கள் விருப்பங்கள்: வசதி, இடம், அவசரம், படம் மற்றும் சமர்ப்பிப்பு.",
    about_c: "புகார் நிலை விருப்பங்கள்: 4 நிலைகளின் எண்ணிக்கை மற்றும் நகராட்சி புதுப்பிப்புகள்.",
    clogin: "வாடிக்கையாளர் உள்நுழைவு விருப்பங்கள்: உள்நுழைவு/பதிவு தாவல், கைபேசி, 4 இலக்க பின்.",
    cregister: "வாடிக்கையாளர் பதிவு விருப்பங்கள்: பெயர், கைபேசி, முகவரி மற்றும் பின்.",
    login: "வியாபாரி உள்நுழைவு விருப்பங்கள்: வியாபாரி எண் அல்லது கைபேசி எண் மற்றும் 4 இலக்க பின்.",
    register: "வியாபாரி பதிவு விருப்பங்கள்: கடை விவரம், '📍 என் தற்போதைய இடத்தைப் பயன்படுத்து' & '🗺️ கைமுறையாக இடத்தைத் தேர்ந்தெடு'.",
    dash: "என் முகப்புப் பலகை விருப்பங்கள்: கடை திற/மூடு, QR பதிவிறக்கு/அச்சிடு, படங்கள், இடம் மாற்றம், மெனு.",
    delivery: "டெலிவரி செயலிகள் (Swiggy & Zomato): 1. நேரலை ஆர்டர்களில் '+ மாதிரி ஆர்டர்' முயற்சி செய்து ஏற்கவும். 2. செயலிகளை இணை தாவலில் அவுட்லெட் எண் சேமித்து முழு YouTube வீடியோக்களைப் பாருங்கள்.",
    visibility: "வாடிக்கையாளர் பார்வை விருப்பங்கள்: பார்வைகள், QR ஸ்கேன்கள், 100-புள்ளி மதிப்பெண் & மதிப்புரை பதில்.",
    utilities: "தண்ணீர், கழிவு & மின்சாரம் விருப்பங்கள்: பகுதி நேரங்கள்.",
    "support_v:complaints": "சேவைகள் → புகார்கள் தாவல்: '← பின்செல்' பொத்தான், 5 தாவல்கள் மற்றும் புகார் படிவம் (அனைத்து நிலைகளில் நிலை காண்க).",
    "support_v:licence": "சேவைகள் → உரிமங்கள் தாவல்: நகர TVC, ஆவணங்கள், அதிகாரப்பூர்வ தளம் & வீடியோ.",
    "support_v:loans": "சேவைகள் → கடன்கள் தாவல்: PM SVANidhi & PM MUDRA கடன் விவரங்கள்.",
    "support_v:schemes": "சேவைகள் → திட்டங்கள் தாவல்: வகை வடிகட்டிகள் & அனைத்து அரசு திட்டங்கள்.",
    "support_v:status": "சேவைகள் → அனைத்து நிலைகள் தாவல்: நீங்கள் விண்ணப்பித்த புகார்கள், உரிமங்கள்/FSSAI & கடன்கள் மட்டும் காண்பிக்கப்படும்.",
    dlogin: "துறை உள்நுழைவு: துறை எண் மற்றும் கடவுச்சொல்.",
    overview: "நகராட்சி மேலோட்டம்: புள்ளிவிவரங்கள், அவசர புகார்கள், அறிவிப்பு & சுகாதார மதிப்பெண்.",
    approvals: "வியாபாரிகள்: அங்கீகரி அல்லது இடைநீக்கம் செய்.",
    muni_tm: "நேரங்கள்: தண்ணீர், மின்சாரம், கழிவு நேரங்களைப் புதுப்பிக்கவும்.",
    complaints_m: "புகார்கள்: நிலையைப் புதுப்பித்து முன்னேற்றம் சேர்க்கவும்.",
    about_m: "கண்காணிப்பு: தீர்வு விகிதம் & நிலை விவரங்கள்."
  },
  ml: {
    roles: { customer: "ഉപഭോക്താവ്", vendor: "വ്യാപാരി", municipality: "നഗരസഭ" },
    home: "ഹോം പേജ് ഓപ്ഷനുകൾ: റോൾ, 6 ഭാഷകൾ, 4 തീം നിറങ്ങൾ, ലൈറ്റ്/ഡാർക്ക്, രജിസ്റ്റർ/തിരയൽ, റിവ്യൂ ഫോം.",
    discover: "കണ്ടെത്തുക ഓപ്ഷനുകൾ: തിരയൽ, ക്രമീകരണം, തുറന്ന കടകൾ, വിഭാഗങ്ങൾ, ശുചിത്വം, മെനു & Google Maps 'വഴി കാണിക്കുക'.",
    services: "വെള്ളവും മാലിന്യവും ഓപ്ഷനുകൾ: ഇന്നത്തെ സമയക്രമവും അറിയിപ്പുകളും.",
    support_c: "പരാതികൾ ഓപ്ഷനുകൾ: സൗകര്യം, സ്ഥലം, അടിയന്തരാവസ്ഥ, ഫോട്ടോ.",
    about_c: "പരാതി നില ഓപ്ഷനുകൾ: 4 ഘട്ടങ്ങളുടെ എണ്ണവും നഗരസഭാ അപ്ഡേറ്റുകളും.",
    clogin: "ഉപഭോക്തൃ ലോഗിൻ ഓപ്ഷനുകൾ: ലോഗിൻ/രജിസ്റ്റർ ടാബ്, മൊബൈൽ, 4 അക്ക പിൻ.",
    cregister: "ഉപഭോക്തൃ രജിസ്ട്രേഷൻ ഓപ്ഷനുകൾ: പേര്, മൊബൈൽ, വിലാസം, പിൻ.",
    login: "വ്യാപാരി ലോഗിൻ ഓപ്ഷനുകൾ: വ്യാപാരി ഐഡി അല്ലെങ്കിൽ മൊബൈലും 4 അക്ക പിന്നും.",
    register: "വ്യാപാരി രജിസ്ട്രേഷൻ ഓപ്ഷനുകൾ: കട വിവരങ്ങൾ, GPS & '🗺️ സ്ഥലം സ്വമേധയാ തിരഞ്ഞെടുക്കുക'.",
    dash: "എന്റെ ഡാഷ്ബോർഡ് ഓപ്ഷനുകൾ: കട തുറക്കുക/അടയ്ക്കുക, QR പ്രിന്റ്/ലിങ്ക്, ഫോട്ടോകൾ, സ്ഥലം, മെനു.",
    delivery: "ഡെലിവറി ആപ്പുകൾ (Swiggy & Zomato): 1. ലൈവ് ഓർഡറുകളിൽ '+ ഡെമോ ഓർഡർ' പരീക്ഷിച്ച് സ്വീകരിക്കുക. 2. ആപ്പുകൾ ബന്ധിപ്പിക്കുക ടാബിൽ ഔട്ട്‌ലെറ്റ് ഐഡി സേവ് ചെയ്ത് YouTube വീഡിയോ ഗൈഡുകൾ കാണുക.",
    visibility: "ഉപഭോക്തൃ ദൃശ്യത ഓപ്ഷനുകൾ: കാഴ്ചകൾ, QR സ്കാനുകൾ, 100-പോയിന്റ് സ്കോർ, റിവ്യൂ മറുപടി.",
    utilities: "വെള്ളം, മാലിന്യം & വൈദ്യുതി ഓപ്ഷനുകൾ: ഇന്നത്തെ സമയക്രമം.",
    "support_v:complaints": "സേവനങ്ങൾ → പരാതികൾ ടാബ്: '← തിരികെ' ബട്ടൺ, 5 ടാബുകൾ, പരാതി ഫോം (എല്ലാ നിലകളിലും സ്റ്റാറ്റസ് കാണുക).",
    "support_v:licence": "സേവനങ്ങൾ → ലൈസൻസുകൾ ടാബ്: നഗര TVC, രേഖകൾ, സൈറ്റ്, വീഡിയോ.",
    "support_v:loans": "സേവനങ്ങൾ → വായ്പകൾ ടാബ്: PM SVANidhi & PM MUDRA വിവരങ്ങൾ.",
    "support_v:schemes": "സേവനങ്ങൾ → പദ്ധതികൾ ടാബ്: വിഭാഗം ഫിൽട്ടറുകളും സർക്കാർ പദ്ധതികളും.",
    "support_v:status": "സേവനങ്ങൾ → എല്ലാ നിലകളും ടാബ്: നിങ്ങൾ അപേക്ഷിച്ച പരാതികൾ, ലൈസൻസ്/FSSAI, വായ്പകൾ എന്നിവ മാത്രം കാണിക്കുന്നു.",
    dlogin: "ഡിപ്പാർട്ട്‌മെന്റ് ലോഗിൻ: ഐഡിയും പാസ്‌വേഡും.",
    overview: "നഗരസഭ അവലോകനം: സ്ഥിതിവിവരക്കണക്കുകൾ, അടിയന്തര പരാതികൾ, അറിയിപ്പ്, ശുചിത്വ സ്കോർ.",
    approvals: "വ്യാപാരികൾ: അംഗീകരിക്കുക അല്ലെങ്കിൽ സസ്പെൻഡ് ചെയ്യുക.",
    muni_tm: "സമയക്രമം: വെള്ളം, വൈദ്യുതി, മാലിന്യ സമയം സേവ് ചെയ്യുക.",
    complaints_m: "പരാതികൾ: നില അപ്ഡേറ്റ് ചെയ്ത് പുരോഗതി ചേർക്കുക.",
    about_m: "ട്രാക്കിംഗ്: പരിഹാര നിരക്കും ഘട്ടങ്ങളും."
  }
};

const PAGE_OPTIONS = {
  home: ["All options on this page", "Switch role at top", "Theme & language", "Rate StreetConnect"],
  clogin: ["All options on this page", "Customer login", "Register", "Theme & language"],
  cregister: ["All options on this page", "Register", "Customer login", "Theme & language"],
  discover: ["All options on this page", "Search & sort stalls", "Get directions help", "Hygiene & ratings", "View menu & reviews"],
  services: ["All options on this page", "Water & waste timings", "Municipal notices"],
  support_c: ["All options on this page", "File a complaint", "Complaint stages"],
  about_c: ["All options on this page", "Complaint stages", "File a complaint"],
  login: ["All options on this page", "Vendor login", "How to register"],
  register: ["All options on this page", "Set stall location", "How to register", "Vendor login"],
  dash: ["All options on this page", "Open / Close stall", "QR poster & copy link", "Set stall location", "Add & manage menu items"],
  delivery: ["All options on this page", "Live orders", "Connect apps", "Save 14-digit FSSAI"],
  visibility: ["All options on this page", "Customer gain & offers", "Audit my stall", "Visibility score checklist", "Reply to reviews"],
  utilities: ["All options on this page", "Water & waste timings", "Back to dashboard"],
  "support_v:complaints": ["All options on this page", "File a complaint", "All status summary", "Back to dashboard"],
  "support_v:licence": ["All options on this page", "Select city TVC", "Save 14-digit FSSAI", "All status summary", "Back to dashboard"],
  "support_v:loans": ["All options on this page", "PM SVANidhi & MUDRA", "All status summary", "Back to dashboard"],
  "support_v:schemes": ["All options on this page", "Official loans & licences", "PM SVANidhi & MUDRA", "All status summary", "Back to dashboard"],
  "support_v:status": ["All options on this page", "All status summary", "File a complaint", "PM SVANidhi & MUDRA", "Back to dashboard"],
  dlogin: ["All options on this page", "Department login", "Theme & language"],
  overview: ["All options on this page", "Live briefing", "Broadcast municipal notice", "Update hygiene scores", "High urgency complaints"],
  approvals: ["All options on this page", "Approve or suspend vendors", "Live briefing"],
  muni_tm: ["All options on this page", "Update timings", "Water & waste timings"],
  complaints_m: ["All options on this page", "Update complaint progress", "Complaint stages", "High urgency complaints"],
  about_m: ["All options on this page", "Complaint stages", "Live briefing"]
};

  function runStaticAssistant({ db, sessions, role = "customer", view = "home", subView = "", query = "", lang = "en", userArea = "" }) {
    const L = TR[lang] ? lang : "en";
    const T = TR[L];
    const guides = { ...PAGE_GUIDES.en, ...(PAGE_GUIDES[L] || {}) };
    const lq = String(query || "").trim().toLowerCase();
    const effectiveSv = ["complaints", "licence", "loans", "schemes", "status"].includes(subView) ? subView : "complaints";
    const guideKey =
      view === "support" && role === "customer" ? "support_c" :
      view === "about" && role === "customer" ? "about_c" :
      view === "support" && role === "vendor" ? ("support_v:" + effectiveSv) :
      view === "complaints" && role === "municipality" ? "complaints_m" :
      view === "about" && role === "municipality" ? "about_m" :
      ["water", "electricity", "waste"].includes(view) && role === "municipality" ? "muni_tm" :
      view;
    function pageChips(actions = []) {
      const base = PAGE_OPTIONS[guideKey] || PAGE_OPTIONS.home;
      if (!actions || !actions.length) return base;
      const actLabels = new Set(actions.map((a) => a.label));
      return base.filter((x) => !actLabels.has(x));
    }
    const activeMuni = role === "municipality" && sessions.municipality
      ? (normMuni(sessions.municipality.municipality) || DEFAULT_MUNI)
      : role === "vendor" && sessions.vendor
        ? (normMuni((db.vendors.find((x) => x.id === sessions.vendor.uid) || {}).municipality) || DEFAULT_MUNI)
        : sessions.customer
          ? (normMuni((db.customers.find((x) => x.id === sessions.customer.uid) || {}).municipality) || DEFAULT_MUNI)
          : DEFAULT_MUNI;
    if (/^(hi+|hello+|hey+|namaste|\u0ca8\u0cae\u0cb8\u0ccd\u0c95\u0cbe\u0cb0|\u0928\u092e\u0938\u094d\u0924\u0947|\u0c39\u0c32\u0c4b|\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02|\u0bb5\u0ba3\u0b95\u0bcd\u0b95\u0bae\u0bcd|\u0d28\u0d2e\u0d38\u0d4d\u0d15\u0d3e\u0d30\u0d02)\b[!?. ]*$/i.test(lq) || /who are you|what can you do|act as/i.test(lq)) {
      return { reply: T.greet + "\n\n" + (guides[guideKey] || guides.home), actions: [], suggestions: pageChips() };
    }
    if (/^(thank|thanks|thank you|thx|ok|okay|got it|\u0ca7\u0ca8\u0ccd\u0caf\u0cb5\u0cbe\u0ca6|\u0927\u0928\u094d\u092f\u0935\u093e\u0926|\u0c25\u0c3e\u0c02\u0c15\u0c4d\u0c38\u0c4d|\u0ba8\u0ba9\u0bcd\u0bb1\u0bbf|\u0d28\u0d28\u0d4d\u0d26\u0d3f)\b/i.test(lq)) {
      return { reply: T.thanks, actions: [], suggestions: pageChips() };
    }
    if (!lq || /all options|guide|how.*use|this page|tour|what do i do|सब विकल्प|सभी विकल्प|ಎಲ್ಲಾ ಆಯ್ಕೆ|ಅన్ని ఎంపికలు|அனைத்து விருப்ப|എല്ലാ ഓപ്ഷന|ಮಾರ್ಗದರ್ಶನ|मार्गदर्शन/i.test(lq)) {
      const actions = [];
      if (role === "vendor" && !sessions.vendor && view !== "register") {
        actions.push({ label: "Vendor login", go: "login", role: "vendor" });
        actions.push({ label: "Register", go: "register", role: "vendor" });
      } else if (role === "municipality" && !sessions.municipality) {
        actions.push({ label: "Department login", go: "dlogin", role: "municipality" });
      } else if (role === "customer" && !sessions.customer && view !== "cregister") {
        actions.push({ label: "Customer login", go: "clogin", role: "customer" });
        actions.push({ label: "Register", go: "cregister", role: "customer" });
      } else if (guideKey.startsWith("support_v:") && sessions.vendor) {
        actions.push({ label: "Back to dashboard", go: "dash", role: "vendor" });
      }
      const guideText = guides[guideKey] || guides.home;
      return { reply: !lq ? (T.greet + "\n\n" + guideText) : guideText, actions, suggestions: pageChips(actions) };
    }
    if (/back to dashboard|डैशबोर्ड पर वापस|ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ/i.test(lq) && sessions.vendor) {
      return { reply: guides[guideKey] || guides.dash, actions: [{ label: "My dashboard", go: "dash", role: "vendor" }], suggestions: pageChips() };
    }
    if (/qr|poster|copy link|पोस्टर|ಪೋಸ್ಟರ್|పోస్టర్|போஸ்டர்|പോസ്റ്റർ/i.test(lq)) {
      return { reply: T.qrExplain, actions: sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/open \/ close|close stall|\bopen stall\b|खोलें \/ बंद|ತೆರೆಯಿರಿ \/ ಮುಚ್ಚಿ/i.test(lq)) {
      return { reply: T.openToggleExplain, actions: sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/manage menu|add.*menu|menu item|sold out|मेनू आइटम|ಮೆನು ಐಟಂ|మెనూ ఐటమ్స్|மெனு பொருட்|മെനു ഇനങ്ങ/i.test(lq)) {
      return { reply: T.menuExplain, actions: sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/swiggy|zomato|delivery app|live order|connect app|webhook|partner api/i.test(lq)) {
      let extra = "";
      if (sessions.vendor) {
        const linked = (db.partnerIntegrations || []).filter((x) => x.vendorId === sessions.vendor.uid);
        const pend = (db.partnerOrders || []).filter((x) => x.vendorId === sessions.vendor.uid && x.status === "incoming").length;
        extra = "\n\nLive status: " + (linked.length ? linked.map((x) => x.app.toUpperCase() + " (" + x.outletId + ")").join(", ") : "None linked yet") + " · Incoming orders waiting: " + pend + ".";
      }
      return { reply: (T.partnerExplain || PAGE_GUIDES.en.delivery) + extra, actions: sessions.vendor ? [{ label: "Delivery apps", go: "delivery", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/14-digit fssai|save.*fssai|fssai/i.test(lq)) {
      return { reply: T.fssaiExplain, actions: sessions.vendor ? [{ label: "Licences", go: "licence", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/views & qr|visibility score checklist|reply to review|customer gain|today.*offer|whatsapp.*invite/i.test(lq)) {
      return { reply: T.visibilityExplain, actions: sessions.vendor ? [{ label: "Customer visibility", go: "visibility", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/select city tvc|town vending|tvc/i.test(lq)) {
      return { reply: T.tvcExplain, actions: sessions.vendor ? [{ label: "Licences", go: "licence", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/all status summary|status of|complaints.*licence.*loans/i.test(lq)) {
      return { reply: T.allStatusExplain, actions: sessions.vendor ? [{ label: "All status", go: "status", role: "vendor" }] : [], suggestions: pageChips() };
    }
    if (/theme & language|switch role|रेटिंग|rate streetconnect|रंग|ಥೀಮ್|భాష|தீம்|തീം/i.test(lq)) {
      return { reply: /rate|रेट|ರೇಟಿಂಗ್|రేటింగ్|மதிப்பீடு|റേറ്റ്/i.test(lq) ? T.rateExplain : T.themeLangExplain, actions: [], suggestions: pageChips() };
    }
    if (/search & sort|hygiene & rating|view menu & (?:order|review)|मेनू और समीक्षा|ಮೆನು ಮತ್ತು ವಿಮರ್ಶೆ|మెనూ & సమీక్షలు|மெனு & மதிப்புரைகள்|മെനുവും അവലോകനങ്ങളും/i.test(lq)) {
      return { reply: T.discoverSortSearchExplain, actions: sessions.customer ? [{ label: "Discover", go: "discover", role: "customer" }] : [], suggestions: pageChips() };
    }
    if (/file a complaint|complaint stage/i.test(lq) && role !== "municipality") {
      return { reply: T.complaintFormExplain, actions: sessions.vendor ? [{ label: "Complaints", go: "complaints", role: "vendor" }] : (sessions.customer ? [{ label: "Complaints", go: "support", role: "customer" }] : []), suggestions: pageChips() };
    }
    if (/broadcast municipal notice|update hygiene score/i.test(lq) && role === "municipality") {
      return { reply: T.muniOverviewExplain, actions: sessions.municipality ? [{ label: "Overview", go: "overview", role: "municipality" }] : [], suggestions: pageChips() };
    }
    if (/approve or suspend/i.test(lq) && role === "municipality") {
      return { reply: T.muniVendorsExplain, actions: sessions.municipality ? [{ label: "Vendors", go: "approvals", role: "municipality" }] : [], suggestions: pageChips() };
    }
    if (/update complaint progress/i.test(lq) && role === "municipality") {
      return { reply: T.muniComplaintsExplain, actions: sessions.municipality ? [{ label: "Complaints", go: "complaints", role: "municipality" }] : [], suggestions: pageChips() };
    }
    if (/notice|alert|news|announcement|सूचना|ಸೂಚನೆ|నోటీసు|அறிவிப்பு|അറിയിപ്പ്/i.test(lq)) {
      const notices = (db.notices || []).filter((n) => sameMuni(n.municipality, activeMuni)).slice(0, 4);
      return { reply: notices.length ? (T.noticesHead + "\n" + notices.map((n) => "• [" + n.kind + "] " + n.message).join("\n")) : T.noNotices, actions: [], suggestions: pageChips() };
    }
    if (/direction|map|gps|location|route|manual|choose location|set stall|दिशा|रास्ता|स्थान|ದಾರಿ|ಸ್ಥಳ|దారి|స్థానం|வழி|இடம்|വഴി|സ്ഥലം/i.test(lq)) {
      return { reply: T.howLocation, actions: sessions.customer ? [{ label: "Discover", go: "discover", role: "customer" }] : (sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : []), suggestions: pageChips() };
    }
    if (/login|sign in|register|account|forgot|pin|why.*login|लॉगिन|पंजीकरण|पिन|ಲಾಗಿನ್|ನೋಂದಣಿ|ಪಿನ್|లాగిన్|నమోదు|పిన్|உள்நுழை|பதிவு|ലോഗിൻ|രജിസ്റ്റർ/i.test(lq)) {
      const isVendTopic = role === "vendor" || /vendor|stall|id|shop|विक्रेता|ವ್ಯಾಪಾರಿ|వ్యాపారి|வியாபாரி|വ്യാപാരി/i.test(lq);
      return {
        reply: isVendTopic ? T.howLoginVend : T.howLoginCust,
        actions: isVendTopic
          ? (sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [{ label: "Vendor login", go: "login", role: "vendor" }, { label: "Register", go: "register", role: "vendor" }])
          : (sessions.customer ? [{ label: "Discover", go: "discover", role: "customer" }] : [{ label: "Customer login", go: "clogin", role: "customer" }, { label: "Register", go: "cregister", role: "customer" }]),
        suggestions: pageChips()
      };
    }
    if (/water|electric|power|waste|garbage|timing|पानी|बिजली|कचरा|समय|ನೀರು|ವಿದ್ಯುತ್|ಕಸ|ಸಮಯ|నీరు|విద్యుత్|చెత్త|సమయ|தண்ணீர்|மின்|கழிவு|நேரம்|വെള്ള|വൈദ്യുതി|മാലിന്യ|സമയം/i.test(lq)) {
      const tmKey = Object.keys(db.tmByMuni || {}).find((k) => sameMuni(k, activeMuni));
      const muniTm = tmKey ? db.tmByMuni[tmKey] : (sameMuni(activeMuni, DEFAULT_MUNI) ? db.tm : { water: {}, electricity: {}, waste: {} });
      const kind = /electric|power|बिजली|ವಿದ್ಯುತ್|విద్యుత్|மின்|വൈദ്യുതി/i.test(lq) ? "electricity" : /waste|garbage|कचरा|ಕಸ|చెత్త|கழிவு|മാലിന്യം/i.test(lq) ? "waste" : "water";
      const def = { water: "6–8 AM", electricity: "No planned cut", waste: "7:30 AM" };
      const kindLabel = T.utilKind[kind];
      const baseAreas = sameMuni(activeMuni, DEFAULT_MUNI) ? ["Malleshwaram", "Jayanagar", "Basavanagudi", "Shivajinagar", "Indiranagar"] : [];
      const vendAreas = (db.vendors || []).filter((v) => sameMuni(v.municipality, activeMuni)).map((v) => v.area);
      const uniqueAreas = [...new Set([...baseAreas, ...vendAreas, ...Object.keys((muniTm && muniTm[kind]) || {})].filter(Boolean))];
      const matchedArea = uniqueAreas.find((a) => lq.includes(a.toLowerCase())) || (userArea && uniqueAreas.find((a) => a.toLowerCase().includes(userArea.toLowerCase())));
      if (matchedArea) {
        const row = muniTm && muniTm[kind] && muniTm[kind][matchedArea];
        return {
          reply: matchedArea + " (" + kindLabel + "): " + (row ? row.t : def[kind]) + (row && row.d ? " (" + T.updatedWord + ": " + row.d + ")" : ""),
          actions: (role === "vendor" && sessions.vendor) || (role === "customer" && sessions.customer) ? [{ label: role === "vendor" ? "Water, waste & electricity" : "Water & waste", go: role === "vendor" ? "utilities" : "services", role }] : [],
          suggestions: pageChips()
        };
      }
      const list = uniqueAreas.length ? uniqueAreas : [activeMuni.split(",")[0].replace(/\s*\([^)]*\)/, "").trim()];
      const summary = list.slice(0, 5).map((a) => "• " + a + ": " + ((muniTm && muniTm[kind] && muniTm[kind][a] && muniTm[kind][a].t) || def[kind])).join("\n");
      return {
        reply: kindLabel + ":\n" + summary,
        actions: (role === "vendor" && sessions.vendor) || (role === "customer" && sessions.customer) ? [{ label: role === "vendor" ? "Water, waste & electricity" : "Water & waste", go: role === "vendor" ? "utilities" : "services", role }] : [],
        suggestions: pageChips()
      };
    }
    if (role === "vendor" && /audit|visib|grow|score|improve|stall|not showing|missing|ऑडिट|दुकान|ಪರಿಶೀಲನೆ|ಅಂಗಡಿ|ఆడిట్|స్టాల్|ஆய்வு|கடை|ഓഡിറ്റ്|കട/i.test(lq)) {
      if (!sessions.vendor) return { reply: guides.login, actions: [{ label: "Vendor login", go: "login", role: "vendor" }], suggestions: pageChips() };
      const v = (db.vendors || []).find((x) => x.id === sessions.vendor.uid);
      if (!v) return { reply: guides.login, actions: [{ label: "Vendor login", go: "login", role: "vendor" }], suggestions: pageChips() };
      const prods = v.prod || [];
      const revs = v.rev || [];
      const today = isoD(0);
      const hok = Boolean(v.hd && v.hv >= today);
      const checks = [
        [Boolean(v.photo), 25, T.auditChecks[0]],
        [Boolean(v.about), 15, T.auditChecks[1]],
        [prods.filter((p) => p.description).length >= 3, 20, T.auditChecks[2]],
        [prods.some((p) => p.photo), 15, T.auditChecks[3]],
        [Boolean(v.open), 10, T.auditChecks[4]],
        [hok, 10, T.auditChecks[5]],
        [revs.every((r) => Boolean(r.reply)), 5, T.auditChecks[6]]
      ];
      const score = checks.filter((c) => c[0]).reduce((s, c) => s + c[1], 0);
      const missing = checks.filter((c) => !c[0]).map((c) => "• " + c[2] + " (+" + c[1] + " " + T.pts + ")");
      const visNote = v.st === "rejected" ? T.vendorVisibleSusp.replace("{name}", v.name).replace("{id}", v.id) : v.open ? T.vendorVisibleYes.replace("{name}", v.name).replace("{id}", v.id) : T.vendorVisibleClosed.replace("{name}", v.name).replace("{id}", v.id);
      return {
        reply: visNote + "\n\n" + (missing.length ? (T.stallAuditTitle.replace("{name}", v.name).replace("{score}", score) + "\n" + missing.join("\n")) : T.stallAuditOk),
        actions: [{ label: "My dashboard", go: "dash", role: "vendor" }, { label: "Customer visibility", go: "visibility", role: "vendor" }],
        suggestions: pageChips()
      };
    }
    if (role === "municipality" && /brief|attention|pending|summary|urgent|complaint|vendor|hygiene|रिपोर्ट|शिकायत|ವರದಿ|ದೂರು|నివేదిక|ఫిర్యాదు|அறிக்கை|புகார்|റിപ്പോർട്ട്|പരാതി/i.test(lq)) {
      if (!sessions.municipality) return { reply: guides.dlogin, actions: [{ label: "Department login", go: "dlogin", role: "municipality" }], suggestions: pageChips() };
      const mScope = normMuni(sessions.municipality.municipality) || DEFAULT_MUNI;
      const openTix = (db.complaints || []).filter((c) => c.s < 3 && sameMuni(c.municipality, mScope));
      const hi = openTix.filter((t) => t.u === "High");
      const mVends = (db.vendors || []).filter((v) => sameMuni(v.municipality, mScope));
      const activeV = mVends.filter((v) => v.st === "approved").length;
      const suspV = mVends.filter((v) => v.st === "rejected").length;
      const today = isoD(0);
      const expHyg = mVends.filter((v) => v.st === "approved" && (!v.hd || v.hv < today)).length;
      return {
        reply: T.muniBrief + " (" + mScope + ")\n• " + T.muniActiveV + ": " + activeV + " (" + suspV + " " + T.muniSusp + ")\n• " + T.muniOpenC + ": " + openTix.length + " (" + hi.length + " " + T.muniHigh + ")\n• " + T.muniHygDue + ": " + expHyg + (hi.length ? "\n" + T.muniHighList + ": " + hi.slice(0, 3).map((t) => "#" + t.id + " (" + t.ar + ")").join(", ") : ""),
        actions: [{ label: "Overview", go: "overview", role: "municipality" }, { label: "Complaints", go: "complaints", role: "municipality" }, { label: "Vendors", go: "approvals", role: "municipality" }],
        suggestions: pageChips()
      };
    }
    if (/complain|ticket|issue|problem|शिकायत|ದೂರು|ఫిర్యాదు|புகார்|പരാതി/i.test(lq)) {
      const list = role === "vendor" && sessions.vendor ? (db.complaints || []).filter((c) => c.vid === sessions.vendor.uid).slice(0, 4) : sessions.customer ? (db.complaints || []).filter((c) => c.cid === sessions.customer.uid).slice(0, 4) : [];
      return {
        reply: list.length ? (T.yourComplaints + "\n" + list.map((c) => "• #" + c.id + " (" + c.ar + ") — " + T.cst[c.s]).join("\n")) : T.noComplaints,
        actions: role === "vendor" && sessions.vendor ? [{ label: "Complaints", go: "complaints", role: "vendor" }] : sessions.customer ? [{ label: "Complaints", go: "support", role: "customer" }, { label: "Complaint status", go: "about", role: "customer" }] : [{ label: "Customer login", go: "clogin", role: "customer" }],
        suggestions: pageChips()
      };
    }
    if (/loan|scheme|svanidhi|mudra|eshram|pm-jay|ayushman|licen|ऋण|योजना|लाइसेंस|ಸಾಲ|ಯೋಜನೆ|ಪರವಾನಗಿ|రుణ|లైసెన్స్|పథక|கடன்|உரிமம்|திட்ட|വായ്പ|ലൈസൻസ്|പദ്ധതി/i.test(lq)) {
      const target = /licen|ಪರವಾನಗಿ|लाइसेंस|లైసెన్స్|உரிமம்|ലൈസൻസ്/i.test(lq) ? "licence" : /loan|svanidhi|mudra|ಸಾಲ|ऋण|రుణ|கடன்|വായ്പ/i.test(lq) ? "loans" : "schemes";
      return {
        reply: T.schemeDetails + "\n\n" + guides["support_v:" + target],
        actions: sessions.vendor ? [{ label: target === "licence" ? "Licences" : target === "loans" ? "Loans" : "Schemes", go: target, role: "vendor" }] : [{ label: "Vendor login", go: "login", role: "vendor" }],
        suggestions: pageChips()
      };
    }
    const allVendors = (db.vendors || []).filter((v) => v.st === "approved");
    const priceMatch = lq.match(/(?:under|below|less\s+than|max|within|<|₹|rs\.?)\s*(\d{2,4})/);
    const maxPrice = priceMatch ? Number(priceMatch[1]) : 0;
    const nonVegOnly = /\bnon[\s-]?veg\b|मांसाहारी|ಮಾಂಸಾಹಾರಿ/i.test(lq);
    const vegOnly = !nonVegOnly && (/\bveg\b|vegetarian|शाकाहारी|ಸಸ್ಯಾಹಾರಿ/i.test(lq));
    const cheapSort = /cheap|lowest|budget|affordable|कम कीमत|ಕಡಿಮೆ ಬೆಲೆ/i.test(lq);
    const stop = new Set(["open","stall","stalls","shop","shops","find","near","nearby","show","what","where","which","best","under","below","less","than","max","within","sell","does","price","cost","much","have","list","menu","item","items","with","the","are","for","from","and","all","any","veg","vegetarian","non","cheap","cheapest","lowest","budget","affordable","rs","rupees","inr","me","tell","give","can","you","please","food"]);
    const tokens = lq.split(/[^a-z0-9\u0900-\u0d7f]+/i).filter((w) => w.length >= 2 && !stop.has(w) && !/^\d+$/.test(w));
    const wantOpen = /open|now|available|खुली|खुले|ತೆರೆದ|తెరిచి|திறந்த|തുറന്ന/i.test(lq);
    let scored = allVendors.map((v) => {
      const vp = v.prod || [];
      const matchedProds = vp.filter((p) => !p.soldOut && (!maxPrice || p.price <= maxPrice) && (!vegOnly || p.veg === 1) && (!nonVegOnly || p.veg === 0) && (!tokens.length || tokens.some((tk) => String(p.name || "").toLowerCase().includes(tk))));
      const vendorHay = (v.name + " " + v.cat + " " + v.area + " " + (v.municipality || "")).toLowerCase();
      const vendorHits = tokens.filter((tk) => vendorHay.includes(tk)).length;
      return { v, vp, matchedProds, score: matchedProds.length * 2 + vendorHits * 3 };
    }).filter((x) => (!wantOpen || x.v.open) && ((maxPrice || vegOnly || nonVegOnly) ? x.matchedProds.length > 0 : (tokens.length ? x.score > 0 : true)));
    if (cheapSort) scored.sort((a, b) => Math.min(...a.vp.map((p) => p.price), 9999) - Math.min(...b.vp.map((p) => p.price), 9999));
    else scored.sort((a, b) => b.score - a.score);
    const isSearchIntent = maxPrice > 0 || vegOnly || cheapSort || /open|find|stall|buy|eat|menu|sell|price|food|veg|fruit|flower|cloth|chai|dosa|idli|mango|tomato|onion|rose|jasmine|दुकान|स्टॉल|ಅಂಗಡಿ|ಸ್ಟಾಲ್|స్టాల్|கடை|കട/i.test(lq);
    if (scored.length && (isSearchIntent || tokens.some((tk) => scored[0].score > 0))) {
      const top = scored.slice(0, 4);
      const lines = top.map(({ v, vp, matchedProds }) => {
        const rs = (v.rev || []).map((r) => r.rating);
        const avgR = rs.length ? (rs.reduce((a, b) => a + b, 0) / rs.length).toFixed(1) : T.newLabel;
        const itemsPreview = (matchedProds.length ? matchedProds : vp).slice(0, 3).map((p) => p.name + " (Rs." + p.price + ")").join(", ");
        return "• " + v.name + " (" + v.area + ") · ★ " + avgR + " · " + (v.open ? T.open : T.closed) + (itemsPreview ? "\n  " + itemsPreview : "");
      });
      return { reply: T.openNow + "\n" + lines.join("\n"), actions: sessions.customer ? top.slice(0, 2).map(({ v }) => ({ label: v.name, vendorId: v.id })) : [{ label: "Customer login", go: "clogin", role: "customer" }], suggestions: pageChips() };
    }
    if (isSearchIntent && !scored.length) return { reply: T.noOpenMatch, actions: [], suggestions: pageChips() };
    const roleLabel = T.roles[role] || T.roles.customer;
    const pageTitle = guideKey.includes(":") ? guideKey.split(":")[1] : view;
    return { reply: T.fallback.replace("{role}", roleLabel).replace("{view}", pageTitle) + "\n\n" + (guides[guideKey] || guides.home), actions: [], suggestions: pageChips() };
  }

  window.__SC_STATIC_API__ = async function staticApi(url, opts = {}) {
    const method = (opts.method || "GET").toUpperCase();
    const u = new URL(url, "http://localhost");
    const p = u.pathname;
    const body = typeof opts.body === "string" ? JSON.parse(opts.body || "{}") : (opts.body || {});
    const fbCfg = getFbCfg();
    const useFb = Boolean(fbCfg.url);

    if (method === "POST" && p === "/api/translate") {
      const targetLang = body.targetLang || "en";
      const texts = Array.isArray(body.texts) ? body.texts : [];
      const isUsable = (orig, val) => {
        const v = String(val || "").trim();
        if (!v || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(v)) return false;
        if (v === String(orig || "").trim() && (targetLang === "en" ? /[^\x00-\x7F]/.test(orig) : /[A-Za-z]/.test(orig))) return false;
        return true;
      };
      const detectSrc = (t) => (/[\u0900-\u097F]/.test(t) ? "hi" : /[\u0C80-\u0CFF]/.test(t) ? "kn" : /[\u0C00-\u0C7F]/.test(t) ? "te" : /[\u0B80-\u0BFF]/.test(t) ? "ta" : /[\u0D00-\u0D7F]/.test(t) ? "ml" : "en");
      const translateOne = async (t) => {
        try {
          const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(t)}`);
          if (r.ok) {
            const j = await r.json();
            if (Array.isArray(j) && Array.isArray(j[0])) {
              const joined = j[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || "") : "")).join("").trim();
              if (isUsable(t, joined)) return joined;
            }
          }
        } catch {}
        const src = detectSrc(t);
        if (src !== targetLang) {
          try {
            const r2 = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(t)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(targetLang)}`);
            if (r2.ok) {
              const m = await r2.json();
              const out = m && Number(m.responseStatus || 200) < 400 && m.responseData ? String(m.responseData.translatedText || "").trim() : "";
              if (isUsable(t, out)) return out;
            }
          } catch {}
        }
        return t;
      };
      const translations = {};
      for (let i = 0; i < texts.length; i += 6) {
        const chunk = texts.slice(i, i + 6);
        const res = await Promise.all(chunk.map(translateOne));
        chunk.forEach((orig, idx) => { translations[orig] = res[idx] || orig; });
      }
      return { targetLang, translations };
    }

    if (method === "GET" && p === "/api/geocode") {
      const q = String(u.searchParams.get("q") || "").trim();
      const lang = ["en", "hi", "kn", "te", "ta", "ml"].includes(u.searchParams.get("lang")) ? u.searchParams.get("lang") : "en";
      const acceptLang = lang !== "en" ? `${lang},en` : "en";
      const ll = q.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
      if (ll) {
        const lat = Number(ll[1]).toFixed(6), lng = Number(ll[2]).toFixed(6);
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        try {
          const [nomRes, arcRes] = await Promise.allSettled([
            fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=${encodeURIComponent(acceptLang)}&lat=${lat}&lon=${lng}`).then((r) => r.ok ? r.json() : null),
            fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lng},${lat}&langCode=${encodeURIComponent(lang)}&f=json`).then((r) => r.ok ? r.json() : null)
          ]);
          const nom = nomRes.status === "fulfilled" ? nomRes.value : null;
          const arc = arcRes.status === "fulfilled" && arcRes.value ? arcRes.value.address : null;
          if (nom && nom.display_name) {
            const ad = nom.address || {};
            return { results: [{ area: ad.suburb || ad.neighbourhood || ad.quarter || ad.road || ad.town || ad.village || (arc && (arc.Neighborhood || arc.District)) || "Pinned location", city: ad.city || ad.town || ad.state_district || (arc && arc.City) || "", zip: ad.postcode || (arc && arc.Postal) || "", label: nom.display_name, lat, lng, mapsUrl, precision: "Exact" }] };
          }
          if (arc && arc.LongLabel) {
            return { results: [{ area: arc.Neighborhood || arc.District || arc.ShortLabel || arc.City || "Pinned location", city: arc.City || arc.Subregion || "", zip: arc.Postal || "", label: arc.LongLabel, lat, lng, mapsUrl, precision: "Exact" }] };
          }
        } catch {}
        return { results: [{ area: "Pinned location", city: "", zip: "", label: `${lat}, ${lng}`, lat, lng, mapsUrl, precision: "Exact" }] };
      }
      if (!q) {
        return { results: [
          { area: "Malleshwaram", city: "Bengaluru", zip: "560003", label: "Malleshwaram 8th Cross Market, Bengaluru", lat: "13.003100", lng: "77.564300", precision: "Area" },
          { area: "Jayanagar", city: "Bengaluru", zip: "560011", label: "Jayanagar 4th Block Shopping Complex, Bengaluru", lat: "12.927900", lng: "77.582900", precision: "Area" },
          { area: "Devaraja Mohalla", city: "Mysuru", zip: "570001", label: "Devaraja Market, Mysuru", lat: "12.310600", lng: "76.652400", precision: "Area" }
        ] };
      }
      try {
        const [arcRes, nomRes, phRes] = await Promise.allSettled([
          fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(q)}&f=json&maxLocations=6&langCode=${encodeURIComponent(lang)}&outFields=Match_addr,Place_addr,City,Postal,Addr_type,ShortLabel,PlaceName`).then((r) => r.ok ? r.json() : null),
          fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=${encodeURIComponent(acceptLang)}&q=${encodeURIComponent(q)}`).then((r) => r.ok ? r.json() : null),
          fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=en`).then((r) => r.ok ? r.json() : null)
        ]);
        const out = [];
        if (arcRes.status === "fulfilled" && arcRes.value && Array.isArray(arcRes.value.candidates)) {
          arcRes.value.candidates.filter((c) => c.location && Number(c.score || 0) >= 65).forEach((c) => {
            const at = c.attributes || {};
            out.push({ area: at.PlaceName || at.ShortLabel || q, city: at.City || "", zip: at.Postal || "", label: at.Match_addr || c.address || q, lat: Number(c.location.y).toFixed(6), lng: Number(c.location.x).toFixed(6), mapsUrl: `https://www.google.com/maps/search/?api=1&query=${c.location.y},${c.location.x}`, precision: /POI|Point/i.test(at.Addr_type || "") ? "Exact" : /Street/i.test(at.Addr_type || "") ? "Street" : "Area" });
          });
        }
        if (nomRes.status === "fulfilled" && Array.isArray(nomRes.value)) {
          nomRes.value.forEach((it) => {
            const ad = it.address || {};
            out.push({ area: ad.suburb || ad.neighbourhood || ad.road || ad.town || it.name || q, city: ad.city || ad.town || ad.state_district || "", zip: ad.postcode || "", label: it.display_name, lat: Number(it.lat).toFixed(6), lng: Number(it.lon).toFixed(6), mapsUrl: `https://www.google.com/maps/search/?api=1&query=${it.lat},${it.lon}`, precision: ad.road ? "Street" : "Area" });
          });
        }
        if (phRes.status === "fulfilled" && phRes.value && Array.isArray(phRes.value.features)) {
          phRes.value.features.forEach((f) => {
            const [lng, lat] = f.geometry.coordinates;
            const prp = f.properties || {};
            out.push({ area: prp.suburb || prp.neighbourhood || prp.name || q, city: prp.city || prp.town || prp.state || "India", zip: prp.postcode || "", label: [prp.name, prp.city, prp.country].filter(Boolean).join(", "), lat: Number(lat).toFixed(6), lng: Number(lng).toFixed(6), mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, precision: "Area" });
          });
        }
        if (out.length) return { results: out.slice(0, 10) };
      } catch {}
      return { results: [{ area: q || "Jayanagar", city: "Bengaluru", zip: "560011", label: `${q || "Jayanagar"}, Bengaluru, India`, lat: "12.927900", lng: "77.582900", mapsUrl: "https://www.google.com/maps/search/?api=1&query=12.927900,77.582900", precision: "Area" }] };
    }

    if (method === "POST" && p === "/api/upload") {
      if (useFb && fbCfg.bucket) {
        return { url: await fbUploadImage(body.dataUrl) };
      }
      return { url: body.dataUrl };
    }

    const isAuthCall = p.startsWith("/api/auth/") && p !== "/api/auth/logout";
    const db = useFb && (p === "/api/bootstrap" || p.startsWith("/api/auth/") || method !== "GET")
      ? (isAuthCall ? await syncFromCloud(fbCfg.url) : await syncFromCloud(fbCfg.url).catch(() => loadDb()))
      : loadDb();
    const sessions = loadSess();

    if (method === "GET" && p === "/api/bootstrap") {
      const reqRole = u.searchParams.get("role") || "customer";
      const sess = sessions[reqRole] || null;
      const vid = sessions.vendor ? sessions.vendor.uid : null;
      const isMuni = reqRole === "municipality" && Boolean(sessions.municipality);
      const muniScope = isMuni ? (normMuni(sessions.municipality.municipality) || DEFAULT_MUNI) : "";
      const custObj = sessions.customer ? db.customers.find((c) => c.id === sessions.customer.uid) || null : null;
      const vendObj = vid ? db.vendors.find((v) => v.id === vid) || null : null;
      const activeScopeMuni = isMuni
        ? muniScope
        : reqRole === "vendor" && vendObj
          ? (normMuni(vendObj.municipality) || DEFAULT_MUNI)
          : custObj
            ? (normMuni(custObj.municipality) || DEFAULT_MUNI)
            : DEFAULT_MUNI;
      const vendEvents = vid ? db.analytics.filter((e) => e.vid === vid) : [];
      const analytics = vid ? {
        totalViews: vendEvents.filter((e) => e.t === "view").length,
        totalQr: vendEvents.filter((e) => e.t === "qr").length,
        bySource: {
          search: vendEvents.filter((e) => e.t === "view" && e.s === "search").length,
          qr: vendEvents.filter((e) => e.t === "view" && e.s === "qr").length,
          share: vendEvents.filter((e) => e.t === "view" && e.s === "share").length
        },
        events: vendEvents.map((e) => ({ event_type: e.t, source: e.s, created_at: e.ts }))
      } : null;

      const scopedVendors = isMuni
        ? db.vendors.filter((v) => sameMuni(v.municipality, muniScope))
        : db.vendors.filter((v) => v.st === "approved" || (vid && v.id === vid));
      const scopedComplaints = isMuni
        ? db.complaints.filter((c) => sameMuni(c.municipality, muniScope))
        : db.complaints.filter((c) => (vid && c.vid === vid) || (sessions.customer && (c.cid === sessions.customer.uid || !c.vid)));
      const tmKey = Object.keys(db.tmByMuni || {}).find((k) => sameMuni(k, activeScopeMuni));
      const scopedTm = tmKey ? db.tmByMuni[tmKey] : (sameMuni(activeScopeMuni, DEFAULT_MUNI) ? db.tm : { water: {}, electricity: {}, waste: {} });

      return {
        session: sess,
        sessions: { customer: sessions.customer || null, vendor: sessions.vendor || null, municipality: sessions.municipality || null },
        customer: custObj,
        vendors: scopedVendors,
        complaints: scopedComplaints,
        loans: vid ? db.loans.filter((l) => l.vid === vid) : [],
        licences: vid ? db.licences.filter((l) => l.vid === vid) : [],
        notices: db.notices.filter((n) => sameMuni(n.municipality, activeScopeMuni)),
        tm: scopedTm,
        siteFeedback: db.siteFeedback,
        loginHistory: db.loginHistory.slice(0, 20),
        analytics,
        partnerIntegrations: reqRole === "vendor" && vid ? db.partnerIntegrations.filter((x) => x.vendorId === vid) : [],
        partnerOrders: reqRole === "vendor" && vid ? db.partnerOrders.filter((x) => x.vendorId === vid) : []
      };
    }

    if (method === "POST" && p === "/api/assistant") {
      return runStaticAssistant({ db, sessions, role: body.role || "customer", view: body.view || "home", subView: body.subView || "", query: body.query || "", lang: body.lang || "en", userArea: body.userArea || "" });
    }

    if (method === "POST" && p === "/api/auth/customer/register") {
      const mob = normMob(body.mobile);
      if (db.customers.some((c) => normMob(c.mobile) === mob)) fail("Mobile number is already registered. Please log in.");
      const municipality = normMuni(body.municipality) || DEFAULT_MUNI;
      const cid = "C" + (maxIdNum(db.customers, "C", 5000) + 1);
      const c = { id: cid, name: body.name, mobile: mob, pin: String(body.pin || ""), address: body.address || "", municipality, created_at: Date.now() };
      const lh = { role: "customer", uid: c.id, name: c.name, logged_in_at: Date.now(), logged_out_at: 0 };
      await fbPersistOps([[`/customers/${fbSafeKey(c.id)}`, "PUT", c], [`/loginHistory/${fbSafeKey(`${lh.logged_in_at}_${c.id}`)}`, "PUT", lh]]);
      db.customers.push(c);
      sessions.customer = { role: "customer", uid: c.id, name: c.name, municipality };
      db.loginHistory.unshift(lh);
      saveDb(db); saveSess(sessions);
      return { id: c.id, name: c.name, municipality };
    }
    if (method === "POST" && p === "/api/auth/customer/login") {
      const mob = normMob(body.mobile);
      const pinStr = String(body.pin || "");
      const c = db.customers.find((x) => normMob(x.mobile) === mob && String(x.pin ?? "") === pinStr);
      if (!c) fail("Wrong mobile number or PIN");
      const lh = { role: "customer", uid: c.id, name: c.name, logged_in_at: Date.now(), logged_out_at: 0 };
      await fbPersistOps([[`/loginHistory/${fbSafeKey(`${lh.logged_in_at}_${c.id}`)}`, "PUT", lh]]);
      sessions.customer = { role: "customer", uid: c.id, name: c.name, municipality: c.municipality || DEFAULT_MUNI };
      db.loginHistory.unshift(lh);
      saveDb(db); saveSess(sessions);
      return { id: c.id, name: c.name, municipality: c.municipality || DEFAULT_MUNI };
    }
    if (method === "POST" && p === "/api/auth/vendor/register") {
      const mob = normMob(body.mobile);
      if (db.vendors.some((v) => normMob(v.mobile) === mob)) fail("Mobile number is already registered. Please log in.");
      const id = "V" + (maxIdNum(db.vendors, "V", 1005) + 1);
      const municipality = normMuni(body.municipality) || DEFAULT_MUNI;
      const newV = {
        id, name: body.name, owner: body.owner, cat: body.cat || "Food", area: body.area, city: body.city || "Bengaluru",
        zip: body.zip || "560001", municipality, mobile: mob, pin: String(body.pin || ""), lat: body.lat || "", lng: body.lng || "", mp: body.mp || "",
        open: true, st: "approved", fssai: "", hyg: 4.5, hd: isoD(0), hv: isoD(90), rd: isoD(0), ad: isoD(0),
        about: "", promo: "", photo: body.photo || "", gal: [], prod: [], rev: []
      };
      const lh = { role: "vendor", uid: id, name: body.name, logged_in_at: Date.now(), logged_out_at: 0 };
      await fbPersistOps([[`/vendors/${fbSafeKey(id)}`, "PUT", newV], [`/loginHistory/${fbSafeKey(`${lh.logged_in_at}_${id}`)}`, "PUT", lh]]);
      db.nextVend = Number(id.slice(1)) + 1;
      db.vendors.push(newV);
      sessions.vendor = { role: "vendor", uid: id, name: body.name, municipality };
      db.loginHistory.unshift(lh);
      saveDb(db); saveSess(sessions);
      return { id, name: body.name, municipality };
    }
    if (method === "POST" && p === "/api/auth/vendor/login") {
      const q = String(body.id || "").trim();
      const mob = normMob(q);
      const pinStr = String(body.pin || "");
      const v = db.vendors.find((x) => (String(x.id || "").toUpperCase() === q.toUpperCase() || normMob(x.mobile) === mob) && String(x.pin ?? "") === pinStr);
      if (!v) fail("Wrong Vendor ID or PIN");
      const lh = { role: "vendor", uid: v.id, name: v.name, logged_in_at: Date.now(), logged_out_at: 0 };
      await fbPersistOps([[`/loginHistory/${fbSafeKey(`${lh.logged_in_at}_${v.id}`)}`, "PUT", lh]]);
      sessions.vendor = { role: "vendor", uid: v.id, name: v.name, municipality: v.municipality || DEFAULT_MUNI };
      db.loginHistory.unshift(lh);
      saveDb(db); saveSess(sessions);
      return { id: v.id, name: v.name, municipality: v.municipality || DEFAULT_MUNI };
    }
    if (method === "POST" && p === "/api/auth/department/login") {
      if (String(body.id || "").trim().toUpperCase() !== "DEPARTMENT" || String(body.pin || "") !== "1234") fail("Wrong Department ID or password");
      const municipality = normMuni(body.municipality) || DEFAULT_MUNI;
      sessions.municipality = { role: "municipality", uid: "DEPARTMENT", name: "Municipal Officer", municipality };
      const lh = { role: "municipality", uid: "DEPARTMENT", name: "Municipal Officer", logged_in_at: Date.now(), logged_out_at: 0 };
      db.loginHistory.unshift(lh);
      saveDb(db); saveSess(sessions);
      await fbPersistOps([[`/loginHistory/${fbSafeKey(`${lh.logged_in_at}_DEPARTMENT`)}`, "PUT", lh]]);
      return { id: "DEPARTMENT", name: "Municipal Officer", municipality };
    }
    if (method === "POST" && p === "/api/auth/logout") {
      if (body.role && sessions[body.role]) {
        const l = db.loginHistory.find((x) => x.role === body.role && x.logged_out_at === 0);
        if (l) l.logged_out_at = Date.now();
        delete sessions[body.role];
        saveDb(db); saveSess(sessions);
      }
      return { ok: true };
    }

    if (method === "POST" && p === "/api/site-feedback") {
      const fbItem = { id: Date.now(), name: body.name || "", rating: Number(body.rating) || 5, comment: body.comment, created_at: Date.now() };
      db.siteFeedback.unshift(fbItem);
      saveDb(db);
      await fbPersistOps([[`/siteFeedback/${fbSafeKey(fbItem.id)}`, "PUT", fbItem]]);
      return { ok: true };
    }
    if (method === "POST" && p === "/api/reviews") {
      const v = db.vendors.find((x) => x.id === body.vendorId);
      if (!v) fail("Vendor not found");
      const nextRid = maxIdNum(db.vendors.flatMap((x) => x.rev || []), "", 19) + 1;
      db.nextRev = nextRid + 1;
      v.rev.push({ id: nextRid, author: body.author, rating: Number(body.rating) || 5, comment: body.comment, reply: "", createdAt: Date.now() });
      saveDb(db);
      await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
      return { ok: true };
    }
    if (method === "POST" && p === "/api/analytics/event") {
      const ev = { id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, vid: body.vendorId, t: body.eventType || "view", s: body.source || "search", ts: Date.now() };
      db.analytics.push(ev);
      saveDb(db);
      await fbPersistOps([[`/analytics/${fbSafeKey(ev.id)}`, "PUT", ev]]);
      return { ok: true };
    }
    if (method === "PATCH" && p === "/api/customer/address" && sessions.customer) {
      const c = db.customers.find((x) => x.id === sessions.customer.uid);
      if (c) {
        c.address = body.address || "";
        saveDb(db);
        await fbPersistOps([[`/customers/${fbSafeKey(c.id)}`, "PUT", c]]);
      }
      return { ok: true };
    }
    if (method === "POST" && p === "/api/complaints") {
      const isVend = body.by !== "c" && Boolean(sessions.vendor);
      const vend = isVend ? db.vendors.find((x) => x.id === sessions.vendor.uid) : null;
      const cust = sessions.customer ? db.customers.find((x) => x.id === sessions.customer.uid) : null;
      const muni = normMuni(body.municipality) || (vend && vend.municipality) || (cust && cust.municipality) || DEFAULT_MUNI;
      const compId = "T" + (maxIdNum(db.complaints, "T", 2000) + 1);
      db.nextComp = Number(compId.slice(1)) + 1;
      const compObj = {
        id: compId,
        vid: body.by === "c" ? "" : (sessions.vendor ? sessions.vendor.uid : ""),
        cid: body.by === "c" && sessions.customer ? sessions.customer.uid : "",
        cn: body.customerName || "",
        cat: body.cat, top: body.topic || body.cat, ar: body.area, municipality: muni, u: body.urgency, n: body.description,
        ph: body.photo || "", s: 0, log: [[0, isoD(0)]], pg: [], createdAt: Date.now()
      };
      db.complaints.unshift(compObj);
      saveDb(db);
      await fbPersistOps([[`/complaints/${fbSafeKey(compId)}`, "PUT", compObj]]);
      return { ok: true };
    }

    const vid = sessions.vendor && sessions.vendor.uid;
    if (vid) {
      const v = db.vendors.find((x) => x.id === vid);
      if (method === "PATCH" && p === "/api/vendor/profile" && v) {
        if ("open" in body) v.open = Boolean(body.open);
        if ("about" in body) v.about = body.about || "";
        if ("promo" in body) v.promo = body.promo || "";
        if ("photo" in body) v.photo = body.photo || "";
        if ("gal" in body) v.gal = body.gal || [];
        if ("fssai" in body) {
          if (body.fssai && !/^\d{14}$/.test(String(body.fssai))) fail("FSSAI must be 14 digits");
          v.fssai = body.fssai || "";
        }
        saveDb(db);
        await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
        return { ok: true };
      }
      if (method === "PATCH" && p === "/api/vendor/details" && v) {
        Object.assign(v, { name: body.name, cat: body.cat, area: body.area, city: body.city, zip: body.zip, municipality: normMuni(body.municipality) || v.municipality || DEFAULT_MUNI, mp: body.mp || "", lat: String(body.lat || ""), lng: String(body.lng || "") });
        saveDb(db);
        await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/vendor/products" && v) {
        const nextPid = maxIdNum(db.vendors.flatMap((x) => x.prod || []), "", 19) + 1;
        db.nextProd = nextPid + 1;
        v.prod.push({ id: nextPid, name: body.name, price: Number(body.price) || 0, description: body.description || "", veg: body.veg ? 1 : 0, icon: "", photo: body.photo || "", soldOut: false });
        saveDb(db);
        await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
        return { ok: true };
      }
      if (method === "PATCH" && /^\/api\/vendor\/products\/\d+$/.test(p) && v) {
        const pid = Number(p.split("/").pop());
        const item = v.prod.find((x) => x.id === pid);
        if (item) item.soldOut = Boolean(body.soldOut);
        saveDb(db);
        await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
        return { ok: true };
      }
      if (method === "DELETE" && /^\/api\/vendor\/products\/\d+$/.test(p) && v) {
        const pid = Number(p.split("/").pop());
        v.prod = v.prod.filter((x) => x.id !== pid);
        saveDb(db);
        await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
        return { ok: true };
      }
      if (method === "POST" && /^\/api\/vendor\/reviews\/\d+\/reply$/.test(p) && v) {
        const rid = Number(p.split("/")[4]);
        const r = v.rev.find((x) => x.id === rid);
        if (r) r.reply = body.reply || "";
        saveDb(db);
        await fbPersistOps([[`/vendors/${fbSafeKey(v.id)}`, "PUT", v]]);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/vendor/partner/connect" && v) {
        if (v.cat === "Food" && !/^\d{14}$/.test(v.fssai || "")) fail("Food stalls need a valid 14-digit FSSAI registration before linking Swiggy or Zomato");
        if (!body.outletId || String(body.outletId).trim().length < 3) fail("Valid delivery app and Partner Restaurant / Outlet ID required");
        const app = String(body.app || "").toLowerCase();
        let ex = db.partnerIntegrations.find((x) => x.vendorId === vid && x.app === app);
        if (ex) { ex.outletId = body.outletId; ex.updatedAt = Date.now(); }
        else { ex = { vendorId: vid, app, outletId: body.outletId, webhookSecret: "whsec_" + Math.random().toString(16).slice(2, 18), updatedAt: Date.now() }; db.partnerIntegrations.push(ex); }
        saveDb(db);
        await fbPersistOps([[`/partnerIntegrations/${fbSafeKey(`${vid}__${app}`)}`, "PUT", ex]]);
        return { ok: true };
      }
      if (method === "DELETE" && /^\/api\/vendor\/partner\/(swiggy|zomato)$/.test(p)) {
        const app = p.split("/")[4];
        db.partnerIntegrations = db.partnerIntegrations.filter((x) => !(x.vendorId === vid && x.app === app));
        saveDb(db);
        await fbPersistOps([[`/partnerIntegrations/${fbSafeKey(`${vid}__${app}`)}`, "DELETE", undefined]]);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/vendor/partner/demo-order" && v) {
        const count = db.partnerOrders.filter((x) => x.vendorId === vid).length;
        const app = count % 2 === 0 ? "swiggy" : "zomato";
        const items = (v.prod || []).filter((x) => !x.soldOut).slice(0, 2).map((x, idx) => ({ name: x.name, qty: idx === 0 ? 2 : 1, price: x.price }));
        const finalItems = items.length ? items : [{ name: "Masala chai", qty: 2, price: 15 }];
        const total = finalItems.reduce((s, it) => s + it.qty * it.price, 0);
        const oid = `${app === "zomato" ? "ZMT" : "SWG"}-${String(Date.now()).slice(-5)}`;
        const ordObj = {
          id: oid, externalOrderId: `${app === "zomato" ? "ZMT" : "SWG"}-DEMO-${String(Date.now()).slice(-4)}`,
          vendorId: vid, app, customerName: "Ananya R", customerPhone: "9880098800",
          deliveryAddress: `${v.area}, ${v.city}`, deliveryLat: v.lat || "12.927900", deliveryLng: v.lng || "77.582900",
          items: finalItems, total, prepMins: 15, notes: "Less sugar in chai please", riderName: "Kiran Kumar", riderPhone: "9845011223",
          status: "incoming", declineReason: "", syncState: "demo", createdAt: Date.now(), updatedAt: Date.now()
        };
        db.partnerOrders.unshift(ordObj);
        saveDb(db);
        await fbPersistOps([[`/partnerOrders/${fbSafeKey(oid)}`, "PUT", ordObj]]);
        return { ok: true, id: oid, app };
      }
      if (method === "POST" && /^\/api\/vendor\/partner\/orders\/[A-Za-z0-9_-]+\/action$/.test(p)) {
        const oid = p.split("/")[5];
        const ord = db.partnerOrders.find((x) => x.id === oid && x.vendorId === vid);
        if (!ord) fail("Order not found");
        const nextMap = { accept: "accepted", decline: "declined", ready: "ready", dispatch: "dispatched", delivered: "delivered" };
        ord.status = nextMap[body.action] || ord.status;
        if (body.prepMins) ord.prepMins = Number(body.prepMins);
        if (body.action === "decline" && body.reason) ord.declineReason = body.reason;
        ord.updatedAt = Date.now();
        saveDb(db);
        await fbPersistOps([[`/partnerOrders/${fbSafeKey(oid)}`, "PUT", ord]]);
        return { ok: true, id: oid, status: ord.status };
      }
    }

    if (sessions.municipality) {
      const muniScope = normMuni(sessions.municipality.municipality) || DEFAULT_MUNI;
      if (method === "POST" && /^\/api\/muni\/vendors\/[^/]+\/decision$/.test(p)) {
        const target = db.vendors.find((x) => x.id === p.split("/")[4]);
        if (target && sameMuni(target.municipality, muniScope)) {
          target.st = body.decision; target.ad = isoD(0);
          saveDb(db);
          await fbPersistOps([[`/vendors/${fbSafeKey(target.id)}`, "PUT", target]]);
        }
        return { ok: true };
      }
      if ((method === "POST" || method === "PATCH") && /^\/api\/muni\/vendors\/[^/]+\/hygiene$/.test(p)) {
        const target = db.vendors.find((x) => x.id === p.split("/")[4]);
        if (target && sameMuni(target.municipality, muniScope)) {
          target.hyg = Number(body.score ?? body.hygiene) || 3; target.hd = isoD(0); target.hv = isoD(90);
          saveDb(db);
          await fbPersistOps([[`/vendors/${fbSafeKey(target.id)}`, "PUT", target]]);
        }
        return { ok: true };
      }
      if (method === "POST" && /^\/api\/muni\/complaints\/[^/]+\/status$/.test(p)) {
        const t = db.complaints.find((x) => x.id === p.split("/")[4]);
        if (t && sameMuni(t.municipality, muniScope)) {
          t.s = Number(body.status); t.log.push([t.s, isoD(0)]);
          saveDb(db);
          await fbPersistOps([[`/complaints/${fbSafeKey(t.id)}`, "PUT", t]]);
        }
        return { ok: true };
      }
      if (method === "POST" && /^\/api\/muni\/complaints\/[^/]+\/progress$/.test(p)) {
        const t = db.complaints.find((x) => x.id === p.split("/")[4]);
        if (t && sameMuni(t.municipality, muniScope) && body.note) {
          t.pg.push({ n: body.note, ph: body.photo || "", d: isoD(0) });
          saveDb(db);
          await fbPersistOps([[`/complaints/${fbSafeKey(t.id)}`, "PUT", t]]);
        }
        return { ok: true };
      }
      if (method === "POST" && p === "/api/muni/timings") {
        if (!db.tmByMuni) db.tmByMuni = {};
        if (!db.tmByMuni[muniScope]) db.tmByMuni[muniScope] = { water: {}, electricity: {}, waste: {} };
        if (!db.tmByMuni[muniScope][body.kind]) db.tmByMuni[muniScope][body.kind] = {};
        for (const [ar, val] of Object.entries(body.areas || {})) db.tmByMuni[muniScope][body.kind][ar] = { t: val, d: isoD(0) };
        if (sameMuni(muniScope, DEFAULT_MUNI)) db.tm = db.tmByMuni[muniScope];
        saveDb(db);
        const tmObj = { municipality: muniScope, ...db.tmByMuni[muniScope] };
        await fbPersistOps([[`/tmByMuni/${fbSafeKey(muniScope)}`, "PUT", tmObj]]);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/muni/notices") {
        const noticeObj = { id: Date.now(), message: body.message, kind: body.kind || "Notice", municipality: muniScope, created_at: Date.now() };
        db.notices.unshift(noticeObj);
        saveDb(db);
        await fbPersistOps([[`/notices/${fbSafeKey(noticeObj.id)}`, "PUT", noticeObj]]);
        return { ok: true };
      }
      if (method === "DELETE" && /^\/api\/muni\/notices\/\d+$/.test(p)) {
        const nid = Number(p.split("/").pop());
        db.notices = db.notices.filter((x) => !(x.id === nid && sameMuni(x.municipality, muniScope)));
        saveDb(db);
        await fbPersistOps([[`/notices/${fbSafeKey(nid)}`, "DELETE", undefined]]);
        return { ok: true };
      }
    }

    fail("Endpoint unavailable");
  };
})();
