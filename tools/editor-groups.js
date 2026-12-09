// Names the groups of the map editor's Tools palette (Units) after each civilization, as the lobby does, in a finished port. See tools/lib/editor-groups.js.
//   node tools/editor-groups.js <port folder> [--dry]       rewrites the class files' edittree_pos and writes loc/<language>/editor-groups.loc.xml (idempotent)
// The build tool of every port with civilizations already does this at its end; this is for a port that was built before, or to look at what it would do (--dry writes nothing).
const path = require("path"), EG = require("./lib/editor-groups.js");
const a = process.argv.slice(2), dry = a.includes("--dry"), dirs = a.filter(x => !x.startsWith("--"));
if (!dirs.length) { console.error("usage: node tools/editor-groups.js <port folder> [--dry]"); process.exit(1); }
for (const d of dirs) {
  const r = EG.ship(path.resolve(d), { write: !dry });
  console.log(r ? `${d}: ${r.classes} classes in ${r.files} files, ${r.groups} groups, texts es ${r.texts.spanish} / it ${r.texts.italian}, ${r.stripped} old entries out of the mod's loc${dry ? " (dry run)" : ""}` : `${d}: no civs/ or DATA/CLASSES: nothing to do`);
}
