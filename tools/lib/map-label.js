// The name a ported map, adventure or conquest shows in the menu, with its mod's label: "<name> (<label>)", and BEFORE the date when the name has one.
// Why: the Great Battles list cuts a title at its last " - " when a short tail with a digit follows (src/game/battlelist.cpp SplitBattleTitle: hyphen, en dash, the 1252 dash),
// and shows the tail as the year. "El sitio de Alesia - 52 a.C. (CGWAR)" showed as "El sitio de Alesia": the label was in the tail and was lost.
//   labelName("El sitio de Alesia - 52 a.C.", "CGWAR") -> "El sitio de Alesia (CGWAR) - 52 a.C."
// The text is a game.xml read as latin1 (so an en dash in UTF-8 is its three bytes, and the tail's length is in bytes, as the engine counts it).
const DASHES = [" - ", " \u00e2\u0080\u0093 ", " \u0096 "];
function labelName(name, label) {
  const mark = `(${label})`;
  if (name.includes(mark)) return name;
  let at = -1, dash = "";
  for (const d of DASHES) { const i = name.lastIndexOf(d); if (i > at) { at = i; dash = d; } }
  if (at > 0) { const tail = name.slice(at + dash.length).trim(); if (/\d/.test(tail) && tail.length <= 16) return `${name.slice(0, at)} ${mark}${dash}${name.slice(at + dash.length)}`; }
  return `${name} ${mark}`;
}
// the same edit on the <properties name="..."> of a game.xml (latin1 text)
const labelGameXml = (text, label) => text.replace(/(<properties\b[\s\S]*?\bname\s*=\s*")([^"]*)"/, (m, a, v) => `${a}${labelName(v, label)}"`);

if (process.argv.includes("--self-test")) {
  const eq = (a, b) => { if (a !== b) { console.error(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); process.exit(1); } };
  eq(labelName("El sitio de Alesia - 52 a.C.", "CGWAR"), "El sitio de Alesia (CGWAR) - 52 a.C.");
  eq(labelName("Landing in Africa - 204BC", "Gabbo"), "Landing in Africa (Gabbo) - 204BC");
  eq(labelName("La conquista de Britania \u00e2\u0080\u0093 77 d.C.", "CGWAR"), "La conquista de Britania (CGWAR) \u00e2\u0080\u0093 77 d.C.");
  eq(labelName("Mediterranean", "Greek 2.3"), "Mediterranean (Greek 2.3)");
  eq(labelName("Comunit\u00c3\u00a0 - Il Figlio di Ankou", "X"), "Comunit\u00c3\u00a0 - Il Figlio di Ankou (X)");   // no digit in the tail: the list does not cut it
  eq(labelName("Tutorial - Basic part 1 and the rest of it 2", "Legacy"), "Tutorial - Basic part 1 and the rest of it 2 (Legacy)");   // a tail over 16 bytes is not cut either
  eq(labelName("El sitio de Alesia (CGWAR) - 52 a.C.", "CGWAR"), "El sitio de Alesia (CGWAR) - 52 a.C.");
  eq(labelGameXml('<properties name="A - 1" x="2"/>', "L"), '<properties name="A (L) - 1" x="2"/>');
  console.log("self-test ok");
}
module.exports = { labelName, labelGameXml };
