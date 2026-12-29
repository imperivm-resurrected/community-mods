// The credits of a mod's own authors, for the engine's Credits screen (imperivm-resurrected: a section per active package, read from <package>/credits/<language>.txt, UTF-8, the format of
// sdk/languages.md "Credits"; the engine writes the heading with the package's name and version, after the game's own credits).
// The original mod's CREDITS.TXT (CURRENTLANG/, or Local/<language>/) is the mod's own part first and then the game's credits (the 1.40 staff list, which starts at its first role: "GAME
// DESIGNER"...), under a "HAEMIMONT GAMES" heading. ownPart() keeps the lines between the heading and that first role, verbatim; the game's part is not copied. DATA/COPYRIGHTS.TXT is
// the mod's copyright line: a last section when the game's own is another text. Nothing is invented: a mod with neither gets no file (the engine lists mod.json's authors then).
//   build({ orig, language, hdCredits: [text], hdCopyright, port })  -> { files: {language: text}, report }
//   write(port, files)                                               writes <port>/credits/<language>.txt (UTF-8, LF)
//   node tools/lib/mod-credits.js --self-test
const fs = require("fs"), path = require("path");
const ci = (d, n) => d && fs.existsSync(d) && fs.readdirSync(d).find(f => f.toLowerCase() === n.toLowerCase());
const find = (base, rel) => { let p = base; for (const part of rel.split("/")) { const n = ci(p, part); if (!n) return null; p = path.join(p, n); } return p; };
const dec = b => { const u = b.toString("utf8"); return (u.includes("\ufffd") ? b.toString("latin1") : u).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n"); };
const SEP = /^\s*([=\-_*~])\1{4,}\s*$/;
// the heading the game's credits start with, and the first role of its 1.40 staff list (the roles of the Spanish, English and Italian files)
const HEAD = /^\s*(HAEMIMONT( GAMES)?|GAMES|Imperivm: .*)\s*$/i;
const CUT = /^\s*(DISE[ÑN]ADOR DEL JUEGO|DISEÑO DEL JUEGO|MAIN GAME( DESIGNER)?|GAME DESIGNER|DISEGNATORE DEL GIOCO|JUEGO PRINCIPAL|GIOCO PRINCIPALE)\s*$/i;
function ownPart(text) {
  const L = text.split("\n"), blank = l => !l.trim() || SEP.test(l) || HEAD.test(l);
  let a = 0; while (a < L.length && blank(L[a])) a++;
  let b = L.findIndex((l, i) => i >= a && CUT.test(l)); if (b < 0) b = L.length;
  while (b > a && blank(L[b - 1])) b--;
  return L.slice(a, b).map(l => l.replace(/\s+$/, "")).join("\n");
}
const LANGS = ["english", "spanish", "italian"];

// A mod that wrote its credits as a page of its own help.xml (the MCI's topic "creditos"): the entries' text, verbatim, one line each (title first)
function helpCredits(orig, language) {
  const f = find(orig, "CURRENTLANG/HELP.XML") || find(orig, `Local/${language}/HELP.XML`); if (!f) return "";
  const t = dec(fs.readFileSync(f)), m = /<topic\b[^>]*\bid="(?:cr[eé]ditos?|credits)"[^>]*>([\s\S]*?)<\/topic>/i.exec(t); if (!m) return "";
  const un = x => x.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  return [...m[1].matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/g)].map(e => un(e[1]).replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}
function build({ orig, language, hdCopyright = "" }) {
  const files = {}, report = [];
  const copy = (() => { const f = find(orig, "DATA/COPYRIGHTS.TXT"); return f ? dec(fs.readFileSync(f)).trim() : ""; })();
  for (const lang of LANGS) {
    let f = find(orig, `Local/${lang}/CREDITS.TXT`), from = `Local/${lang}/CREDITS.TXT`;
    if (!f && lang === language) { f = find(orig, "CURRENTLANG/CREDITS.TXT"); from = "CURRENTLANG/CREDITS.TXT"; }
    const own = [f ? ownPart(dec(fs.readFileSync(f))) : "", lang === language ? helpCredits(orig, language) : ""].filter(Boolean).join("\n\n");
    const tail = copy && copy !== hdCopyright.trim() && (f || lang === language) ? [copy] : [];
    if (!own && !tail.length) continue;
    files[lang] = [...(own ? [own] : []), ...tail].join("\n\n==================================================\n\n") + "\n";
    report.push(`${lang}: ${own ? `${own.split("\n").length} lines of ${from}` : "no credits file"}${tail.length ? " + the COPYRIGHTS line" : ""}`);
  }
  return { files, report };
}
function write(port, files) {
  const d = path.join(port, "credits"); fs.rmSync(d, { recursive: true, force: true });
  for (const [l, t] of Object.entries(files)) { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, `${l}.txt`), t, "utf8"); }
}
module.exports = { build, write, ownPart, dec, find };

if (process.argv[2] === "--self-test") {
  const assert = require("assert"), os = require("os");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "credits-"));
  const w = (rel, s) => { const p = path.join(d, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
  w("CURRENTLANG/CREDITS.TXT", "\ufeffHAEMIMONT \r\nGAMES\r\n\r\n=== The Mod ===\r\n\r\nAuthor A\r\n\r\n=========\r\nHAEMIMONT\r\nGAMES\r\nDISEÑADOR DEL JUEGO\r\nGabriel\r\n");
  w("Local/italian/CREDITS.TXT", "HAEMIMONT GAMES\nImperivm: Le Grandi\n-----\nMOD\nCiao\n\n-----\nGIOCO PRINCIPALE\nxx\n-----\nCopyright (c) Haemimont\n");
  w("DATA/COPYRIGHTS.TXT", "(c) The Mod 2026\n");
  const r = build({ orig: d, language: "spanish", hdCopyright: "(c) Haemimont" });
  assert.strictEqual(r.files.spanish, "=== The Mod ===\n\nAuthor A\n\n==================================================\n\n(c) The Mod 2026\n");
  assert.strictEqual(r.files.italian, "MOD\nCiao\n\n==================================================\n\n(c) The Mod 2026\n");
  assert(!r.files.english);
  assert.strictEqual(build({ orig: d, language: "spanish", hdCopyright: "(c) The Mod 2026" }).files.spanish, "=== The Mod ===\n\nAuthor A\n");
  fs.rmSync(d, { recursive: true, force: true });
  console.log("self-test ok: the heading and the game's staff list are not copied, the mod's lines are verbatim, COPYRIGHTS is a last section, no file without content");
}
