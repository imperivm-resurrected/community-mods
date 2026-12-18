#!/usr/bin/env node
// Draws a PNG of a scenario/adventure .bfhp the way the game draws its room preview (imperivm-resurrected src/game/mappreview.cpp +
// mapinfo.cpp, MapRender): each terrain cell gets the average color of its layer's minimap tile (data/terrains.xml, MINIMAP/ZOOM8/TERRAIN/),
// shaded by the height grid; water is flat. No players or buildings. Needs the game's data: GAME=<folder with DATA/ and MINIMAP/>
// (default originals/game-data/paks).
//
//   node tools/map-preview.js <file.bfhp> <out.png> [--map N]      N = the map of an adventure (default: the most varied one)
//
// Used by tools/publish-gamebanana.js for a map that has fewer than two pictures. The picture is scaled up (nearest neighbour) to 512 px
// or more on its long side, so GameBanana takes it (400x100 minimum).
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const hpfs = require("./hpfs.js");
const GAME = process.env.GAME || path.join(process.env.ORIGINALS || path.join(__dirname, "..", "originals"), "game-data", "paks");
const MAX_SIDE = 256, MIN_OUT = 512;

const ci = p => { // case-insensitive path under GAME
  let cur = GAME;
  for (const part of p.split("/")) { const hit = fs.existsSync(cur) && fs.readdirSync(cur).find(f => f.toLowerCase() === part.toLowerCase()); if (!hit) return null; cur = path.join(cur, hit); }
  return cur;
};
const attr = (tag, name) => (new RegExp(`[\\s<]${name}\\s*=\\s*"([^"]*)"`, "i").exec(tag) || [])[1] || "";
function bmpAverage(buf) { // 24-bit uncompressed, as BmpAverageColor
  if (buf.length < 54 || buf.toString("latin1", 0, 2) !== "BM") return null;
  const off = buf.readUInt32LE(10), w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22)), bits = buf.readUInt16LE(28);
  if (bits !== 24 || buf.readUInt32LE(30) !== 0 || !w || !h || w > 4096 || h > 4096) return null;
  const stride = (w * 3 + 3) & ~3; if (off + stride * h > buf.length) return null;
  const s = [0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = off + stride * y + x * 3; s[0] += buf[i + 2]; s[1] += buf[i + 1]; s[2] += buf[i]; }
  return s.map(v => Math.floor(v / (w * h)));
}
const layerCache = {};
function layers(season) {
  if (layerCache[season]) return layerCache[season];
  const f = ci("DATA/TERRAINS.XML"); if (!f) throw new Error(`no DATA/TERRAINS.XML under ${GAME} (set GAME=)`);
  const out = [];
  for (const m of fs.readFileSync(f, "latin1").matchAll(/<layer\b[^>]*>/gi)) {
    const z = parseInt(attr(m[0], "z"), 10); if (!(z >= 0 && z <= 255)) continue;
    const type = parseInt(attr(m[0], "type"), 10) || 0, water = type === 4 || type === 7;
    const tile = ("minimap/zoom8/terrain/" + attr(m[0], "minimap").replace("%season%", season || "spring")).replace(/\\/g, "/");
    const p = ci(tile), rgb = p && fs.existsSync(p) ? bmpAverage(fs.readFileSync(p)) : null;
    out[z] = { water, rgb: rgb || (water ? [0x2b, 0x6f, 0x91] : [0, 0, 0]) };
  }
  return (layerCache[season] = out);
}
function grid(files, p) { // "DIRG" header of 20 bytes: cell, bits, width, height
  const e = files.find(f => f.path.toLowerCase() === p.toLowerCase()); if (!e) return null;
  const b = e.read(); if (b.length < 20 || b.toString("latin1", 0, 4) !== "DIRG") return null;
  const cell = b.readUInt32LE(4), bits = b.readUInt32LE(8), w = b.readUInt32LE(12), h = b.readUInt32LE(16);
  if (bits !== 8 || !cell || w % cell || h % cell) return null;
  const cols = w / cell, rows = h / cell; if (cols < 1 || rows < 1 || cols > 1024 || rows > 1024 || b.length < 20 + cols * rows) return null;
  return { cols, rows, cells: b.subarray(20, 20 + cols * rows) };
}
// map 0: of an adventure's maps, the one with the most varied colors (the first is often a flat interior or a sea): a better picture of it
function render(bfhp, map) {
  const files = hpfs(fs.readFileSync(bfhp));
  if (map) return renderMap(files, map);
  const nums = [...new Set(files.map(f => (/^Maps\/(\d+)\/Terrain\.terrain\.grid$/i.exec(f.path) || [])[1]).filter(Boolean).map(Number))];
  let best = null;
  for (const n of nums.length ? nums : [1]) {
    let r; try { r = renderMap(files, n); } catch (e) { if (nums.length < 2) throw e; continue; }
    const m = r.img.reduce((a, v) => a + v, 0) / r.img.length, sd = Math.sqrt(r.img.reduce((a, v) => a + (v - m) ** 2, 0) / r.img.length);
    if (!best || sd > best.sd) best = { ...r, sd };
  }
  if (!best) throw new Error("no map with a terrain grid");
  return best;
}
function renderMap(files, start) {
  const game = files.find(f => f.path.toLowerCase() === "game.xml"); if (!game) throw new Error("no game.xml");
  const props = (/<properties\b[^>]*>/i.exec(game.read().toString("latin1")) || [""])[0], season = attr(props, "season");
  const t = grid(files, `Maps/${start}/Terrain.terrain.grid`); if (!t) throw new Error(`no terrain grid in map ${start}`);
  const ht = grid(files, `Maps/${start}/Terrain.height.grid`), L = layers(season);
  const ratio = ht ? Math.floor(ht.cols / t.cols) : 0, relief = ratio >= 1;
  const hAt = (cx, cy) => ht.cells[Math.max(0, Math.min(ht.rows - 1, cy * ratio)) * ht.cols + Math.max(0, Math.min(ht.cols - 1, cx * ratio))];
  const f = Math.max(1, Math.ceil(Math.max(t.cols, t.rows) / MAX_SIDE)), w = Math.floor(t.cols / f), h = Math.floor(t.rows / f);
  const img = Buffer.alloc(w * h * 3);
  for (let oy = 0; oy < h; oy++) for (let ox = 0; ox < w; ox++) {
    const s = [0, 0, 0];
    for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) {
      const cx = ox * f + dx, cy = oy * f + dy, c = L[t.cells[cy * t.cols + cx]] || { water: false, rgb: [0, 0, 0] };
      let [r, g, b] = c.rgb;
      if (relief && !c.water) { const sc = 96 + Math.max(-24, Math.min(24, hAt(cx - 1, cy - 1) - hAt(cx + 1, cy + 1))); r = Math.min(255, r * sc / 96 | 0); g = Math.min(255, g * sc / 96 | 0); b = Math.min(255, b * sc / 96 | 0); }
      s[0] += r; s[1] += g; s[2] += b;
    }
    const i = (oy * w + ox) * 3; img[i] = s[0] / (f * f) | 0; img[i + 1] = s[1] / (f * f) | 0; img[i + 2] = s[2] / (f * f) | 0;
  }
  return { w, h, img };
}
const crc = (() => { const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  return b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
function png({ w, h, img }) { // RGB, scaled up by a whole factor so the long side is >= MIN_OUT
  const k = Math.max(1, Math.ceil(MIN_OUT / Math.max(w, h))), W = w * k, H = h * k, raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) { const o = y * (W * 3 + 1); raw[o] = 0; for (let x = 0; x < W; x++) img.copy(raw, o + 1 + x * 3, ((Math.floor(y / k)) * w + Math.floor(x / k)) * 3, ((Math.floor(y / k)) * w + Math.floor(x / k)) * 3 + 3); }
  const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, "latin1"); data.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
module.exports = { render, png };

if (require.main === module) {
  const a = process.argv.slice(2), mi = a.indexOf("--map"), map = mi >= 0 ? +a[mi + 1] : 0, pos = a.filter((x, i) => !x.startsWith("--") && a[i - 1] !== "--map");
  if (pos.length !== 2) { console.error("usage: node tools/map-preview.js <file.bfhp> <out.png> [--map N]"); process.exit(1); }
  try { fs.writeFileSync(pos[1], png(render(pos[0], map))); } catch (e) { console.error(`${pos[0]}: ${e.message}`); process.exit(1); }
}
