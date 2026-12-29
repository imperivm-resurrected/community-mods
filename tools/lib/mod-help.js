// Help pages generated from a port's own DATA: Local/<language>/help.xml in the shape of AsvrMod VII's and the game's help (groups of civilizations -> units, buildings, items,
// a page per class, "See also" links). Offline and deterministic: the same port gives the same bytes. Self-test: `node tools/lib/mod-help.js`.
//
// What is read, and what is trusted (docs/PORTING.md, "Help pages"):
//   classes  DATA/CLASSES/**.xml of the port over the game's (originals/game-data), by id, with `parent` inheritance: maxhealth, damage, armor_slash, armor_pierce, speed,
//            range, damage_type, icon, display_name. These are the numbers the engine's own card shows in a match (src/game/helpdialog.cpp reads the same fields of the loaded class).
//   commands DATA/COMMANDS/**.xml: traincommand="yes" (sclass, <src obj>, costgold, costfood, execdelay) -> where a unit is trained and what it costs; every other command of a
//            building is an "order" line (rollover name, cost, time).
//   texts    loc/<language>*.loc.xml, Local/<language>/*.LOC.XML of the port (and the game's own table for a class the game defines): a name is "text@<class id> class name".
//            A language the mod has no name for gets the English display_name (counted in the report). A description is never borrowed from another language.
// Everything that comes out is escaped: texts of a mod are data, not markup.
"use strict";
const fs = require("fs"), path = require("path");

const lc = s => String(s).toLowerCase();
const unesc = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(+d)).replace(/&amp;/g, "&");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");   // control characters are not XML
const decode = buf => { try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^\uFEFF/, ""); } catch { return buf.toString("latin1"); } };
const read = f => decode(fs.readFileSync(f));
const noComments = s => s.replace(/<!--[\s\S]*?-->/g, "");
const attrsOf = s => { const o = {}; for (const m of s.matchAll(/([A-Za-z_][\w:.-]*)\s*=\s*"([^"]*)"/g)) o[lc(m[1])] = unesc(m[2]); return o; };

// every file under dir (case-insensitive extension), sorted: the order decides who wins, so it must not depend on the file system
function walk(dir, ext, out = [], skip = null) {
  if (!dir || !fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!(skip && skip.test(e.name))) walk(p, ext, out, skip); } else if (ext.test(e.name)) out.push(p);
  }
  return out;
}
// a path with any letter case, as the game opens files
function find(base, rel) {
  let p = base;
  for (const part of rel.split("/").filter(Boolean)) {
    if (!fs.existsSync(p)) return null;
    const n = fs.readdirSync(p).find(x => lc(x) === lc(part));
    if (!n) return null;
    p = path.join(p, n);
  }
  return fs.existsSync(p) ? p : null;
}

// ---- classes ---------------------------------------------------------------------------------------------------------------------------------------------------------------
// <class id= parent= cpp_class= entity=> with <properties .../> children; the later properties win, then the class over its parent.
function parseClasses(text, file, into) {
  const t = noComments(text), re = /<class\b([^>]*?)(\/?)>/gi; let m;
  while ((m = re.exec(t))) {
    const a = attrsOf(m[1]);
    if (!a.id) continue;
    let body = "";
    if (!m[2]) { const end = t.indexOf("</class>", re.lastIndex); body = t.slice(re.lastIndex, end < 0 ? t.length : end); }
    const props = {};
    for (const p of body.matchAll(/<properties\b([^>]*?)\/?>/gi)) Object.assign(props, attrsOf(p[1]));
    into.set(lc(a.id), { id: a.id, parent: a.parent || "", cpp: a.cpp_class || "", entity: a.entity || "", props, file });
  }
}
function loadClasses(dirs) {
  const map = new Map();
  for (const d of dirs) for (const f of walk(d, /\.xml$/i, [], /^winter$/i)) parseClasses(read(f), f, map);   // WINTER/ holds the winter copies of the same ids
  return map;
}
function resolveClass(classes, id) {
  const chain = []; let c = classes.get(lc(id)); const seen = new Set();
  while (c && !seen.has(lc(c.id))) { seen.add(lc(c.id)); chain.unshift(c); c = c.parent ? classes.get(lc(c.parent)) : null; }
  if (!chain.length) return null;
  const props = {}; let cpp = "", entity = "";
  for (const k of chain) { Object.assign(props, k.props); if (k.cpp) cpp = k.cpp; if (k.entity) entity = k.entity; }
  return { id: chain[chain.length - 1].id, cpp, entity, props, chain: chain.map(k => k.id) };
}

// ---- commands --------------------------------------------------------------------------------------------------------------------------------------------------------------
function parseCommands(text, file, into) {
  const t = noComments(text), re = /<cmd\b([^>]*?)(\/?)>/gi; let m;
  while ((m = re.exec(t))) {
    const a = attrsOf(m[1]);
    if (!a.name) continue;
    let body = "";
    if (!m[2]) { const end = t.indexOf("</cmd>", re.lastIndex); body = t.slice(re.lastIndex, end < 0 ? t.length : end); }
    a.src = [...body.matchAll(/<src\b([^>]*?)\/?>/gi)].map(s => attrsOf(s[1]).obj).filter(Boolean);
    a.file = file;
    into.set(lc(a.name), a);
  }
}
function loadCommands(dirs) {
  const map = new Map();
  for (const d of dirs) for (const f of walk(d, /\.xml$/i)) parseCommands(read(f), f, map);
  return map;
}

// ---- texts -----------------------------------------------------------------------------------------------------------------------------------------------------------------
// <translationtableentry text="Hoplite@KHoplite class name" result="Hoplita"/>: key = text (with its @context); a text without @ also matches every context.
function parseLoc(text, into) {
  for (const m of noComments(text).matchAll(/<translationtableentry\b([^>]*?)\/?>/gi)) {
    const a = attrsOf(m[1]);
    if (a.text === undefined || a.result === undefined) continue;
    const key = a.context !== undefined && a.context !== "" && !a.text.includes("@") ? `${a.text}@${a.context}` : a.text;
    into.set(key, a.result);
  }
}
function loadLoc(files) {
  const map = new Map();
  for (const f of files) parseLoc(read(f), map);
  return map;
}
// the loc files of a port for one language (loc/<language>.loc.xml, loc/<language>/*.loc.xml, Local/<language>/*.LOC.XML)
function locFiles(port, language) {
  const out = [];
  const loc = find(port, "loc");
  if (loc) { const f = find(loc, `${language}.loc.xml`); if (f) out.push(f); const d = find(loc, language); if (d && fs.statSync(d).isDirectory()) out.push(...walk(d, /\.loc\.xml$/i)); }
  const l = find(port, `Local/${language}`);
  if (l) out.push(...walk(l, /\.loc\.xml$/i).filter(f => !/\/voices?\//i.test(f)));
  return out;
}

// ---- what the generator knows how to say, per language ---------------------------------------------------------------------------------------------------------------------
// The words of the numbers are the engine's own for its unit card (src/i18n/tr_data.cpp: Health, Damage, Slash armour, Pierce armour, Speed, Sight, Range, Cost, Training time,
// Recruited at), so a page and the card the engine draws on it in a match say the same thing; the rest is plain, short and neutral in gender.
const LANGS = ["english", "spanish", "italian"];
const T = {
  english: { units: "Units", heroes: "Heroes", buildings: "Buildings", items: "Items", orders: "Orders", seeAlso: "See also", health: "Health", attack: "Attack", slash: "Slash armour", pierce: "Pierce armour", speed: "Speed", sight: "Sight", range: "Range", cost: "Cost", gold: n => `${n} gold`, food: n => `${n} food`, time: "Training time", secs: n => `${n} s`, trainedAt: "Recruited at", train: "Recruit", time2: "Time", cost2: "Cost", research: "Research" },
  spanish: { units: "Unidades", heroes: "Héroes", buildings: "Edificios", items: "Objetos", orders: "Órdenes", seeAlso: "Ver también", health: "Salud", attack: "Ataque", slash: "Defensa contra cortes", pierce: "Defensa contra perforación", speed: "Velocidad", sight: "Visión", range: "Alcance", cost: "Coste", gold: n => `${n} oro`, food: n => `${n} víveres`, time: "Tiempo de reclutamiento", secs: n => `${n} s`, trainedAt: "Se recluta en", train: "Reclutar", time2: "Tiempo", cost2: "Coste", research: "Investigar" },
  italian: { units: "Unità", heroes: "Eroi", buildings: "Edifici", items: "Oggetti", orders: "Ordini", seeAlso: "Vedi anche", health: "Salute", attack: "Attacco", slash: "Difesa dai colpi da taglio", pierce: "Difesa dai colpi perforanti", speed: "Velocità", sight: "Visuale", range: "Gittata", cost: "Costo", gold: n => `${n} oro`, food: n => `${n} cibo`, time: "Tempo di addestramento", secs: n => `${n} s`, trainedAt: "Si addestra in", train: "Addestra", time2: "Tempo", cost2: "Costo", research: "Ricerca" },
};
// the game's own little pictures for the numbers (UI/HELP/*ICO.BMP, 18x18: drawn as they are)
const ICON = { health: "UI/help/health ico.bmp", attack: "UI/help/sattack ico.bmp", rangedAttack: "UI/help/pattack ico.bmp", defense: "UI/help/defense ico.bmp", speed: "UI/help/speed ico.bmp", gold: "UI/help/gold ico.bmp", train: "UI/help/train ico.bmp", sight: "UI/help/sight ico.bmp" };

const UNIT_CPP = /^CVX(Unit|Hero|Druid|Catapult|FlyingUnit|Wagon)$/, BUILDING_CPP = /^CVX(Building|Barrack|TownHall|Tavern|Outpost|Shipyard)$/;   // CVXGate, CVXDecor, CVXShip... are not listed
const clean = s => String(s).replace(/\s+/g, " ").trim();
const seconds = ms => { const s = ms / 1000; return Number.isInteger(s) ? String(s) : String(Math.round(s * 10) / 10); };
// a path of the class files (gameres/icons/X.bmp is UI/icons/X.bmp: what the game does with the "gameres" root, seen in the game's UI/ICONS/RHASTATUS.BMP and the Asvr/ports' pages)
const uiPath = p => p ? p.replace(/\\/g, "/").replace(/^\/+/, "").replace(/^gameres\//i, "UI/") : "";

// a picture the engine can read, as the package or the game has it (BMP 8/16/24/32 bit, uncompressed; community-help.js `check` has the same rules for the finished file)
// A name that ends in "ico.bmp" is drawn in 20x20 by the engine (helpui_view.cpp SmallImage): the 65x76 icon of an item called KIT_MAGICO.bmp would be a postage stamp, so it is not used.
function bmpUsable(file) {
  let fd; try {
    fd = fs.openSync(file, "r"); const b = Buffer.alloc(34); if (fs.readSync(fd, b, 0, 34, 0) < 34 || b.toString("latin1", 0, 2) !== "BM") return false;
    const w = b.readInt32LE(18), h = Math.abs(b.readInt32LE(22)), bpp = b.readUInt16LE(28), comp = b.readUInt32LE(30);
    if (/ico\.bmp$/i.test(file) && (w > 20 || h > 20)) return false;
    return [8, 16, 24, 32].includes(bpp) && w > 0 && w <= 8192 && h > 0 && h <= 8192 && (comp === 0 || (comp === 3 && (bpp === 16 || bpp === 32)));
  } catch { return false; } finally { if (fd !== undefined) fs.closeSync(fd); }
}


// ---- the model: what a port has, per civilization --------------------------------------------------------------------------------------------------------------------------
const GAME_LOC = { spanish: "local-spanish/CURRENTLANG/GAME.LOC.XML", italian: "local-italian/CURRENTLANG/GAME.LOC.XML" };
// unit_specials names (English, as the class files write them) -> the id of the game's own help page for it (UI help: /contents/<id>, the game's help has one for each; seen in HD's
// Spanish and Italian HELP.XML). Only names that are the page's own title; "Defensive tactics" and "Determination" are not (the pages are the hero skills "Defensive Cry", "Epic Endurance").
const SPECIALS = { "Deflection": "deflection", "Attack skill": "attackskill", "Defense skill": "defenseskill", "Toughness": "toughness", "Penetration": "penetration", "Regeneration": "regeneration", "Learning": "slearning", "Triple strike": "triplestrike", "Ferocity": "ferocity", "Drain": "drain", "Bleeding attack": "bleeding", "Combat skill": "combatskill", "Charge": "charge", "Death blow": "deathblow", "Offensive tactics": "offensivetactics", "Sneak": "sneak", "Expertise": "expertise", "Healing": "shealing", "Cripple": "cripple", "Rage": "rage", "Life steal": "lifesteal", "Parry": "parry", "Triumph": "triumph", "Power strike": "powerstrike", "Revenge": "revenge", "Trample": "trample", "Spike armor": "spikearmor", "Curse": "curse", "Invisibility": "invisibility", "Disease attack": "diseaseattack", "Teaching": "teaching", "Keen sight": "keensight", "Freedom": "freedom", "Active": "active" };
const GAME_HELP = { spanish: "local-spanish/CURRENTLANG/HELP.XML", italian: "local-italian/CURRENTLANG/HELP.XML" };
const itemsOf = port => {
  const out = new Map();
  for (const rel of ["patches/DATA/ITEMS.XML", "DATA/ITEMS.XML"]) {
    const f = find(port, rel); if (!f) continue;
    for (const m of noComments(read(f)).matchAll(/<item\b([^>]*?)\/?>/gi)) { const a = attrsOf(m[1]); if (a.id && !out.has(lc(a.id))) out.set(lc(a.id), a); }
  }
  return [...out.values()];
};

// port: the folder of the finished package (ported/<id>); game: originals/game-data. Returns the language-free model and the counters the report is made of.
function model({ port, game }) {
  const gameClasses = path.join(game, "DATA", "CLASSES"), gameCommands = path.join(game, "DATA", "COMMANDS");
  const classes = loadClasses([gameClasses, find(port, "DATA/CLASSES")]);
  const commands = loadCommands([gameCommands, find(port, "DATA/COMMANDS")]);
  const manifest = JSON.parse(read(path.join(port, "mod.json")));
  const cmdList = [...commands.values()], order = new Map(cmdList.map((c, i) => [lc(c.name), i]));
  const trainedBy = new Map(), ordersAt = new Map();   // class -> its train commands; building -> the commands that name it in <src obj>
  for (const c of cmdList) {
    if (c.traincommand === "yes" && c.sclass) { const k = lc(c.sclass); if (!trainedBy.has(k)) trainedBy.set(k, []); trainedBy.get(k).push(c); }
    for (const s of c.src) { const k = lc(s); if (!ordersAt.has(k)) ordersAt.set(k, []); ordersAt.get(k).push(c); }
  }
  const pics = new Map(), picture = rel => {   // the path as the help will name it, or null: the package's file wins over the game's, as when the game mounts it
    if (!rel) return null;
    const k = lc(rel); if (pics.has(k)) return pics.get(k);
    const f = find(port, rel) || find(path.join(game, "paks"), rel);
    const r = f && fs.statSync(f).isFile() && bmpUsable(f) ? { name: rel, file: f } : null;
    pics.set(k, r); return r;
  };
  const stats = { classesSeen: 0, noIcon: 0 };
  const civFiles = walk(path.join(port, "civs"), /\.json$/i).map(f => JSON.parse(read(f)));
  const cmdBase = new Map();   // a clone's command -> the game's command it copies: the game's texts are keyed by the game's name ("Hire hero@hireheroR")
  for (const civ of civFiles) for (const [b, c] of Object.entries((civ.alias && civ.alias.commands) || {})) cmdBase.set(lc(c), b);
  const mineDir = find(port, "DATA/CLASSES");
  const membersOf = civ => {   // the alias names the civilization's classes; the class files of the port that say race="<civ id>" and the alias does not name (a hero of a level, the Greek's extras) belong too
    const alias = (civ.alias && civ.alias.classes) || {}, ids = new Set(Object.values(alias).map(lc));
    for (const [k, c] of classes) if (!ids.has(k) && mineDir && c.file.startsWith(mineDir) && lc(resolveClass(classes, c.id).props.race || "") === lc(civ.id)) ids.add(k);
    return { ids: [...ids].sort(), baseOf: new Map(Object.entries(alias).map(([b, c]) => [lc(c), b])) };
  };
  const packBuildings = new Set(), members = new Map();
  for (const civ of civFiles) {
    const mem = membersOf(civ); members.set(civ.id, mem);
    for (const k of mem.ids) { const r = resolveClass(classes, k); if (r && BUILDING_CPP.test(r.cpp)) packBuildings.add(k); }
  }
  // one entry per class for the whole pack: a class two civilizations share (Imperial Rome trains the game's own RHastatus) is one page they both list
  const made = new Map(), entryFor = (k, baseOf) => {
    if (made.has(k)) return made.get(k);
    const r = resolveClass(classes, k); let e = null;
    if (r) {
      stats.classesSeen++;
      const display = clean(r.props.display_name || ""), icon = picture(uiPath(r.props.icon));
      if ((UNIT_CPP.test(r.cpp) || BUILDING_CPP.test(r.cpp)) && display && display !== "Unit") {
        if (!icon) stats.noIcon++;
        else e = { id: r.id, key: k, display, base: baseOf.get(k) || null, icon, props: r.props, cpp: r.cpp, unit: UNIT_CPP.test(r.cpp), train: (trainedBy.get(k) || []).filter(c => c.src.some(s => packBuildings.has(lc(s)))), orders: [] };
      }
    }
    made.set(k, e); return e;
  };
  const civs = [];
  for (const civ of civFiles) {
    const { ids, baseOf } = members.get(civ.id), mine = { id: civ.id, name: civ.name || {}, units: [], heroes: [], buildings: [] };
    const units = new Set(), buildings = new Set(ids.filter(k => packBuildings.has(k)));
    for (const k of ids) { const e = entryFor(k, baseOf); if (e && e.unit && (e.cpp === "CVXHero" || e.train.length || /^CVX(Catapult|Druid)$/.test(e.cpp))) units.add(k); }
    for (const b of buildings) for (const c of ordersAt.get(b) || []) if (c.traincommand === "yes" && c.sclass && entryFor(lc(c.sclass), baseOf)?.unit) units.add(lc(c.sclass));
    for (const k of [...units].sort()) { const e = entryFor(k, baseOf); (e.cpp === "CVXHero" ? mine.heroes : mine.units).push(e); }
    for (const k of [...buildings].sort()) {
      const e = entryFor(k, baseOf); if (!e) continue;
      e.orders = (ordersAt.get(k) || []).filter(c => c.traincommand === "yes" || c.researchcommand === "yes" || c.description);
      if (e.orders.length) mine.buildings.push(e);
    }
    // two classes of one civilization with the same name are one page (FbrHighlander and FbrHighlander2, a building and its level-2 copy): the one with a train command or more orders stays
    const dedupe = list => { const best = new Map(); for (const e of list) { const k = lc(e.display), o = best.get(k); if (!o || e.train.length + e.orders.length > o.train.length + o.orders.length) best.set(k, e); } return list.filter(e => best.get(lc(e.display)) === e); };
    mine.units = dedupe(mine.units); mine.heroes = dedupe(mine.heroes); mine.buildings = dedupe(mine.buildings);
    const first = list => Math.min(...list.map(c => order.get(lc(c.name))));
    const byCmd = e => e.train.length ? first(e.train) : Infinity, sorter = (a, b) => byCmd(a) - byCmd(b) || (a.key < b.key ? -1 : 1);
    mine.units.sort(sorter); mine.heroes.sort(sorter);
    mine.buildings.sort((a, b) => first(a.orders) - first(b.orders) || (a.key < b.key ? -1 : 1));
    if (mine.units.length || mine.heroes.length || mine.buildings.length) civs.push(mine);
  }
  civs.sort((a, b) => a.id < b.id ? -1 : 1);   // the order of the files, which is the order of the lobby for a port that lists them so
  const items = itemsOf(port).map(a => ({ id: a.id, name: clean(a.name || a.id), description: a.description ? clean(a.description) : "", icon: picture(uiPath(a.image)) }));
  const locs = {};
  for (const l of ["spanish", "italian"]) {
    const g = path.join(game, GAME_LOC[l]);
    locs[l] = new Map(); if (fs.existsSync(g)) parseLoc(read(g), locs[l]);
    for (const [k, v] of loadLoc(locFiles(port, l))) locs[l].set(k, v);   // the mod's text over the game's
  }
  // the game's help in each language: the titles of its special-trait pages ("Inmunidad - ...": the text before " - ") and every topic id, for the links a page makes into it
  const { parseHelp } = require("./community-help.js"), gameHelp = { english: { ids: new Set(), titles: new Map() } };
  for (const l of ["spanish", "italian"]) {
    gameHelp[l] = { ids: new Set(), titles: new Map() };
    const f = path.join(game, GAME_HELP[l]); if (!fs.existsSync(f)) continue;
    for (const t of parseHelp(read(f))) { gameHelp[l].ids.add(lc(t.id)); const e = t.entries[0], i = e ? e.text.indexOf(" - ") : -1; if (i > 0 && i < 40) gameHelp[l].titles.set(lc(t.id), clean(e.text.slice(0, i))); }
  }
  for (const [name, id] of Object.entries(SPECIALS)) gameHelp.english.titles.set(id, name);
  gameHelp.english.ids = new Set(Object.values(SPECIALS));   // the engine's English base help has the same topics as the game's Spanish one (225 vs 222: the ids of SPECIALS are in both)
  return { id: manifest.id, name: manifest.name, civs, items, classes, commands, cmdBase, locs, picture, stats, gameHelp, units: new Map(civs.flatMap(c => [...c.units, ...c.heroes].map(u => [u.key, u]))) };
}

// ---- the text of one language --------------------------------------------------------------------------------------------------------------------------------------------------
function texts(m, lang, count) {
  const loc = m.locs[lang], tr = keys => { for (const k of keys) if (loc && loc.has(k) && clean(loc.get(k))) return clean(loc.get(k)); return null; };
  const name = (u, proper) => {   // the class's name: its own key, the game class it copies, the plain text; else English (counted)
    if (lang === "english") return u.display;
    const found = tr([`${u.display}@${u.id} class name`, u.base && `${u.display}@${u.base} class name`, u.display].filter(Boolean));
    if (found) { count.named++; return found; }
    if (!proper) count.nameInEnglish++; else count.named++;
    return u.display;
  };
  const rollover = c => { if (lang === "english") return clean(c.rollover || c.name); const b = m.cmdBase.get(lc(c.name)), f = tr([`${c.rollover}@${c.name}`, b && `${c.rollover}@${b}`, `${c.rollover}@${c.rollover}`, c.rollover].filter(Boolean)); if (f) { count.named++; return f; } count.nameInEnglish++; return clean(c.rollover || c.name); };
  const describe = c => { if (!c.description) return null; if (lang === "english") return clean(c.description); const b = m.cmdBase.get(lc(c.name)), f = tr([`${c.description}@${c.name}`, b && `${c.description}@${b}`, c.description].filter(Boolean)); if (f) count.described++; else count.noDescription++; return f; };
  return { name, rollover, describe };
}

// ---- the XML ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// A node is {id, entries: [entry...], children: [node...]}; an entry is {attrs, text}. serialize() indents like the game's own file (topics by tab, entries one level in, text at column 0).
const entry = (attrs, text) => ({ attrs, text: text || "" });
const heading = text => entry({ hcenter: "1", font: "large" }, text);
const node = (id, entries, children = []) => ({ id, entries, children });
function serialize(n, depth) {
  const tab = "\t".repeat(depth), out = [`${tab}<topic id="${esc(n.id)}">`];
  for (const e of n.entries) {
    const a = Object.entries(e.attrs).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
    const body = e.text.split("\n").map(esc).join("\n").trim();
    out.push(body ? `${tab}\t<entry${a}>\n${body}\n${tab}\t</entry>` : `${tab}\t<entry${a}/>`);   // the text at column 0, as the game's own file has it
  }
  for (const c of n.children) out.push(serialize(c, depth + 1));
  out.push(`${tab}</topic>`);
  return out.join("\n");
}
const costLine = (t, c) => {
  const parts = [];
  const gold = +c.costgold || 0, food = +c.costfood || 0, ms = +c.execdelay || 0;
  if (gold || food) parts.push(`${t.cost2}: ${[gold && t.gold(gold), food && t.food(food)].filter(Boolean).join(", ")}`);
  if (ms) parts.push(`${t.time2}: ${t.secs(seconds(ms))}`);
  return parts.join("; ");
};

// The numbers of a class: the fields the engine's own card reads (health = maxhealth, attack = damage, the two armours, speed, sight, range for a ranged unit) and the first train command's price
// and time. A number the data does not give is not written. Train commands that disagree on the price: no price (the engine takes the first, in an order the files do not show).
function numbers(u, t) {
  const p = u.props, out = [], n = k => (p[k] !== undefined && p[k] !== "" && Number.isFinite(+p[k])) ? +p[k] : null;
  const hp = n("maxhealth"), dmg = n("damage"), as = n("armor_slash"), ap = n("armor_pierce"), sp = n("speed"), sg = n("sight"), rg = n("range");
  const ranged = p.damage_type === "pierce" || p.damage_type === "siege" || (rg !== null && rg >= 100);
  if (hp > 0) out.push({ icon: ICON.health, text: `${t.health} ${hp}` });
  if (dmg > 0) out.push({ icon: ranged ? ICON.rangedAttack : ICON.attack, text: `${t.attack} ${dmg}` });
  if (hp > 0 && as !== null) out.push({ icon: ICON.defense, text: `${t.slash} ${as}` });
  if (hp > 0 && ap !== null) out.push({ icon: ICON.defense, text: `${t.pierce} ${ap}` });
  if (hp > 0 && sp > 0) out.push({ icon: ICON.speed, text: `${t.speed} ${sp}` });
  if (hp > 0 && sg > 0) out.push({ icon: ICON.sight, text: `${t.sight} ${sg}` });
  if (hp > 0 && ranged && rg > 0) out.push({ icon: ICON.rangedAttack, text: `${t.range} ${rg}` });
  const prices = new Set(u.train.map(c => `${+c.costgold || 0}/${+c.costfood || 0}/${+c.execdelay || 0}`));
  if (u.train.length && prices.size === 1) {
    const c = u.train[0], gold = +c.costgold || 0, food = +c.costfood || 0, ms = +c.execdelay || 0;
    if (gold || food) out.push({ icon: ICON.gold, text: `${t.cost} ${[gold && t.gold(gold), food && t.food(food)].filter(Boolean).join(", ")}` });
    if (ms) out.push({ icon: ICON.train, text: `${t.time} ${t.secs(seconds(ms))}` });
  }
  return { lines: out, ambiguous: u.train.length > 0 && prices.size > 1 };
}

// {entries, nodes, count}: the rows of this package's group and its pages, for document() (or for another generator's file to carry them: the Community Mod's lobby pages)
// heroes: false (default) leaves the per-hero pages out. A civilization has 11-21 named hero classes (Gawain, Thrydwulf, Reduald... one per level and per name, all with the same 1000
// health) that the game picks at random: a page each would be half of the file and say nothing; the engine gives a page that several classes share no card either.
function fragment(m, lang, { title = m.name, heroes = false } = {}) {
  const t = T[lang], count = { named: 0, nameInEnglish: 0, described: 0, noDescription: 0, units: 0, heroes: 0, buildings: 0, items: 0, pages: 0, numbers: 0, noNumbers: 0, ambiguous: 0, specials: 0 };
  const x = texts(m, lang, count), civName = c => clean(c.name[lang] || c.name.english || c.id);
  const names = new Map(), pagePath = new Map(), buildingsByKey = new Map(), made = new Set();
  // one page per class even when several civilizations list it (the peasant of the game, a building they share): the first listing holds it, the others link to it by path
  for (const c of m.civs) {
    for (const u of c.units) { names.set(u.key, x.name(u)); if (!pagePath.has(u.key)) pagePath.set(u.key, `/contents/mh_units/${u.id}`); }
    if (heroes) for (const u of c.heroes) { names.set(u.key, x.name(u, true)); if (!pagePath.has(u.key)) pagePath.set(u.key, `/contents/mh_heroes/${u.id}`); }
    for (const b of c.buildings) { names.set(b.key, x.name(b)); buildingsByKey.set(b.key, b); if (!pagePath.has(b.key)) pagePath.set(b.key, `/contents/mh_buildings/${b.id}`); }
  }
  const rows = title ? [heading(title)] : [], nodes = [];
  const listing = (id, label, pick, pageOf) => {
    const body = [], pages = [];
    for (const c of m.civs) {
      const list = pick(c); if (!list.length) continue;
      body.push(heading(civName(c)));
      for (const u of list) {
        body.push(entry({ vcenter: "1", image: u.icon.name, link: pagePath.get(u.key) }, names.get(u.key)));
        if (!made.has(u.key)) { made.add(u.key); pages.push(pageOf(u)); }
      }
    }
    if (!body.length) return;
    rows.push(entry({ link: id }, label));
    nodes.push(node(id, body, pages));
  };
  const unitPage = u => {
    count.pages++;
    const n = numbers(u, t), es = [heading(names.get(u.key)), entry({ image: u.icon.name }, "")];
    for (const sp of (u.props.unit_specials || "").split(",").map(clean).filter(Boolean)) {   // the traits: a link into the game's own page, named as that page is in this language
      const id = SPECIALS[sp], title = id && m.gameHelp[lang].titles.get(id);
      if (title) { es.push(entry({ link: `/contents/${id}` }, title)); count.specials++; }
    }
    if (n.lines.length) { count.numbers++; for (const l of n.lines) es.push(entry({ image: l.icon }, l.text)); } else count.noNumbers++;
    if (n.ambiguous) count.ambiguous++;
    const at = [...new Set(u.train.flatMap(c => c.src.map(lc)))].filter(k => buildingsByKey.has(k));
    if (at.length) {
      es.push(entry({ font: "large" }, t.seeAlso));
      for (const k of at) es.push(entry({ vcenter: "1", image: buildingsByKey.get(k).icon.name, link: pagePath.get(k) }, `${t.trainedAt}: ${names.get(k)}`));
    }
    return node(u.id, es);
  };
  const buildingPage = b => {
    count.pages++;
    const es = [heading(names.get(b.key)), entry({ image: b.icon.name }, ""), entry({ font: "large" }, t.orders)];
    for (const c of b.orders) {
      const cost = costLine(t, c);
      if (c.traincommand === "yes") {
        const u = c.sclass ? m.units.get(lc(c.sclass)) : null;
        if (u && pagePath.has(u.key)) es.push(entry({ vcenter: "1", image: u.icon.name, link: pagePath.get(u.key) }, [`${t.train} ${names.get(u.key)}`, cost].filter(Boolean).join("\n")));
        else if (u || /^(hirehero|trainex)$/.test(c.method || "")) es.push(entry({ vcenter: "1" }, [x.rollover(c), cost, x.describe(c)].filter(Boolean).join("\n")));   // a hero, or a group: the order by its own name, nothing to link to
        // a train command for a class this pack does not list (a mule, a peasant of the game): no line, not a name made up
      } else if (!/^(repair|autotrain_start|autotrain_stop)$/.test(c.method || "")) {
        const pic = m.picture(uiPath(c.queueicon));
        es.push(entry({ vcenter: "1", image: pic && pic.name }, [x.rollover(c), cost, x.describe(c)].filter(Boolean).join("\n")));
      }
    }
    return node(b.id, es);
  };
  listing("mh_units", t.units, c => c.units, u => { count.units++; return unitPage(u); });
  if (heroes) listing("mh_heroes", t.heroes, c => c.heroes, u => { count.heroes++; return unitPage(u); });
  listing("mh_buildings", t.buildings, c => c.buildings, b => { count.buildings++; return buildingPage(b); });
  if (m.items.length) {
    const body = [heading(t.items)], pages = [], used = new Set(m.civs.flatMap(c => [...c.units, ...c.heroes, ...c.buildings].map(e => lc(e.id))));
    for (const it of m.items) {
      let id = `mi_${it.id.replace(/[^A-Za-z0-9]+/g, "_")}`; while (used.has(lc(id))) id += "_"; used.add(lc(id));
      let name = it.name, desc = it.description;
      if (lang !== "english") {
        const loc = m.locs[lang], got = k => loc && loc.has(k) && clean(loc.get(k)) ? clean(loc.get(k)) : null;
        const nm = got(it.name); if (nm) count.named++; else count.nameInEnglish++;
        name = nm || it.name; desc = it.description ? got(it.description) : null; if (it.description) { if (desc) count.described++; else count.noDescription++; }
      }
      count.items++; count.pages++;
      body.push(entry({ vcenter: "1", image: it.icon && it.icon.name, link: id }, name));
      pages.push(node(id, [heading(name), entry({ image: it.icon && it.icon.name }, desc || "")]));
    }
    rows.push(entry({ link: "mh_items" }, t.items));
    nodes.push(node("mh_items", body, pages));
  }
  return { entries: rows, nodes, count };
}

// the whole file: BOM and CRLF as the game's own help.xml; contents = the title and the group's rows, then the pages
// A part is {entries, nodes} (fragment()) or {raw: [row lines], rawTopics: [topic blocks]} (a file another generator wrote: see splitDocument).
const ser = (n, d) => serialize(n, d);
function document(lang, parts) {
  const rows = parts.flatMap(p => p.raw ? p.raw : p.entries.map(e => ser(node("x", [e]), 0).split("\n").slice(1, -1).join("\n").replace(/^\t/gm, "\t\t"))), pages = parts.flatMap(p => p.rawTopics ? p.rawTopics : p.nodes.map(n => serialize(n, 2)));
  const text = `<help language="${lang}" vspacing="10">\n\t<topic id="contents" vcenter="1">\n${rows.join("\n")}\n${pages.join("\n")}\n\t</topic>\n</help>\n`;
  return "\uFEFF" + text.replace(/\n/g, "\r\n");
}
// The rows and the pages of a help.xml of the shape community-help.js writes (contents first, then its pages): to carry that file's articles in the same file as ours
function splitDocument(text) {
  const t = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n"), a = t.indexOf('<topic id="contents"');
  const body = t.slice(t.indexOf("\n", a) + 1, t.lastIndexOf("\n\t</topic>")), at = body.search(/^\t\t<topic /m);
  const head = at < 0 ? body : body.slice(0, at - 1);
  return { raw: head ? [head] : [], rawTopics: at < 0 ? [] : [body.slice(at)] };
}

// The tips of a mod (its TIPS.XML: `<tips><tip link=".."><text>..</text></tip>...`) as a page of the pack's help group, in the language the tips are written in. The game's tips panel keeps
// the game's tips (a TIPS.XML at the game's path would replace them for everybody); here they are read from the Help screen (F1), under the group of the mod.
//   tipsPart(text, { id, title }) -> a part for ship()'s `extra`: one row in the group's contents and one page with a paragraph per tip; null when the file has no tips
function tipsPart(text, { id, title }) {
  const tips = [...text.replace(/^\uFEFF/, "").matchAll(/<tip\b[^>]*>\s*<text>([\s\S]*?)<\/text>\s*<\/tip>/g)].map(m => unesc(m[1]).replace(/\s+/g, " ").trim()).filter(Boolean);
  if (!tips.length) return null;
  const T = esc(title), row = `\t\t<entry link="${id}">\n${T}\n\t\t</entry>`;
  const page = [`\t\t<topic id="${id}">`, `\t\t\t<entry hcenter="1" font="large">\n${T}\n\t\t\t</entry>`, ...tips.map(t => `\t\t\t<entry>\n${esc(t)}\n\t\t\t</entry>`), "\t\t</topic>"].join("\n");
  return { raw: [row], rawTopics: [page], tips: tips.length, after: true };
}

// The pages a mod wrote by hand in its own help.xml (the game's help plus its own topics): the topics whose id the game's help does not have, verbatim, as one page of the pack's group
// (rows link to them). The game's pages are the game's and are not copied.
//   ownPages(text, gameIds, { id, title }) -> a part for ship()'s `extra` (after the group's own rows); null when the mod added no topic
function ownPages(text, gameIds, { id, title, dropLinks = [] }) {
  const t = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n"), re = /<topic\b[^>]*\bid="([^"]*)"[^>]*>|<\/topic>/g, out = [], stack = [];
  let m;
  while ((m = re.exec(t))) {
    if (m[0] === "</topic>") { const o = stack.pop(); if (o && o.mine && !stack.some(x => x.mine)) out.push(t.slice(o.at, m.index + m[0].length)); }
    else stack.push({ id: m[1], at: m.index, mine: !gameIds.has(lc(m[1])) });
  }
  // a nested page whose id is in gameIds (a page of the game's, or one the caller keeps out, like the mod's credits) is not carried even inside a page of the mod's
  for (let i = 0; i < out.length; i++) for (const id2 of gameIds) out[i] = out[i].replace(new RegExp(`\\n[ \\t]*<topic\\b[^>]*\\bid="${id2.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}"[^>]*>[\\s\\S]*?</topic>`, "i"), "");
  if (!out.length) return null;
  const T = esc(title), titleOf = b => unesc((/<entry\b[^>]*>\s*([\s\S]*?)\s*<\/entry>/.exec(b) || [, ""])[1]).replace(/\s+/g, " ").trim();
  const rows = out.map(b => `\t\t\t<entry link="/contents/${id}/${/\bid="([^"]*)"/.exec(b)[1]}">\n${esc(titleOf(b))}\n\t\t\t</entry>`);
  const page = [`\t\t<topic id="${id}">`, `\t\t\t<entry hcenter="1" font="large">\n${T}\n\t\t\t</entry>`, ...rows, ...out.map(b => "\t\t" + b.replace(/\n/g, "\n\t")), "\t\t</topic>"].join("\n");
  // A picture the mod's own help names with the game's alias (gameres/ = UI/) is written as UI/; one the package and the game lack is dropped from the entry (the page keeps its text; the mod
  // itself never shipped the file): nothing is invented. Reported in `dropped`.
  const part = { raw: [`\t\t<entry link="${id}">\n${T}\n\t\t</entry>`], rawTopics: [page], pages: out.length, after: true, dropped: [] };
  part.sanitize = m => {
    part.dropped = [];
    part.rawTopics = part.rawTopics.map(t => t.replace(new RegExp(` link="(?:[^"]*/)?(?:${dropLinks.map(x => x.replace(/[^\w]/g, "")).join("|") || "(?!)"})"`, "gi"), "").replace(/ image="([^"]*)"/g, (all, p) => {
      const q = p.replace(/^gameres\//i, "UI/");
      if (m.picture(q) || m.picture(p)) return ` image="${q}"`;
      part.dropped.push(p); return "";
    }));
    return part;
  };
  return part;
}

// ---- the check: the engine's rules for the file as it will ship, and the pictures as the package or the game has them ---------------------------------------------------------------------
function verify(text, m, lang) {
  const { check } = require("./community-help.js");
  const gameIds = m.gameHelp[lang].ids, r = check(text, { gameLinks: link => /^\/contents\/([^/]+\/)?[^/]+$/.test(link) && gameIds.has(lc(link.split("/").pop())) && !/^\/contents\/(mh_|mi_)/.test(link), haveImage: p => { const f = m.picture(p) || m.picture(p.replace(/^UI\//i, "UI/")); return f ? fs.readFileSync(f.file) : null; } });
  const ids = new Set();
  for (const mt of text.matchAll(/<topic id="([^"]*)"/g)) { const k = lc(unesc(mt[1])); if (ids.has(k)) r.problems.push(`topic id "${mt[1]}" twice (case-insensitive)`); ids.add(k); }
  if (r.topics > 20000) r.problems.push(`${r.topics} topics: the engine reads at most 20000`);
  return r;
}

// Builds the three languages (or `languages`) from the finished package in `port` and writes Local/<language>/help.xml. `extra(lang)` may give another generator's fragment to carry in the same
// file. Returns the report; throws when a file would not pass the engine's rules.
function ship(port, { game = path.join(__dirname, "..", "..", "originals", "game-data"), languages = LANGS, extra = () => null, write = true, out = port, heroes = false, title } = {}) {
  const m = model({ port, game }), report = { id: m.id, civs: m.civs.map(c => ({ id: c.id, units: c.units.length, heroesNotListed: heroes ? 0 : c.heroes.length, buildings: c.buildings.length })), items: m.items.length, languages: {}, noIcon: m.stats.noIcon };
  for (const lang of languages) {
    const f = fragment(m, lang, title === undefined ? { heroes } : { heroes, title }), ex = [extra(lang)].flat().filter(Boolean).map(x => x.sanitize ? x.sanitize(m, lang) : x), parts = [...ex.filter(x => !x.after), f, ...ex.filter(x => x.after)], text = document(lang, parts), r = verify(text, m, lang);
    if (r.problems.length) throw new Error(`help.xml (${lang}) of ${m.id}: ${r.problems.slice(0, 12).join("; ")}`);
    if (Buffer.byteLength(text) > 4 * 1024 * 1024) throw new Error(`help.xml (${lang}) of ${m.id} is over 4 MB`);
    // find(): the package may spell its folders local/spanish
    if (write) { const d = find(out, `Local/${lang}`) || path.join(find(out, "Local") || path.join(out, "Local"), lang), f = path.join(d, "help.xml"); fs.mkdirSync(d, { recursive: true }); for (const old of fs.readdirSync(d).filter(n => lc(n) === "help.xml")) fs.rmSync(path.join(d, old)); fs.writeFileSync(f, text); }   // rm first: a file of a symlinked copy must not be written through
    report.languages[lang] = { ...f.count, topics: r.topics, entries: r.entries, bytes: Buffer.byteLength(text), pictures: r.pictures.size, text };
  }
  return report;
}

// ship() and one line for a build tool's log
function shipLogged(port, opts = {}) {
  const r = ship(port, opts), one = Object.entries(r.languages).map(([l, v]) => `${l} ${v.units}u/${v.buildings}b/${v.items}i ${v.topics} topics ${(v.bytes / 1024).toFixed(0)} KB`).join("; ");
  console.log(`help pages from the port's own data: ${one}`);
  return r;
}

module.exports = { shipLogged, splitDocument, tipsPart, ownPages, lc, esc, unesc, read, walk, find, noComments, attrsOf, parseClasses, loadClasses, resolveClass, parseCommands, loadCommands, parseLoc, loadLoc, locFiles, model, fragment, document, verify, ship, T, LANGS };

// ---- self-test: `node tools/lib/mod-help.js` builds a tiny port in a temp folder and checks what matters ------------------------------------------------------------------------------------
if (require.main === module) {
  const assert = require("assert"), os = require("os");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mod-help-")), w = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  const bmp = (rel, wd, ht) => { const row = Math.ceil(wd * 3 / 4) * 4, b = Buffer.alloc(54 + row * ht); b.write("BM"); b.writeUInt32LE(b.length, 2); b.writeUInt32LE(54, 10); b.writeUInt32LE(40, 14); b.writeInt32LE(wd, 18); b.writeInt32LE(ht, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(24, 28); const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
  // the game: a parent chain (Unit -> Military -> Melee), its Spanish help with one special page, one Spanish name for a game class
  w("game/DATA/CLASSES/BASE.XML", `<class id="Unit" cpp_class="CVXUnit" parent="Object" entity=""><properties sight="500"/></class>
<class id="Melee" cpp_class="CVXUnit" parent="Unit" entity=""><properties speed="80" damage_type="slash"/></class>
<class id="RHastatus" cpp_class="CVXUnit" parent="Melee" entity="x"><properties maxhealth="200" display_name="Hastatus"/></class>`);
  w("game/DATA/CLASSES/WINTER/W.XML", `<class id="Melee" cpp_class="CVXUnit" parent="Unit" entity=""><properties speed="1"/></class>`);   // the winter copy must not win
  w("game/local-spanish/CURRENTLANG/HELP.XML", `<help><topic id="contents"><topic id="deflection"><entry font="large">Inmunidad - Permite salir indemne.</entry></topic></topic></help>`);
  w("game/local-spanish/CURRENTLANG/GAME.LOC.XML", `<translationtable><translationtableentry text="Hastatus@RHastatus class name" result="Legionario"/><translationtableentry text="Equip Hastatus@trainRHastatus" context="trainRHastatus" result="Equipar legionario"/></translationtable>`);
  for (const n of ["health", "sattack", "defense", "speed", "gold", "train", "sight", "pattack"]) bmp(`game/paks/UI/HELP/${n.toUpperCase()} ICO.BMP`, 18, 18);
  // the port: a clone of the game's Hastatus with a hostile name, a barracks that trains it, a two-price unit, an item
  w("port/mod.json", `{"id":"tiny","name":"Tiny <Mod> & Co"}`);
  w("port/civs/xrome.json", `{"id":"xrome","name":{"english":"X Rome","spanish":"Roma X"},"letter":"Xro","alias":{"classes":{"RHastatus":"XroHastatus","RBarracks":"XroBarracks","RPike":"XroPike"},"commands":{"trainRHastatus":"trainXroHastatus"}}}`);
  w("port/DATA/CLASSES/X.XML", `<class id="XroHastatus" cpp_class="CVXUnit" parent="RHastatus" entity="x"><properties race="xrome" maxhealth="250" damage="16" armor_slash="12" armor_pierce="10" speed="60" unit_specials="Deflection, Unknown trait" icon="gameres/icons/XroHastatus.bmp" display_name="Hastatus"/></class>
<class id="XroPike" cpp_class="CVXUnit" parent="Melee" entity="x"><properties maxhealth="150" damage="9" icon="gameres/icons/pike.bmp" display_name="Pike &lt;b&gt; &amp; &quot;q&quot;"/></class>
<class id="XroBarracks" cpp_class="CVXBarrack" parent="Object" entity="x"><properties icon="gameres/icons/XroBarracks.bmp" display_name="Barracks"/></class>
<class id="XroSentry" cpp_class="CVXUnit" parent="Melee" entity="x"><properties icon="gameres/icons/XroHastatus.bmp" display_name="Sentry"/></class>`);   // not trainable: not listed
  w("port/DATA/COMMANDS/X.XML", `<commands>
<cmd name="trainXroHastatus" traincommand="yes" costgold="100" costfood="0" execdelay="6000" rollover="Equip Hastatus" sclass="XroHastatus"><src obj="XroBarracks"/></cmd>
<cmd name="trainXroPike" traincommand="yes" costgold="50" costfood="20" execdelay="2500" rollover="Equip Pike" sclass="XroPike"><src obj="XroBarracks"/></cmd>
<cmd name="trainXroPike2" traincommand="yes" costgold="60" execdelay="2500" sclass="XroPike"><src obj="XroBarracks"/></cmd>
<cmd name="Fast" researchcommand="yes" costgold="500" execdelay="30000" rollover="Fast equipment" description="Faster &amp; better" queueicon="gameres/icons/up.bmp"><src obj="XroBarracks"/></cmd>
</commands>`);
  w("port/patches/DATA/ITEMS.XML", `<patch><add select="/items"><item id="Odd item!" name="Odd &lt;item&gt;" description="Does things" image="gameres/icons/items/odd.bmp"/></add></patch>`);
  w("port/loc/spanish.loc.xml", `<translationtable><translationtableentry text="Fast equipment" result="Equipo rápido"/><translationtableentry text="Odd &lt;item&gt;" result="Objeto &lt;raro&gt;"/></translationtable>`);
  for (const n of ["XroHastatus", "XroBarracks", "pike", "up", "items/odd"]) bmp(`port/UI/ICONS/${n}.bmp`, 65, 76);
  const game = path.join(root, "game"), port = path.join(root, "port");
  const run = () => ship(port, { game, write: false });
  const a = run(), b = run();
  assert.deepStrictEqual(Object.values(a.languages).map(l => l.text), Object.values(b.languages).map(l => l.text), "two runs give the same bytes");
  const es = a.languages.spanish.text.replace(/\r\n/g, "\n"), en = a.languages.english.text.replace(/\r\n/g, "\n");
  assert(es.startsWith("\uFEFF<help language=\"spanish\"") && /\r\n/.test(a.languages.spanish.text) && !/[^\r]\n/.test(a.languages.spanish.text), "BOM and CRLF as the game's file");
  assert(es.includes("Tiny &lt;Mod&gt; &amp; Co") && !es.includes("<Mod>"), "the manifest's name is escaped");
  assert(en.includes("Pike &lt;b&gt; &amp; &quot;q&quot;"), "a hostile class name stays text");
  assert(!/<b>/.test(es + en), "no markup came out of a mod's text");
  assert(es.includes("Legionario") && en.includes(">\nHastatus\n"), "a clone takes the Spanish name of the game class it copies; English is display_name");
  assert(es.includes("Salud 250") && es.includes("Ataque 16") && es.includes("Defensa contra cortes 12") && es.includes("Defensa contra perforación 10") && es.includes("Velocidad 60") && es.includes("Visión 500"), "numbers: the class's own, sight from the grandparent");
  assert(!es.includes("Velocidad 1\n"), "the WINTER copy of Melee does not win");
  assert(es.includes("Coste 100 oro") && es.includes("Tiempo de reclutamiento 6 s"), "price and time of the train command");
  const pike = es.slice(es.indexOf('<topic id="XroPike"'), es.indexOf('</topic>', es.indexOf('<topic id="XroPike"')));
  assert(!/Coste|Tiempo de reclutamiento/.test(pike), "two train commands with two prices: no price, not a guess");
  assert(es.includes("link=\"/contents/deflection\">\nInmunidad") && !es.includes("Unknown trait"), "a trait links into the game's page, named as the game names it; an unknown trait is not written");
  assert(!es.includes("XroSentry"), "a class nothing trains is not listed");
  assert(es.includes("Equipo rápido\nCoste: 500 oro; Tiempo: 30 s"), "an order is its translated name and its price");
  assert(!es.includes("Faster &amp; better") && en.includes("Faster &amp; better"), "a description is never borrowed from another language");
  assert(es.includes("Objeto &lt;raro&gt;") && en.includes("Odd &lt;item&gt;") && /id="mi_Odd_item_"/.test(es), "items: name by language, id made safe");
  const ids = [...es.matchAll(/<topic id="([^"]+)"/g)].map(m => m[1].toLowerCase()); assert.strictEqual(new Set(ids).size, ids.length, "ids unique");
  assert(a.languages.spanish.units === 2 && a.languages.spanish.buildings === 1 && a.languages.spanish.items === 1, "counts");
  // the check catches what the engine would not take
  const m = model({ port, game });
  assert(verify(es.replace("link=\"/contents/mh_buildings/XroBarracks\"", "link=\"/contents/nowhere/x\""), m, "spanish").problems.some(p => /leads nowhere/.test(p)), "a dead link is found");
  assert(verify(es.replace("UI/icons/XroHastatus.bmp", "UI/icons/gone.bmp"), m, "spanish").problems.some(p => /does not exist/.test(p)), "a missing picture is found");
  assert(verify(es.replace('<topic id="XroPike"', '<topic id="xroHastatus"'), m, "spanish").problems.some(p => /twice/.test(p)), "an id twice (any letter case) is found");
  // another generator's file carried in ours (the Community Mod's lobby articles): one contents, its rows first, then both sets of pages
  const lobby = "\uFEFF<help language=\"spanish\" vspacing=\"10\">\r\n\t<topic id=\"contents\" vcenter=\"1\">\r\n\t\t<entry hcenter=\"1\" font=\"large\">Lobby</entry>\r\n\t\t<entry link=\"cm_page1\">Page</entry>\r\n\t\t<topic id=\"cm_page1\">\r\n\t\t\t<entry hcenter=\"1\" font=\"large\">Page</entry>\r\n\t\t</topic>\r\n\t</topic>\r\n</help>\r\n";
  const merged = ship(port, { game, write: false, languages: ["spanish"], title: false, extra: () => splitDocument(lobby) }).languages.spanish.text.replace(/\r\n/g, "\n");
  assert(merged.indexOf("Lobby") < merged.indexOf('link="mh_units"') && merged.indexOf('link="mh_units"') < merged.indexOf('<topic id="cm_page1"') && merged.indexOf('<topic id="cm_page1"') < merged.indexOf('<topic id="mh_units"') && (merged.match(/<topic id="contents"/g) || []).length === 1, "a carried file: its rows, ours, its pages, ours; one contents");
  assert.throws(() => ship(port, { game, write: false, languages: ["spanish"], extra: () => ({ entries: [entry({ link: "/contents/nowhere" }, "x")], nodes: [] }) }), /leads nowhere/, "ship stops on a problem");
  { // a mod's tips as a page after the group's own rows
    const tp = tipsPart('\uFEFF<tips>\n<tip link="/contents/x"> <text>Press  CTRL &amp; 1.</text></tip>\n<tip><text>Two</text></tip></tips>', { id: "zz_tips", title: "Tips (Zz)" });
    assert.strictEqual(tp.tips, 2); assert(tp.after && /link="zz_tips"/.test(tp.raw[0]) && /<topic id="zz_tips">/.test(tp.rawTopics[0]) && /Press CTRL &amp; 1\./.test(tp.rawTopics[0]), "tips page");
    assert.strictEqual(tipsPart("<tips/>", { id: "a", title: "b" }), null);
  }
  { // the mod's own topics of a help.xml, nested ones included, the game's left out
    const op = ownPages('<help><topic id="contents"><topic id="units"><topic id="Gaul"><entry>g</entry></topic><topic id="MyCaptain"><entry font="large">Mi capit\u00e1n</entry><entry link="/contents/units/Gaul">x</entry></topic></topic><topic id="MyGuard"><entry>Guardia</entry></topic></topic></help>', new Set(["contents", "units", "gaul"]), { id: "zz_pages", title: "Pages (Zz)" });
    assert.strictEqual(op.pages, 2); assert(/<topic id="MyCaptain">/.test(op.rawTopics[0]) && /<topic id="MyGuard">/.test(op.rawTopics[0]) && !/<topic id="Gaul">/.test(op.rawTopics[0]) && /link="\/contents\/zz_pages\/MyGuard"/.test(op.rawTopics[0]), "own pages");
    assert.strictEqual(ownPages("<help><topic id=\"contents\"/></help>", new Set(["contents"]), { id: "a", title: "b" }), null);
  }
  console.log("mod-help self-test ok");
}
