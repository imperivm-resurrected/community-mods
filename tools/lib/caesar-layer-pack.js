// The random-map town pack the Caesar layer carries (rulesets/caesar-mod/Packs/RandomMapSettlements.bfhp, the mod's own file), made safe to mount:
//   1. the mod's "Imperial Roman Town/Village N" are its Greek towns (HTownhall, HVillage...): they replace the game's Imperial Roman templates for everybody and name classes that
//      do not exist in this port (the Greek ones are Kgr*): a random map that places a class nobody has fails to generate, silently. The Greek towns are the root's patch
//      (patches/randommapsettlements, "Greek Caesar Town N"), so the layer keeps the GAME's Imperial Roman templates and nothing is added twice (a `<add>` of a patch appends
//      without looking for a node of the same name: sdk/patches.md, src/mods/patchxml.cpp)
//   2. every other class the pack places is renamed as the build renamed it (Greek ids; `Poseidon` -> `Poseidon_cae`: tagCollisions) and the pack must name none that nobody has
// Each file keeps the pages it had (shorter text is padded with blanks), as tools/hpfs.js writes in place. Returns { restored, renamed, missing }.
const fs = require("fs"), path = require("path");
const hpfs = require("../hpfs.js"), lzis = require("./lzis.js");
module.exports = function layerPack({ pack, gamePack, ren = x => x, classIds, tag, restore = true }) {
  const dec = f => { let b = fs.readFileSync(f); if (lzis.isLzis(b)) b = lzis.decode(b); return b; };
  const hdEntries = hpfs(dec(gamePack)), hd = hdEntries.find(e => /maps\/1\/map\.obj\.xml$/i.test(e.path)).read().toString("latin1");
  // classes the game's own packs already name without having (HD's randommap.BFHP places "Townhall"): not a defect of the layer
  const hdNames = new Set(); for (const e of hdEntries.filter(x => /\.xml$/i.test(x.path))) for (const m of e.read().toString("latin1").matchAll(/\bclass="([^"]+)"/g)) hdNames.add(m[1].toLowerCase());
  const block = (s, name) => { const i = s.indexOf(`name="${name}"`); if (i < 0) return null; const a = s.lastIndexOf("<settlement", i), b = s.indexOf("</settlement>", i) + 13; return [a, b]; };
  let b0 = fs.readFileSync(pack); if (lzis.isLzis(b0)) b0 = lzis.decode(b0);
  const buf = hpfs.pad(b0), entries = hpfs(buf), e = entries.find(x => /maps\/1\/map\.obj\.xml$/i.test(x.path)) || entries.find(x => /\.xml$/i.test(x.path));
  let t = e.read().toString("latin1"), restored = 0;
  for (const m of restore ? [...t.matchAll(/<settlement\b[^>]*name="(Imperial Roman (?:Town|Village) \d+)"/g)] : []) {
    const mine = block(t, m[1]), game = block(hd, m[1]); if (!mine) continue;
    if (!game) throw new Error(`the game's pack has no ${m[1]}`);
    t = t.slice(0, mine[0]) + hd.slice(game[0], game[1]) + t.slice(mine[1]); restored++;
  }
  let renamed = 0; const missing = new Set();
  t = ren(t).replace(/(\bclass=")([^"]+)(")/g, (all, a, c, b) => {
    if (!c || /^Area::/.test(c) || classIds.has(c.toLowerCase()) || hdNames.has(c.toLowerCase()) && !classIds.has(`${c}_${tag}`.toLowerCase())) return all;
    if (classIds.has(`${c}_${tag}`.toLowerCase())) { renamed++; return a + `${c}_${tag}` + b; }
    missing.add(c); return all;
  });
  if (missing.size) return { restored, renamed, missing: [...missing] };
  const old = e.read().length;
  const tries = [t, t.replace(/[ \t]+(\r?\n)/g, "$1"), t.replace(/[ \t]+(\r?\n)/g, "$1").replace(/\r\n/g, "\n"), t.replace(/[ \t]+(\r?\n)/g, "$1").replace(/\r\n/g, "\n").replace(/\n[ \t]+/g, "\n")];
  let done = false, last;
  for (const s of tries) { try { e.write(Buffer.from(s.length < old ? s + " ".repeat(old - s.length) : s, "latin1")); done = true; break; } catch (err) { last = err; } }
  if (!done) throw new Error("RandomMapSettlements.bfhp of the layer: " + last.message);
  fs.rmSync(pack); fs.writeFileSync(pack, buf);
  return { restored, renamed, missing: [] };
};
