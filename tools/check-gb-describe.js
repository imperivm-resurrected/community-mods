#!/usr/bin/env node
// Self-check of tools/lib/gb-describe.js (the trilingual GameBanana description). No network, no files: node tools/check-gb-describe.js
const assert = require("assert/strict");
const { describe, parse, MAX_QUOTE } = require("./lib/gb-describe.js");

const blocks = h => h.split("<br><br><hr><br>");
const base = { name: "Mi Mapa", category: "Scenarios", authors: ["Ana"], tags: [], description: { spanish: "Mapa de Ana (2021, Imperivm III v1.40).", english: "Map by Ana (2021, Imperivm III v1.40)." }, requires: [], incompatible: [] };
let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok  " + name); };

t("three blocks, Spanish / English / Italian, each with the title and the credit line", () => {
  const b = blocks(describe(base));
  assert.equal(b.length, 3);
  assert.ok(b[0].startsWith("<b>Mi Mapa</b> es un mapa de Ana."));
  assert.ok(b[1].startsWith("<b>Mi Mapa</b> is a map by Ana."));
  assert.ok(b[2].startsWith("<b>Mi Mapa</b> è una mappa di Ana."));
  assert.ok(b[0].endsWith("Todo el mérito es de Ana. Si eres el autor y prefieres que no esté aquí, escríbenos y lo retiramos."));
  assert.ok(b[1].endsWith("All the credit goes to Ana. If you are the author and would rather it weren't here, tell us and we'll take it down."));
  assert.ok(b[2].endsWith("Tutto il merito è di Ana. Se sei l'autore e preferisci che non sia qui, scrivici e la togliamo."));
});

t("each kind in three languages", () => {
  const k = (category, es, en, it) => { const b = blocks(describe({ ...base, category })); assert.ok(b[0].includes(`es ${es} de Ana`), b[0]); assert.ok(b[1].includes(`is ${en} by Ana`), b[1]); assert.ok(b[2].includes(`è ${it} di Ana`), b[2]); };
  k("Scenarios", "un mapa", "a map", "una mappa");
  k("Adventures", "una aventura", "an adventure", "un'avventura");
  k("Conquests", "una conquista", "a conquest", "una conquista");
});

t("players: none, one, several, a range", () => {
  const at = tags => blocks(describe({ ...base, tags }));
  assert.ok(!at([])[0].includes("jugadores"));
  assert.ok(at(["Players: 6"])[0].includes("es un mapa para 6 jugadores, de Ana"));
  assert.ok(at(["Players: 6"])[1].includes("is a map for 6 players, by Ana"));
  assert.ok(at(["Players: 6"])[2].includes("è una mappa per 6 giocatori, di Ana"));
  assert.ok(at(["Players: 1"])[0].includes("para un jugador"));
  assert.ok(at(["Players: 1"])[1].includes("for one player"));
  assert.ok(at(["Players: 1"])[2].includes("per un giocatore"));
  assert.ok(at(["Players: 2-4"])[0].includes("para 2 a 4 jugadores"));
  assert.ok(at(["Players: 2-4"])[1].includes("for 2 to 4 players"));
  assert.ok(at(["Players: 2-4"])[2].includes("da 2 a 4 giocatori"));
  assert.ok(!at(["Players: many"])[0].includes("jugadores")); // a tag we cannot read is a fact we do not have
});

t("year and game come from the closing sentence; missing parts are left out", () => {
  const d = description => blocks(describe({ ...base, description }));
  assert.ok(d(base.description)[0].includes("<br><br>Del año 2021, para Imperivm III v1.40.<br><br>"));
  assert.ok(d(base.description)[1].includes("From 2021, for Imperivm III v1.40."));
  assert.ok(d(base.description)[2].includes("Del 2021, per Imperivm III v1.40."));
  assert.ok(d({ english: "Map by Ana (2010)." })[1].includes("From 2010.") && !d({ english: "Map by Ana (2010)." })[1].includes("for"));
  assert.ok(d({ english: "Map by Ana (Imperivm HD vRelease 1.0)." })[0].includes("Para Imperivm HD vRelease 1.0."));
  assert.ok(!/From|Del/.test(d({ english: "Map by Ana." })[1].replace(/Del año/g, "")));
});

t("author's text: kept in its own language, in italics, in all three blocks; none when the description is only the generic line", () => {
  assert.ok(!describe(base).includes("<i>"));
  const h = describe({ ...base, description: { spanish: "Una isla. Mapa de Ana (2021).", english: "Map by Ana (2021)." } });
  const b = blocks(h);
  assert.ok(b[0].includes("Su autor lo presenta así:<br><i>«Una isla.»</i>"));
  assert.ok(b[1].includes("In its author's words:<br><i>«Una isla.»</i>"));
  assert.ok(b[2].includes("Il suo autore la presenta così:<br><i>«Una isla.»</i>"));
  const adv = blocks(describe({ ...base, category: "Adventures", description: { spanish: "Una isla. Aventura de Ana.", english: "Adventure by Ana." } }));
  assert.ok(adv[0].includes("Su autor la presenta así:"));
});

t("Italian original: the page opens in Italian and the quote is the Italian text", () => {
  const h = describe({ ...base, tags: ["Language: Italian"], category: "Adventures", description: { italian: "Anno 58 a.C. Avventura di Ana.", spanish: "Aventura de Ana (2020, en italiano).", english: "Adventure by Ana (2020, in Italian)." } });
  const b = blocks(h);
  assert.ok(b[0].startsWith("<b>Mi Mapa</b> è un'avventura di Ana."));
  assert.ok(b[1].includes("is an adventure by Ana") && b[2].includes("es una aventura de Ana"));
  assert.ok(b[0].includes("<i>«Anno 58 a.C.»</i>"));
  assert.ok(b[0].includes("I testi sono in italiano.") && b[1].includes("Its texts are in Italian.") && b[2].includes("Los textos están en italiano."));
});

t("language of the texts: from the tags, else from the closing sentence; several languages", () => {
  const l = (tags, description) => blocks(describe({ ...base, category: "Adventures", tags, description }));
  assert.ok(l(["Language: Spanish"], base.description)[0].includes("Los textos están en español."));
  assert.ok(l([], { spanish: "Aventura de Ana (2020, en italiano).", english: "Adventure by Ana (2020, in Italian)." })[1].includes("Its texts are in Italian."));
  const two = l(["Language: Spanish", "Language: Italian"], base.description);
  assert.ok(two[0].includes("español y italiano") && two[1].includes("Spanish and Italian") && two[2].includes("spagnolo e italiano"));
  assert.ok(!l([], { english: "Adventure by Ana (2020)." })[0].includes("textos"));
});

t("the texts line is for adventures only", () => {
  assert.ok(!describe({ ...base, tags: ["Language: Italian"] }).includes("testi"));
  assert.ok(!describe({ ...base, category: "Conquests", tags: ["Language: Italian"] }).includes("testi"));
});

t("a set of maps: count from the closing sentence, no player count", () => {
  const b = blocks(describe({ ...base, tags: ["Players: 4"], description: { italian: "17 mappe di Ana.", spanish: "17 mapas de Ana (2020, en italiano).", english: "17 maps by Ana (2020, in Italian)." } }));
  assert.ok(b[0].includes("es una colección de 17 mapas de Ana") && !b[0].includes("jugadores"));
  assert.ok(b[1].includes("is a collection of 17 maps by Ana") && b[2].includes("è una raccolta di 17 mappe di Ana"));
});

t("permission: the credit line says the author gave it", () => {
  const b = blocks(describe({ ...base, permission: true }));
  assert.ok(b[0].endsWith("Todo el mérito es de Ana, que nos dio permiso para publicarlo."));
  assert.ok(b[1].endsWith("All the credit goes to Ana, who gave us permission to publish it."));
  assert.ok(b[2].endsWith("Tutto il merito è di Ana, che ci ha dato il permesso di pubblicarla."));
  const adv = blocks(describe({ ...base, category: "Adventures", permission: true }));
  assert.ok(adv[0].endsWith("para publicarla.") && adv[2].endsWith("di pubblicarla."));
});

t("several authors are joined in each language", () => {
  const b = blocks(describe({ ...base, authors: ["A", "B", "C"] }));
  assert.ok(b[0].includes("de A, B y C") && b[1].includes("by A, B and C") && b[2].includes("di A, B e C"));
});

t("two handles joined by 'y' in one author string become two names", () => {
  const b = blocks(describe({ ...base, authors: ["adri55555 y arkano57"] }));
  assert.ok(b[0].includes("de adri55555 y arkano57.") && b[1].includes("by adri55555 and arkano57.") && b[2].includes("di adri55555 e arkano57."));
  assert.ok(blocks(describe({ ...base, authors: ["Juan y Pedro Gomez"] }))[1].includes("by Juan y Pedro Gomez."));
});

t("requires (with and without a GameBanana link) and incompatibleWith", () => {
  const b = blocks(describe({ ...base, requires: [{ name: "MCI", url: "https://gamebanana.com/mods/1" }, { name: "Otro", url: "" }], incompatible: ["Caesar Mod"] }));
  assert.ok(b[0].includes('Necesita <a href="https://gamebanana.com/mods/1">MCI</a> y Otro (todavía no está en GameBanana).'));
  assert.ok(b[1].includes("It needs") && b[1].includes("Otro (not on GameBanana yet)"));
  assert.ok(b[2].includes("Richiede") && b[2].includes("Otro (non è ancora su GameBanana)"));
  assert.ok(b[0].includes("No funciona con Caesar Mod activado.") && b[1].includes("It does not work with Caesar Mod enabled.") && b[2].includes("Non funziona con Caesar Mod attivo."));
  const two = blocks(describe({ ...base, incompatible: ["A", "B"] }));
  assert.ok(two[0].includes("con A ni B activados.") && two[1].includes("with A or B enabled.") && two[2].includes("con A o B attivi."));
  const evil = blocks(describe({ ...base, requires: [{ name: "X", url: 'https://evil.example/"><script>' }] }));
  assert.ok(!evil[0].includes("evil") && !evil[0].includes("<a "));
});

t("HTML in the author's text, the title and the names is escaped", () => {
  const h = describe({ name: 'A <b>&"x"', category: "Scenarios", authors: ["<img src=x onerror=1>"], tags: [], description: { spanish: "Hola <script>alert(1)</script> & adiós. Mapa de x.", english: "Map by x." }, requires: [{ name: "<i>", url: "" }], incompatible: ["</a>"] });
  for (const bad of ["<script", "<img"]) assert.ok(!h.includes(bad), bad);
  assert.ok(h.includes("&lt;script&gt;alert(1)&lt;/script&gt; &amp; adiós"));
  assert.ok(h.includes("<b>A &lt;b&gt;&amp;&quot;x&quot;</b>") && h.includes("&lt;img src=x onerror=1&gt;") && h.includes("&lt;/a&gt;"));
  assert.ok(!/<(?!\/?(b|i|br|hr)>)/.test(h)); // only the tags of the templates are left
});

t("length caps: the author's text is cut at a word; names over the cap are refused", () => {
  const long = "palabra ".repeat(600);
  const q = parse({ spanish: long + "Mapa de Ana.", english: "Map by Ana." }).quote;
  assert.ok(q.length <= MAX_QUOTE + 1 && q.endsWith("palabra…"));
  assert.ok(describe({ ...base, description: { spanish: long + "Mapa de Ana.", english: "Map by Ana." } }).length < 30000);
  assert.throws(() => describe({ ...base, authors: ["x".repeat(201)] }), /authors over/);
  assert.throws(() => describe({ ...base, authors: [] }), /no authors/);
});

t("closing sentence parsing: the last '<kind> by' is the one cut; the text before it stays", () => {
  assert.equal(parse({ spanish: "Mapa para jugar en pequeño. Mapa de Knight00.", english: "Map by Knight00." }).quote, "Mapa para jugar en pequeño.");
  assert.equal(parse({ spanish: "Aventura de manuel.torrente (2022, Imperivm III v1.40).", english: "Adventure by manuel.torrente (2022, Imperivm III v1.40)." }).quote, "");
  assert.equal(parse({ english: "Adventure by Ana (Pablo Marcos Rodríguez) (2020)." }).year, "2020");
  assert.equal(parse({ italian: "\\'La Gallia è divisa. Avventura di Ana." }).quote, "'La Gallia è divisa.");
  assert.equal(parse("Just a text with no closing sentence").quote, "Just a text with no closing sentence");
});

console.log(`${n} checks passed`);
