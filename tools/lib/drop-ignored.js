// Last step of a build: takes out of ported/<id> the root files at a path the game already has. The engine ignores them without a ruleset of the package
// (imperivm-resurrected rootrules.cpp: "N files of its root replace the game's and are ignored"), and the Content screen shows the ones with other bytes as a
// problem; the ones with the game's own bytes change nothing. It is the list `node tools/check-compat.js` prints under "root files at game paths", over every
// language (local/<language>/ too). Menu-skin paths (CurrentLang\\MenuBackground.bmp, Logo*.bmp, Menu_16_9.bmp, Menu_4_3.bmp, tips.xml, help.xml, ui\\menu\\)
// are not in it: they apply. What a mod really changes of the game belongs to a ruleset of the package (#53); until it has one, the loss is said in NOTES.md.
//   dropIgnored(OUT) -> { same: [rel...], differ: [rel...] }   (the game folder: $G, or the Steam one)
const fs = require("fs"), path = require("path");
module.exports = function dropIgnored(OUT, game) {
  const cc = require("../check-compat.js"), dir = game || process.env.G || cc.STEAM;
  if (!fs.existsSync(dir)) { console.error(`drop-ignored: no game folder at ${dir} (set G): the root files at game paths of ${OUT} were NOT checked`); process.exitCode = 1; return { same: [], differ: [] }; }
  const out = { same: [], differ: [] };
  for (const g of cc.rootGlobals(path.dirname(OUT), path.basename(OUT), cc.scanGame(dir))) { fs.rmSync(g.abs); out[g.same ? "same" : "differ"].push(g.rel); }
  const prune = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { prune(path.join(d, e.name)); if (!fs.readdirSync(path.join(d, e.name)).length) fs.rmdirSync(path.join(d, e.name)); } };
  prune(OUT);
  console.log(`root files at game paths (the engine ignores them): ${out.same.length} the game's own bytes dropped, ${out.differ.length} with other bytes dropped${out.differ.length ? ": " + out.differ.slice(0, 4).join(", ") + (out.differ.length > 4 ? ` (+${out.differ.length - 4})` : "") : ""}`);
  return out;
};
