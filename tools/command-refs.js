// Does every command a class names have a definition, and every script a command names exist? The engine only says so in the log, when the class loads
// ("Unknown Command: X" for a `<cmd name>` inside a class's `<defaultcmd>`, "Group verifier not found: <path>" for a command's script); the order is then dead.
//   1. NAME    every `<cmd name="X">` in a `<defaultcmd>` of a class (`DATA/CLASSES/**`, also patches) must be defined by a `<cmd name="X" ...>` in the commands of the
//              configuration: the game's `DATA/COMMANDS/*.XML`, the pack's `DATA/COMMANDS/*.XML` and `patches/DATA/COMMANDS/*.XML`, and in a ruleset configuration the
//              layer's own (`rulesets/<id>/DATA/COMMANDS`, `rulesets/<id>/patches/DATA/COMMANDS`). The registry is global by name (CmdRegistry), not per class.
//   2. SCRIPT  every `groupverifier`, `groupdispatch`, `onaddremovescript` of a command the pack or the layer defines must be a file of the same configuration or of the game.
//   Configurations: the root (pack + game) and, for each `rulesets/<id>/`, root + layer + game. A name that only the layer defines and a ROOT class names is a finding of the root.
//   Whether the ORIGINAL mod defines a missing name (`--orig <folder>`, default .scratch/audit/<id>/orig) says if it is a port bug or the mod's/game's own.
//   node tools/command-refs.js [<ported/id> ...] [--list] [--orig <folder>]     no id: every port with classes and rulesets; exit 1 if any
//   node tools/command-refs.js --self-test
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const GAME = path.join(ROOT, "originals", "game-data");
const rd = f => fs.readFileSync(f, "latin1");
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const norm = p => p.replace(/\\/g, "/").toLowerCase();
const noComments = t => t.replace(/<!--[\s\S]*?-->/g, "");
const attr = (tag, name) => { const m = new RegExp(`(?<![\\w-])${name}\\s*=\\s*"([^"]*)"`, "i").exec(tag); return m ? m[1] : null; };
const SCRIPT_ATTRS = ["groupverifier", "groupdispatch", "onaddremovescript"];

// one folder: its files by lowercase relative path (a `skip` subfolder left out), the commands it defines, the command names its classes list
function source(dir, skip) {
  const files = new Map(), defs = new Map(), refs = new Map();
  for (const f of walk(dir)) {
    const k = norm(path.relative(dir, f));
    if (skip && k.startsWith(skip)) continue;
    files.set(k, f);
    if (!/\.xml$/.test(k)) continue;
    const t = noComments(rd(f));
    if (/(^|\/)data\/commands\/[^/]+\.xml$/.test(k)) {
      for (const m of t.matchAll(/<cmd\b[^>]*>/gi)) {
        const n = attr(m[0], "name"); if (!n) continue;
        if (!defs.has(n)) defs.set(n, { file: k, scripts: [] });
        for (const a of SCRIPT_ATTRS) { const v = attr(m[0], a); if (v) defs.get(n).scripts.push([a, v]); }
      }
    } else if (/(^|\/)data\/classes\/.+\.xml$/.test(k)) {
      for (const d of t.matchAll(/<defaultcmd\b[\s\S]*?<\/defaultcmd>/gi)) for (const m of d[0].matchAll(/<cmd\b[^>]*>/gi)) {
        const n = attr(m[0], "name"); if (!n) continue;
        const cls = [...t.slice(0, d.index).matchAll(/<class\b[^>]*>/gi)].pop(), id = cls ? attr(cls[0], "id") : "?";
        if (!refs.has(n)) refs.set(n, []);
        refs.get(n).push(`${id} (${k})`);
      }
    }
  }
  return { dir, files, defs, refs };
}

// problems of one configuration: `own` = the sources whose classes and commands are checked, `all` = what the configuration has (the game last)
function check(own, all) {
  const have = n => all.some(s => s.defs.has(n)), haveLc = n => all.some(s => [...s.defs.keys()].some(k => k.toLowerCase() === n.toLowerCase()));
  const hasFile = p => { const k = norm(p); return all.some(s => s.files.has(k)); };
  const names = [], scripts = [];
  for (const s of own) {
    for (const [n, r] of s.refs) if (!have(n)) names.push({ name: n, case: haveLc(n), classes: r });
    for (const [n, d] of s.defs) for (const [a, v] of d.scripts) if (!hasFile(v)) scripts.push({ name: n, attr: a, script: v, file: d.file });
  }
  return { names, scripts };
}

function gameSource() { return source(GAME); }
function checkPort(dir, game) {
  const root = source(dir, "rulesets/"), out = [];
  const g = game || gameSource();
  out.push({ config: "root", ...check([root], [root, g]) });
  const rsDir = path.join(dir, "rulesets");
  for (const r of fs.existsSync(rsDir) ? fs.readdirSync(rsDir).sort() : []) {
    const layer = source(path.join(rsDir, r));
    // a root class that names something only the layer defines is the root's finding; the layer's own classes and commands are the layer's
    const res = check([layer], [root, layer, g]);
    const rootInLayer = check([root], [root, layer, g]);
    out.push({ config: `rulesets/${r}`, names: res.names, scripts: [...res.scripts, ...rootInLayer.scripts] });
  }
  return out;
}

// does the original mod define the command (a `<cmd name="X"`)? The mod's own files, unpacked: `original` of extras/<id>/audit.json when it is a folder, else the folders the ports were built from
// (.scratch/<id>-pristine, the HD + 1.40 + mod three-way, holds the mod's files). Only the files of a COMMANDS folder count.
const ORIG = { "asvrmod-vii-civs": "asvr-pristine", "community-mod-civs": "cm-pristine", "greek-civilization-mod": "greek-4-2-pristine-731819", "greek-mod-1-8": "../originals/greek-mod-1.8-flat", "imperivm-legacy": "legacy-pristine", "caesar-mod-civs": "caesar120-full" };
function origFolders(id) {
  const out = [], a = path.join(ROOT, "extras", id, "audit.json");
  if (fs.existsSync(a)) { const o = JSON.parse(fs.readFileSync(a, "utf8")).original; if (o && fs.existsSync(path.join(ROOT, o)) && fs.statSync(path.join(ROOT, o)).isDirectory()) out.push(path.join(ROOT, o)); }
  for (const c of [ORIG[id], `${id}-pristine`, `${id.replace(/-civs$/, "")}-pristine`]) if (c && fs.existsSync(path.join(ROOT, ".scratch", c))) out.push(path.join(ROOT, ".scratch", c));
  return [...new Set(out)];
}
// extras/<id>/audit.json "commandsOk": [{"name" | "script", "reason"}]: what the mod's own files already name without defining (neither the mod nor the game ships it): kept as the mod has it
function commandsOk(id) {
  const m = new Map(), f = path.join(ROOT, "extras", id, "audit.json");
  if (fs.existsSync(f)) for (const x of JSON.parse(fs.readFileSync(f, "utf8")).commandsOk || []) { if (!(x.name || x.script) || !x.reason) throw new Error(`${f}: commandsOk needs name or script, and reason`); m.set(x.name || x.script, x.reason); }
  return m;
}
const origCache = new Map();
function origDefs(folders) {
  if (!folders.length) return null;
  const key = folders.join("|");
  if (origCache.has(key)) return origCache.get(key);
  const m = new Map();
  for (const folder of folders) for (const f of walk(folder)) if (/\.xml$/i.test(f) && !/\.(sc|ent)\.xml$/i.test(f) && /[\\/]commands[\\/][^\\/]+$/i.test(f)) {
    for (const x of noComments(rd(f)).matchAll(/<cmd\b[^>]*>/gi)) { const n = attr(x[0], "name"); if (n && !m.has(n)) m.set(n, path.relative(folder, f)); }
  }
  origCache.set(key, m); return m;
}

function selfTest() {
  const os = require("os"), assert = (c, m) => { if (!c) throw new Error("self-test: " + m); };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "command-refs-")), w = (rel, s) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s, "latin1"); };
  const cls = (id, ...cmds) => `<class id="${id}"><defaultcmd target="X">${cmds.map(c => `<cmd name="${c}"/>`).join("")}</defaultcmd></class>`;
  w("game/DATA/COMMANDS/HERO.XML", `<commands><cmd name="move" groupverifier="data/subai/v.vs"/><!-- <cmd name="ghost"/> --></commands>`);
  w("game/DATA/SUBAI/V.VS", "");
  w("port/DATA/CLASSES/A.SC.XML", cls("A", "move", "own", "layered", "nowhere", "Move2"));
  w("port/DATA/COMMANDS/OWN.XML", `<commands><cmd name="own" groupverifier="data/subai/own.vs"/><cmd name="Move2" groupdispatch="data/subai/there.vs"/></commands>`);
  w("port/DATA/SUBAI/THERE.VS", "");
  w("port/rulesets/L/patches/DATA/COMMANDS/HERO.XML", `<patch><add select="/commands"><cmd name="layered"/><cmd name="lay2" onaddremovescript="data/subai/gone.vs"/></add></patch>`);
  w("port/rulesets/L/DATA/CLASSES/B.SC.XML", cls("B", "lay2", "nowhere"));
  const r = checkPort(path.join(tmp, "port"), source(path.join(tmp, "game")));
  const root = r.find(x => x.config === "root"), lay = r.find(x => x.config === "rulesets/L");
  assert(root.names.map(x => x.name).sort().join() === "layered,nowhere", `root names were ${root.names.map(x => x.name)}`);   // "ghost" is a comment; Move2 exists
  assert(root.scripts.length === 1 && root.scripts[0].script === "data/subai/own.vs", "root scripts");
  assert(lay.names.map(x => x.name).join() === "nowhere", `layer names were ${lay.names.map(x => x.name)}`);   // layered/lay2 exist in the layer, the root's `layered` is defined there
  assert(lay.scripts.length === 2 && lay.scripts.some(x => x.script === "data/subai/gone.vs") && lay.scripts.some(x => x.script === "data/subai/own.vs"), `layer scripts were ${JSON.stringify(lay.scripts)}`);
  assert(JSON.stringify(checkPort(path.join(tmp, "port"), source(path.join(tmp, "game")))) === JSON.stringify(r), "not deterministic");
  fs.rmSync(tmp, { recursive: true });
  console.log("self-test ok: name defined by the game, the pack, a layer's patch; one in a comment; a root name that only the layer defines; missing scripts; deterministic");
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) { selfTest(); process.exit(0); }
  const list = args.includes("--list"), oi = args.indexOf("--orig"), orig = oi >= 0 ? args[oi + 1] : null;
  const ids = args.filter((a, i) => !a.startsWith("--") && (oi < 0 || i !== oi + 1));
  const PORTED = path.join(ROOT, "ported");
  const dirs = (ids.length ? ids.map(i => fs.existsSync(i) ? path.resolve(i) : path.join(PORTED, i)) : fs.readdirSync(PORTED).map(d => path.join(PORTED, d)).filter(d => fs.existsSync(path.join(d, "rulesets")) && walk(path.join(d, "DATA", "CLASSES")).length)).sort();
  const game = gameSource(); let bad = 0;
  for (const d of dirs) {
    const id = path.basename(d), od = origDefs(orig ? [orig] : origFolders(id)), ok = commandsOk(id);
    for (const c of checkPort(d, game)) {
      // a PORT BUG is a name or script the original mod has and the port lost, or one nobody has looked at (no original, no entry in extras/<id>/audit.json "commandsOk")
      const names = c.names.map(x => ({ ...x, def: od ? od.get(x.name) : null, ok: ok.get(x.name) })), scripts = c.scripts.map(x => ({ ...x, ok: ok.get(x.script) }));
      const n = names.filter(x => !x.ok).length + scripts.filter(x => !x.ok).length; bad += n;
      console.log(`${id} [${c.config}]: ${names.length} command names nobody defines, ${scripts.length} scripts missing; port bugs or unclassified: ${n}`);
      const lines = [
        ...names.map(x => `NAME ${x.name}${x.case ? " (only differs in case)" : ""}: ${x.classes.length} classes, e.g. ${x.classes[0]}; ${x.ok ? `the mod's or the game's own (commandsOk: ${x.ok})` : x.def ? `the original mod DEFINES it in ${x.def}: PORT BUG` : od ? "the original mod does not define it either: UNCLASSIFIED (list it in commandsOk)" : "no original found: UNCLASSIFIED"}`),
        ...scripts.map(x => `SCRIPT ${x.name} ${x.attr}="${x.script}" (${x.file}) is in no file of the configuration; ${x.ok ? `the mod's own (commandsOk: ${x.ok})` : "UNCLASSIFIED"}`)];
      for (const l of lines.slice(0, list ? 1e9 : 14)) console.log("  " + l);
      if (lines.length > 14 && !list) console.log(`  ... ${lines.length - 14} more (--list)`);
    }
  }
  process.exit(bad ? 1 : 0);
}
module.exports = { source, check, checkPort, gameSource, origDefs };
