// A mod's in-game skin goes inside its ruleset (maintainer's decision, 2026-12-30). The engine lets a package's root carry whole files at the menu's paths
// (RootIsMenuSkin: ui/menu/, data/interface/menu/), but ui/menu/ also draws IN-GAME dialogs (menures/frame.bmp, buttons): a mod that is merely enabled would
// reskin everybody's game. So every root file under those two folders that the game has at the same path with other bytes moves to rulesets/<id>/ (the layer
// the host switches on). What stays in the root: names the game does not have (a picture only the mod's own INIs name: it reskins nothing) and the game's own bytes.
// Last step of a build (after the layer exists and after every check that reads the root): require("./lib/skin-to-ruleset.js")({ OUT, LAYER_ID }).
// shortcut: the game's files are read from originals/game-data/paks (the HD packs); a path that is only in the game folder's loose files is not seen, none of these two folders is.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..", "..");
const SKIN = /^(ui\/menu|data\/interface\/menu)\//i;
// the main menu screen is the game's whatever a pack ships (src/mods/menuart.cpp IsMenuShellFile: mainmenu*.ini, menuback*.ini and their pictures are passed over, in a root or a layer): it stays where it is
const SHELL = /(^|\/)(mainmenu[^/]*\.ini|menuback[^/]*\.ini|(menubackground|menubackgroind|logo|loge)[^/]*\.bmp|menu_16_9\.bmp|menu_4_3\.bmp)$/i;
const walk = (d, base = d, out = []) => { if (!fs.existsSync(d)) return out; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, base, out); else out.push(path.relative(base, p).replace(/\\/g, "/")); } return out; };
const md5 = f => crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex");

// the folder of `parts` under `base`, reusing a folder whose name differs only in case (the ports are built on a case-sensitive disk)
function dirCI(base, parts) {
  let cur = base;
  for (const part of parts) {
    const hit = fs.existsSync(cur) ? fs.readdirSync(cur).find(n => n.toLowerCase() === part.toLowerCase() && fs.statSync(path.join(cur, n)).isDirectory()) : null;
    cur = path.join(cur, hit || part);
  }
  return cur;
}

module.exports = ({ OUT, LAYER_ID, GAME = path.join(ROOT, "originals", "game-data", "paks") }) => {
  const game = new Map(walk(GAME).map(f => [f.toLowerCase(), path.join(GAME, f)]));
  const L = path.join(OUT, "rulesets", LAYER_ID);
  if (!fs.existsSync(L)) throw new Error(`skin-to-ruleset: ${L} does not exist (build the layer first)`);
  const moved = [], kept = [];
  for (const rel of walk(OUT).sort()) {
    if (/^(rulesets|patches|themes)\//i.test(rel) || !SKIN.test(rel) || SHELL.test(rel)) continue;
    const g = game.get(rel.toLowerCase());
    if (!g || md5(path.join(OUT, rel)) === md5(g)) { kept.push(rel); continue; }
    const parts = rel.split("/"), dir = dirCI(L, parts.slice(0, -1)), to = path.join(dir, parts[parts.length - 1]);
    if (fs.existsSync(to) && md5(to) !== md5(path.join(OUT, rel))) throw new Error(`skin-to-ruleset: ${rel} is already in the layer with other bytes`);
    fs.mkdirSync(dir, { recursive: true });
    fs.renameSync(path.join(OUT, rel), to);
    moved.push(rel);
  }
  // folders the move left empty (rmdir only removes an empty one)
  for (const d of new Set(moved.map(r => path.dirname(r)))) for (let p = path.join(OUT, d); p !== OUT; p = path.dirname(p)) { try { fs.rmdirSync(p); } catch { break; } }
  console.log(`menu skin: ${moved.length} files of ui/menu and data/interface/menu moved to rulesets/${LAYER_ID}/ (the game's names, other bytes); ${kept.length} stay in the root (names the game lacks, or its bytes)`);
  return { moved, kept };
};

if (require.main === module) {
  const [id, layer] = process.argv.slice(2);
  if (!id) { console.error("usage: node tools/lib/skin-to-ruleset.js <ported id> <ruleset id>"); process.exit(1); }
  module.exports({ OUT: path.join(ROOT, "ported", id), LAYER_ID: layer });
}
