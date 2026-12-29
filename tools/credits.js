#!/usr/bin/env node
// credits/<language>.txt of a port: the original mod's own credits (see tools/lib/mod-credits.js). Run after the port is built (it only writes <port>/credits/):
//   node tools/credits.js [id ...]        no id: the 13 big packs; --dry prints what it would write; --show prints the files
// The original is the one of extras/<id>/audit.json ("original", unpacked by the audit into .scratch/audit/<id>/orig with bsdtar when it is an archive).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const mc = require("./lib/mod-credits.js");
const ROOT = path.join(__dirname, "..");
const ALL = ["cgwar", "greek-mod-1-8", "greek-civilization-mod", "mediterranevm-alpha", "greek-mod-2-3", "greek-mod-2-5-3", "greek-mod-2-6-1", "mediterranevm-3-6", "mci", "asvrmod-vii-civs", "community-mod-civs", "caesar-mod-civs", "imperivm-legacy"];
const GAME_ROOTS = new Set(["data", "units", "buildings", "ui", "sounds", "currentlang", "local", "adventures", "scenarios", "conquests", "conquestmaps", "movies", "music", "packs", "terrain", "mapobjects", "minimap", "outlines", "randommap"]);
// the language of the original's CURRENTLANG/CREDITS.TXT when audit.json's "language" is the one of the port's texts (Legacy's file is Spanish, from its spanish.pak)
const LANG = { "imperivm-legacy": "spanish" };
const args = process.argv.slice(2), dry = args.includes("--dry"), show = args.includes("--show"), ids = args.filter(a => !a.startsWith("--"));
const hdCopyFile = path.join(ROOT, "originals", "game-data", "DATA", "COPYRIGHTS.TXT"), hdCopyright = fs.existsSync(hdCopyFile) ? mc.dec(fs.readFileSync(hdCopyFile)) : "";
for (const id of ids.length ? ids : ALL) {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "extras", id, "audit.json"), "utf8")), src = path.resolve(ROOT, cfg.original);
  let orig;
  if (fs.existsSync(src) && fs.statSync(src).isDirectory()) orig = src;
  else {
    const work = path.join(ROOT, ".scratch", "audit", id), dir = path.join(work, "orig"), stamp = path.join(work, "orig.stamp"), want = `${src}:${fs.statSync(src).size}`;
    if (!fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== want) {
      fs.mkdirSync(work, { recursive: true }); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const r = cp.spawnSync("bsdtar", ["-xf", src, "-C", dir], { stdio: "ignore" }); if (r.status) { console.error(`${id}: bsdtar failed on ${src}`); process.exit(1); }
      fs.writeFileSync(stamp, want);
    }
    orig = dir;
  }
  if (cfg.base) orig = path.join(orig, cfg.base);
  else for (;;) { const es = fs.readdirSync(orig, { withFileTypes: true }); if (es.length === 1 && es[0].isDirectory() && !GAME_ROOTS.has(es[0].name.toLowerCase())) orig = path.join(orig, es[0].name); else break; }
  const r = mc.build({ orig, language: LANG[id] || cfg.language || "spanish", hdCopyright });
  console.log(`${id}: ${Object.keys(r.files).length ? r.report.join("; ") : "no credits of its own in the original (the engine lists mod.json's authors)"}`);
  if (show) for (const [l, t] of Object.entries(r.files)) console.log(`--- ${l}\n${t}`);
  const port = path.join(ROOT, "ported", id);
  if (!dry && fs.existsSync(port)) mc.write(port, r.files);
}
