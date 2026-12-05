/**
 * Pure-JS ISO/IEC 18004 QR Code Generator (Byte mode, ECC Level L, Versions 1..6)
 * Produces genuinely scannable QR SVG images for vendor deep-links.
 */

const VERSIONS = [
  null,
  { size: 21, total: 26, data: 19, ecc: 7, align: [] },
  { size: 25, total: 44, data: 34, ecc: 10, align: [6, 18] },
  { size: 29, total: 70, data: 55, ecc: 15, align: [6, 22] },
  { size: 33, total: 100, data: 80, ecc: 20, align: [6, 26] },
  { size: 37, total: 134, data: 108, ecc: 26, align: [6, 30] },
  { size: 41, total: 172, data: 136, ecc: 36, align: [6, 34] } // 2 blocks of 68 data + 18 ecc for v6-L
];

// Exact single/multi-block RS parameters for ECC Level L (versions 1..6)
const BLOCK_SPEC = {
  1: { blocks: 1, d1: 19, ecc: 7 },
  2: { blocks: 1, d1: 34, ecc: 10 },
  3: { blocks: 1, d1: 55, ecc: 15 },
  4: { blocks: 1, d1: 80, ecc: 20 },
  5: { blocks: 1, d1: 108, ecc: 26 },
  6: { blocks: 2, d1: 68, ecc: 18 }
};

// GF(256) with primitive polynomial 0x11d
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsGenerator(deg) {
  let poly = [1];
  for (let i = 0; i < deg; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, eccLen) {
  const gen = rsGenerator(eccLen);
  const res = new Uint8Array(data.length + eccLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function encodeBits(bytes, ver) {
  const bits = [];
  const push = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  push(0b0100, 4); // Byte mode
  push(bytes.length, 8); // Versions 1..9 use 8-bit count
  for (const b of bytes) push(b, 8);

  const capBits = VERSIONS[ver].data * 8;
  const term = Math.min(4, capBits - bits.length);
  push(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    codewords.push(v);
  }
  const pads = [0xec, 0x11];
  let pi = 0;
  while (codewords.length < VERSIONS[ver].data) {
    codewords.push(pads[pi++ % 2]);
  }
  return Uint8Array.from(codewords);
}

function interleave(dataBytes, ver) {
  const spec = BLOCK_SPEC[ver];
  if (spec.blocks === 1) {
    const ecc = rsEncode(dataBytes, spec.ecc);
    const out = new Uint8Array(dataBytes.length + ecc.length);
    out.set(dataBytes);
    out.set(ecc, dataBytes.length);
    return out;
  }
  const dBlocks = [];
  const eBlocks = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = dataBytes.slice(b * spec.d1, (b + 1) * spec.d1);
    dBlocks.push(slice);
    eBlocks.push(rsEncode(slice, spec.ecc));
  }
  const out = [];
  for (let i = 0; i < spec.d1; i++) for (let b = 0; b < spec.blocks; b++) out.push(dBlocks[b][i]);
  for (let i = 0; i < spec.ecc; i++) for (let b = 0; b < spec.blocks; b++) out.push(eBlocks[b][i]);
  return Uint8Array.from(out);
}

function placeFinder(grid, fixed, r0, c0) {
  const n = grid.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = r0 + dr, c = c0 + dc;
      if (r < 0 || r >= n || c < 0 || c >= n) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      grid[r][c] = inOuter && (onBorder || inInner) ? 1 : 0;
      fixed[r][c] = 1;
    }
  }
}

function placeAlignment(grid, fixed, r0, c0) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = r0 + dr, c = c0 + dc;
      if (fixed[r][c]) return;
    }
  }
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = r0 + dr, c = c0 + dc;
      const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
      grid[r][c] = dark ? 1 : 0;
      fixed[r][c] = 1;
    }
  }
}

function bchFormat(maskId) {
  // ECC Level L = 01 (2 bits) + maskId (3 bits)
  const data = (0b01 << 3) | maskId;
  let d = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((d >> i) & 1) d ^= poly << (i - 10);
  }
  return ((data << 10) | d) ^ 0b101010000010010;
}

function writeFormat(grid, maskId) {
  const n = grid.length;
  const bits = bchFormat(maskId);
  for (let i = 0; i < 15; i++) {
    const bit = (bits >> i) & 1;
    // Top-left vertical / bottom-left vertical
    if (i < 6) grid[i][8] = bit;
    else if (i < 8) grid[i + 1][8] = bit;
    else grid[n - 15 + i][8] = bit;
    // Top-left horizontal / top-right horizontal
    if (i < 8) grid[8][n - 1 - i] = bit;
    else if (i < 9) grid[8][15 - i] = bit;
    else grid[8][14 - i] = bit;
  }
  grid[n - 8][8] = 1; // Dark module
}

function penalty(grid) {
  const n = grid.length;
  let score = 0;
  // Rule 1: 5+ consecutive same-color modules in row/col
  for (let r = 0; r < n; r++) {
    let runR = 1, runC = 1;
    for (let c = 1; c < n; c++) {
      if (grid[r][c] === grid[r][c - 1]) runR++; else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
      if (grid[c][r] === grid[c - 1][r]) runC++; else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
    }
    if (runR >= 5) score += 3 + (runR - 5);
    if (runC >= 5) score += 3 + (runC - 5);
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
    }
  }
  // Rule 4: dark ratio
  let dark = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) dark += grid[r][c];
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r, c) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
];

export function generateQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text));
  let ver = 1;
  while (ver <= 6 && bytes.length > VERSIONS[ver].data - 2) ver++;
  if (ver > 6) throw new Error("QR payload too long (max ~134 bytes)");

  const spec = VERSIONS[ver];
  const n = spec.size;
  const baseGrid = Array.from({ length: n }, () => new Uint8Array(n));
  const fixed = Array.from({ length: n }, () => new Uint8Array(n));

  placeFinder(baseGrid, fixed, 0, 0);
  placeFinder(baseGrid, fixed, 0, n - 7);
  placeFinder(baseGrid, fixed, n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    const dark = i % 2 === 0 ? 1 : 0;
    baseGrid[6][i] = dark; fixed[6][i] = 1;
    baseGrid[i][6] = dark; fixed[i][6] = 1;
  }

  // Alignment patterns
  for (const r of spec.align) for (const c of spec.align) placeAlignment(baseGrid, fixed, r, c);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) { fixed[8][i] = 1; fixed[i][8] = 1; }
  }
  for (let i = 0; i < 8; i++) {
    fixed[8][n - 1 - i] = 1;
    fixed[n - 1 - i][8] = 1;
  }
  baseGrid[n - 8][8] = 1;
  fixed[n - 8][8] = 1;

  // Data placement (zig-zag upward/downward from bottom-right)
  const cw = interleave(encodeBits(bytes, ver), ver);
  let bitIdx = 0;
  let up = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < n; step++) {
      const r = up ? n - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!fixed[r][c]) {
          const bytePos = bitIdx >> 3;
          const bitPos = 7 - (bitIdx & 7);
          baseGrid[r][c] = bytePos < cw.length ? (cw[bytePos] >> bitPos) & 1 : 0;
          bitIdx++;
        }
      }
    }
    up = !up;
  }

  // Choose lowest-penalty mask
  let bestGrid = null;
  let bestScore = Infinity;
  for (let m = 0; m < MASKS.length; m++) {
    const g = baseGrid.map((row) => row.slice());
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!fixed[r][c] && MASKS[m](r, c)) g[r][c] ^= 1;
      }
    }
    writeFormat(g, m);
    const s = penalty(g);
    if (s < bestScore) { bestScore = s; bestGrid = g; }
  }
  return bestGrid;
}

export function generateQrSvg(text) {
  const grid = generateQrMatrix(text);
  const n = grid.length;
  const quiet = 2;
  const full = n + quiet * 2;
  const rects = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c]) rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${full}" height="${full}" fill="#ffffff"/><g fill="#0f172a">${rects.join("")}</g></svg>`;
}
