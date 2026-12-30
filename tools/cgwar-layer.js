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
// The mod's economy tuning for every AI (AIV_SquanderGoldAmount, AIV_SquanderFoolAmount, AIV_ExcessGold) changes keys the game has: the engine skips such operations in the ROOT unless a ruleset
// of the pack is in use, so they are the ruleset's (tools/cgwar-greece.js does not write them in the root any more). In the root they only showed as "shared values" with every other pack's
// ruleset (tools/check-compat.js) although they changed nothing while the CGWAR's own ruleset was off. The values are the mod's, read from its AI.INI as the build left it.
{
  const dir = path.join(PRISTINE, "DATA", "AI"), f = fs.readdirSync(dir).find(x => /^ai\.ini$/i.test(x)), ini = fs.readFileSync(path.join(dir, f), "latin1");
  const val = (sec, k) => { const b = ini.split(new RegExp(`^\\[${sec.replace(".", "\\.")}\\]`, "m"))[1]; const m = b && b.split(/^\[/m)[0].match(new RegExp(`^${k}\\s*=\\s*(\\S+)`, "m")); if (!m) throw new Error(`the mod's AI.INI has no [${sec}] ${k}`); return m[1]; };
  const out = path.join(OUT, "rulesets", ID, "patches", "DATA", "AI", "AI.INI"), have = fs.existsSync(out) ? fs.readFileSync(out, "latin1").replace(/\s+$/, "") : "";
  const lines = ["[Vars.All]", "-AIV_SquanderGoldAmount", "-AIV_SquanderFoolAmount", "-AIV_ExcessGold", ...["AIV_SquanderGoldAmount", "AIV_SquanderFoolAmount", "AIV_ExcessGold"].map(k => `${k} = ${val("Vars.All", k)}`),
    "[Vars.Hard]", ...["AIV_SquanderGoldAmount", "AIV_SquanderFoolAmount"].map(k => `${k} = ${val("Vars.Hard", k)}`)];
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, (have ? have + "\r\n" : "") + lines.join("\r\n") + "\r\n", "latin1");
  console.log(`AI.INI of the layer: the mod's economy tuning (${lines.length - 2} lines) written here, not in the root`);
}
