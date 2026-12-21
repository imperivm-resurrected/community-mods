// The names a port renames depend on the ports that are in ported/ when it is built (tagCollisions compares with them and skips a folder that does not exist, silently):
// built in a worktree that lacks a sibling, a port keeps the sibling's names and the two clash (check-compat.js: 35 gameplay files between the 4.2 and the 1.8 in the
// installed profile of 2026-12-09, and "No matching function with name player" in the game's log). A tool calls this with the ports its names must be compared with and
// stops if one is not built; the override is the environment variable it names.
//   requirePorts(ROOT, ["cgwar", "greek-mod-1-8"], "G42_NO_OTHERS")
const fs = require("fs"), path = require("path");
module.exports = function requirePorts(ROOT, names, override) {
  const missing = names.filter(n => !fs.existsSync(path.join(ROOT, "ported", n, "mod.json")));
  if (!missing.length || process.env[override] === "1") return;
  console.error(`not built in ${path.join(ROOT, "ported")}: ${missing.join(", ")}\nThe names of this port are renamed against the ports that are there, so a build without them clashes with them (node tools/check-compat.js). Build them first (extras/<id>/NOTES.md, Rebuild; the order is in docs/PORTING.md), or ${override}=1.`);
  process.exit(1);
};
