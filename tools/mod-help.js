// Writes Local/<language>/help.xml (units, buildings, items of the mod's civilizations, from its own data) for a finished port. See tools/lib/mod-help.js.
//   node tools/mod-help.js <port folder> [--out <folder>] [--lang english,spanish] [--heroes] [--json]
//   node tools/mod-help.js --table <port folder> ...     a markdown table of what each port's data gives (writes nothing): raw/mod-help-table.md
// --out: where Local/ goes (default: the port itself); the port is only read. Without --out the port's own Local/<language>/help.xml is written.
const path = require("path"), MH = require("./lib/mod-help.js");
const a = process.argv.slice(2), take = n => { const i = a.indexOf(n); return i < 0 ? null : a.splice(i, 2)[1]; }, flag = n => { const i = a.indexOf(n); if (i < 0) return false; a.splice(i, 1); return true; };
const table = flag("--table"), out = take("--out"), langs = take("--lang"), heroes = flag("--heroes"), json = flag("--json");
if (!a[0]) { console.error("usage: node tools/mod-help.js <port folder> [--out <folder>] [--lang english,spanish] [--heroes] [--json]\n       node tools/mod-help.js --table <port folder> ..."); process.exit(1); }
if (table) {
  const game = path.join(__dirname, "..", "originals", "game-data");
  console.log("| port | civs | unit pages | building pages | item pages | hero classes (no page) | icon coverage | own texts es / it | names in es / it | descriptions in es / it | topics | KB en / es / it |\n|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const p of a) {
    const port = path.resolve(p), m = MH.model({ port, game }), r = MH.ship(port, { game, write: false });
    const own = l => MH.loadLoc(MH.locFiles(port, l)).size, en = r.languages.english, es = r.languages.spanish, it = r.languages.italian, pc = (n, d) => d ? `${Math.round(100 * n / d)}%` : "-";
    const h = m.civs.reduce((n, c) => n + c.heroes.length, 0), listed = new Set(m.civs.flatMap(c => [...c.units, ...c.buildings].map(e => e.key))).size;
    console.log(`| ${m.id} | ${m.civs.length} | ${en.units} | ${en.buildings} | ${en.items} | ${h} | ${pc(listed, listed + m.stats.noIcon)} | ${own("spanish")} / ${own("italian")} | ${pc(es.named, es.named + es.nameInEnglish)} / ${pc(it.named, it.named + it.nameInEnglish)} | ${pc(es.described, es.described + es.noDescription)} / ${pc(it.described, it.described + it.noDescription)} | ${en.topics} | ${(en.bytes / 1024).toFixed(0)} / ${(es.bytes / 1024).toFixed(0)} / ${(it.bytes / 1024).toFixed(0)} |`);
  }
  process.exit(0);
}
const port = path.resolve(a[0]);
const r = MH.ship(port, { out: out ? path.resolve(out) : port, languages: langs ? langs.split(",") : MH.LANGS, heroes });
if (json) { for (const l of Object.values(r.languages)) delete l.text; console.log(JSON.stringify(r)); process.exit(0); }
console.log(`${r.id}: ${r.civs.length} civilizations, ${r.items} items, ${r.noIcon} classes without a usable icon`);
for (const [l, v] of Object.entries(r.languages)) console.log(`  ${l}: ${v.units} units, ${v.heroes} heroes listed, ${v.buildings} buildings, ${v.items} items; ${v.topics} topics, ${v.pictures} pictures, ${(v.bytes / 1024).toFixed(0)} KB; names ${v.named}/${v.named + v.nameInEnglish} native; descriptions ${v.described}/${v.described + v.noDescription}`);
