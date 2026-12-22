// The Caesar Mod 1.2.0 (ModDB, Paolo Lamberto, 2026-12-06) as the loose-file folder that tools/caesar-mod.js reads (the layout of the 1.1.1 zip: DATA, UI, BUILDINGS...,
// Local/<language>/, rle.mmp.tail, LICENSE.txt). The 1.2.0 is a copy-over-the-game package: Packs/*.pak (data.pak, zGreek.pak, zzCaesar.pak...), Local/<language>.pak and a whole
// rle.mmp. Nothing is written under originals/.
//   build({ ZIP, WORK, SDK, GAMEDATA, GAME140, OUT })
//   1. the zip is unpacked (WORK/caesar120) and tools/flatten-paks.js lays the packages out in name order (greater name wins, loose files over them)
//   2. CURRENTLANG (the Spanish pack) becomes Local/spanish; the English, Italian and Czech packs are unpacked with the SDK's extract-data.js into Local/<language>
//   3. rle.mmp.tail: the bytes of the mod's rle.mmp past the end of the game's (the first bytes must be the game's: checked, the build stops if not)
//   4. what is not the mod's (Local/ excepted: caesar-mod.js chooses there): files with the bytes of the game's own file at the same path (HD's packs) or of the 1.40's (HD fixed it, the mod did not touch it) are left out,
//      except DATA/ (tools/port-140.js merges it three ways); executables, the conversion tools, the setup pictures and the engine's settings files go too
//   5. LICENSE.txt stays (CC BY-SA 4.0 asks for it)
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const walk = (d, base = d, out = []) => { if (!fs.existsSync(d)) return out; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, base, out); else out.push(path.relative(base, p).replace(/\\/g, "/")); } return out; };
const ci = (dir, name) => fs.readdirSync(dir).find(f => f.toLowerCase() === name.toLowerCase());
const md5 = f => crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex");
const run = (cmd, args, env) => { const r = cp.spawnSync(cmd, args, { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, ...env } }); if (r.status) { console.error(`${cmd} ${args.join(" ")} failed (${r.status})`); process.exit(1); } };

module.exports = function build({ ZIP, WORK, SDK, GAMEDATA, GAME140, GAME, OUT, tools = __dirname + "/.." }) {
  const X = path.join(WORK, "caesar120"), FLAT = path.join(WORK, "caesar120-flat");
  fs.rmSync(X, { recursive: true, force: true }); fs.rmSync(FLAT, { recursive: true, force: true }); fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(X, { recursive: true });
  run("bsdtar", ["-xf", ZIP, "-C", X]);
  // the zip holds README_SETUP_*.txt and the mod's folder twice nested ("Caesar Mod 1.2.0/Caesar Mod 1.2.0/")
  let MOD = X; for (let i = 0; i < 3 && !fs.existsSync(path.join(MOD, "Packs")) && !ci(MOD, "Packs"); i++) { const sub = fs.readdirSync(MOD).filter(f => fs.statSync(path.join(MOD, f)).isDirectory()); if (sub.length !== 1) break; MOD = path.join(MOD, sub[0]); }
  if (!ci(MOD, "Packs")) { console.error(`no Packs/ under ${X}`); process.exit(1); }
  run("node", [path.join(tools, "flatten-paks.js"), MOD, FLAT], { SDK });
  fs.renameSync(FLAT, OUT);
  // 2. languages
  const cur = ci(OUT, "CURRENTLANG"), local = path.join(OUT, "Local"); fs.mkdirSync(local, { recursive: true });
  if (cur) fs.renameSync(path.join(OUT, cur), path.join(local, "spanish"));
  const lp = ci(MOD, "Local");
  for (const pak of lp ? fs.readdirSync(path.join(MOD, lp)).filter(f => /\.pak$/i.test(f) && !/^spanish\.pak$/i.test(f)) : []) {
    const lang = pak.replace(/\.pak$/i, "").toLowerCase(), g = path.join(WORK, `caesar120-lang-${lang}`), out = path.join(WORK, `caesar120-lang-${lang}-out`);
    fs.rmSync(g, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(path.join(g, "Packs"), { recursive: true }); fs.copyFileSync(path.join(MOD, lp, pak), path.join(g, "Packs", pak));
    run("node", [path.join(SDK, "tools", "extract-data.js"), g, out, pak]);
    const c = ci(out, "CURRENTLANG"); fs.renameSync(c ? path.join(out, c) : out, path.join(local, lang));
    fs.rmSync(g, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true });
  }
  // 3. the graphics tail
  const mmp = path.join(MOD, ci(MOD, "rle.mmp")), hd = path.join(GAME, "rle.mmp");
  const hdSize = fs.statSync(hd).size, size = fs.statSync(mmp).size; let tailSha;
  { const a = fs.openSync(hd, "r"), b = fs.openSync(mmp, "r"), A = Buffer.alloc(1 << 22), B = Buffer.alloc(1 << 22), sha = require("crypto").createHash("sha256");
    for (let off = 0; off < hdSize; off += A.length) { const n = Math.min(A.length, hdSize - off); fs.readSync(a, A, 0, n, off); sha.update(A.subarray(0, n)); fs.readSync(b, B, 0, n, off); if (A.compare(B, 0, n, 0, n)) { console.error(`rle.mmp of the mod differs from the game's at ${off}: it is not an extension of the game's`); process.exit(1); } }
    fs.closeSync(a); fs.closeSync(b); tailSha = sha.digest(); }
  // the 56-byte header the engine and the SDK's shrink-mod.js put first ("IMPRTAIL", 1, 56, the game's rle.mmp size, its SHA-256): without it the engine says "rle.mmp.tail is damaged: it was not made by the SDK tool"
  { const fd = fs.openSync(mmp, "r"), o = fs.openSync(path.join(OUT, "rle.mmp.tail"), "w"), B = Buffer.alloc(1 << 22), head = Buffer.alloc(56);
    head.write("IMPRTAIL", 0, "latin1"); head.writeUInt32LE(1, 8); head.writeUInt32LE(56, 12); head.writeBigUInt64LE(BigInt(hdSize), 16); tailSha.copy(head, 24); fs.writeSync(o, head);
    for (let off = hdSize; off < size; off += B.length) { const n = fs.readSync(fd, B, 0, Math.min(B.length, size - off), off); fs.writeSync(o, B, 0, n); }
    fs.closeSync(fd); fs.closeSync(o); }
  // the whole folder before anything is left out: what tools/audit-completeness.js reads as "the original" (the game sees exactly this: packages flattened, language packs
  // unpacked, the tail apart; the zip's .pak members are not compared one by one because the packages repeat the game's own files)
  // the mod's own random-map packs (Packs/*.bfhp: flatten-paks.js skips loose files of Packs/): the ones that are not the game's are part of the mod (the layer carries them)
  { const pk = ci(MOD, "Packs"), gp = fs.existsSync(path.join(GAME, "Packs")) ? path.join(GAME, "Packs") : null;
    for (const f of fs.readdirSync(path.join(MOD, pk)).filter(f => /\.bfhp$/i.test(f))) {
      const g = gp && ci(gp, f); if (g && md5(path.join(gp, g)) === md5(path.join(MOD, pk, f))) continue;
      fs.mkdirSync(path.join(OUT, "Packs"), { recursive: true }); fs.copyFileSync(path.join(MOD, pk, f), path.join(OUT, "Packs", f)); } }
  const FULL = path.join(WORK, "caesar120-full"); fs.rmSync(FULL, { recursive: true, force: true }); run("cp", ["-al", OUT, FULL]); fs.rmSync(path.join(FULL, "rle.mmp.tail"), { force: true }); fs.symlinkSync(mmp, path.join(FULL, "rle.mmp"));
  // 4. what is not the mod's
  const stats = { exe: 0, same: 0, same140: 0 };
  for (const f of ["ConversionTools", "setup_high_dpi_settings.png", "setup_language.png", "setup_resolution_1.png", "setup_resolution_2.png", "setup_resolution_3.png"]) { const p = ci(OUT, f); if (p) fs.rmSync(path.join(OUT, p), { recursive: true, force: true }); }
  const idx = dir => { const m = new Map(); for (const f of walk(dir)) m.set(f.toLowerCase(), path.join(dir, f)); return m; };
  const hdIdx = idx(path.join(GAMEDATA, "paks")), oldIdx = idx(path.join(GAME140, "paks"));
  for (const f of walk(OUT)) {
    const low = f.toLowerCase(), p = path.join(OUT, f);
    if (/\.(exe|dll)$/.test(low)) { fs.rmSync(p); stats.exe++; continue; }
    if (/^data\//.test(low) || low === "rle.mmp.tail" || /^license/.test(low) || /^changelog_/.test(low) || low === "game_functions.xml") continue;
    if (/^local\//.test(low)) continue;                        // caesar-mod.js decides per language what ships (its "Local/" step)
    const ref = hdIdx.get(low);
    if (ref && md5(ref) === md5(p)) { fs.rmSync(p); stats.same++; continue; }
    const o = oldIdx.get(low);
    if (!ref && o && md5(o) === md5(p)) { fs.rmSync(p); stats.same140++; continue; }
    if (ref && o && md5(o) === md5(p)) { fs.rmSync(p); stats.same140++; continue; }
  }
  // empty folders
  const prune = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { prune(path.join(d, e.name)); if (!fs.readdirSync(path.join(d, e.name)).length) fs.rmdirSync(path.join(d, e.name)); } };
  prune(OUT);
  // 5. the license
  const lic = ci(MOD, "LICENSE.txt"); if (lic) fs.copyFileSync(path.join(MOD, lic), path.join(OUT, "LICENSE.txt"));
  console.log(`Caesar Mod 1.2.0 source: ${walk(OUT).length} files (left out: ${stats.same} identical to the game's, ${stats.same140} identical to the 1.40's, ${stats.exe} executables/DLLs); rle.mmp.tail ${size - hdSize} bytes`);
  return { MOD };
};
