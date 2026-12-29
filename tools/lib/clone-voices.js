// The voices of a mod's units, as the clones' own. The mod replaced the game's voice files of its units (CurrentLang/Voices/<unit>/1..5.wav) at the game's own paths: with the mod
// active the game's civilizations would sound like the mod's. Each folder a clone's sound entity plays becomes a folder of its own (<unit>_<tag>) with an entity of its own
// (Voice<unit>_<tag>.xml: the game's entity with the files the mod has pointing to the new folder; a file the mod does not have stays the game's), and the clones' classes name
// that entity. This is the step of tools/mediterranevm-alpha.js (3c), taken out so that any port can use it.
// The voices of units no clone plays are not carried: nothing names them (listed in the result, for the audit).
//   cloneVoices({ OUT, SRC, HDSE, CLASSES, tag, keep })  -> { made, folders, files, byList, unused: [folder] }
//      SRC      the mod's voices folder as the game reads it (CurrentLang/Voices), a folder of ANY place: it is only read
//      HDSE     the game's DATA/SOUND ENTITIES        CLASSES   the port's DATA/CLASSES (the clones' classes name the entity; rewritten in place)
//      keep     a regexp of folder names that stay at the game's path as the mod's (a neutral class of the mod plays them)
//   The new folders go to OUT/CurrentLang/Voices/<unit>_<tag>/, the entities to OUT/DATA/SOUND ENTITIES/.
const fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(f, "latin1"), wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.rmSync(f, { force: true }); fs.writeFileSync(f, s, "latin1"); };
const ci = (d, n) => fs.readdirSync(d).find(f => f.toLowerCase() === n.toLowerCase());
const walk = (d, base = d, out = []) => { if (!fs.existsSync(d)) return out; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, base, out); else out.push(path.relative(base, p).replace(/\\/g, "/")); } return out; };
const classOf = s => (s.match(/<class\b[^>]*?\bid\s*=\s*"([^"]+)"/) || [])[1];

function cloneVoices({ OUT, SRC, HDSE, CLASSES, tag, keep }) {
  const VDST = path.join(OUT, "CurrentLang", "Voices"), res = { made: 0, folders: 0, files: 0, byList: 0, unused: [] };
  if (!SRC || !fs.existsSync(SRC)) return res;
  const mine = new Set();
  for (const f of fs.readdirSync(path.join(OUT, "civs"))) for (const n of Object.values(JSON.parse(fs.readFileSync(path.join(OUT, "civs", f), "utf8")).alias.classes || {})) mine.add(n.toLowerCase());
  const clones = walk(CLASSES).filter(f => /\.sc\.xml$/i.test(f) && mine.has((classOf(rd(path.join(CLASSES, f))) || "").toLowerCase()));
  const refRe = /data\/sound entities\/(Voice\w+\.xml)/gi, used = new Set();
  for (const f of clones) for (const m of rd(path.join(CLASSES, f)).matchAll(refRe)) used.add(m[1]);
  const folders = new Map(fs.readdirSync(SRC, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => [e.name.toLowerCase(), e.name]));
  const consumed = new Set();
  for (const entName of [...used].sort()) {
    const gameEnt = HDSE && ci(HDSE, entName); if (!gameEnt) continue;
    const ownDir = path.join(OUT, "DATA", "SOUND ENTITIES"); if (fs.existsSync(ownDir) && ci(ownDir, entName)) continue;   // the mod ships its own version of this entity at the game's path: the build renames it (tagCollisions) and the classes follow
    let touched = false, text = rd(path.join(HDSE, gameEnt));
    text = text.replace(/file\s*=\s*"CurrentLang\/voices\/([^"\/]+)\/([^"]+)"/gi, (m, d, f) => {
      const dir = folders.get(d.toLowerCase()); if (!dir) return m;
      const src = fs.readdirSync(path.join(SRC, dir)).find(x => x.toLowerCase() === f.toLowerCase()); if (!src) return m;   // the game's file stays the game's
      const out = path.join(VDST, `${dir}_${tag}`); fs.mkdirSync(out, { recursive: true });
      fs.copyFileSync(path.join(SRC, dir, src), path.join(out, src)); res.files++; consumed.add(dir); touched = true; return `file="CurrentLang/voices/${dir}_${tag}/${f}"`;
    });
    // HD's entity names files the mod does not have (the mod's are 1.wav...5.wav, which 1.40's entity named): the unit plays the mod's files, as it did in the mod
    if (!touched) {
      const d0 = (text.match(/file\s*=\s*"CurrentLang\/voices\/([^"\/]+)\//i) || [])[1], dir = d0 && folders.get(d0.toLowerCase());
      const wavs = dir ? fs.readdirSync(path.join(SRC, dir)).filter(x => /\.wav$/i.test(x)).sort() : [];
      if (!wavs.length) continue;
      const out = path.join(VDST, `${dir}_${tag}`); fs.mkdirSync(out, { recursive: true });
      for (const w of wavs) { fs.copyFileSync(path.join(SRC, dir, w), path.join(out, w)); res.files++; }
      text = `${text.match(/<entity\b[^>]*>/)[0]}\n   <files>\n${wavs.map(w => `      <sound file="CurrentLang/voices/${dir}_${tag}/${w}" frequency="20"/>`).join("\n")}\n   </files>\n</entity>\n`;
      consumed.add(dir); res.byList++;
    }
    const newEnt = entName.replace(/\.xml$/i, `_${tag}.xml`);
    wr(path.join(OUT, "DATA", "SOUND ENTITIES", newEnt.replace(/\.xml$/i, ".XML")), text); res.made++;
    for (const f of clones) { const p = path.join(CLASSES, f), s = rd(p), t = s.split(`data/sound entities/${entName}`).join(`data/sound entities/${newEnt}`); if (t !== s) wr(p, t); }
  }
  res.folders = consumed.size;
  for (const dir of folders.values()) if (!consumed.has(dir) && !(keep && keep.test(dir))) res.unused.push(dir);
  return res;
}

module.exports = { cloneVoices };
