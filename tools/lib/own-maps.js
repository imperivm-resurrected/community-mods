// A mod's own adventures and scenarios, shipped as the mod's: they place the game's classes, and the mod's balance lives in its clones of them, so every class the map names
// that the port cloned becomes the clone's (civs/<id>.json alias.classes: GArcher -> LgaArcher), the map has a name of its own in the list ("<name> (<label>)") and a file name
// of its own, and its picture goes with it. The rest of the map is the mod's, byte for byte.
//   shipMaps({ OUT, maps: [{ from, to, picture }], civs: [civs/*.json paths or objects], label, extra })
//      from      the mod's .bfhp (an HPFS file)
//      to        where it goes in OUT, e.g. "Adventures/Basic_Tutorial (Legacy).BFHP" (the picture takes the same stem, .bmp)
//      picture   the picture to copy next to it (optional; the mod's own, or the game's for a map of the game the mod edited)
//      extra     [lowercase id -> new id], more renames (classes the port made fresh, e.g. a tag)
//   -> [{ to, classes, files, labelled }]       throws when a map is not HPFS or an entry cannot be written back
// Classes are looked up in `class=`, `classoffirstbuilding=` and anywhere a script or sequence writes the id as text (same rule as tools/caesar-mod.js: not part of a longer name or
// path). An entry keeps the number of pages it has: a text that grew is compacted (indentation, CRs) and padded with blanks to the length it had.
//   node tools/lib/own-maps.js --self-test
const fs = require("fs"), path = require("path");
const hpfs = require("../hpfs.js");

const squeeze = [t => t, t => t.replace(/[ \t]+(\r?\n)/g, "$1"), t => t.replace(/[ \t]+(\r?\n)/g, "$1").replace(/\r\n/g, "\n"), t => t.replace(/[ \t]+(\r?\n)/g, "$1").replace(/\r\n/g, "\n").replace(/\n[ \t]+/g, "\n")];
function put(e, t, n) {
  if (n === t) return false;
  let last;
  for (const sq of squeeze) { const s = sq(n); try { e.write(Buffer.from(s.length < t.length ? s + " ".repeat(t.length - s.length) : s, "latin1")); return true; } catch (err) { last = err; } }
  throw last;
}
const idRe = ids => new RegExp(`(?<![A-Za-z0-9_/\\\\.])(${ids.sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![A-Za-z0-9_/\\\\])`, "gi");

function classMap(civs, extra = {}) {
  const m = new Map();
  for (const c of civs) {
    const j = typeof c === "string" ? JSON.parse(fs.readFileSync(c, "utf8")) : c;
    for (const [o, n] of Object.entries(j.alias.classes || {})) { const k = o.toLowerCase(); if (m.has(k) && m.get(k) !== n) throw new Error(`class ${o} is ${m.get(k)} and ${n}: two civilizations of the port clone it`); m.set(k, n); }
  }
  for (const [k, v] of Object.entries(extra)) m.set(k.toLowerCase(), v);
  return m;
}

function shipMaps({ OUT, maps, civs, label, extra }) {
  const cm = classMap(civs, extra), re = idRe([...cm.keys()]), done = [];
  for (const mp of maps) {
    const buf = fs.readFileSync(mp.from), info = { to: mp.to, classes: 0, files: 0, labelled: false };
    const es = hpfs(buf);
    for (const e of es) {
      if (!/\.(xml|vs)$/i.test(e.path) || /^local\//i.test(e.path) || /^game\.xml$/i.test(e.path)) continue;
      const t = e.read().toString("latin1");
      if (!re.test(t)) { re.lastIndex = 0; continue; }
      re.lastIndex = 0;
      let n = 0;
      const s = t.replace(re, m => (n++, cm.get(m.toLowerCase())));
      if (put(e, t, s)) { info.files++; info.classes += n; }
    }
    const ge = es.find(x => /^game\.xml$/i.test(x.path));
    if (ge) {
      const t = ge.read().toString("latin1"), n = t.replace(/(<properties\b[\s\S]*?\bname\s*=\s*")([^"]*)"/, (m, a, v) => `${a}${require("./map-label.js").labelName(v, label)}"`);
      try { info.labelled = put(ge, t, n); } catch { info.labelled = put(ge, t, n.replace(/\r?\n[ \t]+/g, " ")); }
    }
    const to = path.join(OUT, mp.to);
    fs.mkdirSync(path.dirname(to), { recursive: true }); fs.rmSync(to, { force: true }); fs.writeFileSync(to, buf);
    if (mp.picture && fs.existsSync(mp.picture)) fs.copyFileSync(mp.picture, to.replace(/\.[^.]+$/, ".bmp"));
    done.push(info);
  }
  return done;
}

module.exports = { shipMaps, classMap, idRe, put };

if (process.argv[2] === "--self-test") {
  const assert = require("assert");
  const m = classMap([{ alias: { classes: { GArcher: "LgaArcher", GHero1: "LgaHero1" } } }], { Fisher: "LegFisher" });
  const re = idRe([...m.keys()]);
  const t = 'class="GArcher" x="1"/> Place("GHero1"); GetRandomHeroClass("GHero1x") "Units/GArcher/GArcher.ent.xml" Fisher';
  const r = t.replace(re, x => m.get(x.toLowerCase()));
  assert.strictEqual(r, 'class="LgaArcher" x="1"/> Place("LgaHero1"); GetRandomHeroClass("GHero1x") "Units/GArcher/GArcher.ent.xml" LegFisher');
  assert.throws(() => classMap([{ alias: { classes: { A: "X" } } }, { alias: { classes: { a: "Y" } } }]), /two civilizations/);
  const e = { w: null, write(b) { if (b.length > 10) throw new Error("fit"); this.w = b.toString(); } };
  assert(put(e, "a   \n  b\n", "a   \n  bbbbbb\n") && e.w.length === 9);
  console.log("self-test ok: ids replaced whole (not inside a longer id or a path), two clones of one class refused, a text that grew is compacted and padded");
}
