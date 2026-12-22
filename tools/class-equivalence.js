// Does a balance port keep the mod's numbers? For every class the mod re-defined (the civilization clones named in civs/*.json `alias.classes`) the `<properties>` attributes of
// the mod's version (the build's merged copy, <merged>/classes) are compared with the clone's own, ignoring names that the clone renames by design (race, ids, entity, display texts,
// select_class, altid, edittree). A value that names a class (sentry_class_name) follows the clone's renaming. Properties a clone inherits through a parent that is the mod's own
// base class are not seen here (the clone step writes them inside the clone).
//   node tools/class-equivalence.js <port dir> <merged dir> [--list] [--same-ids] [--map=h:q]       exit 1 if any value differs; --same-ids also compares the mod's own classes the port keeps under the same id; --map=h:q compares each class of the mod with the port's whose id starts with q instead of h (Greek Mod 1.8: HHoplite -> QHoplite)
//   require("./class-equivalence.js")({ PORT, MERGED, ren, fix })           -> { compared, same, diffs, fixed }; fix: true writes the mod's value into the clone
const fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(f, "latin1"), IGNORE = /^(race|id|parent|entity|display_name|select_class|altid|edittree_pos|help|description|name|cpp_class|mappath|icon|rollover)$/i;
const props = t => { const o = new Map(); for (const m of t.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<properties\b([^>]*?)\/?>/g)) for (const a of m[1].matchAll(/([\w-]+)\s*=\s*"([^"]*)"/g)) if (!IGNORE.test(a[1])) o.set(a[1].toLowerCase(), a[2].trim()); return o; };
const idx = dir => { const m = new Map(); const w = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) w(p); else if (/\.sc\.xml$/i.test(e.name)) { const id = (/<class\b[^>]*?\bid\s*=\s*"([^"]+)"/.exec(rd(p)) || [])[1]; if (id) m.set(id.toLowerCase(), p); } } }; w(dir); return m; };
function equivalence({ PORT, MERGED, ren = x => x, fix = false, sameIds = false, idMap = null }) {
  const mine = idx(path.join(PORT, "DATA", "CLASSES")), mod = idx(path.join(MERGED, "classes"));
  const civNames = new Map();   // civilization -> the ids its clones renamed
  for (const f of fs.readdirSync(path.join(PORT, "civs"))) { const j = JSON.parse(rd(path.join(PORT, "civs", f))); civNames.set(j.id, new Map(Object.entries((j.alias || {}).classes || {}).map(([o, n]) => [o.toLowerCase(), n]))); }
  let compared = 0, same = 0, noClone = 0, fixed = 0; const diffs = [];
  for (const f of fs.readdirSync(path.join(PORT, "civs"))) {
    const c = JSON.parse(rd(path.join(PORT, "civs", f)));
    for (const [orig, clone] of Object.entries((c.alias || {}).classes || {})) {
      const a = mod.get(orig.toLowerCase()), b = mine.get(String(clone).toLowerCase()); if (!a) continue;
      if (!b) { noClone++; continue; }
      compared++; const names = civNames.get(c.id), follow = v => names.get(v.toLowerCase()) || ren(v); const pa = props(rd(a)); let text = rd(b), pb = props(text); const bad = [];
      for (const [k, v] of pa) {
        const want = follow(v); if (pb.get(k) === v || pb.get(k) === want) continue;
        if (fix && pb.has(k)) { const re = new RegExp(`(<properties\\b[^>]*?\\b${k}\\s*=\\s*")[^"]*(")`, "i"); if (re.test(text)) { text = text.replace(re, `$1${want}$2`); fixed++; bad.push(`${k}: mod ${v} | clone ${pb.get(k)} (fixed)`); continue; } }
        bad.push(`${k}: mod ${v} | clone ${pb.get(k) === undefined ? "(none)" : pb.get(k)}`);
      }
      if (fix && text !== rd(b)) { fs.rmSync(b); fs.writeFileSync(b, text, "latin1"); }
      if (bad.length) diffs.push(`${c.id} ${orig} -> ${clone}: ${bad.slice(0, 4).join("; ")}${bad.length > 4 ? ` (+${bad.length - 4})` : ""}`); else same++;
    }
  }
  if (sameIds) {   // the mod's own classes that the port keeps under the same id (Greece's K* of the CGWAR): compared one to one
    const aliased = new Set(); for (const m of civNames.values()) for (const k of m.keys()) aliased.add(k);
    for (const [id, a] of mod) { const b = mine.get(idMap ? idMap(id) : id); if (!b || (aliased.has(id) && !idMap)) continue;
      compared++; const pa = props(rd(a)), pb = props(rd(b)); const bad = [];
      for (const [k, v] of pa) if (pb.get(k) !== v && pb.get(k) !== ren(v)) bad.push(`${k}: mod ${v} | port ${pb.get(k) === undefined ? "(none)" : pb.get(k)}`);
      if (bad.length) diffs.push(`${id}: ${bad.slice(0, 4).join("; ")}${bad.length > 4 ? ` (+${bad.length - 4})` : ""}`); else same++; }
  }
  return { compared, same, diffs, noClone, fixed };
}
module.exports = equivalence;
if (require.main === module) {
  const [PORT, MERGED, ...rest] = process.argv.slice(2);
  if (!PORT || !MERGED) { console.error("usage: node tools/class-equivalence.js <ported/id> <merged dir> [--list]"); process.exit(1); }
  const ren = rest.includes("--greek") ? v => v.replace(/^H(?=[A-Z])/, process.env.GREEK_PREFIX || "Kgr") : undefined;
  const r = equivalence({ PORT, MERGED, ren, sameIds: rest.includes("--same-ids") || rest.some(x => /^--map=/.test(x)), idMap: (rest.find(x => /^--map=/.test(x)) || "").slice(6).split(":").length === 2 ? (m => id => id.replace(new RegExp("^" + m[0], "i"), m[1]).toLowerCase())((rest.find(x => /^--map=/.test(x))).slice(6).split(":")) : null });
  console.log(`classes of the mod with a clone: ${r.compared} compared, ${r.same} with every property equal, ${r.diffs.length} with a difference; ${r.noClone} aliased but the clone file is missing`);
  for (const d of rest.includes("--list") ? r.diffs : r.diffs.slice(0, 8)) console.log("  " + d);
  process.exit(r.diffs.length || r.noClone ? 1 : 0);
}
