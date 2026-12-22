// Does a ruleset layer name classes nobody has? A command's `<src obj>`/`<nsrc obj>`, a class's `parent`, a script's `Place("X")`/`CreateObj` in a file of rulesets/<id>/ must name a
// class of the package (root or layer) or of the game. A missing one is what makes a random map or a script fail without a message (sdk/city-templates.md).
//   node tools/layer-refs.js <ported/id> [--list]       exit 1 if any
const fs = require("fs"), path = require("path");
const [PORT, ...rest] = process.argv.slice(2);
if (!PORT) { console.error("usage: node tools/layer-refs.js <ported/id> [--list]"); process.exit(1); }
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const rd = f => fs.readFileSync(f, "latin1"), ids = new Set();
const GAME = path.join(__dirname, "..", "originals", "game-data", "DATA", "CLASSES");
const roots = [PORT, ...fs.readdirSync(path.join(PORT, "rulesets")).map(r => path.join(PORT, "rulesets", r))];
for (const d of [GAME, ...roots.map(r => path.join(r, "DATA", "CLASSES"))]) for (const f of walk(d).filter(f => /\.sc\.xml$/i.test(f))) { const m = /<class\b[^>]*?\bid\s*=\s*"([^"]+)"/.exec(rd(f)); if (m) ids.add(m[1].toLowerCase()); { const a = /<class\b[^>]*?\baltid\s*=\s*"([^"]+)"/.exec(fs.readFileSync(f, "latin1")); if (a) ids.add(a[1].toLowerCase()); } }
// what the game's own files already name without having (HD's commands name DruidHouse, a class it does not have): not a defect of a layer
const hdRefs = new Set();
for (const f of walk(path.join(__dirname, "..", "originals", "game-data", "DATA", "COMMANDS"))) for (const m of rd(f).matchAll(/<n?src\s+obj\s*=\s*"([^"]+)"/g)) hdRefs.add(m[1].toLowerCase());
// extras/<id>/audit.json "danglingOk": [{"name", "reason"}]: a name the mod's own files already name without having it (neither the mod nor the game ships the class): kept as the mod has it
let ok = new Map(); { const f = path.join(__dirname, "..", "extras", path.basename(PORT), "audit.json"); if (fs.existsSync(f)) for (const x of JSON.parse(fs.readFileSync(f, "utf8")).danglingOk || []) { if (!x.name || !x.reason) throw new Error("audit.json danglingOk: a name and a reason are needed"); ok.set(x.name.toLowerCase(), x.reason); } }
const bad = new Map();
for (const r of fs.readdirSync(path.join(PORT, "rulesets"))) {
  const L = path.join(PORT, "rulesets", r);
  for (const f of walk(L).filter(f => /\.(xml|vs)$/i.test(f) && !/[\\/]loc[\\/]|[\\/]patches[\\/]DATA[\\/]INTERFACE/i.test(f))) {
    const t = rd(f).replace(/<!--[\s\S]*?-->/g, ""), rel = path.relative(PORT, f);
    const refs = [...t.matchAll(/<src\s+obj\s*=\s*"([^"]+)"/g)].map(m => m[1]);   // an `nsrc` (exclusion) of a class nobody has changes nothing
    if (/(placeobjects|placetrees)\.xml$/i.test(f)) refs.push(...[...t.matchAll(/<GameObj\b[^>]*?\bclass="([^"]*)"/g)].map(m => m[1]).filter(Boolean));
    if (/\.sc\.xml$/i.test(f)) { const p = /<class\b[^>]*?\bparent\s*=\s*"([^"]+)"/.exec(t); if (p) refs.push(p[1]); }
    if (/\.vs$/i.test(f)) for (const m of t.matchAll(/\b(?:Place|PlaceFeedback|CreateObj\w*)\s*\(\s*"([^"]+)"(?!\s*\+)/g)) refs.push(m[1]);
    for (const x of refs) if (x && !ids.has(x.toLowerCase()) && !hdRefs.has(x.toLowerCase()) && !ok.has(x.toLowerCase()) && !/^Area::/.test(x)) { if (!bad.has(x)) bad.set(x, []); bad.get(x).push(rel); }
  }
}
console.log(`classes named by the layers of ${path.basename(PORT)} that nobody has: ${bad.size}${ok.size ? ` (${ok.size} known: the mod's own dangling names)` : ""}`);
for (const [k, v] of [...bad].slice(0, rest.includes("--list") ? 1e9 : 12)) console.log(`  ${k}  (${v.length} files, e.g. ${v[0]})`);
process.exit(bad.size ? 1 : 0);
