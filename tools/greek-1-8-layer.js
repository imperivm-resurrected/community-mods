// The ruleset layer of the Greek Mod 1.8 port (rulesets/greek-1-8/, community-mods#53): what the mod changes for everybody and no civilization carries. Last step of the chain
//   node tools/port-140.js ... ; node tools/greek-1-8.js ; node tools/greek-1-8-civs.js ; node tools/greek-1-8-scripts.js ; node tools/greek-1-8-layer.js   (extras/greek-mod-1-8/NOTES.md, Rebuild)
// The audit (tools/audit-completeness.js, decisions in extras/greek-mod-1-8/audit.json) says which rows are GLOBAL; tools/lib/mci-layer.js writes them from the three-way merge of
// port-140.js (HD + 1.40 + mod) that tools/greek-1-8.js keeps in .scratch/greek18-pristine before it rewrites the port.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const ID = "greek-mod-1-8", OUT = path.join(ROOT, "ported", ID), PRISTINE = path.join(ROOT, ".scratch", "greek18-pristine");
const ORIG = path.join(ROOT, "originals", "greek-mod-1.8-flat"), HDDATA = path.join(ROOT, "originals", "game-data", "DATA");
if (!fs.existsSync(OUT) || !fs.existsSync(PRISTINE)) { console.error("build ported/greek-mod-1-8 first (extras/greek-mod-1-8/NOTES.md, Rebuild)"); process.exit(1); }
const res = require("./lib/mci-layer.js")({ OUT, PRISTINE, SRC: ORIG, ORIG, ID, LAYER_ID: "greek-1-8", HDDATA, language: "spanish", TAG: "g18" });
if (res.pending.length && process.env.G18_LAYER_OPEN !== "1") { console.error(`GLOBAL ROWS WITHOUT A COPY IN THE LAYER (${res.pending.length}):\n  ` + res.pending.slice(0, 60).map(x => `${x.path}: ${x.note.slice(0, 160)}`).join("\n  ")); process.exit(1); }
// The menu music replaces the game's file at its path (Music/_menu.ogg: class 2): a root file at a game path is ignored by the engine (tools/check-compat.js), so it goes to the layer
{
  const f = path.join(OUT, "Music", "_menu.ogg"), t = path.join(OUT, "rulesets", "greek-1-8", "Music", "_menu.ogg");
  if (fs.existsSync(f)) { fs.mkdirSync(path.dirname(t), { recursive: true }); fs.rmSync(t, { force: true }); fs.renameSync(f, t); console.log("Music/_menu.ogg: moved to the layer (a root file at a game path is ignored by the engine)"); }
}
// The layer's files are the mod's own (H* names); the port's Greek names start with Q (tools/greek-1-8.js): a class the layers name that nobody has but whose Q twin exists is renamed in
// the layer's text files, and what is left stops the build (tools/layer-refs.js)
{
  const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  const ids = new Set(); for (const d of [path.join(ROOT, "originals", "game-data", "DATA", "CLASSES"), path.join(OUT, "DATA", "CLASSES"), path.join(OUT, "rulesets", "greek-1-8", "DATA", "CLASSES")]) for (const f of walk(d).filter(f => /\.sc\.xml$/i.test(f))) { const m = /<class\b[^>]*?\bid\s*=\s*"([^"]+)"/.exec(fs.readFileSync(f, "latin1")); if (m) ids.add(m[1]); { const a = /<class\b[^>]*?\baltid\s*=\s*"([^"]+)"/.exec(fs.readFileSync(f, "latin1")); if (a) ids.add(a[1]); } }
  const lower = new Set([...ids].map(x => x.toLowerCase())), L = path.join(OUT, "rulesets", "greek-1-8"), files = walk(L).filter(f => /\.(xml|vs)$/i.test(f)), map = new Map();
  for (const f of files) for (const m of fs.readFileSync(f, "latin1").matchAll(/<n?src\s+obj\s*=\s*"(H[A-Za-z0-9_]+)"|\b(?:Place|PlaceFeedback)\s*\(\s*"(H[A-Za-z0-9_]+)"|parent\s*=\s*"(H[A-Za-z0-9_]+)"/g)) { const x = m[1] || m[2] || m[3]; if (!lower.has(x.toLowerCase()) && lower.has(("Q" + x.slice(1)).toLowerCase())) map.set(x, [...ids].find(i => i.toLowerCase() === ("Q" + x.slice(1)).toLowerCase())); }
  let n = 0;
  if (map.size) { const re = new RegExp(`(?<![A-Za-z0-9_])(${[...map.keys()].sort((a, b) => b.length - a.length).join("|")})(?![A-Za-z0-9_])`, "g");
    for (const f of files) { const s = fs.readFileSync(f, "latin1"), t = s.replace(re, m => map.get(m)); if (t !== s) { fs.rmSync(f); fs.writeFileSync(f, t, "latin1"); n++; } } }
  console.log(`layer: ${map.size} Greek class names of the mod written as the port's (${[...map].slice(0, 4).map(([a, b]) => a + "->" + b).join(", ")}) in ${n} files`);
  const r = require("child_process").spawnSync("node", [path.join(__dirname, "layer-refs.js"), OUT], { encoding: "utf8" }); console.log(r.stdout.trim().split("\n").slice(0, 8).join("\n"));
  if (r.status) process.exit(1);
}
// The in-game skin (ui/menu/ also draws in-game dialogs) goes inside the ruleset, not the root (tools/lib/skin-to-ruleset.js; maintainer, 2026-12-30). Last step on purpose: the checks above read it in the root.
require("./lib/skin-to-ruleset.js")({ OUT, LAYER_ID: "greek-1-8" });
