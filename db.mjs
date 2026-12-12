import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const isoD = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const DEFAULT_MUNI = "Bengaluru (BBMP), Karnataka";

export function hashPin(pin, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(pin), salt, 32).toString("hex");
  return { salt, hash };
}

export function verifyPin(pin, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const derived = crypto.scryptSync(String(pin), salt, 32);
  const target = Buffer.from(expectedHash, "hex");
  return derived.length === target.length && crypto.timingSafeEqual(derived, target);
}

export function sha256(val) {
  return crypto.createHash("sha256").update(String(val)).digest("hex");
}

export function createDb(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      k TEXT PRIMARY KEY,
      v TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vendors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      owner TEXT NOT NULL,
      cat TEXT NOT NULL,
      area TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT '',
      zip TEXT NOT NULL DEFAULT '',
      municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka',
      email TEXT NOT NULL DEFAULT '',
      mobile TEXT NOT NULL DEFAULT '',
      pin_hash TEXT NOT NULL,
      pin_salt TEXT NOT NULL,
      lat TEXT NOT NULL DEFAULT '',
      lng TEXT NOT NULL DEFAULT '',
      mp TEXT NOT NULL DEFAULT '',
      open INTEGER NOT NULL DEFAULT 0,
      st TEXT NOT NULL DEFAULT 'pending',
      apps_json TEXT NOT NULL DEFAULT '[]',
      al_json TEXT NOT NULL DEFAULT '{}',
      fssai TEXT NOT NULL DEFAULT '',
      pt INTEGER NOT NULL DEFAULT 15,
      hyg REAL NOT NULL DEFAULT 3.0,
      hd TEXT NOT NULL DEFAULT '',
      hv TEXT NOT NULL DEFAULT '',
      rd TEXT NOT NULL DEFAULT '',
      ad TEXT NOT NULL DEFAULT '',
      about TEXT NOT NULL DEFAULT '',
      promo TEXT NOT NULL DEFAULT '',
      photo TEXT NOT NULL DEFAULT '',
      gal_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      veg INTEGER NOT NULL DEFAULT 1,
      icon TEXT NOT NULL DEFAULT '🛍️',
      photo TEXT NOT NULL DEFAULT '',
      sold_out INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      reply TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT UNIQUE NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka',
      pin_hash TEXT NOT NULL,
      pin_salt TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS department_staff (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      pin_hash TEXT NOT NULL,
      pin_salt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      vendor_id TEXT NOT NULL DEFAULT '',
      customer_id TEXT NOT NULL DEFAULT '',
      customer_name TEXT NOT NULL DEFAULT '',
      cat TEXT NOT NULL,
      topic TEXT NOT NULL,
      area TEXT NOT NULL,
      municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka',
      urgency TEXT NOT NULL DEFAULT 'Medium',
      description TEXT NOT NULL DEFAULT '',
      photo TEXT NOT NULL DEFAULT '',
      status INTEGER NOT NULL DEFAULT 0,
      log_json TEXT NOT NULL DEFAULT '[]',
      pg_json TEXT NOT NULL DEFAULT '[]',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS loans (
      id TEXT PRIMARY KEY,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      stage TEXT NOT NULL,
      amount INTEGER NOT NULL,
      purpose TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      created_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS licences (
      id TEXT PRIMARY KEY,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      zone TEXT NOT NULL,
      docs_json TEXT NOT NULL DEFAULT '[]',
      status INTEGER NOT NULL DEFAULT 0,
      rejected INTEGER NOT NULL DEFAULT 0,
      remark TEXT NOT NULL DEFAULT '',
      licence_no TEXT NOT NULL DEFAULT '',
      expires_at TEXT NOT NULL DEFAULT '',
      created_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'Notice',
      municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS utility_timings (
      municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka',
      kind TEXT NOT NULL,
      area TEXT NOT NULL,
      timing TEXT NOT NULL,
      updated_date TEXT NOT NULL,
      PRIMARY KEY (municipality, kind, area)
    );

    CREATE TABLE IF NOT EXISTS site_feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'search',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      uid TEXT NOT NULL,
      name TEXT NOT NULL,
      municipality TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS login_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      uid TEXT NOT NULL,
      name TEXT NOT NULL,
      logged_in_at INTEGER NOT NULL,
      logged_out_at INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS partner_integrations (
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      app TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'portal',
      outlet_id TEXT NOT NULL DEFAULT '',
      api_provider TEXT NOT NULL DEFAULT 'Direct Partner API',
      api_base_url TEXT NOT NULL DEFAULT '',
      api_key TEXT NOT NULL DEFAULT '',
      api_secret TEXT NOT NULL DEFAULT '',
      webhook_secret TEXT NOT NULL DEFAULT '',
      store_url TEXT NOT NULL DEFAULT '',
      paused INTEGER NOT NULL DEFAULT 0,
      auto_sync_menu INTEGER NOT NULL DEFAULT 1,
      prep_mins INTEGER NOT NULL DEFAULT 15,
      last_sync_at INTEGER NOT NULL DEFAULT 0,
      last_sync_status TEXT NOT NULL DEFAULT '',
      updated_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (vendor_id, app)
    );

    CREATE TABLE IF NOT EXISTS partner_orders (
      id TEXT PRIMARY KEY,
      external_order_id TEXT NOT NULL DEFAULT '',
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      app TEXT NOT NULL,
      customer_name TEXT NOT NULL DEFAULT '',
      customer_phone TEXT NOT NULL DEFAULT '',
      delivery_address TEXT NOT NULL DEFAULT '',
      delivery_lat TEXT NOT NULL DEFAULT '',
      delivery_lng TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL DEFAULT '[]',
      total INTEGER NOT NULL DEFAULT 0,
      prep_mins INTEGER NOT NULL DEFAULT 15,
      notes TEXT NOT NULL DEFAULT '',
      rider_name TEXT NOT NULL DEFAULT '',
      rider_phone TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'incoming',
      decline_reason TEXT NOT NULL DEFAULT '',
      sync_state TEXT NOT NULL DEFAULT 'webhook_verified',
      sync_note TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS partner_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      app TEXT NOT NULL,
      direction TEXT NOT NULL,
      event TEXT NOT NULL,
      http_status INTEGER NOT NULL DEFAULT 0,
      ok INTEGER NOT NULL DEFAULT 1,
      detail TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS translations_cache (
      source_text TEXT NOT NULL,
      target_lang TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (source_text, target_lang)
    );
  `);

  const ensureCol = (tbl, col, ddl) => {
    const cols = db.prepare(`PRAGMA table_info(${tbl})`).all().map((c) => c.name);
    if (!cols.includes(col)) db.exec(`ALTER TABLE ${tbl} ADD COLUMN ${ddl}`);
    return cols;
  };
  ensureCol("vendors", "promo", "promo TEXT NOT NULL DEFAULT ''");
  ensureCol("vendors", "municipality", "municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka'");
  ensureCol("customers", "municipality", "municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka'");
  ensureCol("complaints", "municipality", "municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka'");
  ensureCol("notices", "municipality", "municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka'");
  ensureCol("sessions", "municipality", "municipality TEXT NOT NULL DEFAULT ''");

  const tmCols = db.prepare("PRAGMA table_info(utility_timings)").all().map((c) => c.name);
  if (!tmCols.includes("municipality")) {
    db.exec(`
      ALTER TABLE utility_timings RENAME TO utility_timings_legacy;
      CREATE TABLE utility_timings (
        municipality TEXT NOT NULL DEFAULT 'Bengaluru (BBMP), Karnataka',
        kind TEXT NOT NULL,
        area TEXT NOT NULL,
        timing TEXT NOT NULL,
        updated_date TEXT NOT NULL,
        PRIMARY KEY (municipality, kind, area)
      );
      INSERT INTO utility_timings (municipality, kind, area, timing, updated_date)
      SELECT 'Bengaluru (BBMP), Karnataka', kind, area, timing, updated_date FROM utility_timings_legacy;
      DROP TABLE utility_timings_legacy;
    `);
  }

  // Ensure DEPARTMENT / 1234 login always exists even on pre-existing DBs
  if (!db.prepare("SELECT id FROM department_staff WHERE id = 'DEPARTMENT'").get()) {
    const { salt: dSalt, hash: dHash } = hashPin("1234");
    db.prepare("INSERT OR IGNORE INTO department_staff (id, name, pin_hash, pin_salt) VALUES (?, ?, ?, ?)").run(
      "DEPARTMENT", "Municipal Officer", dHash, dSalt
    );
  }

  function seedIfEmpty() {
    const seeded = db.prepare("SELECT v FROM meta WHERE k = 'seeded'").get();
    if (seeded) return;

    const { salt: dSalt, hash: dHash } = hashPin("1234");
    db.prepare("INSERT OR IGNORE INTO department_staff (id, name, pin_hash, pin_salt) VALUES (?, ?, ?, ?)").run(
      "DEPARTMENT", "Municipal Officer", dHash, dSalt
    );

    const { salt: cSalt, hash: cHash } = hashPin("1234");
    db.prepare("INSERT INTO customers (id, name, mobile, address, pin_hash, pin_salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      "C5001", "Asha N", "9876543210", "14, 4th Cross, Jayanagar, Bengaluru", cHash, cSalt, Date.now() - 86400000 * 10
    );

    const defaultVendors = [
      {
        id: "V1001", name: "Anita’s Fresh Vegetables", owner: "Anita K", cat: "Vegetables",
        area: "Malleshwaram", city: "Bengaluru", zip: "560003", mobile: "9845001001",
        lat: "13.003100", lng: "77.564300", mp: "8th Cross Market, Malleshwaram",
        open: 1, st: "approved", apps: [], al: {}, fssai: "", hyg: 4.6, hd: isoD(-15), hv: isoD(75), rd: isoD(-60), ad: isoD(-55),
        about: "Fresh vegetables sourced daily from farms around Bengaluru, sold at fair prices.",
        prod: [
          ["Tomato 1 kg", 32, "Farm-fresh ripe tomatoes, picked this morning.", 1, "🍅", 0],
          ["Onion 1 kg", 38, "Firm red onions, good for curries and salads.", 1, "🧅", 0],
          ["Spinach bunch", 12, "Tender leaves, washed and bundled.", 1, "🥬", 0]
        ],
        rev: [["Ravi", 5, "Fresh and fairly priced."], ["Meera", 4, "Good quality, opens early."]]
      },
      {
        id: "V1002", name: "Chai & Bun Corner", owner: "Suresh R", cat: "Food",
        area: "Jayanagar", city: "Bengaluru", zip: "560011", mobile: "9845001002",
        lat: "12.927900", lng: "77.582900", mp: "4th Block Shopping Complex, Jayanagar",
        open: 1, st: "approved", apps: [], al: {},
        fssai: "11223344556677", hyg: 4.2, hd: isoD(-22), hv: isoD(68), rd: isoD(-70), ad: isoD(-66),
        about: "Roadside chai and bun corner serving hot snacks from early morning.",
        prod: [
          ["Masala chai", 15, "Strong tea simmered with ginger, cardamom and spices.", 1, "☕", 0],
          ["Bun maska", 25, "Soft bun toasted with a thick layer of butter.", 1, "🍞", 0],
          ["Vada pav", 30, "Spicy potato fritter in a pav with garlic chutney.", 1, "🥪", 0]
        ],
        rev: [["Divya", 5, "Best chai on the street!"], ["Arun", 4, "Great roadside snacks!"]]
      },
      {
        id: "V1003", name: "Mango Cart", owner: "Lakshmi D", cat: "Fruits",
        area: "Basavanagudi", city: "Bengaluru", zip: "560004", mobile: "9845001003",
        lat: "12.944500", lng: "77.571200", mp: "Gandhi Bazaar Main Rd, Basavanagudi",
        open: 0, st: "approved", apps: [], al: {}, fssai: "", hyg: 4.0, hd: isoD(-100), hv: isoD(-10), rd: isoD(-80), ad: isoD(-76),
        about: "Seasonal fruits sold by the kilo, sorted by ripeness.",
        prod: [
          ["Mango 1 kg", 90, "Sweet, juicy mangoes of the season.", 1, "🥭", 0],
          ["Banana dozen", 48, "Ripe yelakki bananas, small and sweet.", 1, "🍌", 0]
        ],
        rev: [["Kiran", 4, "Sweet mangoes."]]
      },
      {
        id: "V1004", name: "Rani Flower Stall", owner: "Rani M", cat: "Flowers",
        area: "Shivajinagar", city: "Bengaluru", zip: "560001", mobile: "9845001004",
        lat: "12.984900", lng: "77.605600", mp: "Russell Market Square, Shivajinagar",
        open: 1, st: "approved", apps: [], al: {}, fssai: "", hyg: 4.4, hd: isoD(-10), hv: isoD(80), rd: isoD(-50), ad: isoD(-46),
        about: "Hand-strung flowers for pooja and celebrations.",
        prod: [
          ["Jasmine strand", 20, "Fragrant fresh jasmine, strung by hand.", 1, "🌼", 0],
          ["Rose bunch", 60, "A bunch of fresh pink roses.", 1, "🌹", 0]
        ],
        rev: [["Sneha", 5, "Always fresh."]]
      },
      {
        id: "V1005", name: "Dosa Express", owner: "Mohan P", cat: "Food",
        area: "Indiranagar", city: "Bengaluru", zip: "560038", mobile: "9845001005",
        lat: "12.978400", lng: "77.640800", mp: "100 Feet Rd, Indiranagar",
        open: 1, st: "approved", apps: [], al: {}, fssai: "", hyg: 3.9, hd: isoD(-18), hv: isoD(72), rd: isoD(-45), ad: isoD(-42),
        about: "South Indian tiffin cooked hot on a tawa, served all day.",
        prod: [
          ["Masala dosa", 60, "Crisp golden dosa filled with spiced potato.", 1, "🥞", 0],
          ["Idli plate", 40, "Three steamed rice cakes with sambar and chutney.", 1, "🍚", 0],
          ["Egg dosa", 70, "Dosa topped with a spiced egg.", 0, "🍳", 1]
        ],
        rev: [["Anil", 4, "Crisp dosas."]]
      }
    ];

    const insV = db.prepare(`
      INSERT INTO vendors (id, name, owner, cat, area, city, zip, mobile, pin_hash, pin_salt, lat, lng, mp, open, st, apps_json, al_json, fssai, hyg, hd, hv, rd, ad, about)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insP = db.prepare("INSERT INTO products (vendor_id, name, price, description, veg, icon, sold_out) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const insR = db.prepare("INSERT INTO reviews (vendor_id, author, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)");
    const insEv = db.prepare("INSERT INTO analytics_events (vendor_id, event_type, source, created_at) VALUES (?, ?, ?, ?)");

    for (const v of defaultVendors) {
      const { salt, hash } = hashPin("1234");
      insV.run(
        v.id, v.name, v.owner, v.cat, v.area, v.city, v.zip, v.mobile, hash, salt, v.lat, v.lng, v.mp,
        v.open, v.st, JSON.stringify(v.apps), JSON.stringify(v.al), v.fssai, v.hyg, v.hd, v.hv, v.rd, v.ad, v.about
      );
      for (const p of v.prod) insP.run(v.id, p[0], p[1], p[2], p[3], p[4], p[5]);
      for (const r of v.rev) insR.run(v.id, r[0], r[1], r[2], Date.now() - 86400000 * 3);
      // Seed realistic initial view/scan counts across Today + past 6 days (Directory, QR & Share)
      const srcs = ["search", "search", "share", "search", "share", "search", "search"];
      for (let d = 0; d < 7; d++) {
        const ts = Date.now() - 86400000 * d - (d === 0 ? 1200000 : 0);
        insEv.run(v.id, "view", srcs[d % srcs.length], ts);
        if (d % 2 === 0) insEv.run(v.id, "view", "search", ts - 600000);
        if (d <= 2) {
          insEv.run(v.id, "qr", "qr", ts - 300000);
          insEv.run(v.id, "view", "qr", ts - 300000);
        }
      }
    }

    db.prepare("INSERT INTO loans (id, vendor_id, stage, amount, purpose, status, created_date) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      "LN-1", "V1002", "First loan (up to Rs. 15,000)", 10000, "Tea kettle, flasks and extra stock", "Approved", isoD(-30)
    );
    db.prepare("INSERT INTO licences (id, vendor_id, type, zone, docs_json, status, created_date) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      "L3001", "V1002", "Mobile cart / hawker", "Jayanagar", JSON.stringify(["ID proof", "Address proof", "Passport photo"]), 1, isoD(-6)
    );
    db.prepare("INSERT INTO licences (id, vendor_id, type, zone, docs_json, status, licence_no, expires_at, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
      "L3002", "V1004", "Static stall (fixed spot)", "Shivajinagar", JSON.stringify(["ID proof", "Address proof"]), 3, "SC-LIC-2026-0001", isoD(325), isoD(-40)
    );
    db.prepare("INSERT INTO complaints (id, vendor_id, cat, topic, area, urgency, description, status, log_json, pg_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
      "T2001", "V1002", "Water supply", "Water supply", "Jayanagar", "High", "No water at the stall tap since morning.", 1, JSON.stringify([[0, isoD(-2)], [1, isoD(-1)]]), "[]", Date.now() - 172800000
    );
    db.prepare("INSERT INTO notices (message, kind, created_at) VALUES (?, ?, ?)").run(
      "Water supply in Jayanagar will be delayed on Friday 6–8 AM.", "Water", Date.now() - 86400000
    );
    db.prepare("INSERT INTO notices (message, kind, created_at) VALUES (?, ?, ?)").run(
      "Vending zone survey camp at Town Vending Committee office this week.", "Notice", Date.now() - 43200000
    );
    db.prepare("INSERT INTO site_feedback (name, rating, comment, created_at) VALUES (?, ?, ?, ?)").run(
      "Meera K", 5, "Easy to check which stalls are open before heading out.", Date.now() - 86400000 * 2
    );

    const nowTs = Date.now();
    const insPI = db.prepare(`
      INSERT INTO partner_integrations (
        vendor_id, app, mode, outlet_id, api_provider, api_base_url, api_key, api_secret,
        webhook_secret, store_url, paused, auto_sync_menu, prep_mins, last_sync_at, last_sync_status, updated_at
      ) VALUES (?, ?, 'api', ?, 'Swiggy / Zomato Partner API', '', '', '', ?, '', 0, 1, 15, ?, '', ?)
    `);
    insPI.run("V1002", "swiggy", "SWG-BLR-40192", "whsec_" + crypto.randomBytes(16).toString("hex"), nowTs - 1800000, nowTs - 1800000);
    insPI.run("V1002", "zomato", "ZMT-BLR-88310", "whsec_" + crypto.randomBytes(16).toString("hex"), nowTs - 3600000, nowTs - 3600000);

    db.prepare("INSERT INTO meta (k, v) VALUES ('next_vendor_num', '1006')").run();
    db.prepare("INSERT INTO meta (k, v) VALUES ('seeded', '1')").run();
    db.prepare("INSERT INTO meta (k, v) VALUES ('partner_seeded', '1')").run();
  }

  seedIfEmpty();

  // Seed Swiggy & Zomato partner links + realistic Demo Orders once for V1002
  if (db.prepare("SELECT id FROM vendors WHERE id = 'V1002'").get()) {
    const emptySecRows = db.prepare("SELECT vendor_id, app FROM partner_integrations WHERE webhook_secret = ''").all();
    for (const r of emptySecRows) {
      db.prepare("UPDATE partner_integrations SET webhook_secret = ? WHERE vendor_id = ? AND app = ?").run(
        "whsec_" + crypto.randomBytes(16).toString("hex"), r.vendor_id, r.app
      );
    }
    const nowTs = Date.now();
    const insPiIgn = db.prepare(`
      INSERT OR IGNORE INTO partner_integrations (
        vendor_id, app, mode, outlet_id, api_provider, api_base_url, api_key, api_secret,
        webhook_secret, store_url, paused, auto_sync_menu, prep_mins, last_sync_at, last_sync_status, updated_at
      ) VALUES (?, ?, 'api', ?, 'Swiggy / Zomato Partner API', '', '', '', ?, '', 0, 1, 15, ?, '', ?)
    `);
    insPiIgn.run("V1002", "swiggy", "SWG-BLR-40192", "whsec_" + crypto.randomBytes(16).toString("hex"), nowTs - 1800000, nowTs - 1800000);
    insPiIgn.run("V1002", "zomato", "ZMT-BLR-88310", "whsec_" + crypto.randomBytes(16).toString("hex"), nowTs - 3600000, nowTs - 3600000);

    if (!db.prepare("SELECT v FROM meta WHERE k = 'demo_orders_v3'").get()) {
      const insOrd = db.prepare(`
        INSERT OR IGNORE INTO partner_orders (
          id, external_order_id, vendor_id, app, customer_name, customer_phone,
          delivery_address, delivery_lat, delivery_lng, items_json, total, prep_mins,
          notes, rider_name, rider_phone, status, decline_reason, sync_state, sync_note, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 'demo', 'Demo order', ?, ?)
      `);
      insOrd.run(
        "SWG-90412", "SWG-DEMO-90412", "V1002", "swiggy", "Ananya R", "9880098800",
        "19, 27th Main Rd, HSR Sector 1, Bengaluru", "12.914100", "77.641200",
        JSON.stringify([{ name: "Masala chai", qty: 2, price: 15 }, { name: "Bun maska", qty: 2, price: 25 }]),
        80, 15, "Less sugar in chai please", "Kiran Kumar", "9845011223", "incoming", nowTs - 600000, nowTs - 600000
      );
      insOrd.run(
        "ZMT-81305", "ZMT-DEMO-81305", "V1002", "zomato", "Rahul M", "9845098450",
        "42, 11th Cross Rd, Jayanagar 3rd Block, Bengaluru", "12.931200", "77.582100",
        JSON.stringify([{ name: "Vada pav", qty: 3, price: 30 }, { name: "Masala chai", qty: 2, price: 15 }]),
        120, 15, "Extra garlic chutney", "Suresh M", "9900122334", "accepted", nowTs - 1320000, nowTs - 900000
      );
      insOrd.run(
        "SWG-90388", "SWG-DEMO-90388", "V1002", "swiggy", "Deepika N", "9740097400",
        "8, South End Circle, Basavanagudi, Bengaluru", "12.941500", "77.575800",
        JSON.stringify([{ name: "Bun maska", qty: 2, price: 25 }]),
        50, 15, "", "Manoj K", "9845198451", "delivered", nowTs - 5400000, nowTs - 4200000
      );
      db.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('demo_orders_v3', '1')").run();
    }
    db.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('partner_seeded', '1')").run();
  }

  // Backfill coordinates for default seeded vendors if already persisted without lat/lng
  const backfillCoords = [
    ["V1001", "13.003100", "77.564300", "8th Cross Market, Malleshwaram"],
    ["V1002", "12.927900", "77.582900", "4th Block Shopping Complex, Jayanagar"],
    ["V1003", "12.944500", "77.571200", "Gandhi Bazaar Main Rd, Basavanagudi"],
    ["V1004", "12.984900", "77.605600", "Russell Market Square, Shivajinagar"],
    ["V1005", "12.978400", "77.640800", "100 Feet Rd, Indiranagar"]
  ];
  const updSeedCoords = db.prepare("UPDATE vendors SET lat = ?, lng = ?, mp = CASE WHEN mp = '' THEN ? ELSE mp END WHERE id = ? AND (lat = '' OR lng = '')");
  for (const [id, lat, lng, mp] of backfillCoords) updSeedCoords.run(lat, lng, mp, id);

  function getSession(rawToken) {
    if (!rawToken) return null;
    const th = sha256(rawToken);
    const row = db.prepare("SELECT * FROM sessions WHERE token_hash = ? AND expires_at > ?").get(th, Date.now());
    return row || null;
  }

  function createSession(role, uid, name, municipality = "") {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const th = sha256(rawToken);
    const now = Date.now();
    const expires = now + 1000 * 60 * 60 * 24 * 7; // 7 days
    db.prepare("INSERT INTO sessions (token_hash, role, uid, name, municipality, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      th, role, uid, name, String(municipality || ""), now, expires
    );
    db.prepare("INSERT INTO login_history (role, uid, name, logged_in_at) VALUES (?, ?, ?, ?)").run(
      role, uid, name, now
    );
    return { rawToken, expires };
  }

  function destroySession(rawToken) {
    if (!rawToken) return;
    const th = sha256(rawToken);
    const s = db.prepare("SELECT * FROM sessions WHERE token_hash = ?").get(th);
    if (s) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(th);
      db.prepare("UPDATE login_history SET logged_out_at = ? WHERE id = (SELECT id FROM login_history WHERE role = ? AND uid = ? AND logged_out_at = 0 ORDER BY id DESC LIMIT 1)")
        .run(Date.now(), s.role, s.uid);
    }
  }

  function getPublicVendors(includeAll = false) {
    const rows = includeAll
      ? db.prepare("SELECT * FROM vendors ORDER BY id ASC").all()
      : db.prepare("SELECT * FROM vendors WHERE st = 'approved' ORDER BY id ASC").all();
    const prods = db.prepare("SELECT * FROM products ORDER BY id ASC").all();
    const revs = db.prepare("SELECT * FROM reviews ORDER BY id ASC").all();

    const prodMap = new Map();
    for (const p of prods) {
      if (!prodMap.has(p.vendor_id)) prodMap.set(p.vendor_id, []);
      prodMap.get(p.vendor_id).push({
        id: p.id, name: p.name, price: p.price, description: p.description,
        veg: p.veg, icon: p.icon, photo: p.photo, soldOut: Boolean(p.sold_out)
      });
    }
    const revMap = new Map();
    for (const r of revs) {
      if (!revMap.has(r.vendor_id)) revMap.set(r.vendor_id, []);
      revMap.get(r.vendor_id).push({
        id: r.id, author: r.author, rating: r.rating, comment: r.comment, reply: r.reply, createdAt: r.created_at
      });
    }

    return rows.map((v) => ({
      id: v.id,
      name: v.name,
      owner: v.owner,
      cat: v.cat,
      area: v.area,
      city: v.city,
      zip: v.zip,
      municipality: v.municipality || DEFAULT_MUNI,
      lat: v.lat,
      lng: v.lng,
      mp: v.mp,
      open: Boolean(v.open),
      st: v.st,
      fssai: v.fssai,
      hyg: v.hyg,
      hd: v.hd,
      hv: v.hv,
      rd: v.rd,
      ad: v.ad,
      about: v.about,
      promo: v.promo || "",
      photo: v.photo,
      gal: JSON.parse(v.gal_json || "[]"),
      prod: prodMap.get(v.id) || [],
      rev: revMap.get(v.id) || []
    }));
  }

  const SYNC_TABLES = [
    "meta", "vendors", "products", "reviews", "customers", "department_staff",
    "complaints", "loans", "licences", "notices", "utility_timings",
    "site_feedback", "analytics_events", "sessions", "login_history",
    "partner_integrations", "partner_orders"
  ];

  function exportSnapshot() {
    const tables = {};
    for (const t of SYNC_TABLES) {
      tables[t] = db.prepare(`SELECT * FROM ${t}`).all();
    }
    return { v: 1, ts: Date.now(), tables };
  }

  function importSnapshot(snap) {
    if (!snap || typeof snap !== "object" || !snap.tables || typeof snap.tables !== "object") return false;
    db.exec("PRAGMA foreign_keys = OFF;");
    db.exec("BEGIN IMMEDIATE;");
    try {
      for (const t of SYNC_TABLES) {
        const rows = snap.tables[t];
        if (!Array.isArray(rows)) continue;
        db.exec(`DELETE FROM ${t};`);
        if (!rows.length) continue;
        const cols = Object.keys(rows[0]).filter((c) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(c));
        if (!cols.length) continue;
        const sql = `INSERT OR REPLACE INTO ${t} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`;
        const stmt = db.prepare(sql);
        for (const row of rows) {
          stmt.run(...cols.map((c) => (row[c] === undefined ? null : row[c])));
        }
      }
      db.exec("COMMIT;");
      return true;
    } catch (e) {
      try { db.exec("ROLLBACK;"); } catch {}
      throw e;
    } finally {
      try { db.exec("PRAGMA foreign_keys = ON;"); } catch {}
    }
  }

  return {
    db,
    isoD,
    getSession,
    createSession,
    destroySession,
    getPublicVendors,
    exportSnapshot,
    importSnapshot
  };
}
