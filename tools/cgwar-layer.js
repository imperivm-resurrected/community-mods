// The ruleset layer of the CGWAR port (rulesets/cgwar/, community-mods#53): what the mod changes for everybody and no civilization carries. Run after
//   node tools/port-140.js ... ; node tools/cgwar-civs.js ; node tools/cgwar-greece.js ; node tools/cgwar-independent.js        (extras/cgwar/NOTES.md, Rebuild)
//   node tools/cgwar-layer.js
// The audit (tools/audit-completeness.js, decisions in extras/cgwar/audit.json) says which rows are GLOBAL; tools/lib/mci-layer.js writes them from the three-way merge of
// port-140.js (HD + 1.40 + mod), which this script makes again into .scratch/cgwar-pristine (the first steps rewrite ported/cgwar in place).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..");
const ID = "cgwar", OUT = path.join(ROOT, "ported", ID), PRISTINE = path.join(ROOT, ".scratch", "cgwar-pristine");
const ORIG = path.join(ROOT, "originals", "cgwar-src", "CGWAR - Greek civilization Mod  v.6"), HDDATA = path.join(ROOT, "originals", "game-data", "DATA");
if (!fs.existsSync(OUT)) { console.error("build ported/cgwar first (extras/cgwar/NOTES.md, Rebuild)"); process.exit(1); }
fs.rmSync(PRISTINE, { recursive: true, force: true });
const r = cp.spawnSync("node", [path.join(__dirname, "port-140.js"), ORIG, PRISTINE, "--id", ID, "--name", "x", "--version", "6", "--category", "Civilizations"], { stdio: "ignore", env: process.env });
if (r.status) { console.error("port-140.js failed"); process.exit(1); }
const res = require("./lib/mci-layer.js")({ OUT, PRISTINE, SRC: ORIG, ORIG, ID, LAYER_ID: ID, HDDATA, language: "spanish", TAG: ID });
if (res.pending.length && process.env.CGWAR_LAYER_OPEN !== "1") { console.error(`GLOBAL ROWS WITHOUT A COPY IN THE LAYER (${res.pending.length}):\n  ` + res.pending.slice(0, 60).map(x => `${x.path}: ${x.note.slice(0, 160)}`).join("\n  ")); process.exit(1); }
