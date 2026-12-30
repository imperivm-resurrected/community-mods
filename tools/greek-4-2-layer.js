// The ruleset layer of the Greek Mod 4.2 port (rulesets/greek-4-2/, community-mods#53): what the package changes for everybody and no civilization carries. Last step of
//   node tools/greek-4-2-source.js --force ; node tools/greek-4-2.js ; node tools/greek-4-2-layer.js          (extras/greek-civilization-mod/NOTES.md)
// The audit (tools/audit-completeness.js, decisions in extras/greek-civilization-mod/audit.json, which reads Gabbo's zip) says which rows are GLOBAL; tools/lib/mci-layer.js writes
// them from the mod's folder as tools/greek-4-2-source.js leaves it (.scratch/greek-4-2-pristine-731819); what the source tool leaves out stays out (the audit says why).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), ID = "greek-civilization-mod", OUT = path.join(ROOT, "ported", ID);
const PRISTINE = path.join(ROOT, ".scratch", "greek-4-2-pristine-731819"), HDDATA = path.join(ROOT, "originals", "game-data", "DATA");
const ZIP = path.join(ROOT, "originals", "gamebanana", "731819", "greekmod_42_completa_20261026_c205a.zip"), EXTRACT = path.join(ROOT, ".scratch", "audit", ID, "orig"), ORIG = EXTRACT;   // audit.json "base" descends into mods/GreekMod-4.2-Resurrected
if (!fs.existsSync(OUT) || !fs.existsSync(PRISTINE)) { console.error("build ported/greek-civilization-mod first (extras/greek-civilization-mod/NOTES.md)"); process.exit(1); }
if (!fs.existsSync(path.join(EXTRACT, "mods", "GreekMod-4.2-Resurrected"))) { fs.mkdirSync(EXTRACT, { recursive: true }); const r = cp.spawnSync("bsdtar", ["-xf", ZIP, "-C", EXTRACT, "mods/GreekMod-4.2-Resurrected"], { stdio: "inherit" }); if (r.status) process.exit(1); }
const res = require("./lib/mci-layer.js")({ OUT, PRISTINE, SRC: PRISTINE, ORIG, ID, LAYER_ID: "greek-4-2", HDDATA, language: "english", TAG: "g42" });
if (res.pending.length && process.env.G42_LAYER_OPEN !== "1") { console.error(`GLOBAL ROWS WITHOUT A COPY IN THE LAYER (${res.pending.length}):\n  ` + res.pending.slice(0, 60).map(x => `${x.path}: ${x.note.slice(0, 160)}`).join("\n  ")); process.exit(1); }
// The layer's random-map packs name classes by the mod's ids; the build renamed some with the tag (Poseidon -> Poseidon_g42): follow it (tools/lib/caesar-layer-pack.js, here without
// the Imperial Roman templates: the 4.2's Greece is its own civilization with its own towns). A class that nobody has, and that the game's own pack does not name either, stops the build.
{
  const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  const ids = new Set(); for (const d of [path.join(ROOT, "originals", "game-data", "DATA", "CLASSES"), path.join(OUT, "DATA", "CLASSES"), path.join(OUT, "rulesets", "greek-4-2", "DATA", "CLASSES")]) for (const f of walk(d).filter(f => /\.sc\.xml$/i.test(f))) { const m = /<class\b[^>]*?\bid\s*=\s*"([^"]+)"/.exec(fs.readFileSync(f, "latin1")); if (m) ids.add(m[1].toLowerCase()); { const a = /<class\b[^>]*?\baltid\s*=\s*"([^"]+)"/.exec(fs.readFileSync(f, "latin1")); if (a) ids.add(a[1].toLowerCase()); } }
  const GAME = process.env.G || path.join(process.env.HOME || "", ".local/share/Steam/steamapps/common/Imperivm - Great Battles of Rome HD");
  for (const f of ["RandomMapSettlements.bfhp", "randommap.BFHP"]) {
    const x = require("./lib/caesar-layer-pack.js")({ pack: path.join(OUT, "rulesets", "greek-4-2", "Packs", f), gamePack: path.join(GAME, "Packs", f), classIds: ids, tag: "g42", restore: false });
    console.log(`layer pack ${f}: ${x.renamed} classes renamed to the build's tagged ones${x.missing.length ? "; CLASSES NOBODY HAS: " + x.missing.join(", ") : ""}`);
    if (x.missing.length) process.exit(1);
  }
}
// The scripts only the layer names (the items it replaces and the Stonehenge's fatigue order) go to the layer. In the root they were files at paths the Community Mod's ruleset has with other
// bytes ("use only one" while its ruleset is in use, tools/check-compat.js); nothing of the root names them, and the build stops if something does.
{
  const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  const ci = (d, n) => fs.existsSync(d) && fs.readdirSync(d).find(x => x.toLowerCase() === n.toLowerCase());
  const sub = (base, rel) => rel.split("/").reduce((d, n) => d && ci(d, n) && path.join(d, ci(d, n)), base);
  const moved = [], RE = /^(belt of snakes|feather amulet)( condition| remove)?\.vs$|^stonehenge_fatigue(_dispatch|_verify)?\.vs$/i;
  const rootTexts = walk(OUT).filter(f => { const r = path.relative(OUT, f).replace(/\\/g, "/"); return /\.(xml|ini|vs|json)$/i.test(f) && !/^(rulesets|loc|local)\//i.test(r); }).map(f => [f, fs.readFileSync(f, "latin1").toLowerCase()]);
  const todo = [];
  for (const dir of ["DATA/ITEMSCRIPTS", "DATA/SUBAI"]) { const from = sub(OUT, dir); if (from) for (const name of fs.readdirSync(from).filter(n => RE.test(n))) todo.push({ dir, from: path.join(from, name), name }); }
  const mine = new Set(todo.map(t => path.resolve(t.from)));
  for (const t of todo) {
    const user = rootTexts.find(([f, x]) => !mine.has(path.resolve(f)) && x.includes(t.name.toLowerCase().replace(/\.vs$/, "")));
    if (user) { console.error(`${t.dir}/${t.name} is named by ${path.relative(OUT, user[0])}: it cannot move to the layer`); process.exit(1); }
    const to = path.join(OUT, "rulesets", "greek-4-2", t.dir, t.name);
    if (fs.existsSync(to)) { console.error(`${t.dir}/${t.name}: the layer has one already`); process.exit(1); }
    fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(t.from, to); moved.push(t.name);
  }
  console.log(`${moved.length} scripts only the layer names moved from the root to the layer: ${moved.join(", ")}`);
}
// `MaxMyrmidonsValue` is a key of CONST.INI the game does not have, and the 1.8 and the 2.x add it too with another number (50; the 4.2 has 30): one name, the first pack's value for all of them
// (tools/check-compat.js: "shared values"). The 4.2's copy of the scripts that read it and its patches (root and layer) take a name of their own (tools/lib/own-keys.js).
{ const r = require("./lib/own-keys.js")(OUT, { prefix: "G42", consts: ["MaxMyrmidonsValue"] }); console.log(`own name for MaxMyrmidonsValue: ${r.hits} places in ${r.files} files`); }
// The menu music replaces the game's file at its path (Music/_menu.ogg: class 2): a root file at a game path is ignored by the engine (tools/check-compat.js), so it goes to the layer
{
  const f = path.join(OUT, "Music", "_menu.ogg"), t = path.join(OUT, "rulesets", "greek-4-2", "Music", "_menu.ogg");
  if (fs.existsSync(f)) { fs.mkdirSync(path.dirname(t), { recursive: true }); fs.rmSync(t, { force: true }); fs.renameSync(f, t); console.log("Music/_menu.ogg: moved to the layer (a root file at a game path is ignored by the engine)"); }
}
// The in-game skin (ui/menu/ also draws in-game dialogs) goes inside the ruleset, not the root (tools/lib/skin-to-ruleset.js; maintainer, 2026-12-30). Last step on purpose: the checks above read it in the root.
require("./lib/skin-to-ruleset.js")({ OUT, LAYER_ID: "greek-4-2" });
