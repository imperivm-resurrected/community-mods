// The mod's versions of the game's official adventures (Adventures/GreatBattles, GreatChallenges): each is the game's own map with CGWAR's edits, and ships next to the game's under a name
// of its own ("... (CGWAR)", file and in-game name), AGENTS.md "Conquests and the engine" / "rule: everything the mod brings is ported".
//
// What the mod changed in them (read against the game's own bfhp, 8 of 8): the Roman towns. In the mod Greece took the slot of Imperial Rome (its M* classes), so a town of the game's that was
// Imperial (MTownhall...) became R* in the map and a sequence of the map told the town which branch it is, the old engine's way (`EnvWriteString(GetSettlement("S_Sett1"), "Imperial
// Administration", "researched")`, or `GetSettlement(..).Research("Imperial_Administration")`). Here each branch is a civilization (cgwarimperial, cgwarrepublic), so:
//   - every class inside such a settlement (class= and classoffirstbuilding=) becomes the branch's own (alias.classes of civs/<branch>.json: RTownhall -> CgwTownhall, CgrTownhall...),
//   - the statements that flag the town are blanked (same length: the container's pages stay): nothing reads the flag any more, the classes are the choice.
// The rest of the map is the mod's, byte for byte. Texts stay Spanish, as the mod has them.
//   run({ OUT, G, label })  -> { maps: [{ file, to, settlements, classes, missing, blanked }], problems: [] }   OUT = the port, G = originals/game-data (pictures of the game's own adventures)
const fs = require("fs"), path = require("path");
const hpfs = require("../hpfs.js");

const BRANCH = { Imperial: "cgwarimperial", Republican: "cgwarrepublic" };
const FLAG = /EnvWriteString\(\s*GetSettlement\("([^"]+)"\)\s*,\s*"(Imperial|Republican) Administration"\s*,\s*"researched"\s*\)\s*;|GetSettlement\("([^"]+)"\)\s*\.Research\("(Imperial|Republican)_Administration"\)\s*;/g;
const squeeze = [t => t, t => t.replace(/[ \t]+(\r?\n)/g, "$1"), t => t.replace(/[ \t]+(\r?\n)/g, "$1").replace(/\r\n/g, "\n"), t => t.replace(/[ \t]+(\r?\n)/g, "$1").replace(/\r\n/g, "\n").replace(/\n[ \t]+/g, "\n")];

// text of an entry, written back in place: if it grew past its pages it is compacted (indentation, CRs) and padded with blanks to the length it had
function put(e, t, n) {
  if (n === t) return false;
  let last;
  for (const sq of squeeze) { const s = sq(n); try { e.write(Buffer.from(s.length < t.length ? s + " ".repeat(t.length - s.length) : s, "latin1")); return true; } catch (err) { last = err; } }
  throw last;
}

function run({ OUT, G, label = "CGWAR" }) {
  const maps = [], problems = [];
  const aliases = {};
  for (const [b, id] of Object.entries(BRANCH)) {
    const f = path.join(OUT, "civs", `${id}.json`);
    if (!fs.existsSync(f)) { problems.push(`civs/${id}.json missing: run cgwar-civs.js first`); continue; }
    aliases[b] = new Map(Object.entries(JSON.parse(fs.readFileSync(f, "utf8")).alias.classes).map(([k, v]) => [k.toLowerCase(), v]));
  }
  const top = fs.readdirSync(OUT).find(d => d.toLowerCase() === "adventures");
  if (!top || problems.length) return { maps, problems };
  const files = [];
  for (const sub of fs.readdirSync(path.join(OUT, top))) { const d = path.join(OUT, top, sub); if (fs.statSync(d).isDirectory()) for (const f of fs.readdirSync(d)) if (/\.bfhp$/i.test(f)) files.push(path.join(d, f)); }
  for (const p of files.sort()) {
    const buf = fs.readFileSync(p), es = hpfs(buf), info = { file: path.relative(OUT, p), settlements: 0, classes: 0, missing: [], blanked: 0 };
    // 1. which towns are flagged, and the flags blanked
    const flags = new Map();
    for (const e of es.filter(x => /^Maps\/\d+\/Sequences\/[^/]+\.vs$/i.test(x.path))) {
      const t = e.read().toString("latin1");
      const n = t.replace(FLAG, (m, a, b, c, d) => { flags.set(a || c, b || d); info.blanked++; return m.length >= 4 ? "/*" + " ".repeat(m.length - 4) + "*/" : " ".repeat(m.length); });
      if (put(e, t, n)) { /* written */ }
    }
    // 2. the classes of those towns
    for (const e of es.filter(x => /^Maps\/\d+\/map\.obj\.xml$/i.test(x.path))) {
      const t = e.read().toString("latin1");
      const n = t.replace(/<settlement\b[\s\S]*?<\/settlement>/g, blk => {
        const name = (blk.match(/<settlement\b[^>]*?\bname="([^"]*)"/) || [])[1], b = flags.get(name);
        if (!b || !aliases[b]) return blk;
        info.settlements++;
        return blk.replace(/(\bclass(?:offirstbuilding)?\s*=\s*")([^"]+)"/g, (m, a, c) => { const to = aliases[b].get(c.toLowerCase()); if (!to) { info.missing.push(c); return m; } info.classes++; return `${a}${to}"`; });
      });
      put(e, t, n);
    }
    if (flags.size && !info.settlements) problems.push(`${info.file}: ${flags.size} flagged towns, none found in map.obj.xml`);
    // 3. a name of its own: the file, its picture (the game's own for the same adventure), the name the list shows
    const ge = es.find(x => /^game\.xml$/i.test(x.path));
    if (ge) {
      const t = ge.read().toString("latin1"), n = t.replace(/(<properties\b[\s\S]*?\bname\s*=\s*")([^"]*)"/, (m, a, v) => `${a}${require("./map-label.js").labelName(v, label)}"`);
      try { put(ge, t, n.length > t.length ? n.replace(/\r?\n[ \t]+/g, " ") : n); } catch (err) { problems.push(`${info.file}: name not labelled (${err.message})`); }
    }
    const dir = path.dirname(p), ext = path.extname(p), stem = path.basename(p, ext), to = path.join(dir, `${stem} (${label})${ext}`);
    fs.rmSync(p); fs.writeFileSync(to, buf);
    const hdDir = path.join(G, "Adventures", path.basename(dir)), pic = fs.existsSync(hdDir) && fs.readdirSync(hdDir).find(f => f.toLowerCase() === `${stem.toLowerCase()}.bmp`);
    if (pic) fs.copyFileSync(path.join(hdDir, pic), path.join(dir, `${stem} (${label}).bmp`)); else problems.push(`${info.file}: the game has no picture ${stem}.bmp`);
    info.to = path.relative(OUT, to); info.missing = [...new Set(info.missing)];
    if (info.missing.length) problems.push(`${info.file}: no class of the branch for ${info.missing.join(", ")}`);
    maps.push(info);
  }
  return { maps, problems };
}

module.exports = { run };

if (process.argv[2] === "--self-test") {
  const assert = require("assert"), os = require("os");
  const flagged = 'EnvWriteString(GetSettlement("S_A"), "Imperial Administration", "researched");';
  assert(FLAG.test(flagged)); FLAG.lastIndex = 0;
  assert('GetSettlement("S_B").Research("Republican_Administration");'.replace(FLAG, (m, a, b, c, d) => (c || "") + (d || "")) === "S_BRepublican");
  FLAG.lastIndex = 0;
  const blanked = flagged.replace(FLAG, m => "/*" + " ".repeat(m.length - 4) + "*/");
  assert(blanked.length === flagged.length && /^\/\*\s+\*\/$/.test(blanked), "blanked flag keeps its length");
  const e = { w: null, write(b) { if (b.length > 10) throw new Error("fit"); this.w = b.toString(); } };
  assert(put(e, "a   \n  b\n", "a   \n  bbbbbb\n") && e.w.length === 9, "compacted and padded");
  console.log("self-test ok: the flag forms, a flag blanked at its length, an entry that grew is compacted and padded");
}
