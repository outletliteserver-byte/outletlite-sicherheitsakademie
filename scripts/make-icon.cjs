#!/usr/bin/env node
/**
 * Generates the OutletLite Sicherheitsakademie app icons without any external
 * dependency: a small analytic rasteriser (shield + check mark) plus a minimal
 * PNG encoder and ICO packer.
 *
 *   build/icon.png            1024x1024 master
 *   build/icon.ico            16,32,48,64,128,256 (PNG payloads)
 *   build/icons/NNxNN.png      Linux icon set
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const BG = [13, 15, 20];
const GOLD = [212, 175, 55];
const INNER = [16, 20, 28];

// ---------- geometry helpers ----------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

function inRoundedRect(x, y, r) {
  const qx = Math.abs(x - 0.5) - (0.5 - r);
  const qy = Math.abs(y - 0.5) - (0.5 - r);
  if (qx <= 0 && qy <= 0) return true;
  const dx = Math.max(qx, 0);
  const dy = Math.max(qy, 0);
  return dx * dx + dy * dy <= r * r;
}

const SHIELD = [
  [0.5, 0.075], [0.845, 0.2], [0.845, 0.505], [0.815, 0.635], [0.745, 0.74],
  [0.64, 0.825], [0.5, 0.895], [0.36, 0.825], [0.255, 0.74], [0.185, 0.635],
  [0.155, 0.505], [0.155, 0.2],
];

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** distance from point to a segment, normalised coordinates */
function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 === 0 ? 0 : clamp((wx * vx + wy * vy) / len2, 0, 1);
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return Math.hypot(dx, dy);
}

function scalePoly(pts, cx, cy, s) {
  return pts.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s]);
}

// shield centre for scaling
const CX = 0.5;
const CY = 0.485;
const SHIELD_INNER = scalePoly(SHIELD, CX, CY, 0.84);

// check mark: two strokes with round caps
const CHECK = [
  [0.365, 0.5, 0.455, 0.615],
  [0.455, 0.615, 0.665, 0.385],
];
const CHECK_W = 0.052;

/** colour of one sample point with 3x3 supersampling handled by caller */
function sample(x, y) {
  if (!inRoundedRect(x, y, 0.215)) return [0, 0, 0, 0];
  if (!inPoly(x, y, SHIELD)) return [...BG, 255];
  if (inPoly(x, y, SHIELD_INNER)) {
    // inner dark field + gold check
    for (const [ax, ay, bx, by] of CHECK) {
      if (segDist(x, y, ax, ay, bx, by) <= CHECK_W / 2) return [...GOLD, 255];
    }
    return [...INNER, 255];
  }
  return [...GOLD, 255];
}

// ---------- rasteriser ----------
function render(size) {
  const px = Buffer.alloc(size * size * 4);
  const SS = 3; // 3x3 supersampling
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const nx = (x + (sx + 0.5) / SS) / size;
          const ny = (y + (sy + 0.5) / SS) / size;
          const [cr, cg, cb, ca] = sample(nx, ny);
          const w = ca / 255;
          r += cr * w;
          g += cg * w;
          b += cb * w;
          a += ca;
        }
      }
      const n = SS * SS;
      const alpha = a / n;
      const i = (y * size + x) * 4;
      const wsum = alpha / 255 > 0 ? alpha / 255 : 1;
      px[i] = Math.round(r / n / wsum);
      px[i + 1] = Math.round(g / n / wsum);
      px[i + 2] = Math.round(b / n / wsum);
      px[i + 3] = Math.round(alpha);
    }
  }
  return px;
}

// ---------- PNG encoding ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function makeIco(pngs) {
  const count = pngs.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  const entries = [];
  let offset = 6 + 16 * count;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e[0] = size >= 256 ? 0 : size;
    e[1] = size >= 256 ? 0 : size;
    e[2] = 0;
    e[3] = 0;
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

// splash: 2732x2732 background with the icon centred at 34% width
function renderSplash(size) {
  const logo = 0.34;
  const start = (1 - logo) / 2;
  const px = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;
      let r = BG[0];
      let g = BG[1];
      let b = BG[2];
      if (nx >= start && nx < start + logo && ny >= start && ny < start + logo) {
        const lx = (nx - start) / logo;
        const ly = (ny - start) / logo;
        const [cr, cg, cb, ca] = sample(lx, ly);
        const a = ca / 255;
        r = cr * a + r * (1 - a);
        g = cg * a + g * (1 - a);
        b = cb * a + b * (1 - a);
      }
      const i = (y * size + x) * 4;
      px[i] = Math.round(r);
      px[i + 1] = Math.round(g);
      px[i + 2] = Math.round(b);
      px[i + 3] = 255;
    }
  }
  return px;
}

// ---------- main ----------
fs.mkdirSync(path.join(ROOT, 'build', 'icons'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
const sizes = [16, 24, 32, 48, 64, 128, 256, 512, 1024];
const pngBySize = {};
for (const s of sizes) {
  const data = encodePng(s, render(s));
  pngBySize[s] = data;
  if (s >= 48 && s <= 512) {
    fs.writeFileSync(path.join(ROOT, 'build', 'icons', `${s}x${s}.png`), data);
  }
}
fs.writeFileSync(path.join(ROOT, 'build', 'icon.png'), pngBySize[1024]);
fs.writeFileSync(
  path.join(ROOT, 'build', 'icon.ico'),
  makeIco([16, 32, 48, 64, 128, 256].map((s) => ({ size: s, data: pngBySize[s] }))),
);

// Capacitor asset pipeline (Android/iOS) reads these
fs.writeFileSync(path.join(ROOT, 'assets', 'icon.png'), pngBySize[1024]);
fs.writeFileSync(path.join(ROOT, 'assets', 'splash.png'), encodePng(2732, renderSplash(2732)));
console.log('icons written: build/icon.png, build/icon.ico, build/icons/*.png, assets/{icon,splash}.png');
