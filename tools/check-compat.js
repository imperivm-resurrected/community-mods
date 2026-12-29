#!/usr/bin/env node
// The cross-compatibility test (docs/plans/cross-compat-analysis.md, section 7): can these packages be enabled in ONE profile? Offline, no game needed.
//   node tools/check-compat.js --profile themes                 the 13 big mods, from ported/ (--packs <dir>[,<dir>]: other folders, e.g. "<game>/mods"; the first that has a package wins)
//   node tools/check-compat.js --packs <dir> --profile id,id    a list of folders of that dir (or a profile .json with "mods": [...])
//   node tools/check-compat.js --all                            every folder of the dir that has a mod.json
//   node tools/check-compat.js --self-test
// Options: --game <dir> (the HD folder; default $G or the Steam one: its paks give the game's own names and bytes), --lang english,spanish,italian (default all
// three: a root file at a game path depends on the language), --order id,id (default: the engine's order), --no-allow-tail, --detail (every file), --table
// (pair matrix), --json. Exit 0 = PASS, 1 = FAIL, 2 = could not run. A cache of hashes (by path, size, mtime) is kept in .scratch/ (git-ignored).
// It replays the engine's own rules of imperivm-resurrected dev-villoh after #115 / #118 (src/mods/: mods_manifest.cpp ScanMod, rootrules.cpp, modclash.cpp
// ClashAnalyze, mods_order.cpp IssuesOf, modrules.cpp IsGameplayPath, menuart.cpp IsMenuShellFile, volumes.cpp): identical bytes are not a clash, menu-skin paths
// and shell files are not clashes, volume names are turned into their real folder, a root file at a game path is ignored (and is a problem unless it is the game's
// own bytes) because only a ruleset of the pack could apply it, and only one package may carry an rle.mmp.tail (a known engine limit, reported apart).
// PASS asks more than the engine does: a path two packages ship with different bytes is a FAIL of any kind (the analysis, 7.3), not only the gameplay ones.
// Not replayed (said in the output): the values of the patches ("Changes the same values"), a damaged tail, rulesets as layers in use (none exists yet: a ruleset's
// folder is only left out of the root), a file inside a root .pak that a clash hides from the global rule.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..");
const THEMES = ["asvrmod-vii-civs", "caesar-mod-civs", "cgwar", "community-mod-civs", "greek-civilization-mod", "greek-mod-1-8", "greek-mod-2-3", "greek-mod-2-5-3", "greek-mod-2-6-1", "imperivm-legacy", "mci", "mediterranevm-3-6", "mediterranevm-alpha"];
const LANGS = ["english", "spanish", "italian"];
const STEAM = path.join(os.homedir(), ".local/share/Steam/steamapps/common/Imperivm - Great Battles of Rome HD");

// ---- the engine's path rules (modrules.cpp, volumes.h, rootrules.cpp, menuart.cpp) ----
const norm = s => s.replace(/\\/g, "/").toLowerCase().replace(/^\/+/, "");
const VOLUMES = [["gameres/", "ui/"], ["gameini/", "data/interface/"], ["commonres/", "ui/common/"], ["commonini/", "data/interface/common/"], ["menures/", "ui/menu/"], ["menuini/", "data/interface/menu/"], ["cursors/", "ui/cursors/"], ["editorres/", "ui/editor/"], ["editorini/", "data/interface/editor/"]];
const realPath = p => { const v = VOLUMES.find(x => p.startsWith(x[0])); return v ? v[1] + p.slice(v[0].length) : p; };
const gameplayPath = p => p.startsWith("data/") || /^(civs|specials|events|rules|modes|options|randommap|rulesets|randommapsettlements)\//.test(p) || (p.startsWith("packs/") && p.endsWith(".bfhp")) || (/^units\//.test(p) && p.endsWith(".xml")) || (/^(buildings|mapobjects|visuals)\//.test(p) && p.endsWith(".xml")) || (/^(units|buildings|mapobjects)\//.test(p) && p.endsWith(".pass"));
const contentPath = p => /^(scenarios|adventures|conquests|conquestmaps)\//.test(p);
const kindOf = p => gameplayPath(p) ? "gameplay" : contentPath(p) ? "content" : "cosmetic";
const ALLOWED = new Set(".pak .bfhp .xml .ini .vs .bmp .tga .png .jpg .wav .ogg .mp3 .rle .mmp .txt .json .loc .dat .sgt .dls .sty .avi .wmv .bik .fnt .ttf .md .pdf .html .htm .rtf .csv .sc .ent .cfg .lst .42 .usr .sdw .pass".split(" "));
const FORBIDDEN = new Set(".exe .dll .asi .bat .cmd .com .scr .ps1 .vbs .js .msi .sys .cpl .lnk .reg .jar .hta .wsf .pif".split(" "));
const allowed = rel => { const dot = rel.lastIndexOf("."), sl = rel.lastIndexOf("/"); if (dot < 0 || (sl >= 0 && dot < sl)) return true; const e = rel.slice(dot); return ALLOWED.has(e) || !FORBIDDEN.has(e); };
const isDoc = rel => !rel.includes("/") && /\.(txt|md|pdf|html|htm|rtf)$/.test(rel);
// RootIsMenuSkin(p): p is already the real path
function menuSkin(p) {
  if (p.startsWith("data/interface/menu/") || p.startsWith("ui/menu/")) return true;
  if (!p.startsWith("currentlang/") || p.indexOf("/", 12) >= 0) return false;
  const n = p.slice(12);
  return ["menubackground.bmp", "menu_16_9.bmp", "menu_4_3.bmp", "tips.xml", "help.xml"].includes(n) || (n.startsWith("logo") && n.endsWith(".bmp"));
}
// IsMenuShellFile(p)
function menuShell(p) {
  const parts = norm(p).split("/"), n = parts.length;
  if (n < 2) return false;
  const leaf = parts[n - 1], dir = parts[n - 2], up = n >= 3 ? parts[n - 3] : "";
  const is = (s, e) => leaf.length >= s.length + e.length && leaf.startsWith(s) && leaf.endsWith(e);
  if (!dir) return false;
  if ((dir === "menu" || dir === "menuini") && (is("mainmenu", ".ini") || is("menuback", ".ini"))) return true;
  const picture = is("menubackground", ".bmp") || is("menubackgroind", ".bmp") || is("logo", ".bmp") || is("loge", ".bmp") || leaf === "menu_16_9.bmp" || leaf === "menu_4_3.bmp";
  if (!picture) return false;
  return dir === "currentlang" || up === "local" || (dir === "menu" && (up === "ui" || up === "gameres")) || dir === "menures";
}
const deadPath = key => menuSkin(realPath(key)) || menuShell(key);

// ---- files, paks, hashes ----
function walk(dir, rel = "", out = [], depth = 0) {
  if (depth > 24) return out;
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel + e.name;
    if (e.isDirectory()) walk(dir, r + "/", out, depth + 1);                                  // a link to a folder is not a directory here: not followed, like the engine's
    else if (e.isFile() || e.isSymbolicLink()) { let s; try { s = fs.statSync(path.join(dir, r)); } catch { continue; } if (s.isFile()) out.push({ rel: norm(r), abs: path.join(dir, r), size: s.size, mtime: s.mtimeMs }); }
  }
  return out;
}
const ci = (dir, name) => { try { return fs.readdirSync(dir).find(f => f.toLowerCase() === name.toLowerCase()); } catch { return undefined; } };
// the index of a .pak (pak.cpp): header 0x28 bytes, the count at 0x20, then front-coded names with offset and size
function pakIndex(file) {
  const fd = fs.openSync(file, "r");
  try {
    const total = fs.fstatSync(fd).size;
    for (let want = Math.min(total, 4 << 20); ; want = Math.min(total, want * 4)) {
      const b = Buffer.alloc(want); fs.readSync(fd, b, 0, want, 0);
      if (want < 0x28 || b.toString("latin1", 0, 15) !== "HMMSYS PackFile") return null;
      const count = b.readUInt32LE(0x20), out = []; let p = 0x28, prev = "", ok = true;
      for (let i = 0; i < count; i++) {
        if (p + 2 > want) { ok = false; break; }
        const len = b[p], shared = b[p + 1];
        if (shared > len || shared > prev.length) return null;
        if (p + 2 + len - shared + 8 > want) { ok = false; break; }
        const name = prev.slice(0, shared) + b.toString("latin1", p + 2, p + 2 + len - shared); p += 2 + len - shared;
        out.push({ name, offset: b.readUInt32LE(p), size: b.readUInt32LE(p + 4) }); p += 8; prev = name;
      }
      if (ok) return out;
      if (want >= total) return null;
    }
  } finally { fs.closeSync(fd); }
}

const CACHE = path.join(ROOT, ".scratch", "check-compat-cache.json");
let cache = {}, cacheDirty = false;
try { cache = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch { cache = {}; }
function saveCache() { if (!cacheDirty) return; fs.mkdirSync(path.dirname(CACHE), { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify(cache)); }
function sha(file, offset, size, mtime) {                                                      // streaming: never the whole file in memory
  const key = `${file}|${offset}|${size}|${mtime}`;
  if (cache[key]) return cache[key];
  const h = crypto.createHash("sha256"), fd = fs.openSync(file, "r"), buf = Buffer.alloc(1 << 20);
  try { for (let left = size, at = offset; left > 0;) { const n = fs.readSync(fd, buf, 0, Math.min(buf.length, left), at); if (n <= 0) break; h.update(buf.subarray(0, n)); left -= n; at += n; } } finally { fs.closeSync(fd); }
  cacheDirty = true; return (cache[key] = h.digest("hex"));
}
const fileSha = f => sha(f.abs, 0, f.size, f.mtime);
const sameFile = (x, y) => !!x && !!y && x.size === y.size && (x.abs === y.abs || fileSha(x) === fileSha(y));   // an unknown file (inside a .pak) is never "the same"

// ---- the game's own names and bytes (mods_gamefiles.cpp) ----
function scanGame(dir) {
  const names = new Set(), refs = new Map();
  const add = (lang, name, file, offset, size, mtime) => { refs.set(lang + "\n" + name, { file, offset, size, mtime }); };
  const paks = d => { const x = ci(dir, d); return x ? fs.readdirSync(path.join(dir, x)).filter(f => /\.pak$/i.test(f)).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1).map(f => path.join(dir, x, f)) : []; };
  let npaks = 0;
  for (const f of paks("Packs")) { const ix = pakIndex(f); if (!ix) continue; npaks++; const m = fs.statSync(f).mtimeMs; for (const e of ix) { const n = realPath(norm(e.name)); names.add(n); add("", n, f, e.offset, e.size, m); } }
  for (const f of paks("local")) {
    const ix = pakIndex(f); if (!ix) continue; npaks++; const m = fs.statSync(f).mtimeMs, lang = path.basename(f).split(/[_.]/)[0].toLowerCase();
    for (const e of ix) { const n = realPath(norm(e.name)); if (n.startsWith("currentlang/")) { names.add(n); add(lang, n, f, e.offset, e.size, m); } }
  }
  for (const [d, pre] of [["Units", "units/"], ["Currentlang", "currentlang/"]]) { const x = ci(dir, d); if (x) for (const f of walk(path.join(dir, x))) { const n = realPath(pre + f.rel); names.add(n); add("", n, f.abs, 0, f.size, f.mtime); } }
  return { names, refs, npaks };
}
const gameSame = (game, real, lang, f) => {
  const r = (lang && game.refs.get(lang + "\n" + real)) || game.refs.get("\n" + real);
  return !!r && r.size === f.size && sha(r.file, r.offset, r.size, r.mtime) === fileSha(f);
};

// ---- a package (mods_manifest.cpp ReadManifest + ScanMod) ----
function readPackage(dir, folder) {
  const base = path.join(dir, folder), mj = path.join(base, "mod.json"), p = { folder, dir: base, problems: [] };
  let j = {};
  if (fs.existsSync(mj)) { try { j = JSON.parse(fs.readFileSync(mj, "utf8")); } catch (e) { p.problems.push("mod.json has errors: " + e.message); } }
  const ids = x => (Array.isArray(x) ? x : []).map(v => typeof v === "string" ? v : v && v.id).filter(Boolean);
  p.id = j.id || (folder.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "mod");
  p.name = typeof j.name === "string" ? j.name : (j.name && (j.name.english || Object.values(j.name)[0])) || folder;
  p.version = j.version || ""; p.requires = ids(j.requires); p.loadAfter = ids(j.loadAfter); p.loadBefore = ids(j.loadBefore); p.incompatible = ids(j.incompatibleWith);
  p.declaredKind = { cosmetic: 0, content: 1, rules: 2 }[String(j.kind || "").toLowerCase()];
  p.layers = (Array.isArray(j.rulesets) ? j.rulesets : []).filter(v => v && typeof v === "object" && v.id).map(v => ({ id: v.id, path: norm(v.path || "rulesets/" + v.id).replace(/\/+$/, "") }));
  p.files = walk(base);
  return p;
}
// What the root adds up to for one game language
function derive(p, lang, game) {
  const S = { paths: new Set(), loose: new Map(), rootLoose: [], byLang: {}, forbidden: [], tail: false, gameplay: false, content: false, layerGameplay: false, documents: 0, count: 0 };
  for (const f of p.files) {
    const layer = p.layers.find(l => f.rel.startsWith(l.path + "/")), rel = layer ? f.rel.slice(layer.path.length + 1) : f.rel;
    if (rel === "mod.json" || rel === ".fingerprint" || rel.startsWith(".")) continue;
    S.count++;
    if (layer) { if (gameplayPath(rel) || rel.startsWith("data/")) S.layerGameplay = true; continue; }       // a ruleset: left out of the root (none is in use)
    if (rel === "hidden.txt") continue;
    if (rel === "rle.mmp.tail") { S.tail = true; continue; }
    if (!allowed(rel)) { S.forbidden.push(f.rel); continue; }
    if (rel.startsWith("themes/") || /^credits\/(english|spanish|italian)\.txt$/.test(rel)) continue;   // themes and credits are read per package (the engine shows a section of each: sdk/languages.md "Credits"), never a clash
    const top = rel.indexOf("/", 6) < 0, inPacks = rel.startsWith("packs/") && top, inLocal = rel.startsWith("local/") && top;
    if (isDoc(rel)) { S.documents++; continue; }
    if (rel.startsWith("loc/")) continue;
    if (rel.startsWith("patches/")) { const t = rel.slice(8); S.gameplay = S.gameplay || gameplayPath(t); S.content = S.content || contentPath(t); continue; }
    if (rel.startsWith("local/") && !inLocal) {
      const sl = rel.indexOf("/", 6), code = rel.slice(6, sl), cl = "currentlang/" + rel.slice(sl + 1);
      (S.byLang[code] = S.byLang[code] || []).push({ path: cl, f });
      if (code === lang) { S.paths.add(cl); S.loose.set(cl, f); }
      continue;
    }
    if ((inPacks || inLocal) && rel.endsWith(".pak")) {
      if (inLocal && !rel.slice(6).startsWith(lang)) continue;
      for (const e of pakIndex(f.abs) || []) { const n = norm(e.name); S.paths.add(n); S.gameplay = S.gameplay || gameplayPath(n); S.content = S.content || contentPath(n); }
      continue;
    }
    S.paths.add(rel); S.loose.set(rel, f); S.rootLoose.push({ path: rel, f });
    S.gameplay = S.gameplay || gameplayPath(rel); S.content = S.content || contentPath(rel);
  }
  S.noGameFiles = S.count === S.documents && !p.requires.length;
  let kind = S.gameplay || S.layerGameplay ? 2 : S.content ? 1 : 0;
  if (p.declaredKind !== undefined && p.declaredKind > kind) kind = p.declaredKind;
  S.kind = kind;
  // RootGlobalFiles: the loose files whose real path the game has (a menu-skin path is exempt); of the game's language, and of every language
  const global = list => list.filter(x => game.names.has(realPath(x.path)) && !menuSkin(realPath(x.path)));
  S.globalLoose = kind === 2 ? global([...S.loose].map(([path, f]) => ({ path, f }))) : [];
  S.globalAll = kind === 2 ? [...global(S.rootLoose).map(x => ({ ...x, lang: "" })), ...Object.entries(S.byLang).flatMap(([code, l]) => global(l).map(x => ({ ...x, lang: code })))] : [];
  return S;
}

// The root files of one package that replace the game's (every language), for the build tools that drop them (tools/lib/drop-ignored.js):
// [{ rel (as check-compat prints it), abs, same: the game's own bytes }]
function rootGlobals(dir, folder, game) {
  const p = readPackage(dir, folder), S = derive(p, "english", game), seen = new Map();
  for (const g of S.globalAll) {
    const rel = g.lang && g.path.startsWith("currentlang/") ? `local/${g.lang}/${g.path.slice(12)}` : g.path;
    if (!seen.has(g.f.abs)) seen.set(g.f.abs, { rel, abs: g.f.abs, same: gameSame(game, realPath(g.path), g.lang, g.f) });
  }
  saveCache();
  return [...seen.values()].sort((a, b) => (a.rel < b.rel ? -1 : 1));
}

// ---- the order (modorder.cpp) ----
function orderOf(pk, forced) {
  const fold = s => String(s).toLowerCase(), names = (list, id) => !!id && list.some(x => fold(x) === fold(id));
  if (forced) return forced.map(id => pk.find(p => fold(p.id) === fold(id) || fold(p.folder) === fold(id))).filter(Boolean);
  const above = p => [...p.requires, ...p.loadAfter], mustBeAbove = (a, b) => names(above(a), b.id) || names(b.loadBefore, a.id);
  const base = [...pk].sort((a, b) => (a.S.kind - b.S.kind) || (fold(a.id) < fold(b.id) ? -1 : fold(a.id) > fold(b.id) ? 1 : 0) || (fold(a.folder) < fold(b.folder) ? -1 : 1));
  const out = [], placed = new Set();
  while (out.length < base.length) {
    const next = base.find(i => !placed.has(i) && !base.some(j => !placed.has(j) && j !== i && mustBeAbove(j, i))) || base.find(i => !placed.has(i));
    placed.add(next); out.push(next);
  }
  return out;
}

// ---- the clash (modclash.cpp ClashAnalyze) ----
function clash(ordered) {
  const n = ordered.length, owners = new Map(), spelling = new Map();
  ordered.forEach((p, i) => {
    const ignored = new Set(p.S.globalLoose.map(x => x.path));
    for (const raw of [...p.S.paths].sort()) {
      if (ignored.has(raw)) continue;
      const key = realPath(raw); if (deadPath(key)) continue;
      const isLoose = p.S.loose.has(raw), file = isLoose ? p.S.loose.get(raw) : null, list = owners.get(key) || owners.set(key, []).get(key);
      if (!spelling.has(key)) spelling.set(key, raw);
      const last = list[list.length - 1];
      if (last && last.mod === i) { last.loose = last.loose || isLoose; if (last.file !== file) last.file = null; }
      else list.push({ mod: i, loose: isLoose, file });
    }
  });
  const declares = p => [...p.requires, ...p.loadAfter, ...p.loadBefore], fold = s => String(s).toLowerCase();
  const declared = (a, b) => declares(a).some(x => fold(x) === fold(b.id)) || declares(b).some(x => fold(x) === fold(a.id));
  const pairs = new Map(), files = [], matrix = new Map(); let identicalShared = 0;
  const pk = (a, b) => (a < b ? a + "," + b : b + "," + a);
  const pair = (a, b) => { const k = pk(a, b); if (!pairs.has(k)) pairs.set(k, { a: Math.min(a, b), b: Math.max(a, b), files: 0, gameplay: 0, content: 0, cosmetic: 0, problem: false, differ: 0, unknown: 0, sample: [] }); return pairs.get(k); };
  for (const [key, list] of owners) {
    if (list.length < 2) continue;
    const kind = kindOf(key); let fallback = list[0].mod; for (const w of list) if (w.loose) { fallback = w.mod; break; }
    for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {          // the matrix counts every shared path, identical or not
      const m = matrix.get(pk(list[x].mod, list[y].mod)) || matrix.set(pk(list[x].mod, list[y].mod), { shared: 0, hard: 0, same: 0 }).get(pk(list[x].mod, list[y].mod));
      m.shared++; if (sameFile(list[x].file, list[y].file)) m.same++; else if (kind === "gameplay") m.hard++;
    }
    if (list.every(w => sameFile(w.file, list[0].file))) { identicalShared++; continue; }     // the same bytes are one file: no pair, no winner, no problem
    for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
      if (sameFile(list[x].file, list[y].file)) continue;
      const pr = pair(list[x].mod, list[y].mod); pr.files++; pr[kind]++;
      if (list[x].file && list[y].file) pr.differ++; else pr.unknown++;
      if (pr.sample.length < 3) pr.sample.push(spelling.get(key));
      const a = list[x].mod, b = list[y].mod, patched = a !== fallback && b !== fallback && declared(ordered[fallback], ordered[a]) && declared(ordered[fallback], ordered[b]);
      if (kind === "gameplay" && !patched && !declared(ordered[a], ordered[b])) pr.problem = true;
    }
    files.push({ key, path: spelling.get(key), kind, fallback, owners: list.map(w => w.mod) });
  }
  for (const pr of pairs.values()) pr.declared = declared(ordered[pr.a], ordered[pr.b]);
  // wins and loses as the Content screen counts them: per overlapping package, over the files they both have
  const wl = ordered.map(() => ({ wins: 0, loses: 0, pairs: 0 }));
  for (const pr of pairs.values()) {
    wl[pr.a].pairs++; wl[pr.b].pairs++;
    for (const f of files) if (f.owners.includes(pr.a) && f.owners.includes(pr.b)) for (const m of [pr.a, pr.b]) { if (f.fallback === m) wl[m].wins++; else if (f.fallback === (m === pr.a ? pr.b : pr.a)) wl[m].loses++; }
  }
  return { pairs: [...pairs.values()], files, wl, matrix, identicalShared, n };
}

// ---- one language ----
function analyse(pk, game, lang, o) {
  for (const p of pk) p.S = derive(p, lang, game);
  const good = pk.filter(p => !p.S.forbidden.length);                                          // a package with a disallowed file is not loaded at all
  const ordered = orderOf(good, o.order), res = clash(ordered);
  const problems = new Map(pk.map(p => [p.folder, []])), add = (p, t) => problems.get(p.folder).push(t);
  const out = { lang, packages: pk.map(p => ({ folder: p.folder, id: p.id, name: p.name, kind: p.S.kind, tail: p.S.tail })), order: ordered.map(p => p.folder), identicalShared: res.identicalShared, hard: [], differing: [], soft: [], ignored: [], tail: [], matrix: [], files: res.files.map(f => ({ path: f.path, kind: f.kind, served: ordered[f.fallback].folder, owners: f.owners.map(i => ordered[i].folder) })) };
  for (const p of pk) {
    for (const f of p.S.forbidden.slice(0, 1)) add(p, `contains a disallowed file (${f}): it would not be loaded`);
    for (const t of p.problems) add(p, t);
    if (p.S.noGameFiles) add(p, "empty content pack");
    for (const id of p.requires) if (!pk.some(q => q.id.toLowerCase() === id.toLowerCase())) add(p, `needs "${id}", not in the profile`);
    for (const id of p.incompatible) if (pk.some(q => q !== p && q.id.toLowerCase() === id.toLowerCase())) add(p, `incompatibleWith ${id}`);
  }
  for (const pr of res.pairs) {
    const A = ordered[pr.a], B = ordered[pr.b], row = { a: A.folder, b: B.folder, files: pr.files, gameplay: pr.gameplay, content: pr.content, cosmetic: pr.cosmetic, differ: pr.differ, unknown: pr.unknown, declared: pr.declared, sample: pr.sample };
    (pr.gameplay ? out.hard : out.differing).push(row);
    const t = `${pr.gameplay ? "gameplay files" : "files"} with other bytes shared with ${B.folder}`;
    add(A, t.replace(B.folder, B.folder)); add(B, t.replace(B.folder, A.folder));
  }
  out.soft = ordered.map((p, i) => ({ folder: p.folder, wins: res.wl[i].wins, loses: res.wl[i].loses, pairs: res.wl[i].pairs }));
  for (const p of pk) {
    if (!p.S.globalAll.length) continue;
    const seen = new Set(), same = [], differ = [];
    for (const g of p.S.globalAll) {
      const rel = g.lang && g.path.startsWith("currentlang/") ? `local/${g.lang}/${g.path.slice(12)}` : g.path;
      if (seen.has(rel)) continue; seen.add(rel);
      (gameSame(game, realPath(g.path), g.lang, g.f) ? same : differ).push(rel);
    }
    out.ignored.push({ folder: p.folder, inLanguage: p.S.globalLoose.length, differ: differ.sort(), same: same.sort() });
    if (differ.length) add(p, `${differ.length} rule files of its root replace the game's and are ignored`);
  }
  const tails = pk.filter(p => p.S.tail);
  for (const p of tails) out.tail.push({ folder: p.folder, others: tails.filter(q => q !== p).map(q => q.folder) });
  if (!o.allowTail) for (const p of tails) if (tails.length > 1) add(p, `rle.mmp.tail: ${tails.length - 1} other package(s) also have one`);
  out.problems = Object.fromEntries([...problems].map(([k, v]) => [k, v]));
  out.matrix = [...res.matrix].map(([k, v]) => { const [a, b] = k.split(",").map(Number); return { a: ordered[a].folder, b: ordered[b].folder, ...v }; });
  out.pass = [...problems.values()].every(v => !v.length);
  return out;
}

// ---- output ----
const first = (l, n = 3) => l.slice(0, n).join(", ") + (l.length > n ? ` (+${l.length - n})` : "");
function print(rs, o) {
  const w = s => console.log(s), N = o.pk.length;
  w(`check-compat: ${N} packages, game ${o.game.names.size} names from ${o.game.npaks} packs; languages ${rs.map(r => r.lang).join(", ")}; tails ${o.allowTail ? "allowed (known engine limit)" : "fail"}`);
  w("not replayed: the values of patches, damaged tails, rulesets in use");
  const ignoredAll = new Map();
  for (const r of rs) {
    w(`\n== ${r.lang}: ${r.pass ? "PASS" : "FAIL"} (load order ${r.order.map(f => f.replace(/-civs$/, "")).join(" > ")})`);
    w(`hard clashes (gameplay paths, other bytes): ${r.hard.length} pairs; other paths with other bytes: ${r.differing.length} pairs; identical shared paths served once: ${r.identicalShared}`);
    for (const x of [...r.hard.map(h => ["HARD", h]), ...r.differing.map(h => ["DIFF", h])]) w(`  ${x[0]} ${x[1].a} <-> ${x[1].b}: ${x[1].files} files (${x[1].gameplay} gameplay, ${x[1].content} content, ${x[1].cosmetic} cosmetic), bytes differ in ${x[1].differ}${x[1].unknown ? `, unknown (inside a .pak) ${x[1].unknown}` : ""}${x[1].declared ? " [declared order: engine silent]" : ""}; ${first(x[1].sample)}`);
    w(`root files at game paths in ${r.lang} (the number the engine log prints): ${r.ignored.filter(g => g.inLanguage).map(g => `${g.folder.replace(/-civs$/, "")} ${g.inLanguage}`).join(", ") || "none"}`);
    for (const g of r.ignored) { if (!ignoredAll.has(g.folder)) ignoredAll.set(g.folder, { differ: new Set(), same: new Set() }); g.differ.forEach(x => ignoredAll.get(g.folder).differ.add(x)); g.same.forEach(x => ignoredAll.get(g.folder).same.add(x)); }
    if (o.table) { w("pair matrix (shared / hard / identical):"); for (const m of r.matrix) w(`  ${m.a} ${m.b} ${m.shared}/${m.hard}/${m.same}`); }
  }
  w("\n== root files at game paths (language independent: the union over the languages), ignored by the engine without a ruleset");
  let anyRoot = false;
  for (const [folder, g] of ignoredAll) {
    anyRoot = true; const d = [...g.differ].sort(), s = [...g.same].sort(), seg = {};
    for (const x of d) { const t = x.split("/").slice(0, 2).join("/"); seg[t] = (seg[t] || 0) + 1; }
    w(`  ${folder}: ${d.length} lost rule files (PROBLEM), ${s.length} the game's own bytes (drop them)`);
    if (d.length) w(`    lost: ${o.detail ? "\n      " + d.join("\n      ") : first(d, 5)}${!o.detail && d.length > 5 ? "; by folder " + first(Object.entries(seg).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + " " + v), 6) : ""}`);
    if (s.length) w(`    same: ${o.detail ? "\n      " + s.join("\n      ") : first(s, 5)}`);
  }
  if (!anyRoot) w("  none");
  const tails = rs[0].tail;
  w(`\n== rle.mmp.tail: ${tails.length} package(s) carry one${tails.length > 1 ? `: ${tails.map(t => t.folder).join(", ")} (each reports the other ${tails.length - 1}: the engine allows one)` : ""}`);
  w("\n== per package");
  for (const p of o.pk) {
    const states = rs.map(r => r.problems[p.folder] || []), all = [...new Set(states.flat())], soft = rs[0].soft.find(s => s.folder === p.folder);
    w(`  ${all.length ? "FAIL" : "PASS"}  ${p.folder}${soft ? `  overlaps ${soft.pairs}, wins ${soft.wins} loses ${soft.loses}` : ""}${rs[0].packages.find(x => x.folder === p.folder).tail ? "  [tail]" : ""}`);
    for (const t of all.slice(0, o.detail ? 99 : 4)) w(`        ${t}`);
  }
  const fail = rs.filter(r => !r.pass).length;
  w(`\n${fail ? "FAIL" : "PASS"}: ${rs.length - fail} of ${rs.length} languages pass`);
}

function run(args) {
  const val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const dirs = (val("--packs") || path.join(ROOT, "ported")).split(",").map(d => path.resolve(d)), gameDir = val("--game") || process.env.G || STEAM;
  const langs = (val("--lang") || LANGS.join(",")).split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  const o = { order: val("--order") && val("--order").split(","), allowTail: !args.includes("--no-allow-tail"), detail: args.includes("--detail"), table: args.includes("--table") };
  let folders;
  if (args.includes("--all")) folders = [...new Set(dirs.flatMap(dir => fs.readdirSync(dir).filter(d => fs.existsSync(path.join(dir, d, "mod.json")))))].sort();
  else {
    const pr = val("--profile"); if (!pr) { console.error("usage: node tools/check-compat.js [--packs <dir>] (--profile themes|id,id|file.json | --all) [--game <dir>] [--lang l,l] [--order ids] [--no-allow-tail] [--detail] [--table] [--json] | --self-test"); return 2; }
    if (pr === "themes") folders = THEMES;
    else if (fs.existsSync(pr) && fs.statSync(pr).isFile()) folders = JSON.parse(fs.readFileSync(pr, "utf8")).mods;
    else folders = pr.split(",").map(s => s.trim()).filter(Boolean);
  }
  const where = f => dirs.find(d => fs.existsSync(path.join(d, f, "mod.json")));
  const missing = folders.filter(f => !where(f));
  if (missing.length) { console.error(`not in ${dirs.join(" or ")}: ${missing.join(", ")}`); return 2; }
  if (!fs.existsSync(gameDir)) { console.error(`game folder not found: ${gameDir} (--game or G=)`); return 2; }
  const game = scanGame(gameDir); if (!game.npaks) { console.error(`no game paks in ${gameDir}`); return 2; }
  const pk = folders.map(f => readPackage(where(f), f)), rs = langs.map(l => analyse(pk, game, l, o));
  saveCache();
  if (args.includes("--json")) console.log(JSON.stringify({ packages: pk.map(p => ({ folder: p.folder, id: p.id })), results: rs }, null, 1));
  else print(rs, { ...o, pk, game });
  return rs.every(r => r.pass) ? 0 : 1;
}

// ---- self-test: a synthetic game and synthetic packages, one case of each rule ----
function pakFile(file, pairs) {                                                                // pairs: [[name, text]], sorted and front-coded like the game's
  const entries = Object.fromEntries(pairs.map(([n, t]) => [n, Buffer.from(t)])), names = Object.keys(entries).sort(), head = Buffer.alloc(0x28); head.write("HMMSYS PackFile\n", 0, "latin1"); head.writeUInt32LE(names.length, 0x20);
  let prev = "", idx = [], size = 0; const rows = names.map(n => { let s = 0; while (s < n.length && s < prev.length && n[s] === prev[s] && s < 255) s++; prev = n; const tail = Buffer.from(n.slice(s), "latin1"); size += 2 + tail.length + 8; return { n, s, tail }; });
  let at = 0x28 + size; const data = [];
  for (const r of rows) { const d = entries[r.n], b = Buffer.alloc(2 + r.tail.length + 8); b[0] = r.n.length; b[1] = r.s; r.tail.copy(b, 2); b.writeUInt32LE(at, 2 + r.tail.length); b.writeUInt32LE(d.length, 6 + r.tail.length); idx.push(b); data.push(d); at += d.length; }
  fs.writeFileSync(file, Buffer.concat([head, ...idx, ...data]));
}
function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "check-compat-")), eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`self-test: ${m}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`); };
  try {
    const G = path.join(tmp, "game"), P = path.join(tmp, "mods"), put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
    fs.mkdirSync(path.join(G, "Packs"), { recursive: true }); fs.mkdirSync(path.join(G, "local"), { recursive: true });
    pakFile(path.join(G, "Packs", "data.pak"), [["DATA\\CLASSES\\BASE.SC.XML", "game base"], ["UI\\ICONS\\X.BMP", "game icon"]]);
    pakFile(path.join(G, "local", "english.pak"), [["CURRENTLANG\\CREDITS.TXT", "game credits"], ["CURRENTLANG\\VOICES\\V.WAV", "game voice"]]);
    pakFile(path.join(G, "local", "spanish.pak"), [["CURRENTLANG\\CREDITS.TXT", "game credits"]]);
    const mod = (id, extra = {}) => put(path.join(P, id, "mod.json"), JSON.stringify({ id, name: id, ...extra }));
    for (const id of ["aa", "bb", "cc", "dd", "ee"]) mod(id);
    // aa and bb: same gameplay path, other bytes -> HARD; same unit class, same bytes -> nothing; same icon through a volume name, other bytes -> DIFF (cosmetic)
    put(P + "/aa/DATA/CLASSES/HOPLITE.SC.XML", "A"); put(P + "/bb/data/classes/hoplite.sc.xml", "B");
    put(P + "/aa/data/classes/same.sc.xml", "same"); put(P + "/bb/data/classes/same.sc.xml", "same"); put(P + "/cc/data/classes/same.sc.xml", "same");
    put(P + "/aa/gameres/icons/hero.bmp", "1"); put(P + "/cc/ui/icons/hero.bmp", "2");
    // menu skin and shell paths never clash
    put(P + "/aa/ui/menu/frame.bmp", "1"); put(P + "/bb/ui/menu/frame.bmp", "2"); put(P + "/aa/menuini/mainmenu.ini", "1"); put(P + "/bb/menuini/mainmenu.ini", "2"); put(P + "/aa/currentlang/menubackground.bmp", "1"); put(P + "/bb/local/english/menubackground.bmp", "2");
    // cc: a root file at a game path with other bytes (lost: PROBLEM) and one with the game's bytes (drop); the same file only in a language folder
    put(P + "/cc/data/classes/base.sc.xml", "cc base"); put(P + "/cc/ui/icons/x.bmp", "game icon"); put(P + "/cc/local/spanish/credits.txt", "mine"); put(P + "/cc/local/spanish/voices/own.wav", "own");
    // dd: another package's tail, ee: two tails -> engine limit
    put(P + "/dd/rle.mmp.tail", "t"); put(P + "/aa/rle.mmp.tail", "t");
    put(P + "/ee/data/classes/ee.sc.xml", "ee"); put(P + "/ee/mod.exe", "x");
    const base = { order: undefined, allowTail: true }, game = scanGame(G), pk = ["aa", "bb", "cc", "dd"].map(f => readPackage(P, f));
    eq(game.names.size, 4, "the game's names (credits.txt is one name for both languages)");
    const en = analyse(pk, game, "english", base);
    eq(en.hard.map(h => [h.a, h.b, h.files, h.differ]), [["aa", "bb", 1, 1]], "one hard pair (the same bytes and the skin paths are not clashes)");
    eq(en.differing.map(h => [h.a, h.b, h.files]), [["aa", "cc", 1]], "one cosmetic pair (gameres/ and ui/ are one path)");
    eq(en.identicalShared, 1, "identical shared paths");
    const cc = en.ignored.find(g => g.folder === "cc");
    eq(cc.differ, ["data/classes/base.sc.xml", "local/spanish/credits.txt"], "the lost files are over every language, so the list does not move with the game's language");
    eq(cc.same, ["ui/icons/x.bmp"], "english: the game's own bytes");
    const es = analyse(pk, game, "spanish", base).ignored.find(g => g.folder === "cc");
    eq(es.differ, cc.differ, "spanish gives the same list (voices/own.wav is not at a game path)");
    eq(en.tail.map(t => t.folder), ["aa", "dd"], "two tails");
    eq([en.pass, en.problems.dd.length], [false, 0], "a tail is allowed by default");
    eq(analyse(pk, game, "english", { ...base, allowTail: false }).problems.dd.length, 1, "--no-allow-tail reports it");
    // a clean set passes; a package with an .exe is out
    eq(analyse(["cc"].map(f => readPackage(P, f)), game, "english", base).pass, false, "cc alone still has a lost file");
    eq(analyse(["dd"].map(f => readPackage(P, f)), game, "english", base).pass, true, "a clean package passes");
    eq(analyse([readPackage(P, "ee")], game, "english", base).pass, false, "a disallowed file fails");
    // the order: bb loadAfter aa puts bb above aa and declares the pair: the engine is silent, check-compat still reports the differing bytes
    mod("bb", { loadAfter: ["aa"] });
    const declared = analyse(["aa", "bb"].map(f => readPackage(P, f)), game, "english", base);
    eq([declared.hard[0].declared, declared.pass], [true, false], "a declared order does not make different bytes compatible");
    console.log("self-test ok: hard pair, same bytes, volume names, menu skin, root files at game paths per language, tails, disallowed files, load order");
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) { try { selfTest(); } catch (e) { console.error(e.message); process.exit(1); } process.exit(0); }
  try { process.exitCode = run(args); } catch (e) { console.error(e.stack || e.message); process.exitCode = 2; }
}
module.exports = { STEAM, rootGlobals, run, analyse, scanGame, readPackage, selfTest, menuSkin, menuShell, realPath, pakIndex };
