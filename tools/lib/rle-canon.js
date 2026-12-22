// A standalone .rle that port-140.js made from a mod's rle.mmp can carry row tables the SDK's own encoder would not write (UNITS/ISCOUT/{DIE,IDLE,WALK}.RLE of the Greek Mod 2.x:
// 641,395 bytes where the canonical file has 217,912; same pixels). This re-encodes such a file with the SDK's tools/lib/rle.js (parse -> reencode -> write) when, and only when, the
// pixels of every frame are identical after the round trip (the check of `read-rle.js --verify`). Returns { checked, fixed: [{ file, before, after }], kept: [files whose pixels
// would change: left as they are] }.
const fs = require("fs"), path = require("path");
module.exports = function rleCanon({ dir, SDK, only = null }) {
  const rle = require(path.join(SDK, "tools", "lib", "rle.js"));
  const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  const res = { checked: 0, fixed: [], kept: [] };
  for (const f of walk(dir).filter(f => /\.rle$/i.test(f) && (!only || only.test(f)))) {
    const buf = fs.readFileSync(f); let sheet;
    try { sheet = rle.parse(buf); } catch { continue; }
    if (sheet.cells.some(c => !c.empty && !c.data)) continue;       // a header of rle.mmp: not a standalone file
    res.checked++;
    const again = rle.write(rle.reencode(sheet));
    if (again.equals(buf) && sheet.trailing === 0) continue;
    const back = rle.parse(again); let same = back.cells.length === sheet.cells.length;
    sheet.cells.forEach((c, i) => { const d = back.cells[i]; if (c.empty !== d.empty) same = false; else if (!c.empty && !Buffer.from(rle.decodeFrame(c).buffer).equals(Buffer.from(rle.decodeFrame(d).buffer))) same = false; });
    if (!same) { res.kept.push(f); continue; }
    fs.writeFileSync(f, again); res.fixed.push({ file: f, before: buf.length, after: again.length });
  }
  return res;
};
