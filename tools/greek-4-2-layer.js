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
// The menu music replaces the game's file at its path (Music/_menu.ogg: class 2): a root file at a game path is ignored by the engine (tools/check-compat.js), so it goes to the layer
{
  const f = path.join(OUT, "Music", "_menu.ogg"), t = path.join(OUT, "rulesets", "greek-4-2", "Music", "_menu.ogg");
  if (fs.existsSync(f)) { fs.mkdirSync(path.dirname(t), { recursive: true }); fs.rmSync(t, { force: true }); fs.renameSync(f, t); console.log("Music/_menu.ogg: moved to the layer (a root file at a game path is ignored by the engine)"); }
}
