// A key a port ADDS to the game's data/const.ini ([GamePlay]) or to an ai.ini ([Vars.*], read in a script as AIVar(player, AIV_<Name>)) that the game does not have is a
// global name: two ports that add the same name with other numbers collide (the Content screen shows them as "shared values" and the first pack in the order wins for both).
// The port gives its keys a name of its own, in the pack's whole text: the patch (.ini) and every script that reads it (.vs), the root and the ruleset layer alike.
//   renameKeys(OUT, { prefix: "Cae", consts: ["TentActiveArmy"], aiv: ["MaxHMyrmidon"] })  ->  { files, hits }
// A key of the game's own (TTentActiveArmy, AIV_TimeStrongholdDefences1) is never touched: the name must stand alone (no letter, digit or "_" on either side).
// Not looked at: .xml (a class does not name these keys). Idempotent: the prefixed name does not match the plain one.
const fs = require("fs"), path = require("path");
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];

function renameKeys(OUT, { prefix, consts = [], aiv = [] }) {
  const reC = consts.length ? new RegExp(`(?<![\\w])(${consts.join("|")})(?![\\w])`, "gi") : null;
  const reA = aiv.length ? new RegExp(`(?<![\\w])AIV_(${aiv.join("|")})(?![\\w])`, "gi") : null;
  let files = 0, hits = 0;
  for (const f of walk(OUT).filter(f => /\.(vs|ini)$/i.test(f) && !/[\\/](loc|local)[\\/]/i.test(f))) {
    const s = fs.readFileSync(f, "latin1"); let n = 0, t = s;
    if (reC) t = t.replace(reC, (m, k) => { n++; return prefix + k; });
    if (reA) t = t.replace(reA, (m, k) => { n++; return `AIV_${prefix}${k}`; });
    if (t !== s) { fs.rmSync(f); fs.writeFileSync(f, t, "latin1"); files++; hits += n; }
  }
  return { files, hits };
}
module.exports = renameKeys;

// self-test: node tools/lib/own-keys.js
if (require.main === module) {
  const assert = require("assert"), os = require("os");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "own-keys-")), w = (r, s) => { fs.mkdirSync(path.dirname(path.join(d, r)), { recursive: true }); fs.writeFileSync(path.join(d, r), s); };
  w("patches/DATA/CONST.INI", "[GamePlay]\nTentActiveArmy = 10\nTTentActiveArmy = 12\nTentUnitSpawnRateCaptured = 1\n");
  w("DATA/SUBAI/A.VS", 'n = GetConst("TentActiveArmy") + GetConst("TTentActiveArmy"); m = AIVar(p, AIV_MaxHMyrmidon) + AIVar(p, AIV_TimeStrongholdDefences1) + AIVar(p, AIV_MaxHMyrmidons);');
  w("rulesets/x/patches/DATA/AI/AI.INI", "[Vars.Easy]\nAIV_MaxHMyrmidon = 10\n");
  const r = renameKeys(d, { prefix: "Cae", consts: ["TentActiveArmy"], aiv: ["MaxHMyrmidon", "TimeStrongholdDefences"] });
  assert.deepStrictEqual(r, { files: 3, hits: 4 });
  assert.strictEqual(fs.readFileSync(path.join(d, "patches/DATA/CONST.INI"), "latin1"), "[GamePlay]\nCaeTentActiveArmy = 10\nTTentActiveArmy = 12\nTentUnitSpawnRateCaptured = 1\n");
  assert.strictEqual(fs.readFileSync(path.join(d, "DATA/SUBAI/A.VS"), "latin1"), 'n = GetConst("CaeTentActiveArmy") + GetConst("TTentActiveArmy"); m = AIVar(p, AIV_CaeMaxHMyrmidon) + AIVar(p, AIV_TimeStrongholdDefences1) + AIVar(p, AIV_MaxHMyrmidons);');
  assert.deepStrictEqual(renameKeys(d, { prefix: "Cae", consts: ["TentActiveArmy"], aiv: ["MaxHMyrmidon", "TimeStrongholdDefences"] }), { files: 0, hits: 0 }, "idempotent");
  fs.rmSync(d, { recursive: true });
  console.log("own-keys self-test ok");
}
