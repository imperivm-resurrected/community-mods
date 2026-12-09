// The lobby information pages of Community Mod 12 (UI/MENU/B1F..B10F.BMP, 573 MB) as articles of the engine's Help screen (imperivm-resurrected PR #104, src/core/helpdoc.cpp,
// src/ui/helpui*.cpp, sdk/languages.md "Help"). The pages' text is in extras/community-mod-civs/help/pages.<language>.txt (transcribed by hand, see NOTES.md); the pictures only give
// the small icons, cut from the pages in the rar at the places listed in extras/community-mod-civs/help/icons.json.
//   parse(file)                       -> [{ n, title, blocks: [{ type: "sub"|"item"|"picture"|"note", ... }] }]
//   xml(language, pages, portraitOf)  -> the text of the help.xml (UTF-8 with BOM, the way the game's own files are)
//   cutIcons({ pageFile, spec, languages }) -> { portraits }: "page:k" -> the 50x50 portrait as a 24 bit BMP with a 1 pixel border of the transparency key
//   check(xmlText, haveImage, ...)    -> problems[] with the rules of the engine's ParseHelpXml / HelpResolve / HelpIsKeyTopic / the picture loader
// What the engine does with the file (read from the code, not guessed):
//   - (before engine #112) ONE help.xml was read and the first mounted package's won; since #112 each package's Local/<language>/help.xml is a group of its own after the game's. The patches
//     of patches/currentlang/help.xml apply to whatever file that is. English has no help.xml in the game, so a package's English file is the whole English help.
//   - a picture is `ReadGameFile(path)` + DecodeBattleBmp: BMP only (no PNG), 8/16/24/32 bit, uncompressed, at most 8192; the colour of its first pixel is the transparent one.
//   - an entry's picture is drawn in a 52x60 box (20x20 when the path ends in "ico.bmp"), shrunk to fit and never enlarged.
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const meanDiff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / a.length; };
const sha = b => crypto.createHash("sha1").update(b).digest("hex");
const KEY = [0, 255, 0];
// The small stat icons of the pictures (14 px, the mod author's, drawn before a number) cannot sit in a line of an article: an entry has ONE picture, its portrait. They are written as
// the word the game's own help uses for that icon (HD's help.xml: Health, Attack, Defense in Spanish and Italian; Caesar's English one: Health, Damage, Armor), "Health: 180 (+60)".
// The ability icons (death blow, triple strike, curses...) are written {name} in the pages' files and left out: the text next to them names the ability.
//   label: the word at the start of a line that began with the icon; word: the same, lower case, in the middle of a sentence ("Cost changed to gold 1000").
const STAT = {
  hp: { label: { english: "Health", spanish: "Salud", italian: "Salute" } },
  def: { label: { english: "Armor", spanish: "Defensa", italian: "Difesa" } },
  atk: { label: { english: "Damage", spanish: "Ataque", italian: "Attacco" } },
  gold: { label: { english: "Gold", spanish: "Oro", italian: "Oro" } },
  food: { label: { english: "Food", spanish: "Víveres", italian: "Viveri" } },
};
for (const v of Object.values(STAT)) v.word = Object.fromEntries(Object.entries(v.label).map(([l, w]) => [l, w.toLowerCase()]));
const DIR = "UI/Help/CM";                                        // the mod's own folder under the game's help pictures: nobody else's path
const TOKEN = /\{([a-z]+)\}/g;

function parse(file) {
  const pages = []; let page = null, item = null;
  const lines = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
  const flush = () => { if (item) { while (item.lines.length && item.lines[item.lines.length - 1] === "") item.lines.pop(); } item = null; };
  lines.forEach((raw, i) => {
    const at = `${file}:${i + 1}`;
    if (raw.startsWith("#")) return;
    const m = /^@(page|sub|item|picture|note)\b\s*(.*)$/.exec(raw);
    if (!m) {
      if (!item) { if (raw.trim()) throw new Error(`${at}: text outside an @item`); return; }
      item.lines.push(raw.trim()); return;
    }
    flush();
    const [, kind, rest] = m;
    if (kind === "page") { const [n, title] = rest.split("|").map(s => s.trim()); page = { n: +n, title, blocks: [] }; pages.push(page); return; }
    if (!page) throw new Error(`${at}: ${kind} before @page`);
    if (kind === "sub") page.blocks.push({ type: "sub", text: rest.trim() });
    else if (kind === "item") { const [k, ...h] = rest.split("|"); item = { type: "item", k: k.trim() === "-" ? null : +k.trim(), heading: h.join("|").trim(), lines: [], at }; if (item.k !== null && !(item.k > 0)) throw new Error(`${at}: bad portrait number`); page.blocks.push(item); }
    else page.blocks.push({ type: kind, text: rest.replace(/^[A-Za-z]*\s*\|/, "").trim() || rest.trim() });
  });
  flush();
  // a number used twice on a page, or a gap, would hand a portrait to the wrong block
  for (const p of pages) { const ks = p.blocks.filter(b => b.type === "item" && b.k).map(b => b.k); if (ks.some((k, i) => k !== i + 1)) throw new Error(`${file}: page ${p.n}: the portrait numbers are ${ks.join(",")}, expected 1..${ks.length}`); }
  return pages;
}

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// One logical line -> [{ icon?, text }]. A line that starts with an icon token is one entry per token (the picture draws "{def} 0 (-2), {hp} 180 (+60)" on one row, the article one row each);
// a token anywhere else is the icon's word (stat icons) or nothing (ability icons, whose name follows in the text).
function segments(line, language) {
  const inline = s => s.replace(TOKEN, (_m, t, off, all) => {
    const word = STAT[t] && STAT[t].word[language]; if (!word) return "";
    return all.slice(off + _m.length).trimStart().toLowerCase().startsWith(word.toLowerCase()) ? "" : word;       // "(1000 {food} food)": the word is already there
  }).replace(/ {2,}/g, " ").trim();
  const STATS = Object.keys(STAT).join("|");
  if (!new RegExp(`^\\{(${STATS})\\}`).test(line)) return [{ text: inline(line) }];
  const out = [];
  for (const p of line.split(new RegExp(`(?=\\{(?:${STATS})\\})`))) { const m = /^\{([a-z]+)\}\s*([\s\S]*)$/.exec(p); out.push({ icon: m[1], text: inline(m[2]).replace(/,$/, "").trim() }); }
  return out;
}

// One block = ONE entry: the portrait beside the name and the lines, as the picture has them (a line that began with a stat icon starts with its word instead).
function itemEntries(item, language, portrait) {
  const lines = [];
  for (const l of item.heading ? [item.heading, ...item.lines] : item.lines) for (const sg of segments(l, language)) lines.push(sg.icon ? `${STAT[sg.icon].label[language]}: ${sg.text}` : sg.text);
  return [{ image: portrait, text: lines }];
}

const entryXml = (attrs, lines) => {
  const body = lines.map(esc).join("\n").replace(/^\n+|\n+$/g, "");
  return body ? `\t\t\t<entry${attrs}>\n${body}\n\t\t\t</entry>` : `\t\t\t<entry${attrs}/>`;       // the text at column 0, as the game's own file has it
};

function xml(language, pages, portraitOf) {
  const out = [`<help language="${language}" vspacing="10">`, `\t<topic id="contents" vcenter="1">`, `\t\t<entry hcenter="1" font="large">Community Mod</entry>`];
  for (const p of pages) out.push(`\t\t<entry link="cm_page${p.n}">${esc(p.title)}</entry>`);
  for (const p of pages) {
    out.push(`\t\t<topic id="cm_page${p.n}">`, `\t\t\t<entry hcenter="1" font="large">${esc(p.title)}</entry>`);
    let titleShown = true;
    for (const b of p.blocks) {
      if (b.type === "sub") { if (!(titleShown && b.text === p.title)) out.push(`\t\t\t<entry hcenter="1" font="large">${esc(b.text)}</entry>`); titleShown = false; continue; }
      if (b.type !== "item") continue;                                      // @picture (the two map diagrams) is not carried, see NOTES.md; @note (the hold-to-view hint of the ruins table) is not carried either
      titleShown = false;
      const portrait = b.k ? portraitOf(`${p.n}:${b.k}`) : null;
      for (const e of itemEntries(b, language, portrait)) {
        const text = e.text.join("\n");
        out.push(entryXml(e.image ? ` image="${esc(e.image)}"` : "", text.split("\n")));
      }
    }
    out.push(`\t\t</topic>`);
  }
  out.push(`\t</topic>`, `</help>`, ``);
  return "\uFEFF" + out.join("\n").replace(/\n/g, "\r\n");               // CRLF, as the game's own help.xml
}

// ---- the pictures --------------------------------------------------------------------------------------------------------------------------------------------------------------
const FW = 1930, FH = 786;
function openBmp(file) {
  const buf = fs.readFileSync(file);
  if (buf.toString("latin1", 0, 2) !== "BM") throw new Error(`${file}: not a BMP`);
  const off = buf.readUInt32LE(10), w = buf.readInt32LE(18), hh = buf.readInt32LE(22), bpp = buf.readUInt16LE(28), comp = buf.readUInt32LE(30), h = Math.abs(hh);
  if (comp !== 0 || (bpp !== 16 && bpp !== 24) || w !== FW * 3 || h !== FH * 2 || hh < 0) throw new Error(`${file}: ${w}x${hh} ${bpp}bpp compression ${comp}: not the 5790x1572 bottom-up 16/24 bit page`);
  const Bp = bpp / 8, stride = Math.ceil(w * bpp / 32) * 4;
  const rgb = (x, y) => { const p = off + (h - 1 - y) * stride + x * Bp; if (Bp === 2) { const v = buf.readUInt16LE(p); return [Math.round(((v >> 10) & 31) * 255 / 31), Math.round(((v >> 5) & 31) * 255 / 31), Math.round((v & 31) * 255 / 31)]; } return [buf[p + 2], buf[p + 1], buf[p]]; };
  return { rgb };
}

// A w x h piece of a page, as a 24 bit BMP with a 1 pixel border of the transparency key (the engine takes the first pixel for it). Row 1 is the page itself (y 786 on), row 0 the tab
// icon; frame 0 is the normal state of the button.
function cut(im, x, y, w, h, row = 1, frame = 0) {
  const W = w + 2, H = h + 2, stride = Math.ceil(W * 3 / 4) * 4, buf = Buffer.alloc(54 + stride * H);
  buf.write("BM", 0); buf.writeUInt32LE(buf.length, 2); buf.writeUInt32LE(54, 10); buf.writeUInt32LE(40, 14); buf.writeInt32LE(W, 18); buf.writeInt32LE(H, 22); buf.writeUInt16LE(1, 26); buf.writeUInt16LE(24, 28); buf.writeUInt32LE(stride * H, 34);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = i === 0 || j === 0 || i === W - 1 || j === H - 1 ? KEY : im.rgb(frame * FW + x + i - 1, row * FH + y + j - 1);
    const p = 54 + (H - 1 - j) * stride + i * 3; buf[p] = c[2]; buf[p + 1] = c[1]; buf[p + 2] = c[0];
  }
  return buf;
}
// the pixels of a piece without the border, to compare pieces of two languages
const pixels = (buf) => buf.subarray(54);

// `spec` is icons.json: portraits[language][page] = [[x, y], ...] (the frame's left edge and the y the detector found, the frame starts 1 above), nothing else.
function cutIcons({ pageFile, spec, languages }) {
  const open = {};
  const im = (lang, n) => (open[lang + n] = open[lang + n] || openBmp(pageFile(lang, n)));
  const portraits = new Map(), offsets = [];                                // "page:k" -> BMP
  for (const n of Object.keys(spec.portraits.english).map(Number)) {
    spec.portraits.english[n].forEach(([x, y], i) => {
      const buf = cut(im("english", n), x, y - 1, 50, 50); portraits.set(`${n}:${i + 1}`, buf);
      for (const lang of languages) {                                       // the other languages draw the same pictures, at the places their own text leaves
        const at = spec.portraits[lang] && spec.portraits[lang][n] && spec.portraits[lang][n][i];
        if (!at) throw new Error(`icons.json: no portrait ${i + 1} of page ${n} in ${lang}`);
        // the same picture in every language (to the pixel, but for a few that the author's other language files have 1 pixel off: measured below)
        const d = meanDiff(pixels(cut(im(lang, n), at[0], at[1] - 1, 50, 50)), pixels(buf));
        if (d > 0) offsets.push(`${lang} page ${n} portrait ${i + 1}: mean difference ${d.toFixed(1)}/255`);
        if (d > 25) throw new Error(`portrait ${i + 1} of page ${n} is another picture in ${lang} than in English (mean difference ${d.toFixed(1)}/255)`);
      }
    });
    for (const lang of languages) if (spec.portraits[lang][n].length !== spec.portraits.english[n].length) throw new Error(`page ${n}: ${lang} has ${spec.portraits[lang][n].length} portraits, English ${spec.portraits.english[n].length}`);
  }
  return { portraits, offsets };
}

// ---- the check: the rules of the engine's parser, on the file as it will ship --------------------------------------------------------------------------------------------------
// ParseHelpXml (core/helpdoc.cpp): nested <topic id>, <entry> with font/hcenter/vcenter/image/link/vspacing; text lines trimmed, blank runs one blank line. HelpResolve: a path of ids
// among the children, or from the top with a leading '/', or the only topic with that id. HelpIsKeyTopic: >= 4 single-line plain entries of the form "Key - what" and >= 60% of them.
function parseHelp(text) {
  const t = text.replace(/^\uFEFF/, ""), topics = [], stack = []; let entry = null;
  const re = /<!--[\s\S]*?-->|<(\/?)([A-Za-z]+)([^>]*?)(\/?)>|([^<]+)/g; let m;
  const attr = (s, n) => { const a = new RegExp(`\\b${n}\\s*=\\s*"([^"]*)"`, "i").exec(s); return a ? a[1] : null; };
  const dec = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_m, d) => String.fromCharCode(+d)).replace(/&amp;/g, "&");
  const clean = raw => { const out = []; let blank = false; for (const l of dec(raw).split(/\r?\n/).map(x => x.replace(/\t/g, " ").trim())) { if (!l) { blank = out.length > 0; continue; } out.push((blank ? "\n" : "") + l); blank = false; } return out.join("\n"); };
  const finish = () => { if (entry) { entry.text = clean(entry.raw); delete entry.raw; if (stack.length) topics[stack[stack.length - 1]].entries.push(entry); entry = null; } };
  while ((m = re.exec(t))) {
    if (m[0].startsWith("<!--")) continue;
    if (m[5] !== undefined) { if (entry) entry.raw += m[5]; continue; }
    const [, close, name, attrs, selfClose] = m, n = name.toLowerCase();
    if (n === "topic") {
      finish();
      if (close) { stack.pop(); continue; }
      const id = (attr(attrs, "id") || "").trim(), parent = stack.length ? stack[stack.length - 1] : -1;
      topics.push({ id, parent, children: [], entries: [] }); if (parent >= 0) topics[parent].children.push(topics.length - 1);
      if (!selfClose) stack.push(topics.length - 1);
    } else if (n === "entry" && stack.length) {
      if (close) { finish(); continue; }
      finish();
      entry = { raw: "", large: (attr(attrs, "font") || "").trim().toLowerCase() === "large", image: (attr(attrs, "image") || "").trim(), link: (attr(attrs, "link") || "").trim() };
      if (selfClose) finish();
    }
  }
  finish();
  return topics;
}
const resolve = (topics, from, link) => {
  const segs = link.split("/").filter(Boolean); if (!segs.length) return -1;
  const walk = (list, i) => { for (const t of list) if (topics[t].id.toLowerCase() === segs[i].toLowerCase()) return i === segs.length - 1 ? t : walk(topics[t].children, i + 1); return -1; };
  if (link[0] !== "/" && from >= 0) { const f = walk(topics[from].children, 0); if (f >= 0) return f; }
  const roots = topics.map((t, i) => t.parent < 0 ? i : -1).filter(i => i >= 0), f = walk(roots, 0); if (f >= 0) return f;
  const same = topics.findIndex(t => t.id === segs[segs.length - 1]); return same;
};
const splitKey = text => { if (text.includes("\n")) return false; let at = text.indexOf(" - "), len = 3; if (at < 0) { at = text.indexOf("- ", 1); len = 2; } if (at < 0 || at === 0 || at > 44) return false; return !!text.slice(0, at).trim() && !!text.slice(at + len).trim(); };

// gameLinks(link) -> true for a link that leaves the file for a page of the game's help (the engine looks there when the package's file cannot resolve it)
// haveImage(path) -> Buffer | null of the picture as the game would open it (the package's, else the game's); otherIds: ids of the help files of the game and of other packages
function check(text, { haveImage, otherIds = new Map(), maxBytes = 4 * 1024 * 1024, gameLinks = () => false }) {
  const bad = [];
  if (Buffer.byteLength(text) > maxBytes) bad.push(`help.xml is over ${maxBytes} bytes: the engine does not read it`);
  const topics = parseHelp(text);
  if (!topics.length) bad.push("no topic that could be read");
  const ids = new Map();
  topics.forEach((t, i) => {
    if (ids.has(t.id)) bad.push(`topic id "${t.id}" twice`); ids.set(t.id, i);
    for (const [who, set] of otherIds) if (set.has(t.id.toLowerCase())) bad.push(`topic id "${t.id}" is also in ${who}`);
    let single = 0, keys = 0;
    for (const e of t.entries) {
      if (e.link) { if (!/^https?:\/\//i.test(e.link) && resolve(topics, i, e.link) < 0 && !gameLinks(e.link)) bad.push(`topic ${t.id}: the link "${e.link}" leads nowhere`); }
      else if (!e.large && !e.image && e.text && !e.text.includes("\n")) { single++; if (splitKey(e.text)) keys++; }
      if (e.image) {
        const b = haveImage(e.image);
        if (!b) { bad.push(`topic ${t.id}: the picture "${e.image}" does not exist in the package or the game`); continue; }
        if (b.toString("latin1", 0, 2) !== "BM") { bad.push(`${e.image}: not a BMP (the engine reads BMP only)`); continue; }
        const w = b.readInt32LE(18), h = Math.abs(b.readInt32LE(22)), bpp = b.readUInt16LE(28), comp = b.readUInt32LE(30);
        if (comp !== 0 && !(comp === 3 && (bpp === 16 || bpp === 32))) bad.push(`${e.image}: compression ${comp} is not read by the engine`);
        if (![8, 16, 24, 32].includes(bpp) || w > 8192 || h > 8192) bad.push(`${e.image}: ${w}x${h} at ${bpp} bit is not read by the engine`);
        if (/ico\.bmp$/i.test(e.image) && (w > 20 || h > 20)) bad.push(`${e.image}: a "ico.bmp" picture is drawn in 20x20 and is ${w}x${h}`);
      }
    }
    if (single >= 4 && keys >= 4 && keys * 10 >= single * 6) bad.push(`topic ${t.id} would be taken for the page of keys ("Key - what it does")`);
  });
  return { problems: bad, topics: topics.length, entries: topics.reduce((n, t) => n + t.entries.length, 0), pictures: new Set(topics.flatMap(t => t.entries.map(e => e.image).filter(Boolean))) };
}

module.exports = { parse, xml, cutIcons, check, parseHelp, segments, itemEntries, STAT, DIR, cut, sha, pixels };

if (require.main === module) {
  const assert = require("assert"), os = require("os");
  assert.deepStrictEqual(segments("{def} 0 (-2), {hp} 180 (+60)", "english"), [{ icon: "def", text: "0 (-2)" }, { icon: "hp", text: "180 (+60)" }], "one entry per icon");
  assert.deepStrictEqual(segments("{gold} 500 (-500), 1500 (-500)", "english"), [{ icon: "gold", text: "500 (-500), 1500 (-500)" }], "commas inside stay");
  assert.deepStrictEqual(segments("Cost changed to {gold} 1000 (previously {food} 1000).", "english"), [{ text: "Cost changed to gold 1000 (previously food 1000)." }], "inline stat icon is its word");
  assert.deepStrictEqual(segments("Added {deathblow} Death blow", "english"), [{ text: "Added Death blow" }], "inline ability icon is dropped");
  assert.deepStrictEqual(segments("Caledonian march (1000 {food} food).", "english"), [{ text: "Caledonian march (1000 food)." }], "no word twice");
  const f = path.join(os.tmpdir(), `cm-help-${process.pid}.txt`);
  fs.writeFileSync(f, "@page 1 | Title\n@item 1 | Hastatus:\n{def} 10 (-2)\nSpeed: 80 (+20)\n\n@item - | Plain\nText\n");
  const pages = parse(f); fs.rmSync(f);
  const text = xml("english", pages, () => "UI/Help/CM/x.bmp");
  assert(text.startsWith("\uFEFF<help language=\"english\"") && text.replace(/\r\n/g, "\n").includes("Hastatus:\nArmor: 10 (-2)\nSpeed: 80 (+20)\n\t\t\t</entry>"), "one entry per block, the icon as its word");
  const tiny = cut({ rgb: () => [10, 20, 30] }, 0, 0, 15, 15), big = cut({ rgb: () => [1, 2, 3] }, 0, 0, 50, 50);
  const r = check(text, { haveImage: p => /x\.bmp/.test(p) ? big : null });
  assert.deepStrictEqual(r.problems, [], "a good file passes");
  assert(check(text.replace("cm_page1\">Title", "nowhere\">Title"), { haveImage: () => big }).problems.some(p => /leads nowhere/.test(p)), "a link to nothing is found");
  assert(check(text, { haveImage: () => null }).problems.some(p => /does not exist/.test(p)), "a missing picture is found");
  assert(check(text, { haveImage: () => tiny }).problems.length === 0 && check(text.replace("x.bmp", "ab ico.bmp"), { haveImage: () => cut({ rgb: () => [1, 2, 3] }, 0, 0, 30, 30) }).problems.some(p => /20x20/.test(p)), "a ico.bmp picture over 20x20 is found");
  assert(check(text, { haveImage: () => big, otherIds: new Map([["the game", new Set(["contents"])]]) }).problems.some(p => /also in the game/.test(p)), "an id of the game's help is found");
  console.log("community-help self-test ok");
}
