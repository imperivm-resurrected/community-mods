// Three things the game only shows when somebody plays the port (a crash, a unit that does nothing, a mod that does not load), checked on the files:
//   1. ANIM    every literal PlayAnim/StartAnim/StartDelayedAnim(<n>, ...) that the scripts of a class run on itself must exist as `<anim idx="n">` in the entity the class
//              uses under the game's rules (the port's root, then the game's). A class that asks for one its entity lacks is skipped by the engine's guard
//              (src/game/animguard.cpp, "animation N asked of ... does not exist") and the gesture never plays; before the guard it crashed gbr.exe+13e764.
//              The scripts of a class are its `<method vs= verify=>` and `<behavior script=>`, own and inherited (port classes, then the game's). Not looked at: a number
//              that is a variable, a call on another object, an order's script (COMMANDS), the layers (rulesets/).
//              A finding is the GAME'S OWN when the class is the game's, or when the script and the entity both come from the game (nothing of the port is in it): reported apart.
//   2. XML     every *.sc.xml is well-formed and has ONE root element (a second root or a stray tag makes the engine ignore the class, with no message).
//   3. TAIL    every rle.mmp.tail starts with "IMPRTAIL" (the 56-byte header the engine reads; without it the sprites' offsets point into nothing).
//   4. CALLS  three calls found in the game's log as "script: compilation error" that no script of a port may have (game-functions.txt of the SDK): Union/Intersect/Substract of
//              an ObjList (`l.ObjClass("X")` is an ObjList, they take Querys), an expression that starts with ".(" (a receiver cut in two), Place(class, <a string>, player) (it takes a point).
//   node tools/anim-refs.js [<ported/id> ...] [--list]    no id: every port that has classes or a tail; exit 1 if any port finding
//   node tools/anim-refs.js --self-test
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const GAME = { data: path.join(ROOT, "originals", "game-data"), paks: path.join(ROOT, "originals", "game-data", "paks") };   // DATA/... and UNITS/...

const rd = f => fs.readFileSync(f, "latin1");
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const norm = p => p.replace(/\\/g, "/").toLowerCase();
// lowercase relative path -> real path, of a folder (the ports and the game have upper and lower case folders)
const index = dir => { const m = new Map(); for (const f of walk(dir)) m.set(norm(path.relative(dir, f)), f); return m; };
const noXmlComments = t => t.replace(/<!--[\s\S]*?-->/g, "");
const noScriptComments = t => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
const attr = (tag, name) => { const m = new RegExp(`(?<![\\w-])${name}\\s*=\\s*"([^"]*)"`, "i").exec(tag); return m ? m[1] : null; };

// ---- 2. XML: well-formed, one root ----
function xmlProblem(text) {
  const t = text.replace(/^\xEF\xBB\xBF/, "").replace(/<\?[\s\S]*?\?>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "").replace(/<!DOCTYPE[^>]*>/gi, "");
  const stack = []; let roots = 0, i = 0;
  const re = /<(\/?)([A-Za-z_][\w:.-]*)((?:[^<>"']|"[^"]*"|'[^']*')*?)(\/?)>|<|([^<]+)/g; let m;
  while ((m = re.exec(t))) {
    if (m[5] !== undefined) { if (!stack.length && /\S/.test(m[5])) return `text outside the root element ("${m[5].trim().slice(0, 30)}")`; continue; }
    if (m[2] === undefined) return `a "<" that opens no tag, near "${t.slice(m.index, m.index + 30).replace(/\s+/g, " ")}"`;
    if (m[1]) { const o = stack.pop(); if (o !== m[2]) return `</${m[2]}> closes ${o ? `<${o}>` : "nothing"}`; }
    else { if (!stack.length && ++roots > 1) return `a second root element <${m[2]}>`; if (!m[4]) stack.push(m[2]); }
  }
  if (stack.length) return `<${stack[stack.length - 1]}> is never closed`;
  return roots === 1 ? null : `${roots} root elements`;
}

// ---- 4. CALLS ----
function splitArgs(t, i) { let d = 1, cur = ""; const out = []; for (; i < t.length && d; i++) { const ch = t[i]; if ("([{".includes(ch)) { d++; cur += ch; } else if (")]}".includes(ch)) { d--; if (d) cur += ch; } else if (ch === "," && d === 1) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return d ? null : out.map(x => x.trim()); }
function callProblems(script) {
  const t = noScriptComments(script), out = []; let m;
  const re = /\b(Place|Union|Intersect|Substract|Subtract)\s*\(/g;
  while ((m = re.exec(t))) {
    const a = splitArgs(t, re.lastIndex); if (!a) continue;
    const line = t.slice(0, m.index).split("\n").length;
    if (m[1] === "Place") { if (a.length === 3 && /^"|"\s*$|\+\s*"|"\s*\+/.test(a[1])) out.push(`line ${line}: Place(class, ${a[1].slice(0, 30)}, player) takes a point as its second argument`); }
    else if (a.length !== 2 || a.some(x => /\.ObjClass\s*\(/.test(x) && !/^\s*(Union|Intersect|Substract|Subtract)\s*\(/.test(x) && !/\b(Objs\w*|Group|Query\w*)\s*\(/.test(x.replace(/\.ObjClass[\s\S]*$/, "")))) out.push(`line ${line}: ${m[1]}(${a.join(", ").slice(0, 60)}) takes two Querys and an ObjList is not one`);
  }
  for (const x of t.matchAll(/(^|[\s(,=!&|])\.\(/g)) out.push(`line ${t.slice(0, x.index).split("\n").length}: an expression that starts with ".(" ("Identifier expected after '.'")`);
  return out;
}

// ---- 1. ANIM ----
const ANIM_CALL = /(?<![\w)\]])\s*\.\s*(PlayAnim|StartAnim|StartDelayedAnim)\s*\(\s*(\d+)\s*[,)]|\b(?:this|This)(?:\s*\.\s*As\w+\s*\(\s*\))?\s*\.\s*(PlayAnim|StartAnim|StartDelayedAnim)\s*\(\s*(\d+)\s*[,)]/g;
function animCalls(script) {
  const out = new Set(); const t = noScriptComments(script); let m;
  ANIM_CALL.lastIndex = 0;
  while ((m = ANIM_CALL.exec(t))) {
    // Flying::PlayAnim(anim, point, z) has three arguments and is the crows' own: its numbers are not the entity's <anim idx> (the game's crow_move.vs asks 0 and 16 of an entity that has neither)
    let depth = 1, commas = 0, i = m.index + m[0].length - 1;
    if (/PlayAnim/.test(m[0]) && m[0].endsWith(",")) { for (i = m.index + m[0].length; i < t.length && depth; i++) { const ch = t[i]; if ("([{".includes(ch)) depth++; else if (")]}".includes(ch)) depth--; else if (ch === "," && depth === 1) commas++; } if (commas >= 1) continue; }
    out.add(+(m[2] || m[4]));
  }
  return [...out];
}
const entityAnims = text => new Set([...noXmlComments(text).matchAll(/<anim\s+idx\s*=\s*"(\d+)"/gi)].map(m => +m[1]));

function parseClasses(dir, tag) {
  const classes = new Map();
  for (const f of walk(dir).filter(f => /\.sc\.xml$/i.test(f))) {
    const parts = noXmlComments(rd(f)).split(/(?=<class\b)/).filter(s => /^<class\b/.test(s));
    for (const s of parts) {
      const open = /^<class\b[^>]*>/.exec(s)[0], id = attr(open, "id"); if (!id) continue;
      const methods = new Map(), behaviors = [];
      for (const t of s.matchAll(/<method\b[^>]*>/gi)) { const sig = attr(t[0], "sig"), vs = attr(t[0], "vs"), ver = attr(t[0], "verify"); methods.set((sig || "").toLowerCase(), [vs, ver].filter(Boolean)); }
      for (const t of s.matchAll(/<behavior\b[^>]*>/gi)) { const b = attr(t[0], "script"); if (b) behaviors.push(b); }
      classes.set(id.toLowerCase(), { id, parent: attr(open, "parent"), entity: attr(open, "entity"), methods, behaviors, from: tag });
    }
  }
  return classes;
}

function checkAnims(port, opt) {
  const gameClasses = opt.gameClasses, mine = parseClasses(path.join(port.dir, "DATA", "CLASSES"), "port");
  const findClass = id => mine.get(String(id).toLowerCase()) || gameClasses.get(String(id).toLowerCase());
  const scriptText = new Map(), entText = new Map();
  const scriptOf = p => {   // "data/subai/x.vs": the port's root, then the game's
    const k = norm(p); if (scriptText.has(k)) return scriptText.get(k);
    let r = null;
    if (port.files.has(k)) r = { text: rd(port.files.get(k)), from: "port" };
    else for (const g of opt.game) { const f = g.files.get(k); if (f) { r = { text: rd(f), from: "game" }; break; } }
    scriptText.set(k, r); return r;
  };
  const entityOf = p => {
    const k = norm(p); if (entText.has(k)) return entText.get(k);
    let r = null;
    if (port.files.has(k)) {
      r = { anims: entityAnims(rd(port.files.get(k))), from: "port" };
      // a clone's entity (X.ent_cm.xml) with the anims of the game's X.ent.xml is the game's entity: whatever it lacks the game's lacks too
      const twin = k.replace(/\.ent_[a-z0-9]+\.xml$/, ".ent.xml"), tf = twin !== k && opt.game.map(g => g.files.get(twin)).find(Boolean);
      if (tf) { const g = entityAnims(rd(tf)); if (g.size === r.anims.size && [...g].every(n => r.anims.has(n))) r.from = "game"; }
    } else for (const g of opt.game) { const f = g.files.get(k); if (f) { r = { anims: entityAnims(rd(f)), from: "game" }; break; } }
    entText.set(k, r); return r;
  };
  const res = { classes: 0, checked: 0, gated: 0, noEntity: 0, port: [], game: [] };
  for (const c of mine.values()) {
    if (!c.entity) continue;
    const ent = entityOf(c.entity); if (!ent) { res.noEntity++; continue; }
    res.classes++;
    // own and inherited scripts: a child's method replaces the parent's of the same sig, behaviors add up
    const sigs = new Map(), behaviors = new Set(); let cur = c, guard = 0;
    while (cur && guard++ < 40) { for (const [s, v] of cur.methods) if (!sigs.has(s)) sigs.set(s, v); for (const b of cur.behaviors) behaviors.add(b); cur = cur.parent ? findClass(cur.parent) : null; }
    const scripts = new Set([...[...sigs.values()].flat(), ...behaviors]);
    for (const s of scripts) {
      const sc = scriptOf(s); if (!sc) continue;
      // a script that tells classes apart by name (`.class == "RPriest"`) asks the gesture of the classes it names only: the clone's id must be in it as text
      const gated = /\.class\s*[!=]=|IsHeirOf\s*\(/i.test(sc.text), names = gated && sc.text.toLowerCase().includes(`"${c.id.toLowerCase()}"`);
      for (const n of animCalls(sc.text)) {
        if (gated && !names) { res.gated++; continue; }
        res.checked++;
        if (ent.anims.has(n)) continue;
        const f = { cls: c.id, script: norm(s), idx: n, entity: c.entity, entFrom: ent.from, scriptFrom: sc.from };
        (sc.from === "game" && ent.from === "game" ? res.game : res.port).push(f);
      }
    }
  }
  return res;
}

function checkPort(dir, opt) {
  const port = { dir, files: index(dir) }, out = { id: path.basename(dir), anim: null, xml: [], tail: [], calls: [] };
  if (fs.existsSync(path.join(dir, "DATA", "CLASSES")) || [...port.files.keys()].some(k => /\.sc\.xml$/.test(k))) out.anim = checkAnims(port, opt);
  for (const [k, f] of port.files) {
    if (/\.sc\.xml$/.test(k)) { const p = xmlProblem(rd(f)); if (p) out.xml.push(`${k}: ${p}`); }
    else if (/\.vs$/.test(k) && !/(^|\/)loc\//.test(k)) { const p = callProblems(rd(f)); if (p.length) out.calls.push(`${k}: ${p[0]}${p.length > 1 ? ` (+${p.length - 1})` : ""}`); }
    else if (/(^|\/)rle\.mmp\.tail$/.test(k)) { const b = Buffer.alloc(8); const fd = fs.openSync(f, "r"); const n = fs.readSync(fd, b, 0, 8, 0); fs.closeSync(fd); if (n < 8 || b.toString("latin1") !== "IMPRTAIL") out.tail.push(`${k}: starts with ${JSON.stringify(b.toString("latin1", 0, n))}, not "IMPRTAIL"`); }
  }
  return out;
}

function gameSources() {
  const mk = dir => ({ dir, files: index(dir) });
  // DATA/... of the game: the loose folder first, the packs' second; UNITS/... only in the packs
  return [mk(GAME.data), mk(GAME.paks)];
}
function gameClassesOf(dir) { return parseClasses(path.join(dir, "DATA", "CLASSES"), "game"); }

// ---- self-test ----
function selfTest() {
  const os = require("os"), assert = (c, m) => { if (!c) throw new Error("self-test: " + m); };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "anim-refs-")), w = (rel, s) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s, "latin1"); };
  const ent = idxs => `<entity name="E">\n${idxs.map(i => `<anim idx="${i}" name="a"/>`).join("\n")}\n</entity>`;
  // the game: a unit entity with 1 and 13, a script that plays 13, a class whose script asks 22 of an entity that lacks it (the game's own case)
  w("game/paks/UNITS/V/V.ENT.XML", ent([1, 13]));
  w("game/DATA/SUBAI/IDLE.VS", "//void, Obj This\n.PlayAnim(13, This.pos); // idle\n");
  w("game/DATA/SUBAI/GOSSIP.VS", "/* .PlayAnim(30, x) */\n.PlayAnim(22, other.pos);\nother.PlayAnim(40, other.pos);\nint n; .PlayAnim(n, x);\nThis.AsUnit().StartAnim(7, This.pos);\n");
  w("game/DATA/CLASSES/BASEV.SC.XML", `<class id="BaseV" cpp_class="CVXUnit">\n<method sig="idle" vs="data/subai/idle.vs"/>\n</class>`);
  w("game/DATA/CLASSES/GV.SC.XML", `<class id="GV" parent="BaseV" entity="Units/V/V.ent.xml">\n<method sig="talk" vs="data/subai/gossip.vs"/>\n</class>`);
  // the port: its own entity with 22 (fine), a clone on the game's entity that gossips with the game's script (the game's own), one with the port's script (the bug), a clone on the port's entity (fine), a replaced script
  w("port/UNITS/V/V_p.ENT.XML", ent([1, 13, 22, 7]));
  w("port/DATA/SUBAI/TALK.VS", ".PlayAnim(22, other.pos);\n");
  w("port/DATA/CLASSES/PD.SC.XML", `<class id="Pd" parent="BaseV" entity="Units/V/V.ent.xml">\n<method sig="talk" vs="data/subai/talk.vs"/>\n</class>`);
  w("port/DATA/SUBAI/GATE.VS", "if (.class == \"Pe\") .PlayAnim(30, x);\n");   // names Pe only: Pf runs the script and never asks
  for (const id of ["Pe", "Pf"]) w(`port/DATA/CLASSES/${id}.SC.XML`, `\xEF\xBB\xBF<class id="${id}" parent="BaseV" entity="Units/V/V.ent.xml">\n<method sig="talk" vs="data/subai/gate.vs"/>\n</class>`);
  w("port/DATA/CLASSES/PA.SC.XML", `<class id="Pa" parent="GV" entity="Units/V/V.ent.xml"/>`);
  w("port/DATA/CLASSES/PB.SC.XML", `<class id="Pb" parent="GV" entity="Units/V/V_p.ent.xml"/>`);
  w("port/DATA/CLASSES/PC.SC.XML", `<class id="Pc" parent="GV" entity="Units/V/V.ent.xml">\n<method sig="talk" vs="data/subai/idle.vs"/>\n</class>`);
  // XML and tail
  w("port/DATA/CLASSES/TWO.SC.XML", `<class id="T1"/>\n<class id="T2"/>`);
  w("port/DATA/CLASSES/OPEN.SC.XML", `<class id="T3">\n<method sig="a">\n</class>`);
  w("port/DATA/CLASSES/OK.SC.XML", `<?xml version="1.0"?>\n<!-- <class id="x"/> -->\n<class id="T4" a="x>y"><p/></class>\n`);
  w("port/rle.mmp.tail", "NOTATAIL....");
  w("port/DATA/SUBAI/BADCALLS.VS", 'l.RemoveList(Union(l.ObjClass("A"), l.ObjClass("B")));\nx = Union(ObjsInCircle(p, 5, "A"), ObjsInCircle(p, 5, "B"));\nif ( .(Units[i].IsHeirOf("A")) ) {}\nu = Place(c, .pref + "Townhall", 1);\nu = Place(c, pt, 1); // Place(c, "x", 1)\n');
  w("port/DATA/SUBAI/GOODCALLS.VS", 'x = Union(ObjsInCircle(p, 5, "A"), ObjsInCircle(p, 5, "B"));\ny = Intersect(Union(a, b), EnemyObjs(1, "Military"));\nl.RemoveList(l.ObjClass("A"));\nu = Place("X", p.pos, 1);\n');
  w("good/rle.mmp.tail", "IMPRTAIL....");
  const opt = { game: [{ dir: path.join(tmp, "game"), files: index(path.join(tmp, "game")) }, { dir: path.join(tmp, "game", "paks"), files: index(path.join(tmp, "game", "paks")) }] };
  opt.gameClasses = gameClassesOf(path.join(tmp, "game"));
  const r = checkPort(path.join(tmp, "port"), opt);
  const pf = r.anim.port.map(f => `${f.cls}:${f.idx}`).sort(), gf = r.anim.game.map(f => `${f.cls}:${f.idx}`).sort();
  assert(pf.join() === "Pd:22,Pe:30", `port findings were ${pf}`);
  assert(gf.join() === "Pa:22,Pa:7", `game findings were ${gf}`);   // Pb has the gestures, Pc replaced the script; GV (the game's class) is not looked at
  assert(r.xml.length === 2 && /root/.test(r.xml.find(x => /two\.sc/.test(x))) && /never closed|closes/.test(r.xml.find(x => /open\.sc/.test(x))), `xml findings were ${r.xml}`);
  assert(r.calls.length === 1 && /BADCALLS\.vs: line 1: Union.*\(\+2\)/i.test(r.calls[0]), `call findings were ${r.calls}`);   // Union of ObjLists, ".(", Place with a string; the good file and the comments are clean
  assert(r.tail.length === 1 && /NOTATAIL/.test(r.tail[0]), "bad tail not found");
  assert(checkPort(path.join(tmp, "good"), opt).tail.length === 0, "good tail flagged");
  assert(JSON.stringify(animCalls(".PlayAnim(3, p); a.PlayAnim(4, p); this.StartAnim(5, p); x(.PlayAnim(6, p)); .PlayAnim(0, f(a, b), z + 1); .PlayAnim(9, p)")) === "[3,5,6,9]", "animCalls");
  assert(JSON.stringify(checkPort(path.join(tmp, "port"), opt)) === JSON.stringify(r), "not deterministic");
  fs.rmSync(tmp, { recursive: true });
  console.log("self-test ok: game script on a game entity, a clone on a game entity that lacks the gesture, on its own entity, a replaced script, comments, a variable and another object skipped; two roots, an unclosed tag, a bad tail; a Union of ObjLists, a dot-paren, a Place with a string; same result twice");
}

// ---- main ----
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) { selfTest(); process.exit(0); }
  const list = args.includes("--list"), ids = args.filter(a => !a.startsWith("--"));
  const PORTED = path.join(ROOT, "ported");
  const dirs = (ids.length ? ids.map(i => path.isAbsolute(i) || fs.existsSync(i) ? path.resolve(i) : path.join(PORTED, i)) : fs.readdirSync(PORTED).map(d => path.join(PORTED, d)).filter(d => fs.existsSync(path.join(d, "DATA", "CLASSES")) || fs.existsSync(path.join(d, "rle.mmp.tail"))));
  const opt = gameOpt();
  let bad = 0; const gameOwn = new Map();
  for (const d of dirs) {
    const r = checkPort(d, opt), n = (r.anim ? r.anim.port.length : 0) + r.xml.length + r.tail.length;
    bad += n;
    console.log(`${r.id}: ${r.anim ? `${r.anim.classes} classes, ${r.anim.checked} anim calls (${r.anim.gated} in scripts that name other classes), ${r.anim.port.length} missing` : "no classes"}; xml ${r.xml.length}; tail ${r.tail.length}; calls ${r.calls.length}${r.anim && r.anim.noEntity ? `; ${r.anim.noEntity} classes whose entity nobody has` : ""}`);
    const lines = [];
    if (r.anim) {
      const by = new Map(); for (const f of r.anim.port) { const k = `${f.script} asks anim ${f.idx} of ${f.entity} (${f.entFrom})`; (by.get(k) || by.set(k, []).get(k)).push(f.cls); }
      for (const [k, v] of by) lines.push(`${k}: ${v.length} classes, e.g. ${v.slice(0, 3).join(", ")}`);
      for (const f of r.anim.game) { const k = `${f.script} asks anim ${f.idx} of ${f.entity}`; (gameOwn.get(k) || gameOwn.set(k, new Set()).get(k)).add(f.cls); }
    }
    lines.push(...r.xml, ...r.tail, ...r.calls);
    for (const l of lines.slice(0, list ? 1e9 : 8)) console.log("  " + l);
    if (lines.length > 8 && !list) console.log(`  ... ${lines.length - 8} more (--list)`);
  }
  console.log(`\nthe game's own (script and entity both the game's, not a port's doing): ${gameOwn.size} pairs`);
  for (const [k, v] of [...gameOwn].slice(0, list ? 1e9 : 6)) console.log(`  ${k}: ${v.size} classes`);
  process.exit(bad ? 1 : 0);
}
function gameOpt() { return { game: gameSources(), gameClasses: gameClassesOf(GAME.data) }; }
module.exports = { xmlProblem, animCalls, entityAnims, checkPort, gameOpt };
