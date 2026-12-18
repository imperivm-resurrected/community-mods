// The description of a mod on GameBanana, in Spanish, English and Italian, in the style of THIONG's pages (HTML for the page's Body):
// a bold title, what it is, the facts we really have, the author's own words in italics (never translated), the credit line, and a
// horizontal rule between the languages. Only the STRUCTURE of those pages is used; every fact comes from the mod's own data
// (mod.json: name, category, authors, tags, description) and a fact we do not have is left out, never guessed.
//
//   const { describe } = require("./lib/gb-describe.js");
//   describe({ name, category, authors, tags, description, requires: [{ name, url }], incompatible: ["Caesar Mod"], permission: bool }) -> HTML string
//
// The author's text and names are untrusted: everything that is not a template sentence goes through esc().
// shortcut: the facts the page of THIONG derives from the map file (size, season, water %, villages, Stonehenge) are not read: add them
// here from the .bfhp when a map reader is wanted for it.

const MAX_QUOTE = 1500, MAX_NAMES = 200;
const LANGS = ["es", "en", "it"];
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = (a, and) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${and} ` + a[a.length - 1];
const AND = { es: "y", en: "and", it: "e" }, OR = { es: "ni", en: "or", it: "o" }; // OR: "does not work with A nor B"

// kind -> { es, en, it }: article + noun (singular); plural noun; the pronoun of "Su autor lo presenta" / "publicarlo"
const KINDS = {
  map: { es: ["un mapa", "mapas", ["lo"]], en: ["a map", "maps"], it: ["una mappa", "mappe", ["la"]] },
  adventure: { es: ["una aventura", "aventuras", ["la"]], en: ["an adventure", "adventures"], it: ["un'avventura", "avventure", ["la"]] },
  conquest: { es: ["una conquista", "conquistas", ["la"]], en: ["a conquest", "conquests"], it: ["una conquista", "conquiste", ["la"]] },
};
const kindOfCategory = c => ({ Adventures: "adventure", Conquests: "conquest" })[c] || "map";

const LANGNAME = {
  spanish: { es: "español", en: "Spanish", it: "spagnolo" },
  italian: { es: "italiano", en: "Italian", it: "italiano" },
  english: { es: "inglés", en: "English", it: "inglese" },
};

// ---- the description of mod.json -> the author's own text and the facts the generic closing sentence carries
// "<text> Mapa de X (2021, Imperivm III v1.40)." / "Map by X (2021, in Italian)." / "17 mappe di X." : the last sentence is made by the
// porting tools (kind, optional count, author, optional "(year, game, in <language>)"); what comes before it is the author's text.
const KIND_WORDS = "maps?|mapas?|mappe?|mappa|adventures?|aventuras?|avventure?|avventura|conquests?|conquistas?|conquiste?|conquista";
const wordKind = w => /^(maps?|mapas?|mappe?|mappa)$/i.test(w) ? "map" : /^(adventure|aventura|avventura)/i.test(w) ? "adventure" : "conquest";
function trailerOf(text) { // { quote, count, kind, tail } ; the greedy prefix makes it the LAST "<kind> by" of the text
  const t = String(text || "").replace(/\\'/g, "'").replace(/\s+/g, " ").trim();
  const g = new RegExp(`^([^]*)(?:^|(?<=[\\s.!?»"”)])(?<!\\d\\s+))((?:\\d+\\s+)?(?:${KIND_WORDS}))\\s+(?:by|de|di)\\s+([^]*)$`, "i").exec(t);
  if (!g) return { quote: t, count: 0, kind: null, tail: "" };
  const [, pre, head, tail] = g, n = /^\d+/.exec(head);
  return { quote: pre.trim(), count: n ? +n[0] : 0, kind: wordKind(head.replace(/^\d+\s+/, "")), tail };
}
function facts(tail) { // the "(2021, Imperivm III v1.40)" / "(in Italian)" part, from the English trailer
  const out = { year: null, game: null, langs: [] };
  const m = /\(([^()]*)\)\s*\.?\s*$/.exec(tail); if (!m) return out;
  for (const part of m[1].split(/,\s*/)) {
    if (/^\d{4}$/.test(part)) out.year = part;
    else if (/^Imperivm\b/i.test(part)) out.game = part;
    else { const l = /^in (.+)$/i.exec(part); if (l) for (const x of l[1].split(/\s*(?:,|and)\s*/i)) if (LANGNAME[x.toLowerCase()]) out.langs.push(x.toLowerCase()); }
  }
  return out;
}
function parse(description) {
  const d = typeof description === "string" ? { english: description } : description || {};
  const en = trailerOf(d.english), meta = { ...facts(en.tail), count: en.count, kind: en.kind };
  let quote = "", quoteLang = null;
  for (const l of ["spanish", "italian", "english"]) { // the first language whose text holds more than the closing sentence
    const q = trailerOf(d[l]).quote; if (q) { quote = q; quoteLang = l; break; }
  }
  if (quote.length > MAX_QUOTE) quote = quote.slice(0, MAX_QUOTE).replace(/\s+\S*$/, "") + "…";
  return { ...meta, quote, quoteLang };
}

// ---- tags: "Players: 4", "Players: 2-6", "Language: Spanish"
function players(tags) {
  for (const t of tags || []) { const m = /^Players:\s*(\d+)(?:\s*-\s*(\d+))?\s*$/i.exec(t); if (m) return m[2] && m[2] !== m[1] ? [+m[1], +m[2]] : [+m[1]]; }
  return null;
}
const tagLangs = tags => (tags || []).map(t => /^Language:\s*(\w+)\s*$/i.exec(t)).filter(Boolean).map(m => m[1].toLowerCase()).filter(l => LANGNAME[l]);

// ---- sentences
const T = {
  es: {
    is: "es", of: "de", by: "de",
    players: p => p.length > 1 ? `para ${p[0]} a ${p[1]} jugadores` : p[0] === 1 ? "para un jugador" : `para ${p[0]} jugadores`,
    set: (n, noun) => `una colección de ${n} ${noun}`,
    fromYearGame: (y, g) => y && g ? `Del año ${y}, para ${g}.` : y ? `Del año ${y}.` : g ? `Para ${g}.` : "",
    texts: l => `Los textos están en ${l}.`,
    present: pron => `Su autor ${pron} presenta así:`,
    requires: r => `Necesita ${r}.`, noGB: "todavía no está en GameBanana",
    incompatible: (n, plural) => `No funciona con ${n} activado${plural ? "s" : ""}.`,
    credit: a => `Todo el mérito es de ${a}. Si eres el autor y prefieres que no esté aquí, escríbenos y lo retiramos.`,
    creditAsked: (a, pron) => `Todo el mérito es de ${a}, que nos dio permiso para publicar${pron}.`,
  },
  en: {
    is: "is", of: "by", by: "by",
    players: p => p.length > 1 ? `for ${p[0]} to ${p[1]} players` : p[0] === 1 ? "for one player" : `for ${p[0]} players`,
    set: (n, noun) => `a collection of ${n} ${noun}`,
    fromYearGame: (y, g) => y && g ? `From ${y}, for ${g}.` : y ? `From ${y}.` : g ? `For ${g}.` : "",
    texts: l => `Its texts are in ${l}.`,
    present: () => "In its author's words:",
    requires: r => `It needs ${r}.`, noGB: "not on GameBanana yet",
    incompatible: n => `It does not work with ${n} enabled.`,
    credit: a => `All the credit goes to ${a}. If you are the author and would rather it weren't here, tell us and we'll take it down.`,
    creditAsked: a => `All the credit goes to ${a}, who gave us permission to publish it.`,
  },
  it: {
    is: "è", of: "di", by: "di",
    players: p => p.length > 1 ? `da ${p[0]} a ${p[1]} giocatori` : p[0] === 1 ? "per un giocatore" : `per ${p[0]} giocatori`,
    set: (n, noun) => `una raccolta di ${n} ${noun}`,
    fromYearGame: (y, g) => y && g ? `Del ${y}, per ${g}.` : y ? `Del ${y}.` : g ? `Per ${g}.` : "",
    texts: l => `I testi sono in ${l}.`,
    present: pron => `Il suo autore ${pron} presenta così:`,
    requires: r => `Richiede ${r}.`, noGB: "non è ancora su GameBanana",
    incompatible: (n, plural) => `Non funziona con ${n} attiv${plural ? "i" : "o"}.`,
    credit: a => `Tutto il merito è di ${a}. Se sei l'autore e preferisci che non sia qui, scrivici e la togliamo.`,
    creditAsked: (a, pron) => `Tutto il merito è di ${a}, che ci ha dato il permesso di pubblicar${pron}.`,
  },
};

function block(lang, m, p) {
  const t = T[lang], K = KINDS[p.kind], art = K[lang][0];
  const pron = (p.count > 1 ? { es: "la", it: "la" }[lang] : (K[lang][2] || [])[0]); // a collection of maps is one thing
  const title = `<b>${esc(m.name)}</b>`, authors = esc(list(p.authors, AND[lang]));
  const ps = p.players && t.players(p.players);
  const what = p.count > 1 ? t.set(p.count, K[lang][1]) : art;
  const out = [`${title} ${t.is} ${what}${ps ? " " + ps + "," : ""} ${t.by} ${authors}.`];
  const line = t.fromYearGame(esc(p.year || ""), esc(p.game || "")); if (line) out.push(line);
  if (p.kind === "adventure" && p.langs.length) out.push(t.texts(list(p.langs.map(l => LANGNAME[l][lang]), AND[lang])));
  if (p.quote) {
    out.push(`${t.present(pron)}<br><i>«${esc(p.quote)}»</i>`);
  }
  if (p.requires.length) out.push(t.requires(list(p.requires.map(r => r.url ? `<a href="${esc(r.url)}">${esc(r.name)}</a>` : `${esc(r.name)} (${t.noGB})`), AND[lang])));
  if (p.incompatible.length) out.push(t.incompatible(list(p.incompatible.map(esc), OR[lang]), p.incompatible.length > 1));
  out.push(p.permission ? t.creditAsked(authors, pron) : t.credit(authors));
  return out.join("<br><br>");
}

function describe(m) {
  const kindCat = kindOfCategory(m.category), pd = parse(m.description);
  const kind = pd.count > 1 ? pd.kind || kindCat : kindCat; // "17 mappe di X" is a set of maps even in the category of adventures
  const tl = tagLangs(m.tags), langs = [...new Set(tl.length ? tl : pd.langs)];
  const authors = (m.authors || []).map(a => String(typeof a === "string" ? a : a.name).trim()).filter(Boolean).map(a => a.replace(/\s*\(port\)$/i, "")).flatMap(a => /^\S+ y \S+$/.test(a) ? a.split(" y ") : [a]); // "adri55555 y arkano57" is two handles joined in Spanish
  if (!authors.length) throw new Error(`${m.name}: no authors`);
  if (authors.join("").length > MAX_NAMES) throw new Error(`${m.name}: authors over ${MAX_NAMES} chars`);
  const p = {
    kind, count: pd.count, year: pd.year, game: pd.game, langs, quote: pd.quote, authors,
    players: pd.count > 1 ? null : players(m.tags),
    requires: (m.requires || []).map(r => ({ name: r.name, url: /^https:\/\/gamebanana\.com\/mods\/\d+$/.test(r.url || "") ? r.url : "" })),
    incompatible: m.incompatible || [],
    permission: !!m.permission, // the author agreed (Permission ✅ in docs/MODS.md): the credit line says so, like THIONG's
  };
  // the page opens in Italian when the author's text is Italian (like THIONG's Italian pages); Spanish otherwise
  const italianFirst = pd.quoteLang === "italian";
  const order = italianFirst ? ["it", "en", "es"] : LANGS;
  return order.map(l => block(l, m, p)).join("<br><br><hr><br>");
}

module.exports = { describe, parse, esc, MAX_QUOTE };
