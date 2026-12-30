# What the ports changed, per mod

**English** · [Español](es/PORT-CHANGES.md)

For players and for the original authors: what each of the 13 big mods became in Imperivm Resurrected. Four lists per mod: what we **invented** (nothing of it is in the original), what we **changed** (it is the author's, in another shape), the **bugs of the original** we fixed, and what we **left out**. Every line says why. It was checked against the build tools and each pack's `extras/<id>/NOTES.md` (cited as *NOTES*), not from memory. Nothing below was tried in the game unless the line says so: the maintainer plays the builds, we cannot.

The credit stays with the authors: every pack's `mod.json` lists them, and each pack ships `credits/<language>.txt` with the mod's own lines of its credits, verbatim (the game's credits that surround them in the old files are not copied).

## What every port does (so it is not repeated below)

- **Changed: the game's civilizations are never edited.** What a mod changed in Gauls, Rome, Carthage... is a civilization of its own next to the game's, labelled `<civ> (<mod>)` (the lobby cuts a name at 22 characters), so the mod works alone and together with any other mod. Why: AGENTS.md, *Civilizations are independent*.
- **Changed: Rome's and Carthage's branches are civilizations.** Where the old mod let a town hall research "Republican", "Imperial" or "Punic" Rome, the port has one civilization per branch, chosen in the lobby; the choosing scripts and commands are not carried (an old-engine trick).
- **Changed: whole files at the game's paths become patches or go in the pack's optional ruleset layer** (`rulesets/<id>/`, which the host switches on and which says it changes the game for everybody). Why: a mod cannot replace the game's own files for every player.
- **Changed: names that clash get a name of their own** (`(cgwar)`, `_w23`, `<unit>_leg`...). Why: two mods can use the same ids and files.
- **Changed: no ruleset clashes with another pack's root** (2026-12-29). With one ruleset in use the Content screen compares that pack's root and ruleset with the roots of the others, and the first test of the Community Mod's ruleset said "Community Mod 12 and Greek Civilization Mod 4.2 change the same gameplay files: use only one". Four pairs shared a path with other bytes: the 4.2's item and Stonehenge-fatigue scripts (now in the 4.2's ruleset, the only place that names them), the MCI's Stonehenge spells against AsvrMod VII's root (`STONEHENGE_*_asv.VS`), Caesar's random-map pictures against the Community Mod's root (`RANDOMMAP/MEDITERRANEAN/010_cm.BMP`...), the CGWAR's wild horse against Caesar's root (`UNITS/WILDHORSE_cae`). `tools/check-compat.js` now tests every ruleset of the 13 packs against the roots of the others and agrees with the engine's own code on all of them. What stays: the editor's unit palette (`uniticons.ini`, 128 keys: the last icon wins in the map editor's list, no civilization changes) and the `shared values` the Content screen counts for the editor's palettes.
- **Changed: the in-game skin goes inside the ruleset** (2026-12-30). `UI/MENU/` is not only the menus: it holds the frame and buttons of the dialogs a match opens (`menures/frame.bmp`), and the engine accepts whole files at that path in a package's root as a "menu skin", so a mod that was merely enabled reskinned everybody's game. Eight packs shipped such pictures in their root (AsvrMod VII 18, Caesar Mod 25, the Greek Civilization Mod 4.2 and the Greek Mods 1.8, 2.3, 2.5.3, 2.6.1 24 each, Imperivm Legacy 1): the ones the game has with other bytes now live in `rulesets/<id>/UI/MENU/` (`tools/lib/skin-to-ruleset.js`, the last step of each build) and show with the mod's ruleset. They stay in the root: the pictures with names the game lacks (the mod's own INIs name them, nothing else uses them) and the main menu's shell (`mainmenu*.ini`, `menuback*.ini`, `menubackground`, `logo`, `menu_16_9`), which the engine passes over wherever it is. The menu INI patches stay as they are (the engine always applies `data/interface/` patches). **Not tried in the game.**
- **Changed: a label goes before the date in an adventure's or conquest's name** (2026-12-30). The Great Battles list cuts a title at its last ` - ` when a short tail with a number follows and shows the tail as the year, so `El sitio de Alesia - 52 a.C. (CGWAR)` showed as `El sitio de Alesia` and the label was lost (the Caesar Mod's too). It is now `El sitio de Alesia (CGWAR) - 52 a.C.` in every pack that labels a map (`tools/lib/map-label.js`). **Not tried in the game.**
- **Changed: an order the SDK's clone renamed keeps its method** (2026-12-29). Found while reading `vxlog.log`: ` Cmd Not resolved to method`. Proven by decompilation: an order without `method` takes its name as the method, and `heal Cgwarimperial` is a method no class has, so the order did nothing. All packs rebuilt (`tools/lib/order-methods.js`).
- **Invented: help pages** (F1) with the units, buildings and items of each civilization, written from the finished port's own data (`tools/lib/mod-help.js`). The mods that had help or tips of their own keep them as pages of that group.
- **Invented: a theme** for the engine's own screens (`themes/<id>/`, optional, chosen by the player), from the mod's own art.
- **Invented: `ai: true`** on every civilization and the room set named after the mod and its version.
- **Left out of every port: executables and DLLs** (a mod carries data only; each NOTES says what the `.exe` did), `Thumbs.db`, `desktop.ini`, `.bak`, the author's helper tools. Every other left-out file has a reason of a closed list in `audit.json` (`junk`, `language`, `old-engine-trick`, `duplicate-of-shipped`, `author-tool`, `unreferenced` with proof); `node tools/audit-completeness.js <id> --strict` fails on any other.

## CGWAR - Greek civilization Mod 6 (Camarada, Gurkhan, Razor, WARRIOR4444)

- **Changed (2026-12-29)**: the mod's economy tuning for every AI (`AIV_SquanderGoldAmount`, `AIV_SquanderFoolAmount`, `AIV_ExcessGold`) is in the ruleset's `AI.INI` patch, not in the root's: it changes keys the game has, which the engine skips unless the pack's own ruleset is in use, and in the root it only showed as "shared values" with every other pack's ruleset.

- **Changed**: Greece (it sat in Imperial Rome's slot, `M*` classes) is its own civilization; Imperial and Republican Rome are two more (`Cgw*`, `Cgr*`). The eight Great Battles / Great Challenges the mod edited ship next to the game's as `<name> (CGWAR)` with the Roman towns as the branch civilizations (the flag `EnvWriteString(.., "Imperial Administration", ..)` is blanked). Its conquest is `mediterranean (cgwar)`; the Greek shield of the conquest screen and the main menu changes are patches against the 1.40 INIs (*NOTES*, 2026-12-29).
- **Fixed** (of the original): none recorded in NOTES.
- **Invented**: nothing beyond the common list.
- **Left out**: the 1.40 menu layouts (they are the game's, not the mod's), the Roman branch choice (`Technology_of_Rome_Buildings.vs`), the 1.40 copy of the town pack (the Greek towns are carried as a patch; the other 11 blocks that differ are the 1.40 pack, proven byte-identical to Caesar's and the 4.2's).

## Greek Mod 1.8 (Rattlesmake)

- **Changed**: Greece and the game's seven other civilizations as the mod changed them, each its own (`greek18`, `rome18`, `empire18`, `punic18`, `gaul18`...). Rome's three branches are three civilizations. Nine menu INI changes are patches against the 1.40 INIs.
- **Fixed**: the mod's unmounted editor heroes (`HeroRVelit`...) had the Imperial Rome race by mistake; they get their civilization's (*NOTES*, `greek-1-8-civs`). The AI asked for `RGladiator Shows2` where the Punic branch's arena left it off; mapped (*NOTES*).
- **Left out**: the town hall choice, the launcher, `gbr.exe`, RetroSpy (AGPL, executables), `@ FIND WORD.PY`.

## Greek Civilization Mod 4.2 (Gabbo)

- **Changed**: eleven civilizations (Greece, Gaul, Britain, Iberia, Egypt, Germany, Rome x3, Carthage x2), the mod's versions of the game's scripts as copies, its conquest renamed. Ludus Martis is the Community Mod's build of the map (the package's own adaptation goes back to the menu at once: it places classes nobody has).
- **Changed (port side)**: the Greek priest had lost its two `revitalize` methods in the port (HD's scripts read a unit special only the old engine hook declared); they are back (*NOTES*, *Pending items done*). Old HD ids the mod corrected (`TValkyria`...) keep the old id as `altid` so maps still work.
- **Changed (2026-12-29)**: the item scripts (`Belt of snakes`, `Feather amulet`) and the Stonehenge fatigue scripts are in the ruleset layer, not in the root: only the layer's items and Stonehenge class name them, and the Community Mod's ruleset has the same paths with other bytes. `MaxMyrmidonsValue` (a key of `CONST.INI` the game does not have, 30 here, 50 in the 1.8 and the 2.x) is `G42MaxMyrmidonsValue`: the first pack in the order used to give its number to the others.
- **Fixed** (of the original): `BHorseman` in `iberian_village_trainIScout.vs` names a class that does not exist (the mod's misspelling); left as it is and listed in NOTES.
- **Left out**: the package's engine fork, its variant civilizations with `replacesBase`, the Extra menu button, `hidden.txt`, `update.xml`, the `.vx` victory scripts; Roman tactics: the mod's own `GetTacticScript` gives the three branches none, so there is nothing to wire. The `_TEUTON` AI folder the first port dropped is carried in the layer: the Stonehenge script starts it (corrected 2026-12-29).

## Mediterranevm alpha (GreekModTeam)

- **Changed**: the game's eight civilizations as clones with the mod's stats, art and voices (`<unit>_med` folders).
- **Fixed**: `TAVERN_TRAINPEASANT.VS` never compiled in HD (`Place` takes a point, the script gave a string): the villagers now appear at the tavern's exit towards the town hall. A GUESS at what the author meant; not tried (*NOTES*, 2026-12-28).
- **Left out**: voices of units nothing plays, the author's `.txt` and Sound Forge `.sfk` files beside the voices, a script saved in the wrong folder (its twin is shipped).

## Greek Mod 2.3, 2.5.3 and 2.6.1 (Axaros, Taiga, Nicoghiro31 and the GreekModTeam)

- **Changed**: each version is ten civilizations of its own (`w*`, `w5*`, `w6*`). **Tactics of every civilization** are wired now (2026-12-29): the mods gave each civilization its own odds and, in the 2.6.1, new tactic scripts for Britain, Egypt, Greece and the three Romes; the first ports wired only Greece's. The mods' outposts, arenas and barracks scripts are copies named after the version.
- **Fixed** (2.6.1, 2026-12-29): `GRW26_TS_GermanyTactic.vs` and `GRW26_TS_GermanyTactic2.vs` did not compile ("Constant expected after barrack=", the log of the maintainer's session; the mod's own header says "con errori Constant expected"): the game's compiler takes only a literal after the `=` of a declaration (`ParseVariableDeclaration`, `00690e90`), and the two scripts had 12 `Type name = expression;`. They are split into a declaration and an assignment (`tools/lib/script-checks.js`, run by `tools/lib/greek-ai.js`); the build stops on any other. Germany had no tactic since the tactics were wired (PR #106). Not tried in game.
- **Fixed**: the barracks of the Greek town had one exit point at the end of a dead-end corridor: troops got stuck on its steps in one of the two town layouts; the point moved one cell (*NOTES* 2.3, tried in game by the maintainer). The 2.x `BHorseman` in `iberian_village_trainIScout.vs` names a class that does not exist (the mod's misspelling): left as it is, listed.
- **Left out**: the Roman town hall choice, the launcher and DLLs, `@ FIND WORD.PY`, a commands file saved in the classes folder.

## MCI - Mod Comunidad Imperivm 9.0 (Comunidad Imperivm, JVLIVS CAESAR, zeloslaw, El Jüsticiero Misteryoso, Camarada and others)

- **Changed**: eight clones of the game's civilizations with the mod's balance. The mod's game modes 6, 9, 10 and starting bonuses 004, 005 (El Jüsticiero Misteryoso's, signed in the files) are in the ruleset layer under numbers and names of their own, unmodified, and he is credited. Its help pages and tips are pages of its Help group; the three videos are in the layer.
- **Changed**: a class takes at most 8 behaviors in the engine: where the mod gave more, the last ones are dropped and listed (*NOTES*).
- **Fixed** (of the original): none. Files the mod itself never shipped (the icon of `BHero3C`, three ship voices) are not invented.
- **Left out**: `ITEMICONS.INI` (the editor's list; nothing reads it); help pictures the mod itself never shipped are dropped from the page.

## AsvrMod VII (Asur and Camarada)

- **Changed**: eight clones. Game modes 6, 9, 10 and bonuses 004, 005 (El Jüsticiero Misteryoso, "No plagiar" in the files) carried unmodified under names of their own in the layer, credited. The menu skin keeps its look; nine menu INIs are patches against 1.40.
- **Changed (2026-12-29)**: the Stonehenge spells that the MCI's ruleset also ships (`ESTERTOR`, `LOCURA`, `SUICIDIO`, `TORMENTA`, with their `_DISPATCH` and `_VERIFY`) have names of their own in the root (`STONEHENGE_ESTERTOR_asv.VS`...); the ruleset's class and orders follow.
- **Fixed**: the mod's `UNIT_ON_KILL.VS` had two `}` that close nothing (the engine refused it); the iron mine had 10 states where the engine allows 8 (the last two, copies, are cut); `outpost_idle` read `gold_sales`, which the mod's declaration had dropped (declared again). All from *NOTES*, found in game on 2026-10-31.
- **Left out**: the rally point's `Punto` class (it names an entity nobody ships), a cursor nothing names, the author's notes file.

## Community Mod 12 (Ferónidas)

- **Changed (2026-12-29)**: the eight random-map pictures of its Mediterranean pool (`RANDOMMAP/MEDITERRANEAN/010.BMP`...) are `010_cm.BMP`...: Caesar's ruleset has other pictures at the same names. The engine draws from the folder, so no reference changes.

- **Changed**: eight clones; its lobby articles and the help of the civilizations share one help file; its Italian and Spanish tips are a page of its Help group; five menu INIs are patches against 1.40.
- **Fixed**: none recorded in NOTES.
- **Left out**: `GHero7a` (its file name has a space before the extension, so the game never read it, and nothing names it), three behaviour scripts nothing names, the author's `_GUIDE.INI` notes. No credits file: the original has none of its own.

## Caesar Mod 1.2.0 (Paolo Lamberto)

- **Changed (2026-12-29)**: its wild horse's art folder is `UNITS/WILDHORSE_cae` (the CGWAR's ruleset has another `Units/WildHorse/WildHorse.ent.xml`); the clone's class and the layer's neutral class follow.

- **Changed**: Greece and the eight clones; Rome's three branches as civilizations; its two conquests renamed (Greece's territory plays as Greece, needs engine #45). Its intro and splash are in the layer. Credits in the three languages.
- **Fixed**: five AI blocks used `aiPlayer`/`idPlayer`, which HD's scripts do not have (found in game, *NOTES*); the Greek units of the barracks, temple and gymnasium stayed where they appeared (fixed 2026-11-05).
- **Left out**: Czech (the game has no Czech), the author's conversion tools and changelogs, the town hall choice scripts.

## Imperivm Legacy 2.4.1 (Nicoghiro31)

- **Changed**: eight clones. The mod's own adventures (`Basic Tutorial`, `Naval Tutorial`, its Tutorial, `[LM]Map_1..6`) ship as `<name> (Legacy)` with its classes as the clones'; its voices are `<unit>_leg` folders with entities of their own; its tips are a page of its Help group; the pictures of the game's own adventures are in the layer.
- **Fixed**: five classes had elements after `</class>`, which HD refuses (cut); a behavior naming a script the mod never shipped is removed (*NOTES*).
- **Left out**: `SPLASH.INI` (the game's byte for byte), the translators' source strings and `update.xml`; 15 voice folders no unit plays.

## Mediterranevm 3.6 (MediterranevmTeam)

- **Changed**: eight clones with the mod's skin; `Buildings/RThermae/` path put on the folder the mod ships (its own typo).
- **Fixed**: the mod's Sacred Healing icon exists in none of its archives: left as it is, allowed in the check (*NOTES*, *Fixes*).
- **Left out**: its random-map settlements pack (the 1.40 pack: nothing of it is the mod's) and the editor's blank `temp000`, the old install's `Settings.ini`, voices nothing plays.
