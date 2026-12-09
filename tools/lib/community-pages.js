// The lobby information pages of Community Mod 12: UI/MENU/B1F..B10F.BMP (5790x1572, three frames of 1930), one set per language in the rar's Local/<language>.pak. They are NOT carried
// (573 MB): their text is transcribed into the Help screen's articles and only the icons are cut from them (tools/lib/community-help.js). This unpacks one language's ten pictures,
// unchanged, into a scratch folder so that they can be cut; the caller deletes the folders.
//   extract({ SRC, SDK, SCRATCH, langs })  -> { <language>: folder with B1F.BMP .. B10F.BMP }
const fs = require("fs"), path = require("path");
const { extractPak, walk } = require("./community-pak.js");
const rel = (root, p) => path.relative(root, p).replace(/\\/g, "/");
function extract({ SRC, SDK, SCRATCH, langs }) {
  const loc = fs.readdirSync(SRC).find(d => d.toLowerCase() === "local"), dirs = {};
  if (!loc) { console.error("no Local/ in the mod"); process.exit(1); }
  for (const lang of langs) {
    const pak = fs.readdirSync(path.join(SRC, loc)).find(f => f.toLowerCase() === `${lang}.pak`); if (!pak) { console.error(`no Local/${lang}.pak`); process.exit(1); }
    const out = extractPak({ pakFile: path.join(SRC, loc, pak), SDK, SCRATCH, out: path.join(SCRATCH, "cm-pages-" + lang), filter: "MENU\\B", pak: `${lang}.pak` });
    const files = walk(out).filter(f => /^UI\/MENU\/B(10|[1-9])F\.BMP$/i.test(rel(out, f))).sort();
    if (files.length !== 10) { console.error(`Local/${lang}.pak: ${files.length} pages of the lobby, 10 expected`); process.exit(1); }
    const dir = path.join(SCRATCH, "cm-pages-flat-" + lang); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (const f of files) fs.renameSync(f, path.join(dir, path.basename(f).toUpperCase()));
    fs.rmSync(out, { recursive: true, force: true });
    dirs[lang] = dir;
  }
  return dirs;
}
module.exports = { extract };
