#!/usr/bin/env node
// Publishes the plain maps, adventures and conquests of MODS.md that are not on GameBanana yet, through a GameBanana client
// that is NOT in this repo: GAMEBANANA_CLIENT=<path to its gamebanana.js>. No cookie or session ever touches this repo.
//
//   node tools/publish-gamebanana.js --dry-run              plan for every row: what is published, what is skipped and why. Sends nothing.
//   node tools/publish-gamebanana.js --only=id,id           restrict to these mods
//   node tools/publish-gamebanana.js --max N [--delay S]    publish at most N mods (default 1; S >= 30, default 30). Stops at the first error.
//   node tools/publish-gamebanana.js --preview [--only=..]  write the new description of every pending and published mod to <GBPUBLISH_DIR>/desc-preview/<id>.html. Sends nothing.
//   node tools/publish-gamebanana.js --update-descriptions [--only=..] [--max N] [--delay S]   body-only update of the mods of the state file (S >= 180, default 180)
//   node tools/publish-gamebanana.js --verify-descriptions   after the updates, once the read API's cache has expired: new text in place, title/files/screenshots/credits/tags unchanged
//   node tools/publish-gamebanana.js --verify               check every mod of the state file against GameBanana's read API (nothing is written)
//
// Scope (maintainer): ONLY plain maps/adventures/conquests: Type `wrap`, a folder with nothing but scenarios/adventures/conquests/
// conquestmaps/movies, not in docs/BIG-MODS.md, not `redistributable: false`, Permission not ❌. Big mods are not published yet.
// Where things are (override with env):
//   GBPUBLISH_DIR  (~/gbpublish)       state.json (id -> {status, gbId, url, error}), cache/ (release zips), work/<id>/ (client input, deleted after publish)
//   ORIGINALS      (<repo>/originals)  the downloads: screenshots live in originals/**/<name>/screenshots/
// The mod's zip is the one of the latest `mods-*` release (tools/release-ported.js): the same bytes players get from the repo.
// Idempotent: a mod that has a state entry is never sent again. `publishing` (a crash in the middle) needs a look by hand.
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto"), { execFileSync, spawnSync } = require("child_process");
const ROOT = path.join(__dirname, "..");
const { describe } = require("./lib/gb-describe.js");
const args = process.argv.slice(2), has = f => args.includes(f), val = (f, d) => (args.find(a => a.startsWith(f + "=")) || "").slice(f.length + 1) || (args.includes(f) ? args[args.indexOf(f) + 1] : d);
const DIR = process.env.GBPUBLISH_DIR || path.join(os.homedir(), "gbpublish");
const ORIG = process.env.ORIGINALS || path.join(ROOT, "originals");
const CLIENT = process.env.GAMEBANANA_CLIENT;
const GAME = 26069, MAXTITLE = 50, MAXSHOTS = 6, MAXIMG = 6.1 * 2 ** 20, MAXZIP = 1.6 * 2 ** 30;
const STATE = path.join(DIR, "state.json"), CACHE = path.join(DIR, "cache"), WORK = path.join(DIR, "work");
const dry = has("--dry-run"), only = (val("--only", "") || "").split(",").filter(Boolean);
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
fs.mkdirSync(CACHE, { recursive: true }); fs.mkdirSync(WORK, { recursive: true });

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { if (d !== undefined && e.code === "ENOENT") return d; throw new Error(`${f}: ${e.message}`); } };
const state = readJson(STATE, {});
const save = () => { fs.writeFileSync(STATE + ".tmp", JSON.stringify(state, null, 1)); fs.renameSync(STATE + ".tmp", STATE); };
const sh = (c, a, o = {}) => execFileSync(c, a, { encoding: "utf8", maxBuffer: 2 ** 26, stdio: ["ignore", "pipe", "pipe"], ...o }).trim();
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const normLoose = s => norm(String(s).replace(/\([^)]*\)|\[[^\]]*\]/g, " "));
const slug = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// The read API sometimes answers 200 with an empty body for a minute: a GET is safe to repeat, so wait and retry before failing.
const get = async url => {
  for (let i = 0; ; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    const text = await r.text();
    try { return JSON.parse(text); } catch (e) { if (i >= 3) throw new Error(`empty or invalid JSON from ${url}`); await new Promise(res => setTimeout(res, 20000 * (i + 1))); }
  }
};

// ---- the table: rows -> ported id (the way tools/sync-table.js does it)
const ported = readJson(path.join(ROOT, "raw/ported.json")), discord = readJson(path.join(ROOT, "raw/discord-entries.json"));
const byDiscord = Object.fromEntries(discord.map(e => [e.discord, `${e.channel}/${e.slug}`])), bySource = {};
for (const [id, arg] of Object.entries(ported)) bySource[arg.split(" --")[0]] = id;
function rows() {
  const out = []; let H = null, section = "";
  for (const l of fs.readFileSync(path.join(ROOT, "docs/MODS.md"), "utf8").split("\n")) {
    if (l.startsWith("| # |")) { H = l.split("|").map(s => s.trim()); continue; }
    if (l.startsWith("## ")) section = l;
    const c = l.split("|"); if (!H || !/^\s*\d+\s*$/.test(c[1] || "")) continue;
    const r = Object.fromEntries(H.map((h, i) => [h, (c[i] || "").trim()]));
    const d = (r.Source.match(/\((https:\/\/discord\.com\/channels\/[^)]+)\)/) || [])[1];
    const t = (r.Source.match(/foroactivo\.com\/t(\d+)-/) || [])[1];
    const a = d ? byDiscord[d] : t ? `forum/t${t}` : /forumcommunity\.net/.test(r.Source) ? `it/${slug(r.Name)}` : null;
    const own = (r.Name.match(/\(([a-z0-9-]+)\)\s*$/) || [])[1];
    r.id = (a && bySource[a]) || (own && ported[own] ? own : null);
    r.saga = /saga/i.test(section);
    out.push(r);
  }
  return out;
}

// ---- the release that holds the zips (tools/release-ported.js): directory.json + <id>-<version>.zip
function directory() {
  const f = path.join(CACHE, "directory.json");
  if (!fs.existsSync(f) || has("--refresh")) {
    const tag = sh("gh", ["release", "list", "--limit", "1", "--json", "tagName", "--jq", ".[0].tagName"]);
    sh("gh", ["release", "download", tag, "--pattern", "directory.json", "--output", f, "--clobber"]);
  }
  return Object.fromEntries(readJson(f).mods.map(m => [m.id, m]));
}
function zipOf(m) { // verified against the sha256 of directory.json; a split zip (> 1.9 GB) is never in scope
  if (m.files.length !== 1) throw new Error("zip in parts");
  const f = path.join(CACHE, "zips", m.files[0]);
  if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); sh("gh", ["release", "download", m.tag, "--pattern", m.files[0], "--dir", path.dirname(f), "--clobber"]); }
  if (crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex") !== m.sha256) throw new Error(`sha256 differs: ${f}`);
  return f;
}

// ---- what the folder holds
const MAPDIRS = new Set(["scenarios", "adventures", "conquests", "conquestmaps", "movies", "mod.json"]);
function contents(zip) { // top-level names under <id>/, from the zip's listing
  const top = new Set(), exts = new Set();
  for (const n of sh("bsdtar", ["-tf", zip]).split("\n")) {
    const p = n.split("/"); if (p.length < 2 || !p[1]) continue;
    if (p.length > 2 || !n.endsWith("/")) top.add(p[1].toLowerCase());
    exts.add(path.extname(n).toLowerCase());
  }
  return { top: [...top], exts };
}
const bigMods = (() => { // ids that docs/BIG-MODS.md names (ported/<id>, extras/<id>)
  const t = fs.readFileSync(path.join(ROOT, "docs/BIG-MODS.md"), "utf8");
  return new Set([...t.matchAll(/(?:ported|extras)\/([a-z0-9][a-z0-9-]*)/g)].map(m => m[1]));
})();

// ---- screenshots
function shotDirs(id) {
  const arg = ported[id]; if (!arg) return [];
  const entries = [arg.split(" --")[0], ...[...arg.matchAll(/--add ([^: ]+(?:\/[^: ]+)*)/g)].map(m => m[1])], out = [];
  for (const e of entries) {
    if (/^(mapas|aventuras|saga-imperivm)\//.test(e)) out.push(path.join(ORIG, "discord", e, "screenshots"));
    else if (/^forum\/t\d+$/.test(e)) out.push(path.join(ORIG, "forum", e.slice(6), "screenshots"));
    else if (e.startsWith("it/")) out.push(path.join(ORIG, "forum", e.slice(3), "screenshots"));
    else if (e.startsWith("pack:")) out.push(path.join(ORIG, "forum", e.slice(5).split("/")[0], "screenshots"));
  }
  return out.filter(d => fs.existsSync(d));
}
const dims = f => { const [w, h] = sh("magick", ["identify", "-format", "%w %h", f + "[0]"]).split(" ").map(Number); return { w, h }; };
// A picture GameBanana takes as it is (400x100..2560x2048, <= 6.1 MB, png/jpg/gif), else converted; null if it cannot be one (too small).
function fit(src, dst) {
  const { w, h } = dims(src), ext = path.extname(src).toLowerCase();
  if (w < 400 || h < 100) { // a real picture that is small: enlarged (up to 3x), so it is still the author's
    const k = Math.max(400 / w, 100 / h);
    if (k > 3) return { bad: `${path.basename(src)} ${w}x${h} too small` };
    sh("magick", [src + "[0]", "-filter", "Lanczos", "-resize", `${Math.ceil(k * 100)}%`, "-strip", dst + ".png"]); return { ok: true };
  }
  if ([".png", ".jpg", ".jpeg", ".gif"].includes(ext) && w <= 2560 && h <= 2048 && fs.statSync(src).size <= MAXIMG) { fs.copyFileSync(src, dst + ext.replace("jpeg", "jpg")); return { ok: true }; }
  const png = dst + ".png"; sh("magick", [src + "[0]", "-resize", "2560x2048>", "-strip", png]);
  if (fs.statSync(png).size > MAXIMG) { fs.unlinkSync(png); sh("magick", [src + "[0]", "-resize", "2560x2048>", "-strip", "-quality", "88", dst + ".jpg"]); }
  return { ok: true };
}
function shots(id, extract, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const seen = new Set(), notes = []; let n = 0;
  const add = (src, label) => {
    if (n >= MAXSHOTS) return;
    const h = crypto.createHash("md5").update(fs.readFileSync(src)).digest("hex"); if (seen.has(h)) return; seen.add(h);
    const r = fit(src, path.join(outDir, String(n + 1).padStart(2, "0") + "-" + label));
    if (r.ok) n++; else notes.push(r.bad);
  };
  const real = [];
  for (const d of shotDirs(id)) for (const f of fs.readdirSync(d).sort()) if (/\.(png|jpe?g|gif|webp|bmp)$/i.test(f)) real.push(path.join(d, f));
  real.forEach((f, i) => add(f, "shot" + i));
  const fromOriginals = n;
  // the map's own preview (<map>.bmp next to its .bfhp): a picture the game draws for the map, not a made-up one
  if (n < 2) for (const f of fs.readdirSync(extract, { recursive: true }).sort()) if (/^[^/]+\/(scenarios|adventures|conquests)\/[^/]+\.bmp$/i.test(f.replace(/\\/g, "/"))) add(path.join(extract, f), "preview");
  // a conquest: the picture of its map (conquestmaps/<name>/global.bmp), which the game shows on the conquest screen
  if (n < 2) for (const f of fs.readdirSync(extract, { recursive: true }).sort()) if (/^[^/]+\/conquestmaps\/[^/]+\/global\.bmp$/i.test(f.replace(/\\/g, "/"))) add(path.join(extract, f), "conquest-map");
  // still short: the map drawn the way the game draws its room preview (tools/map-preview.js, needs the game's data)
  if (n < 2) for (const f of fs.readdirSync(extract, { recursive: true }).sort()) {
    if (n >= 2 || !/^[^/]+\/(scenarios|adventures|conquests)\/[^/]+\.bfhp$/i.test(f.replace(/\\/g, "/"))) continue;
    const tmp = path.join(outDir, "..", "render-" + n + ".png");
    try { fs.writeFileSync(tmp, require("./map-preview.js").png(require("./map-preview.js").render(path.join(extract, f), 0))); add(tmp, "map");
      // one picture only (one .bfhp): a second view of the same drawing, the centre enlarged (nearest neighbour, as the preview itself is). Named "map-detail".
      if (n < 2) { const det = tmp.replace(/\.png$/, "-detail.png"); sh("magick", [tmp, "-gravity", "center", "-crop", "50%x50%+0+0", "+repage", "-filter", "point", "-resize", "800x800<", det]); add(det, "map-detail"); fs.rmSync(det, { force: true }); }
    } catch (e) { notes.push(`${path.basename(f)}: ${e.message}`); }
    fs.rmSync(tmp, { force: true });
  }
  return { n, fromOriginals, notes };
}

// ---- the plan
async function plan() {
  const dir = directory(), existing = await existingMods(), R = rows(), plan = [], skipped = [];
  const onGB = new Set(R.filter(r => /gamebanana\.com\/mods\//.test(r.GameBanana) && r.id).map(r => r.id));
  const seenIds = new Set();
  for (const r of R) {
    const why = (reason, extra = {}) => skipped.push({ row: +r["#"], id: r.id, name: r.Name.slice(0, 50), reason, ...extra });
    if (!/🔧/.test(r.Status) || r.GameBanana) { continue; } // not ours to publish: not ported, or already linked
    if (!/^wrap/.test(r.Type)) { why(`big mod: Type ${r.Type.split(/[ (·]/)[0]}`); continue; }
    if (!r.id) { why("no ported/ folder found for the row"); continue; }
    if (seenIds.has(r.id)) { why(`same folder as an earlier row`); continue; }
    seenIds.add(r.id);
    if (r.saga && !has("--include-saga")) { why("Imperivm I/II saga map (Haemimont/FX content): the maintainer confirms first (--include-saga)"); continue; }
    if (bigMods.has(r.id)) { why("big mod: listed in docs/BIG-MODS.md"); continue; }
    if (/❌/.test(r.Permission)) { why("permission refused (❌)"); continue; }
    const m = dir[r.id]; if (!m) { why("not in the latest release (not redistributable, or not built)"); continue; }
    plan.push({ r, m });
  }
  const out = [];
  for (const { r, m } of plan) {
    const id = r.id, why = (reason, extra = {}) => skipped.push({ row: +r["#"], id, name: m.name, reason, ...extra });
    if (only.length && !only.includes(id)) continue;
    if (!["Scenarios", "Adventures", "Conquests"].includes(m.category)) { why(`category ${m.category}`); continue; }
    if (m.size > MAXZIP) { why("zip over 1.6 GB"); continue; }
    if (m.name.length > MAXTITLE) { why(`title ${m.name.length} chars (max ${MAXTITLE})`); continue; }
    const same = existing.filter(e => norm(e.name) === norm(m.name) || (normLoose(e.name).length > 6 && normLoose(e.name) === normLoose(m.name)));
    if (same.length) { why(`GameBanana already has "${same[0].name}" by ${same[0].by} (${same[0].id})`, { gb: same[0].id }); continue; }
    let zip, c;
    try { zip = zipOf(m); c = contents(zip); } catch (e) { why(`zip: ${e.message}`); continue; }
    const extra = c.top.filter(t => !MAPDIRS.has(t));
    if (extra.length) { why(`big mod: more than map content (${extra.join(", ")})`); continue; }
    if (c.exts.has(".pak") || c.exts.has(".exe") || c.exts.has(".dll") || c.exts.has(".vs")) { why("big mod: pak/exe/dll/script inside"); continue; }
    out.push(entry(r, m, dir, R, zip));
  }
  return { out, skipped, existing, R };
}
// what prepare() needs to know about one mod: the release entry plus what the table says (requirements' links, permission)
function entry(r, m, dir, R, zip) {
  const reqLinks = {}, reqNames = {};
  // the name a mod is known by: the release's, else its own mod.json in extras/ or ported/, else its id made readable ("caesar-mod" -> "Caesar Mod")
  const names = {}, nameOf = q => dir[q]?.name || ["extras", "ported"].map(d => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, d, q, "mod.json"), "utf8")).name; } catch { return null; } }).find(Boolean) || q.replace(/-/g, " ").replace(/\b[a-z]/g, c => c.toUpperCase());
  for (const q of [...(m.requires || []), ...(m.incompatibleWith || [])]) names[q] = nameOf(q);
  for (const q of m.requires || []) { reqNames[q] = names[q]; const row = R.find(x => x.id === q && /gamebanana\.com\/mods\//.test(x.GameBanana)); const g = row?.GameBanana.match(/https?:\/\/gamebanana\.com\/mods\/\d+/)?.[0] || (state[q]?.url) || (/^gamebanana-(\d+)$/.test(q) ? "https://gamebanana.com/mods/" + q.split("-")[1] : null); if (g) reqLinks[q] = g; }
  return { id: r.id, row: +r["#"], requires: m.requires, reqLinks, reqNames, incompatibleWith: m.incompatibleWith, name: m.name, version: m.version, category: m.category, authors: m.authors, permission: r.Permission.slice(0, 2), zip, size: m.size, dirNames: names };
}
async function existingMods() { // every mod of the game on GameBanana, all pages
  const out = []; for (let p = 1; ; p++) {
    const d = await get(`https://gamebanana.com/apiv13/Mod/Index?_nPage=${p}&_nPerpage=50&_aFilters%5BGeneric_Game%5D=${GAME}&_sSort=Generic_Newest`);
    for (const r of d._aRecords) out.push({ id: r._idRow, name: r._sName, by: r._aSubmitter?._sName });
    if (d._aMetadata?._bIsComplete || !d._aRecords.length) break;
    await new Promise(r => setTimeout(r, 500));
  }
  return out;
}

// ---- one input dir for the client (convention of its README): mod.json, the zip, screenshots/
function prepare(p, { noShots = false } = {}) {
  const d = path.join(WORK, p.id), tmp = path.join(WORK, "." + p.id + "-x");
  fs.mkdirSync(d, { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
  sh("bsdtar", ["-xf", p.zip, "-C", tmp]);
  const mj = readJson(path.join(tmp, p.id, "mod.json"));
  mj.gamebanana = { ...(mj.gamebanana || {}), isPort: false, didCreate: false };
  // the trilingual styled description (tools/lib/gb-describe.js), sent by the client as the Body as it is. A map that needs a big mod says so
  // in it: GameBanana's own Requirements list is not handled by the client yet.
  mj.gamebanana.bodyHtml = bodyHtml(p, mj);
  fs.writeFileSync(path.join(d, "mod.json"), JSON.stringify(mj, null, 2));
  let s = { n: 0, fromOriginals: 0, notes: [] };
  if (!noShots) { // a body-only update needs just mod.json: the client keeps the page's files and screenshots
    fs.copyFileSync(p.zip, path.join(d, path.basename(p.zip)));
    s = shots(p.id, tmp, path.join(d, "screenshots"));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return { dir: d, shots: s, bodyHtml: mj.gamebanana.bodyHtml };
}
function bodyHtml(p, mj) {
  const names = p.dirNames || {};
  return describe({
    name: mj.name, category: mj.category, authors: mj.authors, tags: mj.tags, description: mj.description,
    requires: (p.requires || []).map(q => ({ name: p.reqNames?.[q] || names[q] || q, url: p.reqLinks?.[q] || "" })),
    incompatible: (p.incompatibleWith || []).map(q => names[q] || q),
    permission: p.permission?.startsWith("✅"),
  });
}
const cleanup = id => has("--keep") || fs.rmSync(path.join(WORK, id), { recursive: true, force: true });

// ---- verify against the read API
async function verify() {
  let bad = 0;
  for (const [id, s] of Object.entries(state)) {
    if (!s.gbId || s.verified) continue;
    const d = await get(`https://gamebanana.com/apiv13/Mod/${s.gbId}/ProfilePage`), p = [];
    if (d._bIsTrashed || d._bIsWithheld) p.push("trashed/withheld");
    if (d._aSubmitter?._sName !== "Villoh") p.push(`submitter ${d._aSubmitter?._sName}`);
    if (s.category && d._aCategory?._sName !== s.category) p.push(`category ${d._aCategory?._sName}`);
    if (!d._aFiles?.length) p.push("no files");
    const n = (d._aPreviewContent?.screenshots || []).length; if (n < 2) p.push(`${n} screenshots`);
    if (!d._aCredits?.length) p.push("no credits");
    if (p.length) { bad++; console.log(`✗ ${id} ${s.gbId}: ${p.join("; ")}`); } else { s.verified = true; console.log(`✓ ${id} ${s.gbId} ${d._sName} [${d._aCategory._sName}] files ${d._aFiles.length} shots ${n}`); }
    await new Promise(r => setTimeout(r, 400));
  }
  save(); process.exit(bad ? 1 : 0);
}

// ---- descriptions: the same text for a mod about to be published (prepare) and for one already on GameBanana
function entriesFor(ids) { // the pending (plan.json) and the published (state file) mods, built without the network
  const dir = directory(), R = rows(), out = [];
  for (const id of ids) {
    const r = R.find(x => x.id === id), m = dir[id];
    if (!r || !m) { console.error(`${id}: ${!r ? "no row in docs/MODS.md" : "not in the release"}`); continue; }
    out.push(entry(r, m, dir, R, zipOf(m)));
  }
  return out;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function preview() {
  const planned = (readJson(path.join(DIR, "plan.json"), { publish: [] }).publish || []).map(x => x.id);
  const ids = [...new Set([...Object.keys(state), ...planned])].filter(id => !only.length || only.includes(id));
  const out = path.join(DIR, "desc-preview"); fs.mkdirSync(out, { recursive: true });
  let n = 0;
  for (const p of entriesFor(ids)) { const { bodyHtml: h } = prepare(p, { noShots: true }); fs.writeFileSync(path.join(out, p.id + ".html"), h); cleanup(p.id); n++; }
  console.log(`${n} descriptions written to ${out}`);
}
const snapshot = d => ({ name: d._sName, files: d._aFiles?.length, shots: (d._aPreviewContent?.screenshots || []).length, credits: JSON.stringify(d._aCredits), tags: JSON.stringify(d._aTags) });
async function verifyDescriptions() { // once the read API's cache has expired: ProfilePage has the new text, and nothing else changed
  let bad = 0;
  for (const [id, s] of Object.entries(state)) {
    if (!s.descUpdated || s.descVerified || (only.length && !only.includes(id))) continue;
    const d = await get(`https://gamebanana.com/apiv13/Mod/${s.gbId}/ProfilePage`), p = [], b = s.before || {};
    if ((d._sText || "").split("<hr>").length !== 3) p.push("not 3 blocks (cache not expired yet?)");
    if (crypto.createHash("sha1").update(d._sText || "").digest("hex") !== s.sentHtml) p.push("text differs from what was sent");
    for (const [k, v] of Object.entries(snapshot(d))) if (b[k] !== undefined && b[k] !== v) p.push(`${k} changed`);
    if (p.length) { bad++; console.log(`✗ ${id} ${s.gbId}: ${p.join("; ")}`); } else { s.descVerified = true; console.log(`✓ ${id} ${s.gbId}`); }
    await sleep(500);
  }
  save(); process.exit(bad ? 1 : 0);
}
async function updateDescriptions() {
  if (!CLIENT || !fs.existsSync(CLIENT)) { console.error("set GAMEBANANA_CLIENT to the client's gamebanana.js"); process.exit(1); }
  const delay = Math.max(180, +val("--delay", 180)), max = +val("--max", 1);
  const ids = Object.entries(state).filter(([id, s]) => s.status === "published" && s.gbId && (dry || !s.descUpdated) && (!only.length || only.includes(id))).map(([id]) => id);
  let done = 0;
  for (const p of entriesFor(ids)) {
    if (done >= max) break;
    if (done) await sleep(delay * 1000);
    const s = state[p.id], before = await get(`https://gamebanana.com/apiv13/Mod/${s.gbId}/ProfilePage`);
    if (before._aSubmitter?._sName !== "Villoh" || before._sName !== s.name) { console.error(`STOP ${p.id}: page ${s.gbId} is "${before._sName}" by ${before._aSubmitter?._sName}, not ours`); process.exit(1); }
    const { dir, bodyHtml: html } = prepare(p, { noShots: true });
    const res = spawnSync("node", [CLIENT, "update", String(s.gbId), dir, "--delay", "30", ...(dry ? ["--dry-run"] : [])], { encoding: "utf8", maxBuffer: 2 ** 26 });
    if (res.status !== 0) { console.error(`STOP ${p.id} ${s.gbId}: ${(res.stderr || "").trim().split("\n").slice(-3).join(" | ").slice(0, 400)}`); process.exit(1); }
    if (dry) { console.log(`dry-run ${p.id}:\n${(res.stderr || "").split("\n").filter(l => /PLAN|POST|keeps/.test(l)).join("\n")}`); cleanup(p.id); done++; continue; }
    // The read API's ProfilePage is cached for a while after an edit (seen: the old text 7 minutes later, _tsDateModified unchanged), so the text
    // is checked right away on the older /apiv11 endpoint, which is not, and the rest by --verify-descriptions once the cache has expired.
    await sleep(5000);
    const now = await get(`https://gamebanana.com/apiv11/Mod/${s.gbId}?_csvProperties=_sText,_sName`);
    if (now._sName !== before._sName) { console.error(`STOP ${p.id} ${s.gbId}: title is now "${now._sName}"`); process.exit(1); }
    if (now._sText !== html) { console.error(`STOP ${p.id} ${s.gbId}: the stored text differs from what was sent (the page is updated; look at it before going on)`); process.exit(1); }
    s.before = snapshot(before); s.sentHtml = crypto.createHash("sha1").update(html).digest("hex");
    s.descUpdated = new Date().toISOString(); save(); cleanup(p.id); done++;
    console.log(`updated ${p.id} ${s.url}`);
  }
  console.log(`updated ${done} in this run`);
}

async function main() {
  if (has("--verify")) return verify();
  if (has("--preview")) return preview();
  if (has("--update-descriptions")) return updateDescriptions();
  if (has("--verify-descriptions")) return verifyDescriptions();
  const { out, skipped } = await plan();
  const todo = out.filter(p => !state[p.id]);
  const reasons = {}; for (const s of skipped) { const k = s.reason.replace(/ \(.*$/, "").replace(/^GameBanana already has.*/, "GameBanana already has a mod with that title (or a very close one)").replace(/requires .*/, "requires a mod that is not on GameBanana"); (reasons[k] ||= []).push(s.id || "#" + s.row); }
  console.log(`rows to publish: ${out.length} (${out.length - todo.length} already in the state file); skipped: ${skipped.length}`);
  for (const [k, v] of Object.entries(reasons)) console.log(`  skip ${String(v.length).padStart(3)}  ${k}: ${v.slice(0, 12).join(", ")}${v.length > 12 ? ", …" : ""}`);
  if (dry || !has("--max")) {
    const withShots = [], problems = [];
    for (const p of todo) {
      const { shots: s } = prepare(p); withShots.push({ id: p.id, n: s.n, orig: s.fromOriginals });
      if (s.n < 2) problems.push(`${p.id}: ${s.n} screenshots${s.notes.length ? " (" + s.notes.join("; ") + ")" : ""}`);
      cleanup(p.id);
    }
    fs.writeFileSync(path.join(DIR, "plan.json"), JSON.stringify({ publish: out, skipped, shots: withShots }, null, 1));
    console.log(`screenshots: ${withShots.filter(s => s.n >= 2).length} with >= 2 (${withShots.filter(s => s.orig >= 2).length} from the author's pictures), ${problems.length} with fewer`);
    for (const x of problems) console.log("  ✗ " + x);
    console.log(`plan written to ${path.join(DIR, "plan.json")}`);
    if (!dry) console.log("nothing sent: pass --max N to publish");
    return;
  }
  if (!CLIENT || !fs.existsSync(CLIENT)) { console.error("set GAMEBANANA_CLIENT to the client's gamebanana.js"); process.exit(1); }
  const stuck = Object.entries(state).filter(([, s]) => s.status === "publishing");
  if (stuck.length) { console.error(`state has mods in "publishing": ${stuck.map(x => x[0]).join(", ")}. Look at GameBanana, fix the state file by hand.`); process.exit(1); }
  const max = +val("--max", 1), delay = Math.max(30, +val("--delay", 30));
  let done = 0;
  for (const p of todo) {
    if (done >= max) break;
    if (done) await new Promise(r => setTimeout(r, delay * 1000));
    const { dir, shots: s } = prepare(p);
    if (s.n < 2) { cleanup(p.id); console.log(`skip ${p.id}: ${s.n} screenshots (not recorded: a rerun tries again)`); continue; }
    state[p.id] = { status: "publishing", category: p.category, started: new Date().toISOString() }; save();
    const res = spawnSync("node", [CLIENT, "publish", dir, "--max", "1", "--delay", String(delay)], { encoding: "utf8", maxBuffer: 2 ** 26 });
    const last = (res.stdout || "").trim().split("\n").pop(); let j = null; try { j = JSON.parse(last); } catch { /* not JSON */ }
    if (res.status !== 0 || !j?.id) {
      state[p.id] = { status: "failed", error: ((res.stderr || "").trim().split("\n").slice(-3).join(" | ") || last).slice(0, 500) }; save();
      console.error(`STOP at ${p.id}: ${state[p.id].error}`); process.exit(1);
    }
    state[p.id] = { status: "published", gbId: j.id, url: j.url, category: p.category, name: j.name, at: new Date().toISOString() }; save();
    cleanup(p.id); done++; console.log(`published ${p.id} -> ${j.url}`);
  }
  console.log(`published ${done} in this run`);
}
main().catch(e => { console.error(e.message); process.exit(1); });
