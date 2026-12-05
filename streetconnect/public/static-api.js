(() => {
  "use strict";
  const DB_KEY = "sc_static_db_v1";
  const SESS_KEY = "sc_static_sess_v1";
  const isoD = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const normMob = (raw) => {
    let s = String(raw || "").replace(/[\s\-()]/g, "");
    if (s.startsWith("+91")) s = s.slice(3);
    else if (s.startsWith("91") && s.length === 12) s = s.slice(2);
    else if (s.startsWith("0") && s.length === 11) s = s.slice(1);
    return s;
  };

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
      analytics: [],
      loginHistory: []
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const d = defaultDb();
    saveDb(d);
    return d;
  }
  function saveDb(d) { try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch {} }
  function loadSess() {
    try { return JSON.parse(localStorage.getItem(SESS_KEY) || "{}") || {}; } catch { return {}; }
  }
  function saveSess(s) { try { localStorage.setItem(SESS_KEY, JSON.stringify(s)); } catch {} }

  function fail(msg) { throw new Error(msg); }

  window.__SC_STATIC_API__ = async function staticApi(url, opts = {}) {
    const db = loadDb();
    const sessions = loadSess();
    const method = (opts.method || "GET").toUpperCase();
    const u = new URL(url, "http://localhost");
    const p = u.pathname;
    const body = typeof opts.body === "string" ? JSON.parse(opts.body || "{}") : (opts.body || {});

    if (method === "GET" && p === "/api/bootstrap") {
      const reqRole = u.searchParams.get("role") || "customer";
      const sess = sessions[reqRole] || null;
      const vid = sessions.vendor ? sessions.vendor.uid : null;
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

      return {
        session: sess,
        sessions: { customer: sessions.customer || null, vendor: sessions.vendor || null, municipality: sessions.municipality || null },
        customer: sessions.customer ? db.customers.find((c) => c.id === sessions.customer.uid) || null : null,
        vendors: db.vendors.filter((v) => sessions.municipality || v.st === "approved" || (vid && v.id === vid)),
        complaints: db.complaints.filter((c) => sessions.municipality || (vid && c.vid === vid) || (sessions.customer && (c.cid === sessions.customer.uid || !c.vid))),
        loans: vid ? db.loans.filter((l) => l.vid === vid) : [],
        licences: vid ? db.licences.filter((l) => l.vid === vid) : [],
        notices: db.notices,
        tm: db.tm,
        siteFeedback: db.siteFeedback,
        loginHistory: db.loginHistory.slice(0, 20),
        analytics,
        partnerIntegrations: reqRole === "vendor" && vid ? db.partnerIntegrations.filter((x) => x.vendorId === vid) : [],
        partnerOrders: reqRole === "vendor" && vid ? db.partnerOrders.filter((x) => x.vendorId === vid) : []
      };
    }

    if (method === "POST" && p === "/api/translate") {
      const targetLang = body.targetLang || "en";
      const texts = Array.isArray(body.texts) ? body.texts : [];
      const translations = {};
      for (let i = 0; i < texts.length; i += 6) {
        const chunk = texts.slice(i, i + 6);
        const res = await Promise.all(chunk.map(async (t) => {
          try {
            const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(t)}`);
            if (r.ok) {
              const j = await r.json();
              if (Array.isArray(j) && Array.isArray(j[0])) {
                const joined = j[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || "") : "")).join("").trim();
                if (joined) return joined;
              }
            }
          } catch {}
          return t;
        }));
        chunk.forEach((orig, idx) => { translations[orig] = res[idx] || orig; });
      }
      return { targetLang, translations };
    }

    if (method === "GET" && p === "/api/geocode") {
      const q = String(u.searchParams.get("q") || "").trim();
      const ll = q.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
      if (ll) {
        return { results: [{ area: "Pinned location", city: "Bengaluru", zip: "", label: `${ll[1]}, ${ll[2]}`, lat: Number(ll[1]).toFixed(6), lng: Number(ll[2]).toFixed(6), mapsUrl: `https://www.google.com/maps/search/?api=1&query=${ll[1]},${ll[2]}`, precision: "Exact" }] };
      }
      try {
        const pr = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5`);
        if (pr.ok) {
          const pj = await pr.json();
          const results = (pj.features || []).map((f) => {
            const [lng, lat] = f.geometry.coordinates;
            const prp = f.properties || {};
            const area = prp.suburb || prp.neighbourhood || prp.name || q;
            const city = prp.city || prp.town || prp.state || "India";
            return { area, city, zip: prp.postcode || "", label: [prp.name, prp.city, prp.country].filter(Boolean).join(", "), lat: Number(lat).toFixed(6), lng: Number(lng).toFixed(6), mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` };
          });
          if (results.length) return { results };
        }
      } catch {}
      return { results: [{ area: "Jayanagar", city: "Bengaluru", zip: "560011", label: `${q || "Jayanagar"}, Bengaluru, India`, lat: "12.927900", lng: "77.582900", mapsUrl: "https://www.google.com/maps/search/?api=1&query=12.927900,77.582900" }] };
    }

    if (method === "POST" && p === "/api/assistant") {
      return {
        reply: "StreetConnect Help: Use the top menu to switch between Home, Customer, Vendor, and Municipality portals, change among 6 languages or themes, link Swiggy/Zomato orders on Delivery apps, and track applied complaints under Services → All status.",
        actions: [],
        suggestions: ["All options on this page"]
      };
    }

    if (method === "POST" && p === "/api/upload") return { url: body.dataUrl };

    if (method === "POST" && p === "/api/auth/customer/register") {
      const mob = normMob(body.mobile);
      if (db.customers.some((c) => c.mobile === mob)) fail("Mobile number is already registered. Please log in.");
      const c = { id: "C" + (1000 + db.customers.length + 1), name: body.name, mobile: mob, pin: body.pin, address: body.address || "", created_at: Date.now() };
      db.customers.push(c);
      sessions.customer = { role: "customer", uid: c.id, name: c.name };
      db.loginHistory.unshift({ role: "customer", uid: c.id, name: c.name, logged_in_at: Date.now(), logged_out_at: 0 });
      saveDb(db); saveSess(sessions);
      return { id: c.id, name: c.name };
    }
    if (method === "POST" && p === "/api/auth/customer/login") {
      const mob = normMob(body.mobile);
      const c = db.customers.find((x) => x.mobile === mob && x.pin === String(body.pin || ""));
      if (!c) fail("Wrong mobile number or PIN");
      sessions.customer = { role: "customer", uid: c.id, name: c.name };
      db.loginHistory.unshift({ role: "customer", uid: c.id, name: c.name, logged_in_at: Date.now(), logged_out_at: 0 });
      saveDb(db); saveSess(sessions);
      return { id: c.id, name: c.name };
    }
    if (method === "POST" && p === "/api/auth/vendor/register") {
      const mob = normMob(body.mobile);
      if (db.vendors.some((v) => v.mobile === mob)) fail("Mobile number is already registered. Please log in.");
      const id = "V" + db.nextVend++;
      db.vendors.push({
        id, name: body.name, owner: body.owner, cat: body.cat || "Food", area: body.area, city: body.city || "Bengaluru",
        zip: body.zip || "560001", mobile: mob, pin: body.pin, lat: body.lat || "", lng: body.lng || "", mp: body.mp || "",
        open: true, st: "approved", fssai: "", hyg: 4.5, hd: isoD(0), hv: isoD(90), rd: isoD(0), ad: isoD(0),
        about: "", promo: "", photo: body.photo || "", gal: [], prod: [], rev: []
      });
      sessions.vendor = { role: "vendor", uid: id, name: body.name };
      db.loginHistory.unshift({ role: "vendor", uid: id, name: body.name, logged_in_at: Date.now(), logged_out_at: 0 });
      saveDb(db); saveSess(sessions);
      return { id, name: body.name };
    }
    if (method === "POST" && p === "/api/auth/vendor/login") {
      const q = String(body.id || "").trim();
      const mob = normMob(q);
      const v = db.vendors.find((x) => (x.id.toUpperCase() === q.toUpperCase() || x.mobile === mob) && x.pin === String(body.pin || ""));
      if (!v) fail("Wrong Vendor ID or PIN");
      sessions.vendor = { role: "vendor", uid: v.id, name: v.name };
      db.loginHistory.unshift({ role: "vendor", uid: v.id, name: v.name, logged_in_at: Date.now(), logged_out_at: 0 });
      saveDb(db); saveSess(sessions);
      return { id: v.id, name: v.name };
    }
    if (method === "POST" && p === "/api/auth/department/login") {
      if (String(body.id || "").toUpperCase() !== "MUNI-BLR" || body.pin !== "admin123") fail("Wrong Department ID or password");
      sessions.municipality = { role: "municipality", uid: "MUNI-BLR", name: "Municipality Officer" };
      db.loginHistory.unshift({ role: "municipality", uid: "MUNI-BLR", name: "Municipality Officer", logged_in_at: Date.now(), logged_out_at: 0 });
      saveDb(db); saveSess(sessions);
      return { ok: true };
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
      db.siteFeedback.unshift({ id: Date.now(), name: body.name || "", rating: Number(body.rating) || 5, comment: body.comment, created_at: Date.now() });
      saveDb(db);
      return { ok: true };
    }
    if (method === "POST" && p === "/api/reviews") {
      const v = db.vendors.find((x) => x.id === body.vendorId);
      if (!v) fail("Vendor not found");
      v.rev.push({ id: db.nextRev++, author: body.author, rating: Number(body.rating) || 5, comment: body.comment, reply: "", createdAt: Date.now() });
      saveDb(db);
      return { ok: true };
    }
    if (method === "POST" && p === "/api/analytics/event") {
      db.analytics.push({ vid: body.vendorId, t: body.eventType || "view", s: body.source || "search", ts: Date.now() });
      saveDb(db);
      return { ok: true };
    }
    if (method === "PATCH" && p === "/api/customer/address" && sessions.customer) {
      const c = db.customers.find((x) => x.id === sessions.customer.uid);
      if (c) c.address = body.address || "";
      saveDb(db);
      return { ok: true };
    }
    if (method === "POST" && p === "/api/complaints") {
      db.complaints.unshift({
        id: "T" + db.nextComp++,
        vid: body.by === "c" ? "" : (sessions.vendor ? sessions.vendor.uid : ""),
        cid: body.by === "c" && sessions.customer ? sessions.customer.uid : "",
        cn: body.customerName || "",
        cat: body.cat, top: body.topic || body.cat, ar: body.area, u: body.urgency, n: body.description,
        ph: body.photo || "", s: 0, log: [[0, isoD(0)]], pg: [], createdAt: Date.now()
      });
      saveDb(db);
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
        return { ok: true };
      }
      if (method === "PATCH" && p === "/api/vendor/details" && v) {
        Object.assign(v, { name: body.name, cat: body.cat, area: body.area, city: body.city, zip: body.zip, mp: body.mp || "", lat: String(body.lat || ""), lng: String(body.lng || "") });
        saveDb(db);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/vendor/products" && v) {
        v.prod.push({ id: db.nextProd++, name: body.name, price: Number(body.price) || 0, description: body.description || "", veg: body.veg ? 1 : 0, icon: "", soldOut: false });
        saveDb(db);
        return { ok: true };
      }
      if (method === "PATCH" && /^\/api\/vendor\/products\/\d+$/.test(p) && v) {
        const pid = Number(p.split("/").pop());
        const item = v.prod.find((x) => x.id === pid);
        if (item) item.soldOut = Boolean(body.soldOut);
        saveDb(db);
        return { ok: true };
      }
      if (method === "DELETE" && /^\/api\/vendor\/products\/\d+$/.test(p) && v) {
        const pid = Number(p.split("/").pop());
        v.prod = v.prod.filter((x) => x.id !== pid);
        saveDb(db);
        return { ok: true };
      }
      if (method === "POST" && /^\/api\/vendor\/reviews\/\d+\/reply$/.test(p) && v) {
        const rid = Number(p.split("/")[4]);
        const r = v.rev.find((x) => x.id === rid);
        if (r) r.reply = body.reply || "";
        saveDb(db);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/vendor/partner/connect" && v) {
        if (v.cat === "Food" && !/^\d{14}$/.test(v.fssai || "")) fail("Food stalls need a valid 14-digit FSSAI registration before linking Swiggy or Zomato");
        if (!body.outletId || String(body.outletId).trim().length < 3) fail("Valid delivery app and Partner Restaurant / Outlet ID required");
        const app = String(body.app || "").toLowerCase();
        const ex = db.partnerIntegrations.find((x) => x.vendorId === vid && x.app === app);
        if (ex) { ex.outletId = body.outletId; ex.updatedAt = Date.now(); }
        else { db.partnerIntegrations.push({ vendorId: vid, app, outletId: body.outletId, webhookSecret: "whsec_" + Math.random().toString(16).slice(2, 18), updatedAt: Date.now() }); }
        saveDb(db);
        return { ok: true };
      }
      if (method === "DELETE" && /^\/api\/vendor\/partner\/(swiggy|zomato)$/.test(p)) {
        const app = p.split("/")[4];
        db.partnerIntegrations = db.partnerIntegrations.filter((x) => !(x.vendorId === vid && x.app === app));
        saveDb(db);
        return { ok: true };
      }
      if (method === "POST" && p === "/api/vendor/partner/demo-order" && v) {
        const count = db.partnerOrders.filter((x) => x.vendorId === vid).length;
        const app = count % 2 === 0 ? "swiggy" : "zomato";
        const items = (v.prod || []).filter((x) => !x.soldOut).slice(0, 2).map((x, idx) => ({ name: x.name, qty: idx === 0 ? 2 : 1, price: x.price }));
        const finalItems = items.length ? items : [{ name: "Masala chai", qty: 2, price: 15 }];
        const total = finalItems.reduce((s, it) => s + it.qty * it.price, 0);
        const oid = `${app === "zomato" ? "ZMT" : "SWG"}-${String(Date.now()).slice(-5)}`;
        db.partnerOrders.unshift({
          id: oid, externalOrderId: `${app === "zomato" ? "ZMT" : "SWG"}-DEMO-${String(Date.now()).slice(-4)}`,
          vendorId: vid, app, customerName: "Ananya R", customerPhone: "9880098800",
          deliveryAddress: `${v.area}, ${v.city}`, deliveryLat: v.lat || "12.927900", deliveryLng: v.lng || "77.582900",
          items: finalItems, total, prepMins: 15, notes: "Less sugar in chai please", riderName: "Kiran Kumar", riderPhone: "9845011223",
          status: "incoming", declineReason: "", syncState: "demo", createdAt: Date.now(), updatedAt: Date.now()
        });
        saveDb(db);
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
        return { ok: true, id: oid, status: ord.status };
      }
    }

    if (sessions.municipality) {
      if (method === "POST" && /^\/api\/muni\/vendors\/[^/]+\/decision$/.test(p)) {
        const target = db.vendors.find((x) => x.id === p.split("/")[4]);
        if (target) { target.st = body.decision; target.ad = isoD(0); }
        saveDb(db); return { ok: true };
      }
      if (method === "PATCH" && /^\/api\/muni\/vendors\/[^/]+\/hygiene$/.test(p)) {
        const target = db.vendors.find((x) => x.id === p.split("/")[4]);
        if (target) { target.hyg = Number(body.hygiene); target.hd = isoD(0); target.hv = isoD(90); }
        saveDb(db); return { ok: true };
      }
      if (method === "POST" && /^\/api\/muni\/complaints\/[^/]+\/status$/.test(p)) {
        const t = db.complaints.find((x) => x.id === p.split("/")[4]);
        if (t) { t.s = Number(body.status); t.log.push([t.s, isoD(0)]); }
        saveDb(db); return { ok: true };
      }
      if (method === "POST" && /^\/api\/muni\/complaints\/[^/]+\/progress$/.test(p)) {
        const t = db.complaints.find((x) => x.id === p.split("/")[4]);
        if (t && body.note) t.pg.push({ n: body.note, ph: body.photo || "", d: isoD(0) });
        saveDb(db); return { ok: true };
      }
      if (method === "POST" && p === "/api/muni/timings") {
        if (!db.tm[body.kind]) db.tm[body.kind] = {};
        for (const [ar, val] of Object.entries(body.areas || {})) db.tm[body.kind][ar] = { t: val, d: isoD(0) };
        saveDb(db); return { ok: true };
      }
      if (method === "POST" && p === "/api/muni/notices") {
        db.notices.unshift({ id: Date.now(), message: body.message, kind: body.kind || "Notice", created_at: Date.now() });
        saveDb(db); return { ok: true };
      }
      if (method === "DELETE" && /^\/api\/muni\/notices\/\d+$/.test(p)) {
        const nid = Number(p.split("/").pop());
        db.notices = db.notices.filter((x) => x.id !== nid);
        saveDb(db); return { ok: true };
      }
    }

    fail("Endpoint unavailable");
  };
})();
