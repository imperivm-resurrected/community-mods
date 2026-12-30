// The ruleset layer of a Greek Mod 2.x port (rulesets/greek-<v>/, community-mods#53): what the mod changes for everybody and no civilization carries. Last step of
//   node tools/greek-2x-source.js <2.3|2.5.3|2.6.1> ; node tools/greek-2x.js <version> ; node tools/greek-2x-layer.js <version>      (extras/greek-mod-2-*/NOTES.md)
// The audit (tools/audit-completeness.js, decisions in extras/<id>/audit.json, original = work/greek-<v>-flat) says which rows are GLOBAL; tools/lib/mci-layer.js writes them from
// the three-way merge of tools/port-140.js (HD + 1.40 + mod), which this script makes again into .scratch/<id>-pristine (greek-2x.js rewrites the port in place).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { ROOT, WORK, VERSIONS, SDK } = require("./lib/greek-2x-versions.js");
process.env.SDK = SDK;
const VER = process.argv[2], V = VERSIONS[VER];
if (!V) { console.error("usage: node tools/greek-2x-layer.js <" + Object.keys(VERSIONS).join("|") + ">"); process.exit(1); }
const ID = V.dir, OUT = path.join(ROOT, "ported", ID), FLAT = path.join(WORK, `${V.work}-flat`), PRISTINE = path.join(ROOT, ".scratch", `${ID}-pristine`);
const GJ = fs.existsSync(path.join(OUT, "civs")) ? fs.readdirSync(path.join(OUT, "civs")).find(f => /greece\.json$/i.test(f)) : null, GREEK_LETTER = GJ ? (JSON.parse(fs.readFileSync(path.join(OUT, "civs", GJ), "utf8")).letter || "Wgr") : "Wgr";
const HDDATA = path.join(ROOT, "originals", "game-data", "DATA"), LAYER_ID = "greek-" + VER.replace(/\./g, "-");
if (!fs.existsSync(OUT) || !fs.existsSync(FLAT)) { console.error(`build ${OUT} first (tools/greek-2x-source.js, tools/greek-2x.js)`); process.exit(1); }
fs.rmSync(PRISTINE, { recursive: true, force: true });
const r = cp.spawnSync("node", [path.join(__dirname, "port-140.js"), FLAT, PRISTINE, "--id", ID, "--name", V.name, "--version", V.version, "--category", "Civilizations"], { stdio: "ignore", env: process.env });
if (r.status) { console.error("port-140.js failed"); process.exit(1); }
const res = require("./lib/mci-layer.js")({ OUT, PRISTINE, SRC: FLAT, ORIG: FLAT, ID, LAYER_ID, HDDATA, language: "spanish", TAG: V.tag, raceLetters: { H: GREEK_LETTER } });
if (res.pending.length && process.env.G2X_LAYER_OPEN !== "1") { console.error(`GLOBAL ROWS WITHOUT A COPY IN THE LAYER (${res.pending.length}):\n  ` + res.pending.slice(0, 60).map(x => `${x.path}: ${x.note.slice(0, 160)}`).join("\n  ")); process.exit(1); }
// A root file at a game path is ignored by the engine (tools/check-compat.js): the menu music goes to the layer
{
  const md = fs.readdirSync(OUT).find(x => x.toLowerCase() === "music"), f = md && path.join(OUT, md, "_menu.ogg"), t = path.join(OUT, "rulesets", LAYER_ID, "Music", "_menu.ogg");
  if (f && fs.existsSync(f)) { fs.mkdirSync(path.dirname(t), { recursive: true }); fs.rmSync(t, { force: true }); fs.renameSync(f, t); console.log("Music/_menu.ogg: moved to the layer"); }
}
// the layer names the mod's own class ids; the ids the build renamed with the tag are followed by lib/mci-layer.js, the Greek ones by the port's prefix: tools/layer-refs.js stops what is left
{
  const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  const ids = new Set(); for (const d of [path.join(ROOT, "originals", "game-data", "DATA", "CLASSES"), path.join(OUT, "DATA", "CLASSES"), path.join(OUT, "rulesets", LAYER_ID, "DATA", "CLASSES")]) for (const f of walk(d).filter(f => /\.sc\.xml$/i.test(f))) { const t = fs.readFileSync(f, "latin1"), m = /<class\b[^>]*?\bid\s*=\s*"([^"]+)"/.exec(t); if (m) ids.add(m[1]); const a = /<class\b[^>]*?\baltid\s*=\s*"([^"]+)"/.exec(t); if (a) ids.add(a[1]); }
  const lower = new Map([...ids].map(x => [x.toLowerCase(), x])), L = path.join(OUT, "rulesets", LAYER_ID), files = walk(L).filter(f => /\.(xml|vs)$/i.test(f) && !/[\\/]loc[\\/]/.test(f)), map = new Map();
  const PRE = GREEK_LETTER;
  for (const f of files) for (const m of fs.readFileSync(f, "latin1").matchAll(/<src\s+obj\s*=\s*"(H[A-Za-z0-9_]+)"|\b(?:Place|PlaceFeedback)\s*\(\s*"(H[A-Za-z0-9_]+)"|parent\s*=\s*"(H[A-Za-z0-9_]+)"/g)) { const x = m[1] || m[2] || m[3]; if (!lower.has(x.toLowerCase()) && lower.has((PRE + x.slice(1)).toLowerCase())) map.set(x, lower.get((PRE + x.slice(1)).toLowerCase())); }
  let n = 0; if (map.size) { const re = new RegExp(`(?<![A-Za-z0-9_])(${[...map.keys()].sort((a, b) => b.length - a.length).join("|")})(?![A-Za-z0-9_])`, "g"); for (const f of files) { const s = fs.readFileSync(f, "latin1"), t = s.replace(re, m => map.get(m)); if (t !== s) { fs.rmSync(f); fs.writeFileSync(f, t, "latin1"); n++; } } }
  console.log(`layer: ${map.size} Greek class names of the mod written as the port's in ${n} files`);
  const x = cp.spawnSync("node", [path.join(__dirname, "layer-refs.js"), OUT], { encoding: "utf8" }); console.log(x.stdout.trim().split("\n").slice(0, 8).join("\n"));
}
// The in-game skin (ui/menu/ also draws in-game dialogs) goes inside the ruleset, not the root (tools/lib/skin-to-ruleset.js; maintainer, 2026-12-30). Last step on purpose: the checks above read it in the root.
require("./lib/skin-to-ruleset.js")({ OUT, LAYER_ID: LAYER_ID });
