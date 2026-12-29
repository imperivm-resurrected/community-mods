// A renamed order keeps the method of the order it was copied from.
// The engine takes an order's method from its `method` attribute and, when that is empty, from its name (CCmdRegistry::OnXmlStartElement 004f2240: `if (desc.method is empty) method = name`),
// then looks it up in the class of the unit that runs it (ExecuteCommandOnObjList 004ef3d0 -> CreateCommandByName 005aef20 -> CVXScriptClass::FindMethodScript 0059ad40); when no class method has that
// name the order does nothing and imperivm-mod's vxlog.log says " Cmd Not resolved to method". The SDK's clone-civilization.js copies an order under a name of its own ("heal" -> "heal Cgwarimperial")
// and keeps no `method`: the copy looked for a method called "heal Cgwarimperial", which no class has.
//   withMethods(text, alias)   alias = civs/<id>.json `alias.commands` ({ old name: new name }); adds method="<old name>" to every <cmd name="<new name>"> that has none -> text
//   node tools/lib/order-methods.js --self-test
const attr = (tag, n) => { const m = new RegExp(`(?<![\\w-])${n}\\s*=\\s*"([^"]*)"`, "i").exec(tag); return m ? m[1] : null; };

function withMethods(text, alias) {
  const old = new Map(Object.entries(alias || {}).map(([o, n]) => [n.toLowerCase(), o]));
  let added = 0;
  const out = text.replace(/<!--[\s\S]*?-->|<cmd\b[^>]*>/gi, tag => {
    if (tag.startsWith("<!--")) return tag;                      // a commented-out order is not one
    const name = attr(tag, "name"), from = name && old.get(name.toLowerCase());
    if (!from || attr(tag, "method") !== null) return tag;       // not a copy, or it has its method already
    added++;
    return tag.replace(/(\bname\s*=\s*"[^"]*")/i, `$1 method="${from.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`);
  });
  return { text: out, added };
}

module.exports = { withMethods };

if (process.argv[2] === "--self-test") {
  const assert = require("assert");
  const src = `<commands>\n<!-- <cmd name="heal X"> -->\n<cmd name="heal X" priority="11">\n</cmd>\n<cmd name="train X" method="train">\n</cmd>\n<cmd name="Scout Area X">\n</cmd>\n<cmd name="own">\n</cmd>\n</commands>`;
  const r = withMethods(src, { heal: "heal X", train: "train X", "Scout Area": "Scout Area X" });
  assert.strictEqual(r.added, 2);
  assert(/<cmd name="heal X" method="heal" priority/.test(r.text) && /<cmd name="Scout Area X" method="Scout Area">/.test(r.text));
  assert(/<cmd name="train X" method="train">/.test(r.text) && /<cmd name="own">/.test(r.text) && /<!-- <cmd name="heal X"> -->/.test(r.text));
  assert.strictEqual(withMethods(r.text, { heal: "heal X" }).added, 0, "idempotent");
  console.log("self-test ok: a renamed copy gets the old name as method, a copy with a method, a comment and an order of its own are left alone, twice is the same");
}
