/**
 * Multi-Stage Address Normalization, Plus Code Decoding & Worldwide Google-Grade Geo Engine
 * Resolves full pasted multi-line addresses, Google Maps links (including WhatsApp/share text &
 * maps.app.goo.gl redirects), Plus Codes (full & short+locality), coordinates, pincodes,
 * global POIs/landmarks (Google Places, ArcGIS World, Photon, Nominatim), and reverse geocoding.
 */

const OLC_ALPHABET = "23456789CFGHJMPQRVWX";
const OLC_SEPARATOR = "+";
const OLC_PAIR_RES = [20.0, 1.0, 0.05, 0.0025, 0.000125];

const LOCAL_SPOTS = [
  { label: "Malleshwaram 8th Cross Market, Bengaluru", area: "Malleshwaram", city: "Bengaluru", zip: "560003", lat: "13.003100", lng: "77.564300" },
  { label: "Jayanagar 4th Block Shopping Complex, Bengaluru", area: "Jayanagar", city: "Bengaluru", zip: "560011", lat: "12.927900", lng: "77.582900" },
  { label: "Gandhi Bazaar Main Rd, Basavanagudi, Bengaluru", area: "Basavanagudi", city: "Bengaluru", zip: "560004", lat: "12.944500", lng: "77.571200" },
  { label: "Russell Market Square, Shivajinagar, Bengaluru", area: "Shivajinagar", city: "Bengaluru", zip: "560001", lat: "12.984900", lng: "77.605600" },
  { label: "100 Feet Road, Indiranagar, Bengaluru", area: "Indiranagar", city: "Bengaluru", zip: "560038", lat: "12.978400", lng: "77.640800" },
  { label: "BDA Complex, HSR Layout Sector 2, Bengaluru", area: "HSR Layout", city: "Bengaluru", zip: "560102", lat: "12.912100", lng: "77.644600" },
  { label: "Koramangala 4th Block, Bengaluru", area: "Koramangala", city: "Bengaluru", zip: "560034", lat: "12.935200", lng: "77.624500" },
  { label: "MG Road Metro Station, Bengaluru", area: "MG Road", city: "Bengaluru", zip: "560001", lat: "12.975600", lng: "77.606600" },
  { label: "KR Market Circle, Bengaluru", area: "KR Market", city: "Bengaluru", zip: "560002", lat: "12.963400", lng: "77.577200" },
  { label: "Rajajinagar 3rd Block, Bengaluru", area: "Rajajinagar", city: "Bengaluru", zip: "560010", lat: "12.998200", lng: "77.553000" },
  { label: "Whitefield Main Road, Bengaluru", area: "Whitefield", city: "Bengaluru", zip: "560066", lat: "12.969800", lng: "77.750000" },
  { label: "JP Nagar 6th Phase, Bengaluru", area: "JP Nagar", city: "Bengaluru", zip: "560078", lat: "12.906300", lng: "77.585700" },
  { label: "Banashankari 2nd Stage, Bengaluru", area: "Banashankari", city: "Bengaluru", zip: "560070", lat: "12.925500", lng: "77.546800" },
  { label: "BTM Layout 2nd Stage, Bengaluru", area: "BTM Layout", city: "Bengaluru", zip: "560076", lat: "12.916600", lng: "77.610100" },
  { label: "Devaraja Market, Mysuru", area: "Devaraja Mohalla", city: "Mysuru", zip: "570001", lat: "12.310600", lng: "76.652400" },
  { label: "Charminar Bazaar, Hyderabad", area: "Charminar", city: "Hyderabad", zip: "500002", lat: "17.361600", lng: "78.474700" },
  { label: "T. Nagar Ranganathan Street, Chennai", area: "T. Nagar", city: "Chennai", zip: "600017", lat: "13.038200", lng: "80.233700" },
  { label: "Colaba Causeway, Mumbai", area: "Colaba", city: "Mumbai", zip: "400001", lat: "18.915100", lng: "72.825800" },
  { label: "Chandni Chowk Market, Delhi", area: "Chandni Chowk", city: "Delhi", zip: "110006", lat: "28.650600", lng: "77.230300" }
].map((s) => ({
  ...s,
  precision: "Area",
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`
}));

const geoCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function getCached(key) {
  const rec = geoCache.get(key);
  if (!rec) return null;
  if (Date.now() - rec.ts > CACHE_TTL_MS) {
    geoCache.delete(key);
    return null;
  }
  return rec.val;
}

function setCached(key, val) {
  if (geoCache.size >= 300) {
    const oldest = geoCache.keys().next().value;
    geoCache.delete(oldest);
  }
  geoCache.set(key, { ts: Date.now(), val });
}

function isAllowedGoogleHost(uStr) {
  try {
    const h = new URL(uStr).hostname.toLowerCase();
    return h === "maps.app.goo.gl" || h === "goo.gl" || h === "maps.google.com" || /^(www\.)?google\.[a-z.]+$/.test(h);
  } catch {
    return false;
  }
}

export function extractGoogleUrl(str) {
  const matches = String(str || "").match(/https?:\/\/[^\s"'<>]+/gi) || [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[),.;!?]+$/, "");
    if (isAllowedGoogleHost(cleaned)) return cleaned;
  }
  return null;
}

export function parseCoords(str) {
  const cleaned = String(str || "").trim();
  const patterns = [
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|ll|sll|destination|query|center)=(-?\d+(?:\.\d+)?)(?:,|%2C)(-?\d+(?:\.\d+)?)/i,
    /^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i,
    /^\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*[NS]?\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*[EW]?\s*$/i
  ];
  for (const rx of patterns) {
    const m = cleaned.match(rx);
    if (m) {
      const la = Number(m[1]);
      const ln = Number(m[2]);
      if (Number.isFinite(la) && Number.isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180) {
        return { lat: la.toFixed(6), lng: ln.toFixed(6) };
      }
    }
  }
  return null;
}

export function decodeFullPlusCode(fullCode) {
  const code = String(fullCode || "").toUpperCase().replace(/0/g, "");
  const clean = code.replace(OLC_SEPARATOR, "");
  if (clean.length < 8) return null;

  let lat = 0;
  let lng = 0;
  let latRes = 400;
  let lngRes = 400;
  const pairLen = Math.min(10, clean.length - (clean.length % 2));

  for (let i = 0; i < pairLen; i += 2) {
    const cLat = OLC_ALPHABET.indexOf(clean[i]);
    const cLng = OLC_ALPHABET.indexOf(clean[i + 1]);
    if (cLat < 0 || cLng < 0) return null;
    latRes /= 20;
    lngRes /= 20;
    lat += cLat * latRes;
    lng += cLng * lngRes;
  }

  for (let i = 10; i < clean.length; i++) {
    const d = OLC_ALPHABET.indexOf(clean[i]);
    if (d < 0) break;
    latRes /= 5;
    lngRes /= 4;
    lat += Math.floor(d / 4) * latRes;
    lng += (d % 4) * lngRes;
  }

  const centerLat = lat - 90 + latRes / 2;
  const centerLng = lng - 180 + lngRes / 2;
  if (Math.abs(centerLat) > 90 || Math.abs(centerLng) > 180) return null;
  return { lat: centerLat.toFixed(6), lng: centerLng.toFixed(6) };
}

function recoverFullPlusCode(shortCode, refLat, refLng) {
  const cleanShort = String(shortCode || "").toUpperCase().replace(/\s+/g, "");
  const plusIdx = cleanShort.indexOf(OLC_SEPARATOR);
  if (plusIdx < 0 || plusIdx >= 8) return cleanShort;
  const padLen = 8 - plusIdx;
  if (padLen % 2 !== 0 || padLen <= 0) return null;

  let latVal = Math.min(Math.max(Number(refLat) + 90, 0), 179.999999);
  let lngVal = Math.min(Math.max(Number(refLng) + 180, 0), 359.999999);
  let prefix = "";
  for (let i = 0; i < padLen / 2; i++) {
    const res = OLC_PAIR_RES[i];
    const latDigit = Math.min(19, Math.floor(latVal / res));
    const lngDigit = Math.min(19, Math.floor(lngVal / res));
    latVal -= latDigit * res;
    lngVal -= lngDigit * res;
    prefix += OLC_ALPHABET[latDigit] + OLC_ALPHABET[lngDigit];
  }
  const combined = prefix + cleanShort;
  const decoded = decodeFullPlusCode(combined);
  if (!decoded) return null;

  const blockSize = OLC_PAIR_RES[padLen / 2 - 1];
  let latAdj = Number(decoded.lat);
  let lngAdj = Number(decoded.lng);
  if (latAdj - refLat > blockSize / 2) latAdj -= blockSize;
  else if (latAdj - refLat < -blockSize / 2) latAdj += blockSize;
  if (lngAdj - refLng > blockSize / 2) lngAdj -= blockSize;
  else if (lngAdj - refLng < -blockSize / 2) lngAdj += blockSize;

  return { lat: latAdj.toFixed(6), lng: lngAdj.toFixed(6) };
}

export function normalizeAddress(raw) {
  return String(raw || "")
    .replace(/[\r\n\t]+/g, ", ")
    .replace(/\s*[;|]+\s*/g, ", ")
    .replace(/,+(\s*,)+/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

function expandAbbreviations(q) {
  return q
    .replace(/\bRd\.?\b/gi, "Road")
    .replace(/(?<!\d)\bSt\.?(?=\s|,|$)/gi, "Street")
    .replace(/\bNgr\.?\b/gi, "Nagar")
    .replace(/\bCol\.?\b/gi, "Colony")
    .replace(/\bExtn\.?\b/gi, "Extension")
    .replace(/\bPh\.?\b/gi, "Phase")
    .replace(/\bSec\.?\b/gi, "Sector")
    .replace(/\bBlk\.?\b/gi, "Block")
    .replace(/\bBldg\.?\b/gi, "Building")
    .replace(/\bOpp\.?\b/gi, "Opposite")
    .replace(/\bBlr\b/gi, "Bengaluru")
    .replace(/\bBangalore\b/gi, "Bengaluru")
    .replace(/\s*-\s*(\d{6})\b/g, ", $1");
}

function stripUnitAndLandmarkNoise(seg) {
  let s = seg.trim();
  s = s
    .replace(/^(?:#|no\.?|door\s*no\.?|shop\s*no\.?|flat\s*no\.?|plot\s*no\.?|h\.?\s*no\.?|house\s*no\.?|s\/o|c\/o|bldg)\s*[-:#.]?\s*[A-Za-z0-9\/-]+(?:\s+floor)?\s*,?\s*/i, "")
    .replace(/^\d+(?:st|nd|rd|th)?\s*(?:floor|flr)\b\s*,?\s*/i, "")
    .replace(/^(?:ground|gf|basement)\s*(?:floor)?\s*,?\s*/i, "")
    .trim();
  if (/^(?:near|opp\.?|opposite|behind|beside|next\s+to|in\s+front\s+of|above|below)\s+/i.test(s)) {
    return "";
  }
  return s;
}

export function buildAddressVariants(rawQ) {
  const norm = normalizeAddress(rawQ);
  const expanded = expandAbbreviations(norm);
  const pinMatch = expanded.match(/\b([1-9]\d{5})\b/);
  const extractedZip = pinMatch ? pinMatch[1] : "";

  const segments = expanded.split(",").map((s) => s.trim()).filter(Boolean);
  const cleanedSegments = segments
    .map(stripUnitAndLandmarkNoise)
    .filter(Boolean);

  const variants = new Set();
  const addVar = (v) => {
    const t = String(v || "").replace(/,\s*,+/g, ",").replace(/^[, ]+|[, ]+$/g, "").replace(/\s+/g, " ").trim();
    if (t.length >= 2) variants.add(t);
  };

  addVar(expanded);
  if (cleanedSegments.length) {
    addVar(cleanedSegments.join(", "));
  }

  const src = cleanedSegments.length ? cleanedSegments : segments;
  for (let start = 1; start < src.length && src.length - start >= 2; start++) {
    addVar(src.slice(start).join(", "));
  }
  if (segments.length >= 3) {
    const landmarkSeg = segments.find((s) => /^(?:near|opp\.?|opposite|behind|beside)\s+/i.test(s));
    if (landmarkSeg) {
      const bareLandmark = landmarkSeg.replace(/^(?:near|opp\.?|opposite|behind|beside)\s+/i, "").trim();
      const tailCity = src[src.length - 1] && /^\d{6}$/.test(src[src.length - 1])
        ? src[src.length - 2] || ""
        : src[src.length - 1] || "";
      if (bareLandmark && tailCity) addVar(`${bareLandmark}, ${tailCity}`);
      else if (bareLandmark) addVar(bareLandmark);
    }
  }
  if (extractedZip && src.length >= 2) {
    const areaTok = src.find((s) => s !== extractedZip && !/^(india|karnataka|maharashtra|tamil nadu|telangana|kerala|delhi)$/i.test(s));
    if (areaTok) addVar(`${areaTok} ${extractedZip}`);
  }

  return {
    normalized: expanded,
    extractedZip,
    segments,
    variants: Array.from(variants)
  };
}

async function fetchArcgisWorld(q, { biasLat = null, biasLng = null, lang = "en" } = {}) {
  try {
    const params = new URLSearchParams({
      SingleLine: q,
      f: "json",
      maxLocations: "8",
      langCode: lang || "en",
      outFields: "Match_addr,Place_addr,City,Subregion,Region,Postal,Country,Addr_type,ShortLabel,PlaceName"
    });
    if (biasLat != null && biasLng != null) {
      params.set("location", `${biasLng},${biasLat}`);
    }
    const r = await fetch(
      `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?${params.toString()}`,
      { headers: { "User-Agent": "StreetConnect/2.0" }, signal: AbortSignal.timeout(4500) }
    );
    if (!r.ok) return [];
    const aj = await r.json();
    if (!aj || !Array.isArray(aj.candidates)) return [];
    return aj.candidates
      .filter((c) => c.location && Number(c.score || 0) >= 65)
      .map((c) => {
        const at = c.attributes || {};
        const addrLabel = at.Match_addr || (at.Place_addr ? `${c.address}, ${at.Place_addr}` : c.address) || q;
        const area = at.PlaceName || at.ShortLabel || (String(c.address || "").split(",")[0] || "").trim() || q;
        const city = at.City || at.Subregion || at.Region || "";
        const typeStr = String(at.Addr_type || "");
        const precision = /POI|PointAddress|Subaddress/i.test(typeStr) ? "Exact" : /Street/i.test(typeStr) ? "Street" : /Postal/i.test(typeStr) ? "Postal" : "Area";
        return {
          label: addrLabel,
          area,
          city,
          zip: at.Postal || "",
          lat: c.location.y,
          lng: c.location.x,
          precision
        };
      });
  } catch {
    return [];
  }
}

async function fetchPhoton(q, { biasLat = null, biasLng = null } = {}) {
  try {
    const lat = biasLat != null ? biasLat : 20.5937;
    const lon = biasLng != null ? biasLng : 78.9629;
    const r = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lat=${lat}&lon=${lon}&lang=en`,
      { headers: { "User-Agent": "StreetConnect/2.0" }, signal: AbortSignal.timeout(4500) }
    );
    if (!r.ok) return [];
    const pj = await r.json();
    if (!pj || !Array.isArray(pj.features)) return [];
    return pj.features.map((f) => {
      const coords = f.geometry && f.geometry.coordinates;
      const pr = f.properties || {};
      if (!coords || coords.length < 2) return null;
      const labelParts = [pr.name, pr.street, pr.district || pr.locality, pr.city || pr.county, pr.state, pr.postcode, pr.country].filter(Boolean);
      return {
        label: [...new Set(labelParts)].join(", "),
        area: pr.name || pr.district || pr.locality || pr.street || pr.city || q,
        city: pr.city || pr.county || pr.state || "",
        zip: pr.postcode || "",
        lat: coords[1],
        lng: coords[0],
        precision: pr.street || pr.housenumber ? "Exact" : pr.district || pr.locality || pr.name ? "Street" : "Area"
      };
    }).filter(Boolean);
  } catch {
    return [];
  }
}

async function fetchNominatim(q, { postalcode = "", lang = "en" } = {}) {
  try {
    const acceptLang = lang && lang !== "en" ? `${lang},en` : "en";
    const url = postalcode
      ? `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=${encodeURIComponent(acceptLang)}&postalcode=${encodeURIComponent(postalcode)}&country=India`
      : `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&accept-language=${encodeURIComponent(acceptLang)}&q=${encodeURIComponent(q)}`;
    const r = await fetch(url, {
      headers: { "User-Agent": "StreetConnect/2.0" },
      signal: AbortSignal.timeout(4500)
    });
    if (!r.ok) return [];
    const items = await r.json();
    if (!Array.isArray(items)) return [];
    return items.map((it) => {
      const addr = it.address || {};
      const area = addr.suburb || addr.neighbourhood || addr.quarter || addr.road || addr.town || addr.village || it.name || q;
      const city = addr.city || addr.town || addr.municipality || addr.state_district || addr.state || "";
      const hasRoad = Boolean(addr.road || addr.house_number || it.addresstype === "road" || it.addresstype === "building" || it.addresstype === "amenity");
      return {
        label: it.display_name,
        area,
        city,
        zip: addr.postcode || postalcode || "",
        lat: it.lat,
        lng: it.lon,
        precision: postalcode ? "Postal" : hasRoad ? "Street" : "Area"
      };
    });
  } catch {
    return [];
  }
}

async function fetchGooglePlaces(q, { biasLat = null, biasLng = null, lang = "en" } = {}) {
  if (!process.env.GOOGLE_MAPS_API_KEY) return [];
  try {
    const params = new URLSearchParams({ query: q, key: process.env.GOOGLE_MAPS_API_KEY, language: lang || "en" });
    if (biasLat != null && biasLng != null) {
      params.set("location", `${biasLat},${biasLng}`);
      params.set("radius", "25000");
    }
    const r = await fetch(
      `https://maps.googleapis.com/maps/api/place/textsearch/json?${params.toString()}`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (!r.ok) return [];
    const gj = await r.json();
    if (!gj || !Array.isArray(gj.results)) return [];
    return gj.results.slice(0, 8).map((p) => {
      const loc = p.geometry && p.geometry.location;
      if (!loc) return null;
      const parts = String(p.formatted_address || "").split(",").map((s) => s.trim());
      return {
        label: `${p.name}${p.formatted_address ? ", " + p.formatted_address : ""}`,
        area: p.name || parts[0] || q,
        city: parts.length >= 3 ? parts[parts.length - 3] : (parts[1] || ""),
        zip: "",
        lat: loc.lat,
        lng: loc.lng,
        precision: "Exact"
      };
    }).filter(Boolean);
  } catch {
    return [];
  }
}

async function reverseArcgis(lat, lng, lang = "en") {
  try {
    const r = await fetch(
      `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lng},${lat}&langCode=${encodeURIComponent(lang || "en")}&f=json`,
      { headers: { "User-Agent": "StreetConnect/2.0" }, signal: AbortSignal.timeout(4000) }
    );
    if (!r.ok) return null;
    const rv = await r.json();
    const addr = rv && rv.address;
    if (!addr || !addr.LongLabel) return null;
    return {
      label: addr.LongLabel,
      area: addr.Neighborhood || addr.District || addr.ShortLabel || addr.Address || addr.City || "Pinned location",
      city: addr.City || addr.Subregion || addr.Region || "",
      zip: addr.Postal || "",
      lat,
      lng,
      precision: "Exact"
    };
  } catch {
    return null;
  }
}

async function reverseNominatim(lat, lng, lang = "en") {
  try {
    const acceptLang = lang && lang !== "en" ? `${lang},en` : "en";
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=${encodeURIComponent(acceptLang)}&lat=${lat}&lon=${lng}`,
      { headers: { "User-Agent": "StreetConnect/2.0" }, signal: AbortSignal.timeout(4000) }
    );
    if (!r.ok) return null;
    const rv = await r.json();
    const addr = rv.address || {};
    return {
      label: rv.display_name || `Pinned location (${lat}, ${lng})`,
      area: addr.suburb || addr.neighbourhood || addr.quarter || addr.road || addr.town || addr.village || "",
      city: addr.city || addr.town || addr.state_district || addr.state || "",
      zip: addr.postcode || "",
      lat,
      lng,
      precision: "Exact"
    };
  } catch {
    return null;
  }
}

async function reverseCoords(lat, lng, lang = "en") {
  if (process.env.GOOGLE_MAPS_API_KEY) {
    try {
      const r = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&language=${encodeURIComponent(lang || "en")}&key=${encodeURIComponent(process.env.GOOGLE_MAPS_API_KEY)}`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (r.ok) {
        const gj = await r.json();
        const top = gj.results && gj.results[0];
        if (top) {
          const comps = top.address_components || [];
          const pick = (t) => (comps.find((c) => c.types.includes(t)) || {}).long_name || "";
          return {
            label: top.formatted_address,
            area: pick("sublocality_level_1") || pick("sublocality") || pick("route") || pick("locality"),
            city: pick("locality") || pick("administrative_area_level_2") || pick("administrative_area_level_1"),
            zip: pick("postal_code"),
            lat,
            lng,
            precision: "Exact"
          };
        }
      }
    } catch {}
  }

  const [nomRes, arcRes] = await Promise.all([reverseNominatim(lat, lng, lang), reverseArcgis(lat, lng, lang)]);
  if (arcRes && nomRes) {
    return {
      label: nomRes.label && nomRes.label.length >= arcRes.label.length ? nomRes.label : arcRes.label,
      area: nomRes.area || arcRes.area,
      city: nomRes.city || arcRes.city,
      zip: nomRes.zip || arcRes.zip,
      lat,
      lng,
      precision: "Exact"
    };
  }
  if (nomRes || arcRes) return nomRes || arcRes;

  return {
    label: `Google Maps Pin (${lat}, ${lng})`,
    area: "Pinned location",
    city: "",
    zip: "",
    lat,
    lng,
    precision: "Exact"
  };
}

function formatResult(item) {
  const la = Number(item.lat);
  const ln = Number(item.lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return null;
  const lat = la.toFixed(6);
  const lng = ln.toFixed(6);
  const zipM = String(item.zip || item.label || "").match(/\b([1-9]\d{5})\b/);
  return {
    label: String(item.label || `${lat}, ${lng}`),
    area: String(item.area || item.city || "Pinned location").slice(0, 80),
    city: String(item.city || "").slice(0, 60),
    zip: zipM ? zipM[1] : String(item.zip || "").slice(0, 12),
    lat,
    lng,
    precision: item.precision || "Area",
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
  };
}

function scoreCandidate(cand, tokens, extractedZip, biasLat = null, biasLng = null) {
  const hay = `${cand.label} ${cand.area} ${cand.city} ${cand.zip}`.toLowerCase();
  let score = 0;
  for (const tk of tokens) {
    if (hay.includes(tk)) score += tk.length >= 5 ? 12 : 7;
  }
  if (extractedZip && cand.zip === extractedZip) score += 50;
  if (cand.precision === "Exact") score += 20;
  else if (cand.precision === "Street") score += 12;
  else if (cand.precision === "Area") score += 6;
  if (biasLat != null && biasLng != null) {
    const dLat = Number(cand.lat) - biasLat;
    const dLng = Number(cand.lng) - biasLng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < 0.01) score += 12;
    else if (distSq < 0.25) score += 6;
  }
  return score;
}

async function resolveGoogleMapsUrl(startUrl) {
  let cur = startUrl;
  let coords = parseCoords(cur);
  if (coords) return { coords, url: cur, hintPlace: "" };
  for (let hop = 0; hop < 5; hop++) {
    try {
      const r = await fetch(cur, {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": "StreetConnect/2.0" },
        signal: AbortSignal.timeout(3500)
      });
      const loc = r.headers.get("location");
      if (loc) {
        const nextUrl = new URL(loc, cur).toString();
        if (!isAllowedGoogleHost(nextUrl)) break;
        cur = nextUrl;
        coords = parseCoords(cur);
        if (coords) return { coords, url: cur, hintPlace: "" };
        continue;
      }
      const html = await r.text();
      coords = parseCoords(html);
      if (coords) return { coords, url: cur, hintPlace: "" };
      const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
      if (ogTitle && ogTitle[1]) {
        return { coords: null, url: cur, hintPlace: ogTitle[1].replace(/\s*-\s*Google Maps$/i, "").trim() };
      }
      break;
    } catch {
      break;
    }
  }
  const placeMatch = cur.match(/\/maps\/(?:place|search)\/([^/@?]+)/i) || cur.match(/[?&](?:q|query)=([^&]+)/i);
  let hintPlace = "";
  if (placeMatch) {
    try { hintPlace = normalizeAddress(decodeURIComponent(placeMatch[1].replace(/\+/g, " "))); } catch {}
  }
  return { coords, url: cur, hintPlace };
}

export async function resolveGeocode(rawInput, { biasLat = null, biasLng = null, lang = "en" } = {}) {
  const latNum = Number(biasLat);
  const lngNum = Number(biasLng);
  const hasBias = biasLat !== null && biasLat !== "" && biasLng !== null && biasLng !== "" && Number.isFinite(latNum) && Number.isFinite(lngNum) && Math.abs(latNum) <= 90 && Math.abs(lngNum) <= 180;
  const bias = hasBias ? { biasLat: latNum, biasLng: lngNum, lang } : { biasLat: null, biasLng: null, lang };

  let q = normalizeAddress(rawInput);
  if (!q) {
    return { results: LOCAL_SPOTS.slice(0, 6) };
  }

  const cacheKey = hasBias ? `${lang}|${q.toLowerCase()}|${latNum.toFixed(1)},${lngNum.toFixed(1)}` : `${lang}|${q.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return { results: cached };

  // 1. Coordinate & Google Maps URL (standalone or pasted inside WhatsApp/share text)
  let resolvedCoords = parseCoords(q);
  if (!resolvedCoords) {
    const gUrl = extractGoogleUrl(q);
    if (gUrl) {
      const resolvedUrl = await resolveGoogleMapsUrl(gUrl);
      if (resolvedUrl.coords) {
        resolvedCoords = resolvedUrl.coords;
      } else if (resolvedUrl.hintPlace) {
        q = resolvedUrl.hintPlace;
      } else {
        const stripped = normalizeAddress(q.replace(gUrl, ""));
        if (stripped.length >= 3) q = stripped;
      }
    }
  }

  // 2. Google Plus Code (full 8+2/3 OR short 4-6+2/3 with locality anywhere in query)
  if (!resolvedCoords) {
    const fullOlcM = q.match(/(?:^|[\s,])([23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3})(?:$|[\s,])/i);
    if (fullOlcM) {
      resolvedCoords = decodeFullPlusCode(fullOlcM[1]);
    } else {
      const shortOlcM = q.match(/^([23456789CFGHJMPQRVWX]{4,6}\+[23456789CFGHJMPQRVWX]{2,3})[\s,]+(.+)$/i);
      if (shortOlcM) {
        const refLocality = shortOlcM[2];
        const [refArc, refPhot, refNom] = await Promise.all([
          fetchArcgisWorld(refLocality, bias),
          fetchPhoton(refLocality, bias),
          fetchNominatim(refLocality, { lang })
        ]);
        const refTop = refArc[0] || refPhot[0] || refNom[0] || LOCAL_SPOTS.find((s) => s.city.toLowerCase().includes(refLocality.toLowerCase()));
        if (refTop) {
          resolvedCoords = recoverFullPlusCode(shortOlcM[1], Number(refTop.lat), Number(refTop.lng));
        }
      }
    }
  }

  const rawResults = [];
  const parsed = buildAddressVariants(q);

  if (resolvedCoords) {
    rawResults.push(await reverseCoords(resolvedCoords.lat, resolvedCoords.lng, lang));
  } else if (q.length >= 2) {
    // Tier 1: Parallel search across Google Places (if key), ArcGIS World (all POIs), Photon, and Nominatim
    const primaryQuery = parsed.variants[0] || q;
    const tier1 = await Promise.allSettled([
      fetchGooglePlaces(primaryQuery, bias),
      fetchArcgisWorld(primaryQuery, bias),
      fetchPhoton(primaryQuery, bias),
      fetchNominatim(primaryQuery, { lang })
    ]);
    for (const r of tier1) {
      if (r.status === "fulfilled") rawResults.push(...r.value);
    }

    // Tier 2: Progressive Query Relaxation & Postal Code fallback when detailed address gets few hits
    if (rawResults.length < 2 && (parsed.variants.length > 1 || parsed.extractedZip)) {
      const relaxQueries = parsed.variants.slice(1, 4);
      const tier2Jobs = [];
      for (const rq of relaxQueries) {
        tier2Jobs.push(fetchArcgisWorld(rq, bias));
        tier2Jobs.push(fetchPhoton(rq, bias));
        tier2Jobs.push(fetchNominatim(rq, { lang }));
      }
      if (parsed.extractedZip) {
        tier2Jobs.push(fetchNominatim(parsed.extractedZip, { postalcode: parsed.extractedZip, lang }));
      }
      const tier2 = await Promise.allSettled(tier2Jobs);
      for (const r of tier2) {
        if (r.status === "fulfilled") rawResults.push(...r.value);
      }
    }
  }

  const tokens = parsed.normalized
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length >= 2 && !/^(near|opp|opposite|behind|road|street|nagar|india|karnataka|floor|flat|shop|door|main|cross)$/.test(t));

  const localScored = LOCAL_SPOTS
    .map((s) => {
      const hay = `${s.label} ${s.area} ${s.city} ${s.zip}`.toLowerCase();
      let hits = 0;
      for (const tk of tokens) {
        if (hay.includes(tk)) hits += tk === s.zip ? 3 : 1;
      }
      return { s, hits };
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.s);

  const formatted = [...rawResults.map(formatResult).filter(Boolean), ...localScored];
  const scored = formatted.map((c) => ({ c, sc: scoreCandidate(c, tokens, parsed.extractedZip, bias.biasLat, bias.biasLng) }));
  scored.sort((a, b) => b.sc - a.sc);

  const seen = new Set();
  const merged = [];
  for (const { c } of scored) {
    const key = `${Number(c.lat).toFixed(3)},${Number(c.lng).toFixed(3)}|${c.area.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(c);
    if (merged.length >= 12) break;
  }

  if (merged.length) setCached(cacheKey, merged);
  return { results: merged };
}
