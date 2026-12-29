// The commands a port's classes name in a `<defaultcmd>` (the right click, ctrl-right click) and no file of the port or the game defines: the engine logs "Unknown Command: X" when
// the class loads and the click does nothing (tools/command-refs.js finds them). Two ways they were lost, both written here as the last step of a port's build:
//   A. RENAMED   the SDK's clone-civilization.js (--all-orders) copies an order under a name of its own (`revitalize` -> `revitalize Agaul`) but leaves the class's <defaultcmd> with the base's
//                name, which only the mod had. The class now names the copy. The copy has no `method` (the mod's order had none: the engine takes the name, `CCmdDesc +0x24`), and its name is
//                not the script method's any more: `method="<old name>"` is added to it, so the class's `<method sig="revitalize">` still answers.
//   B. NEVER CLONED   an order with no `<src>` (a right click only: `enter_ruins`, `attack_unit_type_exclusive`) is no clone's: clone-civs.js takes the orders whose sources are the civilization's own
//                classes, and the mod's file that defined it became a GLOBAL row (the ruleset layer, which is optional). It is carried as `<name> (<tag>)` in DATA/COMMANDS/<TAG>ORDERS.XML, a name
//                of its own that cannot meet the layer's or another port's, with `method="<name>"` when the mod's order had none (the scripts that give the order by name keep working: they use
//                the method). Its sources: none (a default order has none), or the port's classes that derive from the mod's sources; `defaultOnly` orders lose their button too (the game's
//                own button of the clones, `Outpost Attack`, already does what the mod's renamed copy did, so the clones would show two).
//   fixClassOrders({ OUT, HD, TAG, defsDir, defaultOnly: [names] })  -> { renamed: [[old,new]], carried: [names], left: [names] }   OUT = the port, HD = the game's DATA folder,
//   defsDir = a folder with the mod's command files (MERGED/commands) for B (omit it to do A only). A name the mod does not define either is `left` (the mod's own).
//   node tools/lib/class-orders.js --self-test
const fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(f, "latin1"), wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.rmSync(f, { force: true }); fs.writeFileSync(f, s, "latin1"); };   // rm first: the file may be a hard link to the pristine copy
const mask = t => t.replace(/<!--[\s\S]*?-->/g, m => " ".repeat(m.length));
const attr = (tag, n) => { const m = new RegExp(`(?<![\\w-])${n}\\s*=\\s*"([^"]*)"`, "i").exec(tag); return m ? m[1] : null; };
const sub = (dir, rel) => rel.split("/").reduce((d, p) => d && fs.existsSync(d) ? fs.readdirSync(d).map(n => n).find(n => n.toLowerCase() === p.toLowerCase()) && path.join(d, fs.readdirSync(d).find(n => n.toLowerCase() === p.toLowerCase())) : null, dir);
const xmls = d => d && fs.existsSync(d) ? fs.readdirSync(d).filter(f => /\.xml$/i.test(f)).map(f => path.join(d, f)) : [];
const CMD = /<cmd\b[^>]*?\bname\s*=\s*"([^"]*)"[\s\S]*?<\/cmd>/g, DEFCMD = /<defaultcmd\b[\s\S]*?<\/defaultcmd>/gi;
const namesIn = t => [...mask(t).matchAll(/<cmd\b[^>]*>/gi)].map(m => attr(m[0], "name")).filter(Boolean);

function fixClassOrders({ OUT, HD, TAG, defsDir, defaultOnly = [] }) {
  const cdir = sub(OUT, "DATA/CLASSES"), mdir = sub(OUT, "DATA/COMMANDS") || path.join(OUT, "DATA", "COMMANDS"), pdir = sub(OUT, "patches/DATA/COMMANDS");
  const known = new Set();
  for (const d of [sub(HD, "COMMANDS") || path.join(HD, "DATA", "COMMANDS"), mdir, pdir]) for (const f of xmls(d)) for (const n of namesIn(rd(f))) known.add(n);
  const files = xmls(cdir).filter(f => /\.sc\.xml$/i.test(f));
  const named = t => [...t.matchAll(DEFCMD)].flatMap(b => [...mask(b[0]).matchAll(/<cmd\b[^>]*>/gi)].map(m => attr(m[0], "name")).filter(Boolean));
  const rename = (t, from, to) => t.replace(DEFCMD, b => b.replace(new RegExp(`(<cmd\\b[^>]*?\\bname\\s*=\\s*")${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "g"), `$1${to}"`));
  const renamed = [], carried = [], used = new Map();   // used: new name -> old name

  // A. the civilization's own copy of the order
  const alias = new Map();   // class id (lowercase) -> { old: new }
  const civs = sub(OUT, "civs");
  for (const f of civs && fs.existsSync(civs) ? fs.readdirSync(civs).filter(f => /\.json$/i.test(f)) : []) {
    const j = JSON.parse(rd(path.join(civs, f))), cm = (j.alias || {}).commands || {};
    for (const id of Object.values((j.alias || {}).classes || {})) alias.set(id.toLowerCase(), cm);
  }
  for (const f of files) {
    const t = rd(f), id = (/<class\b[^>]*?\bid\s*=\s*"([^"]+)"/.exec(mask(t)) || [])[1], cm = id && alias.get(id.toLowerCase());
    if (!cm) continue;
    let s = t;
    for (const n of new Set(named(t))) if (!known.has(n) && cm[n] && known.has(cm[n])) { s = rename(s, n, cm[n]); used.set(cm[n], n); renamed.push([n, cm[n]]); }
    if (s !== t) wr(f, s);
  }
  for (const [nn, old] of used) for (const f of xmls(mdir)) {
    const t = rd(f), i = mask(t).search(new RegExp(`<cmd\\b[^>]*?\\bname\\s*=\\s*"${nn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    if (i < 0) continue;
    const end = t.indexOf(">", i), tag = t.slice(i, end);
    if (!/(?<![\w-])method\s*=/.test(tag)) wr(f, t.slice(0, i) + tag.replace(/(\bname\s*=\s*"[^"]*")/, `$1 method="${old}"`) + t.slice(end));
  }

  // B. the mod's order that no clone has
  const left = new Set();
  const want = new Set();
  for (const f of files) for (const n of named(rd(f))) if (!known.has(n)) want.add(n);
  const defs = new Map();
  for (const f of xmls(defsDir)) { const t = rd(f); for (const m of mask(t).matchAll(CMD)) if (!defs.has(m[1])) defs.set(m[1], t.slice(m.index, m.index + m[0].length)); }
  const own = [];
  for (const n of want) {
    if (!defs.has(n)) { left.add(n); continue; }
    const nn = `${n} (${TAG})`;
    let d = defs.get(n).replace(/<(n?src)\b[^>]*\/>[ \t]*\r?\n?/g, "");   // no sources: only the right click (the buttons of the mod's orders are carried elsewhere)
    d = d.replace(/(\bname\s*=\s*")[^"]*"/, `$1${nn}"`);
    const open = /<cmd\b[^>]*>/.exec(d)[0];
    if (defaultOnly.includes(n)) d = d.replace(open, open.replace(/\s+(button|key|priority)\s*=\s*"[^"]*"/g, ""));
    if (!/(?<![\w-])method\s*=/.test(open)) d = d.replace(/(\bname\s*=\s*"[^"]*")/, `$1 method="${n}"`);
    for (const a of ["groupverifier", "groupdispatch", "onaddremovescript"]) { const v = attr(open, a); if (v && !fs.existsSync(path.join(OUT, v)) && !sub(HD, v.replace(/^data\//i, "")) && !sub(OUT, v)) throw new Error(`class-orders: ${n} names ${a}="${v}", which neither the port nor the game has`); }
    own.push(d); carried.push(n);
    for (const f of files) { const t = rd(f), s = rename(t, n, nn); if (s !== t) wr(f, s); }
  }
  if (own.length) {
    const p = path.join(mdir, `${TAG.toUpperCase()}ORDERS.XML`);
    const body = own.join("\n"), t = fs.existsSync(p) ? rd(p).replace(/<\/commands>\s*$/, `${body}\n</commands>\n`) : `<commands>\n${body}\n</commands>\n`;
    wr(p, t);
  }
  return { renamed, carried, left: [...left] };
}

function selfTest() {
  const os = require("os"), assert = (c, m) => { if (!c) throw new Error("self-test: " + m); };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "class-orders-")), w = (rel, s) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s, "latin1"); };
  const cls = (id, ...c) => `<class id="${id}" parent="Hero"><method sig="heal" vs="x.vs"/><defaultcmd target="Unit">${c.map(x => `<cmd name="${x}" ctrl="1"/>`).join("")}</defaultcmd></class>`;
  w("hd/COMMANDS/UNIT.XML", `<commands><cmd name="attack"/></commands>`);
  w("out/DATA/CLASSES/A.SC.XML", cls("A", "attack", "heal", "enter", "ex", "gone", "atk"));
  w("out/DATA/CLASSES/B.SC.XML", cls("B", "heal"));   // no civ owns B: untouched, and the mod has no `heal` either: left
  w("out/DATA/COMMANDS/AGAUL.XML", `<commands><cmd name="heal Agaul" button="a.bmp"><src obj="A"/></cmd></commands>`);
  w("out/civs/agaul.json", JSON.stringify({ alias: { classes: { GA: "A" }, commands: { heal: "heal Agaul", attack: "attack Agaul" } } }));
  w("defs/UNIT.XML", `<commands><cmd name="enter" method="enter_x" cursor="do"><cmdtext target="Ruin" default-text="Right-click"/></cmd>\n<cmd name="ex" cursor="attack"><cmdtext target="Unit" default-text="x"/></cmd>\n<cmd name="atk" priority="1" method="attack" button="b.bmp" key="a"><src obj="Outpost"/><nsrc obj="G"/></cmd></commands>`);
  const r = fixClassOrders({ OUT: path.join(tmp, "out"), HD: path.join(tmp, "hd"), TAG: "t", defsDir: path.join(tmp, "defs"), defaultOnly: ["atk"] });
  assert(JSON.stringify(r.renamed) === '[["heal","heal Agaul"]]', `renamed ${JSON.stringify(r.renamed)}`);   // `attack` is the game's: stays
  assert(r.carried.join() === "enter,ex,atk" && r.left.join() === "gone,heal", `carried ${r.carried} left ${r.left}`);
  const a = fs.readFileSync(path.join(tmp, "out/DATA/CLASSES/A.SC.XML"), "latin1"), b = fs.readFileSync(path.join(tmp, "out/DATA/CLASSES/B.SC.XML"), "latin1");
  assert(a.includes('name="heal Agaul"') && a.includes('name="enter (t)"') && a.includes('name="attack"') && a.includes('<cmd name="gone"') && a.includes('sig="heal"'), "class A: " + a);
  assert(b.includes('name="heal"'), "class B");
  const ag = fs.readFileSync(path.join(tmp, "out/DATA/COMMANDS/AGAUL.XML"), "latin1");
  assert(/name="heal Agaul" method="heal"/.test(ag), "method added: " + ag);
  const o = fs.readFileSync(path.join(tmp, "out/DATA/COMMANDS/TORDERS.XML"), "latin1");
  assert(/name="enter \(t\)" method="enter_x"/.test(o) && /name="ex \(t\)" method="ex"/.test(o) && !/<src|<nsrc/.test(o) && /name="atk \(t\)" method="attack"/.test(o) && !/button|key=|priority/.test(o.split("atk (t)")[1]), "carried file: " + o);
  const before = fs.readFileSync(path.join(tmp, "out/DATA/CLASSES/A.SC.XML"), "latin1");
  const r2 = fixClassOrders({ OUT: path.join(tmp, "out"), HD: path.join(tmp, "hd"), TAG: "t", defsDir: path.join(tmp, "defs"), defaultOnly: ["atk"] });
  assert(r2.renamed.length === 0 && r2.carried.length === 0 && fs.readFileSync(path.join(tmp, "out/DATA/CLASSES/A.SC.XML"), "latin1") === before, "the second run changes nothing");
  fs.rmSync(tmp, { recursive: true });
  console.log("self-test ok: a renamed copy is named by the class (and gets the method), a game order stays, a source-less order is carried under its own name with its method, a button order without its button, an order the mod lacks is left, a second run changes nothing");
}
if (require.main === module) { if (process.argv.includes("--self-test")) selfTest(); else { console.error("usage: node tools/lib/class-orders.js --self-test"); process.exit(1); } }
module.exports = { fixClassOrders };
