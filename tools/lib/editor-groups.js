// The map editor's Tools palette (Units) names each group after the civilization that owns it, the way the lobby does ("Gaul (Greek 2.5.3)"), so the units of one mod
// can be told from another's. Offline and deterministic; idempotent (a port that already has the names comes out the same). Self-test: `node tools/lib/editor-groups.js`.
//
// How the palette gets its groups (read from the engine's code, imperivm-iii-research/export/decomp 004a6390 AddPath + 004a3730 FindOrCreateChild, and from the class files):
//   * a class with an `entity` and `<properties edittree_pos="Units/<Group>/<Unit>"/>` is a leaf of the tree; every `/`-separated part is a node. Nodes are found BY NAME, so two
//     packs that write `Units/Gaul/Archer` share the group "Gaul" and the leaf "Archer": the second class replaces the first (FindOrCreateChild sets the leaf's id again).
//   * each part is translated before it is looked up: key `<part>@editortree/<the parts above it>` (`Gaul@editortree/Units`, `Archer@editortree/Units/Gaul`), the game's own
//     GAME.LOC.XML and the mods' loc/<language>.loc.xml. A key nobody defines shows as it is written, which is why English needs no file.
//   * UNITICONS.INI is NOT the palette: it only fills the icon list of an object's properties dialog (FillUnitIconAndTypeCombos).
// What this does, per port with civs/*.json:
//   1. the group of a class is the civilization its `race` names (own or inherited from a parent of the port): the civilization's name, the one the lobby shows, in each language.
//      A class with no civilization of the port (Others, Animals, the game's Carthage race kept by the mod) gets "<old group> (<suffix of the lobby names>)".
//   2. the class files' edittree_pos get the new group; the leaf is not touched (no unit text changes).
//   3. loc/<language>/editor-groups.loc.xml (Spanish and Italian) carries the group's name and the translation of every leaf under its NEW path, taken from the mod's own loc
//      and, failing that, the game's (the leaf key contains the group, so a renamed group would otherwise show its leaves in English). English needs nothing.
// The saved maps and adventures keep classes by id, never by palette label: this changes only where the editor lists a class.
"use strict";
const fs = require("fs"), path = require("path");
const MH = require("./mod-help.js");
const { lc, find, walk, read, attrsOf, loadClasses, resolveClass, loadLoc, locFiles, esc, unesc } = MH;

const LANGS = ["english", "spanish", "italian"], TR = ["spanish", "italian"];
const GAME_LOC = { spanish: "local-spanish/CURRENTLANG/GAME.LOC.XML", italian: "local-italian/CURRENTLANG/GAME.LOC.XML" };
const OWN = "editor-groups.loc.xml";
// groups the Greek Civilization Mod 4.2 wrote in Italian (its class files say Units/Civili/...): English and Spanish words for them, the Italian is the mod's own
const ITALIAN_GROUPS = { civili: { english: "Civilians", spanish: "Civiles" }, evocazioni: { english: "Summons", spanish: "Invocaciones" }, scenari: { english: "Scenery", spanish: "Escenario" } };

const nameOf = (civ, lang) => typeof civ.name === "string" ? civ.name : (civ.name && (civ.name[lang] || civ.name.english)) || civ.id;
const suffixOf = n => (/\(([^()]*)\)\s*$/.exec(n) || [])[1];

// the lobby's suffix of a pack in a language: the one most of its civilizations' names carry (Greek Mod 1.8 has one Italian name with another)
function suffixes(civs) {
  const out = {};
  for (const l of LANGS) {
    const n = new Map();
    for (const c of civs) { const s = suffixOf(nameOf(c, l)); if (s) n.set(s, (n.get(s) || 0) + 1); }
    out[l] = [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    out[l] = out[l] ? out[l][0] : null;
  }
  if (!out.english) throw new Error("the civilizations' names carry no (suffix): " + civs.map(c => nameOf(c, "english")).join(", "));
  for (const l of LANGS) if (!out[l]) out[l] = out.english;
  return out;
}

// Reads the port, returns what to write (nothing is written here). `game`: originals/game-data (the game's own palette texts).
function plan(port, { game = path.join(__dirname, "..", "..", "originals", "game-data") } = {}) {
  const civDir = find(port, "civs"), classDir = find(port, "DATA/CLASSES");
  const civs = civDir ? walk(civDir, /\.json$/i).map(f => JSON.parse(read(f))) : [];
  if (!civs.length || !classDir) return null;
  const suffix = suffixes(civs), byId = new Map(civs.map(c => [lc(c.id), c])), byEnglish = new Map(civs.map(c => [nameOf(c, "english"), c]));
  const classes = loadClasses([classDir]);
  // the texts of the game and of the mod, per language (the mod's over the game's)
  const texts = {};
  for (const l of TR) {
    texts[l] = new Map(); const g = path.join(game, GAME_LOC[l]);
    if (!fs.existsSync(g)) throw new Error(`editor groups: ${g} is missing (the game's palette texts; copy originals/game-data from the main checkout)`);
    MH.parseLoc(read(g), texts[l]);
    for (const [k, v] of loadLoc(locFiles(port, l))) texts[l].set(k, v);
  }
  const groupName = (civ, l) => nameOf(civ, l);
  const names = { };   // new group (English, as written in the class file) -> { spanish, italian }
  const moves = [];    // { file, id, old group, new group, sub, leaf }
  const files = [];
  // pass 1: every class with a palette place and the group it goes to
  const recs = [], fileText = new Map();
  for (const f of walk(classDir, /\.xml$/i)) {
    const text = fs.readFileSync(f, "latin1"), starts = [...text.matchAll(/<class\s+[^>]*\bid\s*=\s*"([^"]*)"/gi)];
    if (!starts.length || !/edittree_pos/i.test(text)) continue;
    fileText.set(f, text);
    starts.forEach((s, i) => {
      const end = i + 1 < starts.length ? starts[i + 1].index : text.length, block = text.slice(s.index, end);
      const m = /(\bedittree_pos\s*=\s*")Units\/([^"\/]+)\/([^"]+)"/i.exec(block);
      if (!m) return;
      const id = s[1], old = unesc(m[2]), rest = unesc(m[3]), r = resolveClass(classes, id);
      let civ = r && r.props.race ? byId.get(lc(r.props.race)) : null, group;
      if (civ) group = nameOf(civ, "english");
      else {
        // no civilization of this pack: the old group with the pack's suffix, unless that is a civilization's name already (the game's Carthage race a mod unit keeps)
        const it = ITALIAN_GROUPS[lc(old)], en = it ? it.english : old, own = / \([^()]*\)$/.test(old) && old.endsWith(` (${suffix.english})`);
        group = own ? old : `${en} (${suffix.english})`;
        civ = byEnglish.get(group) || null;
        if (civ) group = nameOf(civ, "english");
      }
      if (esc(group) === m[2]) return;   // already named: a second run changes nothing
      if (!names[group]) names[group] = Object.fromEntries(TR.map(l => {
        if (civ) return [l, groupName(civ, l)];
        const it = ITALIAN_GROUPS[lc(old)], w = (it && (l === "italian" ? old : it[l])) || texts[l].get(`${old}@editortree/Units`) || (it ? it.english : old);
        return [l, `${w} (${suffix[l]})`];
      }));
      recs.push({ file: f, at: s.index, end, m, id, old, group, leaf: rest, sub: false });
    });
  }
  // two classes that land on the same group+leaf would meet in one node (the second replaces the first): the one that came from another group than most of its new group's classes
  // keeps its old group as a folder inside the new one (Heroes/Tribune next to Tribune; the 4.2's Britannia/Highlander next to Britain/Highlander)
  const bySpot = new Map(), count = new Map();
  for (const r of recs) {
    const k = lc(`${r.group}/${r.leaf}`); bySpot.set(k, [...(bySpot.get(k) || []), r]);
    const c = count.get(r.group) || new Map(); c.set(lc(r.old), (c.get(lc(r.old)) || 0) + 1); count.set(r.group, c);
  }
  for (const list of bySpot.values()) {
    if (list.length < 2 || new Set(list.map(r => lc(r.old))).size < 2) continue;
    const main = [...count.get(list[0].group)].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    for (const r of list) if (lc(r.old) !== main) r.sub = true;
  }
  // pass 2: write the new places
  for (const [f, text] of fileText) {
    const mine = recs.filter(r => r.file === f).sort((a, b) => a.at - b.at);
    if (!mine.length) continue;
    let out = "", at = 0;
    for (const r of mine) {
      out += text.slice(at, r.at) + text.slice(r.at, r.end).replace(r.m[0], `${r.m[1]}Units/${esc(r.group)}/${r.sub ? r.m[2] + "/" : ""}${r.m[3]}"`); at = r.end;
      moves.push({ file: f, id: r.id, old: r.old, group: r.group, sub: r.sub, leaf: r.leaf });
    }
    files.push({ file: f, text: out + text.slice(at) });
  }
  // texts: group names, and each leaf's translation under its new path
  const oldKeys = new Set();   // every key a moved class was looked up under: the mod's own entries for them leave their files (they would also rename the GAME's units under the old group)
  const entries = { spanish: new Map(), italian: new Map() }, add = (l, key, result) => { const just = key.slice(0, key.indexOf("@")); if (result !== undefined && result !== just) entries[l].set(key, result); };
  for (const l of TR) {
    // what an earlier run wrote stays (a second run sees classes that are already moved)
    const own = find(port, `loc/${l}/${OWN}`); if (own) for (const [k, v] of loadLoc([own])) entries[l].set(k, v);
    for (const [g, tr] of Object.entries(names)) add(l, `${g}@editortree/Units`, tr[l]);
    for (const mv of moves) {
      const leaf = mv.leaf.split("/").pop(), mid = mv.leaf.split("/").slice(0, -1);
      const top = mv.sub ? [mv.group, mv.old] : [mv.group];
      const oldKey = `${leaf}@editortree/Units/${[mv.old, ...mid].join("/")}`, newKey = `${leaf}@editortree/Units/${[...top, ...mid].join("/")}`;
      oldKeys.add(`${mv.old}@editortree/Units`);
      if (mv.sub && texts[l].has(`${mv.old}@editortree/Units`)) add(l, `${mv.old}@editortree/Units/${mv.group}`, texts[l].get(`${mv.old}@editortree/Units`));   // the folder's own name
      // a leaf with parts below the group ("Units/Gaul/Heroes/Darhin") is looked up under each level: only the last level carries the leaf's own text, the middle ones are shared
      oldKeys.add(oldKey);
      if (texts[l].has(oldKey)) add(l, newKey, texts[l].get(oldKey));
      for (let i = 0; i < mid.length; i++) {
        const o = `${mid[i]}@editortree/Units/${[mv.old, ...mid.slice(0, i)].join("/")}`, n = `${mid[i]}@editortree/Units/${[...top, ...mid.slice(0, i)].join("/")}`;
        oldKeys.add(o);
        if (texts[l].has(o)) add(l, n, texts[l].get(o));
      }
    }
  }
  return { civs: civs.length, suffix, moves, files, names, entries, oldKeys };
}

// takes the entries whose key is in `keys` out of a loc file, keeping the file's encoding, BOM and line ends; returns how many went (the file is written only if some did)
function stripEntries(file, keys, write) {
  const buf = fs.readFileSync(file);
  let text, enc = "utf8";
  try { text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(buf); } catch { text = buf.toString("latin1"); enc = "latin1"; }
  let n = 0;
  const out = text.replace(/[ \t]*<translationtableentry\b([^>]*?)\/>[ \t]*(\r?\n)?/gi, (all, attrs) => {
    const a = attrsOf(attrs), key = a.context && a.text !== undefined && !a.text.includes("@") ? `${a.text}@${a.context}` : a.text;
    if (key === undefined || !keys.has(key)) return all;
    n++; return "";
  });
  if (n && write) fs.writeFileSync(file, enc === "utf8" ? out : Buffer.from(out, "latin1"));
  return n;
}

const entryXml = (key, result) => `<translationtableentry text="${esc(key)}" justtext="${esc(key.slice(0, key.indexOf("@")))}" context="" result="${esc(result)}" comment="editor palette"/>`;

function ship(port, opts = {}) {
  const p = plan(port, opts);
  if (!p) return null;
  const write = opts.write !== false;
  if (write) for (const f of p.files) fs.writeFileSync(f.file, Buffer.from(f.text, "latin1"));   // latin1 both ways: the bytes of the file stay as they are
  const counts = {}; let stripped = 0;
  for (const l of [...LANGS]) for (const f of locFiles(port, l)) if (path.basename(f).toLowerCase() !== OWN) stripped += stripEntries(f, p.oldKeys, write);
  for (const l of TR) {
    const rows = [...p.entries[l]].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
    counts[l] = rows.length;
    if (!write) continue;
    const dir = path.join(find(port, "loc") || path.join(port, "loc"), l), file = path.join(dir, OWN);
    if (!rows.length) { fs.rmSync(file, { force: true }); continue; }
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, "\uFEFF<translationtable>\r\n" + rows.map(([k, v]) => entryXml(k, v)).join("\r\n") + "\r\n</translationtable>\r\n");
  }
  return { classes: p.moves.length, files: p.files.length, groups: Object.keys(p.names).length, texts: counts, stripped, suffix: p.suffix, plan: p };
}

function shipLogged(port, opts = {}) {
  const r = ship(port, opts);
  if (r) console.log(`editor palette groups named like the lobby: ${r.classes} classes in ${r.files} files moved (${r.groups} groups), texts es ${r.texts.spanish} / it ${r.texts.italian}, ${r.stripped} old entries out of the mod's loc`);
  return r;
}

module.exports = { shipLogged, ship, plan, suffixes, ITALIAN_GROUPS };

if (require.main === module) {
  const assert = require("assert"), os = require("os");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "editor-groups-")), w = (rel, s) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
  w("game/local-spanish/CURRENTLANG/GAME.LOC.XML", `<translationtable><translationtableentry text="Gaul@editortree/Units" justtext="Gaul" context="" result="Galo"/><translationtableentry text="Archer@editortree/Units/Gaul" justtext="Archer" context="" result="Arquero"/><translationtableentry text="Heroes@editortree/Units" justtext="Heroes" context="" result="Héroes"/></translationtable>`);
  w("game/local-italian/CURRENTLANG/GAME.LOC.XML", `<translationtable><translationtableentry text="Archer@editortree/Units/Gaul" justtext="Archer" context="" result="Arciere"/></translationtable>`);
  const civ = (id, en, es, it) => JSON.stringify({ id, name: { english: en, spanish: es, italian: it } });
  w("p/civs/xgaul.json", civ("xgaul", "Gaul (Tiny 1)", "Galos (Tiny 1)", "Galli (Tiny 1)"));
  w("p/civs/xrome.json", civ("xrome", "Rep. Rome (Tiny 1)", "Roma rep. (Tiny 1)", "Roma rep. (Tiny 1)"));
  const cls = (id, parent, race, pos, ent = "Units/A/A.ent.xml") => `<class id="${id}" cpp_class="CVXUnit" parent="${parent}" entity="${ent}">\r\n\t<properties edittree_pos="${pos}"/>${race ? `\r\n\t<properties race="${race}"/>` : ""}\r\n</class>\r\n`;
  w("p/DATA/CLASSES/XGAARCHER.SC.XML", cls("XgaArcher", "Ranged", "xgaul", "Units/Gaul/Archer"));
  w("p/DATA/CLASSES/XGAKID.SC.XML", cls("XgaKid", "XgaArcher", "", "Units/Gaul/Kid"));                       // race inherited from a parent of the port
  w("p/DATA/CLASSES/XROHERO.SC.XML", cls("XroHero", "Hero", "xrome", "Units/Heroes/Tribune (Roman)"));
  w("p/DATA/CLASSES/XOTHER.SC.XML", cls("XOther", "Peaceful", "", "Units/Others/Crate"));
  w("p/DATA/CLASSES/XCIV.SC.XML", cls("XCiv", "Peaceful", "", "Units/Civili/Neutrali/Pescatore"));
  w("p/loc/spanish.loc.xml", "\uFEFF<translationtable>\r\n<translationtableentry text=\"Archer@editortree/Units/Gaul\" result=\"Arquero egipcio\"/>\r\n<translationtableentry text=\"Other\" result=\"Otro\"/>\r\n</translationtable>\r\n");
  w("p/DATA/CLASSES/XNOPOS.SC.XML", `<class id="XNoPos" cpp_class="CVXUnit" parent="Peaceful"/>\r\n`);
  const before = fs.readFileSync(path.join(tmp, "p/DATA/CLASSES/XOTHER.SC.XML"), "latin1");
  const g = path.join(tmp, "game"), p = path.join(tmp, "p");
  const r = ship(p, { game: g });
  const rd = f => fs.readFileSync(path.join(p, f), "latin1");
  assert(rd("DATA/CLASSES/XGAARCHER.SC.XML").includes('edittree_pos="Units/Gaul (Tiny 1)/Archer"'), "the civilization's name is the group");
  assert(rd("DATA/CLASSES/XGAKID.SC.XML").includes('"Units/Gaul (Tiny 1)/Kid"'), "race inherited from the pack's own parent");
  assert(rd("DATA/CLASSES/XROHERO.SC.XML").includes('"Units/Rep. Rome (Tiny 1)/Tribune (Roman)"'), "a hero goes to its civilization");
  assert(rd("DATA/CLASSES/XOTHER.SC.XML").includes('"Units/Others (Tiny 1)/Crate"'), "no civilization: old group + suffix");
  assert(rd("DATA/CLASSES/XCIV.SC.XML").includes('"Units/Civilians (Tiny 1)/Neutrali/Pescatore"'), "an Italian group gets an English name");
  assert(rd("DATA/CLASSES/XOTHER.SC.XML") !== before && rd("DATA/CLASSES/XOTHER.SC.XML").includes("\r\n\t<properties") && rd("DATA/CLASSES/XNOPOS.SC.XML").includes("XNoPos"), "only the edittree_pos changes, line ends stay");
  const es = rd("loc/spanish/" + OWN), it = rd("loc/italian/" + OWN);
  assert(es.includes('text="Gaul (Tiny 1)@editortree/Units"') && es.includes('result="Galos (Tiny 1)"'), "group name in Spanish");
  assert(es.includes('text="Archer@editortree/Units/Gaul (Tiny 1)"'), "the leaf has its text under the new group");
  assert(!es.includes('text="Kid@') && it.includes('result="Arciere"') && it.includes('result="Civili (Tiny 1)"') && es.includes('result="Civiles (Tiny 1)"'), "no text invented for a leaf nobody translated; Italian group words");
  assert(es.includes('result="Otras') === false && es.includes('text="Others (Tiny 1)@editortree/Units"') === false, "a group with no translation anywhere is the English text: no entry");
  const own = fs.readFileSync(path.join(p, "loc/spanish.loc.xml"), "utf8");
  assert(own.startsWith("\uFEFF<translationtable>\r\n") && !own.includes("editortree") && own.includes("Otro"), "the mod's entry under the old key leaves; BOM and line ends of its file stay");
  assert(es.includes('result="Arquero egipcio"'), "...and its text goes to the new key");
  // a second run changes nothing
  const snap = JSON.stringify(walk(tmp, /./).map(f => [f, fs.readFileSync(f, "latin1")]));
  const r2 = ship(p, { game: g });
  assert.strictEqual(JSON.stringify(walk(tmp, /./).map(f => [f, fs.readFileSync(f, "latin1")])), snap, "idempotent");
  assert(r.classes === 5 && r2.classes === 0, "counts");
  assert.throws(() => ship(p, { game: path.join(tmp, "nowhere") }), /is missing/, "stops without the game's texts");
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("editor-groups self-test ok");
}
