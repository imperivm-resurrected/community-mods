#!/usr/bin/env node
// What a 1.40 mod changed in the game's menu INIs, as patches on HD's (tools/lib/menu-skin.js: patches/menuini/<NAME>.INI, only the keys and list lines the mod changed).
// The mod's INI is compared with the 1.40 one it was made from (originals/game-140/paks/DATA/INTERFACE/MENU), not with HD's: HD's layout is another size (1366x768, %Larghezza%) and
// the difference between the two is the game's, not the mod's; the first ports took it for the mod's and left the INIs out as "1024x768 relayouts". A file the mod did not change
// (same lines as 1.40) gives no patch.
//   node tools/menu-edits.js <id> <folder with the mod's DATA/INTERFACE/MENU> [--only regex] [--skip regex] [--dry]
//   node tools/menu-edits.js --self-test
// A patch already in <port>/patches/menuini/ (hand fix, or the build's own skin) is kept; the new keys are reported next to it. The patches were NOT tried in the game.
const fs = require("fs"), path = require("path");
const { iniChanged } = require("./lib/ported-patch.js"), { listChanges, withLists } = require("./lib/menu-skin.js");
const ROOT = path.join(__dirname, "..");
const OLD = path.join(ROOT, "originals", "game-140", "paks", "DATA", "INTERFACE", "MENU");
const rd = f => fs.readFileSync(f, "latin1");
const ci = (d, n) => fs.existsSync(d) && fs.readdirSync(d).find(f => f.toLowerCase() === n.toLowerCase());

function edits({ modDir, oldDir = OLD, only, skip }) {
  const out = [];
  for (const f of fs.readdirSync(modDir).filter(f => /\.ini$/i.test(f)).sort()) {
    if (only && !only.test(f) || skip && skip.test(f)) continue;
    const o = ci(oldDir, f); if (!o) { out.push({ f, none: "no 1.40 file to compare with" }); continue; }
    const oldText = rd(path.join(oldDir, o)), modText = rd(path.join(modDir, f));
    const r = withLists(iniChanged(oldText, modText), listChanges(oldText, modText));
    if (r) out.push({ f, ...r });
  }
  return out;
}
module.exports = { edits };

if (require.main === module && process.argv[2] === "--self-test") {
  const assert = require("assert"), os = require("os");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "menu-edits-")), w = (rel, s) => { const p = path.join(d, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
  w("old/A.INI", "[Main]\nRectWH = 0, 0, 1024, 768\nX = 1\n[Main Objects]\nCaption\nQuit\n");
  w("mod/A.INI", "[Main]\nRectWH = 0, 0, 1024, 768\nX = 2\n[Main Objects]\nCaption\nShield8\nQuit\n[Shield8]\nType = Button\n");
  w("mod/B.INI", "[B]\nk = 1\n"); w("old/B.INI", "[B]\nk = 1\n"); w("mod/C.INI", "[C]\nk = 1\n");
  const r = edits({ modDir: path.join(d, "mod"), oldDir: path.join(d, "old") });
  assert.strictEqual(r.length, 2, "A changed, B the same, C has no 1.40 file");
  const a = r.find(x => x.f === "A.INI"); assert(/^X = 2$/m.test(a.text) && /\+Shield8/.test(a.text) && !/RectWH/.test(a.text), a.text);
  assert(r.find(x => x.f === "C.INI").none);
  fs.rmSync(d, { recursive: true, force: true });
  console.log("self-test ok: only the keys and list lines changed against 1.40 are in the patch");
  process.exit(0);
}
function main() {
  const args = process.argv.slice(2), opt = {}, pos = [];
  for (let i = 0; i < args.length; i++) { if (args[i] === "--dry") opt.dry = true; else if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]); }
  const [id, modDir] = pos;
  if (!id || !modDir) { console.error("usage: node tools/menu-edits.js <id> <mod's DATA/INTERFACE/MENU> [--only re] [--skip re] [--dry]"); process.exit(2); }
  const port = path.join(ROOT, "ported", id), dst = path.join(port, "patches", "menuini");
  const res = edits({ modDir: path.resolve(modDir), only: opt.only && new RegExp(opt.only, "i"), skip: opt.skip && new RegExp(opt.skip, "i") });
  for (const r of res) {
    if (r.none) { console.log(`${id}: ${r.f}: ${r.none}`); continue; }
    const have = ci(dst, r.f);
    if (have) { const t = rd(path.join(dst, have)), missing = r.text.split(/\r?\n/).filter(l => l && !t.includes(l)); console.log(`${id}: ${r.f}: a patch is there already (kept); ${missing.length} of its lines the 1.40 diff has are not in it${missing.length ? ": " + missing.slice(0, 4).join(" / ") : ""}`); continue; }
    console.log(`${id}: ${r.f}: ${r.count} edits against 1.40 -> patches/menuini/${r.f.toUpperCase()}`);
    if (!opt.dry) { fs.mkdirSync(dst, { recursive: true }); fs.writeFileSync(path.join(dst, r.f.toUpperCase()), r.text, "latin1"); }
  }
}
if (require.main === module) main();
