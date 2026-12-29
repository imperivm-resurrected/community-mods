# Mediterranevm (alpha) (GreekModTeam)

Row 200. `Mediterranevm_Mod_-_components.rar` (289 MB, ModDB, `originals/forum/imperivm-iii-mediterranevm-alpha/files/`): loose files over HD (`Data`, `Units`, `Buildings`, `Currentlang`, `UI`, `Minimap`, `Outlines`, `local/english.pak`, and a 408 MB `rle.mmp`), the ancestor of Imperivm Legacy. No installer, no `.exe`, no `.dll`: nothing the mod did through code is lost. Permission: Gabbo (GreekModTeam) agreed on 2026-10-18 (Discord). No license in the download.

**This port is the mod's changes to the game's eight civilizations as eight civilizations of its own, next to the game's** (AGENTS.md, *Civilizations are independent*), plus the mod's neutral map objects. The game's eight are not touched.

The first port (2026-10-19) shipped the 98 files as they were, at the game's paths. The issue measured "no game civilization changed by class stats", but `node tools/mod-class-diff.js <Data/Classes> --hd` on the mod says otherwise: Britain (BSwordsman speed), Carthage (hero skills, Berber assassin, Libyan footman, Numidian rider speed), Gaul (axeman health), Germany (huntress speed, Teuton archer damage, armor and range), Iberia (slinger range) and Republican Rome (gladiator speed) change by stats, Egypt's and Republican Rome's chariots by `max_food` and `feeds` (and every horse through the `Horse` base class), and every civilization by the commands of its barracks, tavern, village and blacksmith and by 9 base classes (`BaseBarracks`, `BaseTavern`, `BaseTownhall`, `BaseVillage`, `BaseShipyard`, `Horse`, `BaseRuins`, `Shrine`, `Stonehenge`). So all eight are cloned.

| `id` | Prefix (derived) | Base | Lobby name |
|---|---|---|---|
| `mgaul` | `Mga` | Gaul | Gaul (Mediterr.) |
| `mrome` | `Mro` | RepublicanRome | Rep. Rome (Mediterr.) |
| `mimperial` | `Mim` | ImperialRome | Imp. Rome (Mediterr.) |
| `mcarthage` | `Mca` | Carthage | Carthage (Mediterr.) |
| `mbritain` | `Mbr` | Britain | Britain (Mediterr.) |
| `miberia` | `Mib` | Iberia | Iberia (Mediterr.) |
| `megypt` | `Meg` | Egypt | Egypt (Mediterr.) |
| `mgermany` | `Mge` | Germany | Germany (Mediterr.) |

## Rebuild

```bash
G="$HOME/.local/share/Steam/steamapps/common/Imperivm - Great Battles of Rome HD" node tools/mediterranevm-alpha.js [id ...]
```

It unpacks the rar in a temporary folder (nothing is written under `originals/`; `bsdtar`), uppercases the folder names to the game's (`DATA/CLASSES`...), runs the SDK's `shrink-mod.js` on it against `$G` (what is identical to the game stays out: 425 files; the sprites go to `rle.mmp.tail`), rebuilds `ported/mediterranevm-alpha` from that and removes the temporary folder. The same result twice (checked). `extras/mediterranevm-alpha/mod.json` is copied over at the end. `raw/mediterranevm-alpha-left-out.txt` lists what the build left out.

## What is a civilization's, what is not

- **A civilization's** (the eight): the mod's version of each game class of the civilization (stats, commands, costs, specials), cloned from HD by `clone-civilization.js --all-orders` (`tools/lib/clone-civs.js`); its own classes (`BritonHero2`, `BHero5`, `BHero5a` are Britain's; `CBerberAssassin`, `CLibyanFootman`... Carthage's); what the mod changed in the base classes (`BaseBarracks`' `atrainex`/`research` methods, `BaseTavern`'s `invest`/`Call peasants`, `BaseTownhall`'s `sacred_healing`, `BaseVillage`'s tribute on the tent, `BaseShipyard`'s fish counter and `ShipyardFoodProduction`, `Horse`' `max_food`/`feeds`) written **inside each clone**, never in HD's; and the `<method>`/`<behavior>` elements of the game's classes that run a script the mod edited in place (`UNIT_CAPTURE`, `BARRACK_TRAIN_EX`, `ONFINISH_RESEARCH`, `OUTPOST_BEHAVIOR`, `ARENA_BEHAVIOR`, `VERIFY_*`, the shaman ones), which in the clone run the mod's copy under a name of its own. Per civilization: 72 / 66 / 43 / 59 / 62 / 60 / 57 / 60 classes (Gaul, Republican Rome, Imperial Rome, Carthage, Britain, Iberia, Egypt, Germany).
- **Neutral** (nobody's, shipped as they are, renamed `_med` because Imperivm Legacy has the same ids): the **Numidian tent** `CTent` and the two mercenaries it hires, `CHorseman` and `CMercenaryTuareg` (the tent's scripts place them by name for whoever owns it; `CHorseman` and `CMercenaryTuareg` look like Carthage's by letter and race, so `clone-civs.js` has a new optional `neutral` setting that keeps them out of the clone), the **Greek garrison** `HOutpost` with its `HHoplite` (placed by the random maps), and the **fisherman** `Fisherman` (every village trains one). The random maps place the tent and the garrison again through a patch (`patches/DATA/RANDOMMAP/PLACEOBJECTS.XML`, six lines).
- **Not ported**, by AGENTS.md ("what is not a civilization's is a patch that adds its own part"): the mod's changes to the game's neutral objects (`Shrine`'s mini-map icon, `Stonehenge`'s five orders and `BaseRuins`' two treasure items, and the outline pictures of the first two); `const.ini` (`DiseaseCost`), two `stamina_cost` values of `UNIT_SPECIALS.INI`, the `Gem of wisdom` item and its script (edits of the game's own items and values, for everybody); the cost of the village and tavern `repair` orders (1000 and 500 gold instead of 100: their source is the game's base class, so a clone would offer two buttons); `hidden.txt` (the old mod hid 193 game voices by replacing a pack: it would hide them for the game's civilizations too). The Sound Forge peak files (`*.sfk`) next to the voices are left out (the game does not use them).
- **Voices are the clones' own** (`tools/mediterranevm-alpha.js`, step 3c). The mod replaced the game's voice files at the game's own paths (`Currentlang/Voices/<unit>/`: 311 of its 407 `.wav` overwrote a game file with other bytes), which would make the game's civilizations sound like the mod. Each folder that an entity played by a clone's class names becomes `Currentlang/Voices/<unit>_med/` with an entity of its own (`DATA/SOUND ENTITIES/Voice<unit>_med.xml`, 69 of them, 333 files) and the clones' classes name it; the game's paths are the game's again. Where HD's entity names files the mod does not have (HD names the slinger's lines "Best eye in the land.wav"; the mod has `1.WAV`..`5.WAV`, which 1.40's entity named: 5 entities) the new entity lists the mod's files. A file of the entity the mod does not have stays the game's (not shipped). Not ported: the voices of units no civilization of the port plays (`BDruid`, `GDruid`, `IEnchantress`, `TEnchantress`, `RVelit`, `RPraetorian`, `GVikingLord`, `RebelLiberatus`), `Local/english.pak` (its 47 files are under `<unit>/...`, a path no entity of the game names: the game's entities say `CurrentLang/voices/<unit>/...`) and the Sound Forge peak files. The neutral horseman's voices (`Voices/CHORSEMAN`, entity `VoiceCHorseman_med.XML`) stay as they are: the mod's own.
- **Cosmetic, left at the game's paths**: only `Currentlang/MENUBACKGROUND.bmp` (the menu skin, which the content manager lets the player choose).

## imperivm-resurrected#37 and #38

- **#37**: the prefixes are derived by the SDK from the ids (first three characters) and there is no `index`: the engine assigns it. The ids start with `m` and differ in their first three characters so that none of the prefixes is another port's (GBR Tactics and La Reconquista 2010, both derived from ids that start with `gau`, `car`..., already share `Gau`, `Car`, `Bri`...: not this port's business). They need the Resurrected build that supports multi-character prefixes (`dev-villoh`). The letters table in `docs/CIVILIZATIONS.md` has no row for them; the rows for the maintainer are in `PR-NOTES.md`.
- **#38**: the set is named `Mediterranevm (alpha)` (`mod.json`, 21 characters), the only version of the mod in the repository; the 3.6 (row 386) will be another mod with the version in its name. Every civilization has `ai: true`; `random` is left at its default; no `replacesBase`, `variant` or `ownAi`. The lobby names carry `(Mediterr.)` so that the longest, `Rep. Rome (Mediterr.)` (21 characters), fits the 22 of the dropdown.

## Independence check

`node tools/shared-paths.js mediterranevm-alpha`: **no class id** shared with the game or with any port, and no entity folder or script path outside the mod's own names. What remains:

- `currentlang/menubackground.bmp` with the CGWAR, the 1.8, the 4.2, Imperivm Legacy and the MCI: the menu skin. Cosmetic: the content manager lets the player choose (as already among the Greek mods).
- `rle.mmp.tail` with the 4.2 and Imperivm Legacy: the engine allows **one** pack with a graphics tail among the active ones (`sdk/reference.md`). This mod's tail holds the sprites of its new and changed units (the Numidian tent, the garrison, the hoplite, the horsemen...), so this mod and those two cannot be active together until the engine merges tails. That already holds between the 4.2 and Legacy. No `incompatibleWith` is declared: the engine reports it.

Names that another port already had with other bytes and were renamed here (`tagCollisions`, tag `med`): the classes `CHorseman`, `CTent`, `Fisherman`, `HHoplite`, `HOutpost`, the art folders `CHORSEMAN`, `HHOPLITE`, `HOUTPOST`, `NUMIDIAN_TENT` (with their outline and mini-map pictures), 25 scripts, 18 icons and pictures, the sound entity of the horseman; two orders (`StartCHorsemanTrain (med)`, `StopCHorsemanTrain (med)`). The units' entity files are renamed one by one inside the game's folders (`BBOWMAN.ENT_med.XML`): the folder stays the game's, so the sprites the mod did not change are still the game's.

## Validation

`validate-mod.js --game "$G" --data originals/game-data/DATA` (SDK of `dev-villoh`, with #43): **OK, 1129 files checked, no problems** (0 errors, 0 warnings).

## In game

**Tried:** nothing yet (built and validated; the maintainer tests).

**Not tried** (to try, in this order):

1. The lobby: the eight `(Mediterr.)` civilizations show, with their names, and the game's eight are as they were.
2. A room with only this set (#38): the dropdowns list only the eight, Random draws one of them, the AI plays one (it uses the game's AI scripts through the classes of the civilization; the mod's AI is not ported, see *Pending*).
3. A skirmish with a `(Mediterr.)` civilization on a random map: the neutral Numidian tent and Greek garrison appear on it, a captured tent hires horsemen and Tuareg mercenaries, the village trains fishermen, a barracks trains.
4. Two civilization mods active together (the 1.8, or GBR Tactics / La Reconquista 2010 when they are in `ported/`; not the 4.2 or Legacy: the graphics tail, above).
5. Saving and loading a game with it; a second player receiving the set in a filtered room.
6. Voices: click a unit of a `(Mediterr.)` civilization (it plays the mod's lines), then the same unit of the game's civilization (the game's lines, as before); a missing file shows up in `Logs\\imperivm\\imperivm-mod.log`.
7. `Logs\comp_out.txt` and `Logs\vxlog.log`: scripts the mod wrote for HD should compile, but the copies `*_<civ>.VS` that `clone-civs.js` makes per civilization (the race test removed) and the patches have not been run. The things the validator cannot see (scripts that call something HD no longer has) show up there.

## Audit and ruleset layer (2026-12-21, `tools/audit-completeness.js`, community-mods#53)

`node tools/audit-completeness.js mediterranevm-alpha --strict` compares the rar (734 files, 466 members of `local/english.pak`) with the port, the game and the other ports. Before the decisions in `extras/mediterranevm-alpha/audit.json` 76 files and 10 members had no status; now **UNCLASSIFIED 0** (exit 0). Files: CLONED 548, SHIPPED-AS-IS 26, IDENTICAL-TO-HD 23, GLOBAL 45, DROPPED-ON-PURPOSE 92. Members of `english.pak`: SHIPPED 47, IDENTICAL 419, GLOBAL 0 left. `INVENTORY.csv.gz` / `.md.gz` hold the row of every file.

- **The layer `rulesets/mediterranevm-alpha/`** (3 MB; `mod.json` `rulesets`, `tools/lib/mci-layer.js`) holds what the mod changes for everybody and no clone carries: 3 neutral classes (`Stonehenge` and its two siblings; the 7 methods that named `stonehenge_nature.vs` / `_fatigue.vs` are cut, the mod does not ship those scripts: its own dangling names), `CONST.INI` and `UNIT_SPECIALS.INI` keys, `ITEMS.XML` and the commands as patches, the mod's lines for the game's own voice folders (`local/english.pak`: 18 lines that the game's folders of `ISLINGER`, `RHASTATUS`... did not have) and 9 outline pictures of `Shrine`/`Stonehenge`. The two classes `HOutpost` and `CTent` that `PLACEOBJECTS.XML` places are written as the port's (`_med`).
- **Before, those rows were "Not ported"** (see below): the ones the layer now carries are no longer left out. `gem of wisdom` (an item that edits the game's own element) stays out: the build prints it.
- **Left out on purpose, GUESS why** (92 DROPPED rows, each with its reason in `audit.json`): the `.txt` notes beside the voices, the `.sfk` peak files, the voice folders of 8 units no clone has (`BDRUID`, `GDRUID`, `GVIKINGLORD`, `IENCHANTRESS`, `REBELLIBERATUS`, `RPRAETORIAN`, `RVELIT`, `TENCHANTRESS`), `BMALEVILLAGER/4.wav` and `5.wav` (HD's entity names three files; revisitable), and `DATA/COMMANDS/FISHERMANENTER.VS` (a script saved in the wrong folder; its twin is in `SUBAI`).
- **Danglings**: `HVillage` (src of an order in the mod's `VILLAGE.XML`) exists neither in the mod nor in HD (`danglingOk`, `tools/layer-refs.js`: 0 other).
- **Behaviour** (`node tools/class-equivalence.js ported/mediterranevm-alpha .scratch/mediterranevm-alpha-merged`): **17 of 17** classes the mod re-defined have every `<properties>` value equal in their clone (PROVEN for `<properties>`).
- **Independence** (`tools/check-compat.js` on the 13 ports + 3.6 + Legacy, `--profile themes`): `mediterranevm-alpha` PASS, **0 overlaps** with the Greek family (the HARD pairs of the first port: 4.2 72 files, 2.3 5, 1.8 3, are 0). `tools/shared-paths.js`: only `Currentlang/MENUBACKGROUND.bmp` (skin, #55) and `rle.mmp.tail` (engine: one tail without `MultiTail=1`) remain.
- **Checks**: `validate-mod.js --game`: 1167 files, 0 errors, 0 warnings; built twice, same md5 (1167 files; built after AsvrMod VII, Caesar, MCI, CGWAR, Community and the Greek family are in `ported/`, before 3.6 and Legacy). Nothing tried in game (GAME-ONLY: whether the layer's `local/english.pak` lines play, whether the Shrine/Stonehenge outlines show).

## `TAVERN_TRAINPEASANT.VS` never compiled (2026-12-28)

The tavern's "Call peasants" (`<method sig="Call peasants" vs="data/subai/tavern_trainpeasant.vs"/>`, ten classes) ran a script that stopped in the game with `Compilation failed for script data/subai/tavern_trainpeasant.vs` and `compilation error: (23, 71): No matching function with name Place`. The file is the original's, byte for byte (compared with `Mediterranevm_Mod_-_components.rar`): `Place(strMaleVillager, .raceStrPref + "Townhall", .player)` gives the position as a string, and `Place` takes a point (`Obj(str, point, int)`). Whether the 1.40 engine had a `Place(class, name, player)` is not known (no other script of the game or the mods uses it); in HD it does not exist, so the original never worked here. PROVEN: the signature, the line and the column.

`extras/mediterranevm-alpha/DATA/SUBAI/TAVERN_TRAINPEASANT.VS` is the same script with the one position changed, as the village's own `village_trainpeasant.vs` does it: the villagers appear at the tavern's exit towards the settlement's central building (the town hall; the tavern's own position if the settlement has none). GUESS: that is what "Townhall" meant (the villagers called to the town hall); the original does not move them afterwards either. Not tried in game. The class ids are still `.raceStrPref + "Villager"`: the clones with a villager of their prefix (`Mbr`, `Mca`, `Meg`, `Mga`, `Mge`, `Mib`, `Mro`) work; `mimperial` has no `MimVillager` and `Place` of a missing class places nothing (the original swapped Imperial Rome for the Republican prefix with `.race == ImperialRome`, which a clone's race does not equal).

## Pending

- *Pending: independence*: the graphics tail with the 4.2 and Imperivm Legacy (engine) and the menu background (cosmetic), above. Nothing else overlaps.
- The mod's AI: it has none of its own (the alpha ships no `DATA/AI`).
- The repair costs of the village and tavern and the changes to the game's neutral objects not named in *Audit and ruleset layer* (see *Not ported*).
- Maps that place this mod's classes: none of ours requires it (`requires` on `mediterranevm-alpha`: none in `docs/MODS.md`).

## The theme for the engine's own screens (`themes/medalpha/`)

Since the engine can give its own screens an identity (imperivm-resurrected#96: `mod.json` `themes`, chosen by each player in *Options > Game > Interface > Theme*, [SDK guide](https://github.com/imperivm-resurrected/imperivm-resurrected/blob/main/sdk/themes.md)), this pack carries one, `medalpha`, as a hand addition: the final files are in `extras/mediterranevm-alpha/themes/medalpha/` and the `themes` entry in `extras/mediterranevm-alpha/mod.json`. `tools/mediterranevm-alpha.js` copies `extras/mediterranevm-alpha/` over the port (step 7), so the port gets both. **It is only visual**: it does not change gameplay, the room's key or the gameplay hash, and a player who does not pick it sees the engine's own look. It needs an engine with themes; older ones ignore the key and read the folder as loose files that nothing uses. The mod's old menu files (`Currentlang/` pictures, `patches/menuini/`) are untouched.

**Art used:**

- `themes/medalpha/backdrop.jpg` is `Currentlang/MENUBACKGROUND.bmp` (1920x1080, 24-bit; md5 `7c163fc4f7dc5280f459cb6767e26caa`, a dark leather with the Athenian owl shield at the left and the Trinacria shield at the right, the title *MEDITERRANEVM Mod* at the top and the *Great Battles of Rome / Imperivm HD Edition* logo at the bottom: the picture the alpha's own main menu shows) converted to JPEG: `magick MENUBACKGROUND.bmp -quality 88 -sampling-factor 4:2:0 -strip backdrop.jpg` (PSNR 35.9 dB against the BMP; 614 KB instead of 5.9 MB). **Not enlarged**. The BMP in `Currentlang/` is untouched.
- `themes/medalpha/theme.json`: the accent `#cc8a4c` (the copper of the shield rims and of the title, lightened to read on dark panels) and dark leather-brown surfaces and lines (`#150e08` to `#4d392b`) from the centre of the picture (`#2f1c09`). `onRed` is dark because white on this accent is 2.9:1, dark text 6.5:1. My choices, from the pixels, not the authors': a visual decision for the maintainer.

**Art not used:**

- No `logo.png` and no `isotype.png`: the engine tints the brand's logo with the accent by itself (imperivm-resurrected#102, PR #103). The alpha has no `LOGO.bmp` of its own (its title is in the picture). Without a logo the engine writes the theme's name (*Mediterranevm (alpha)*) under the tagline.
- The buttons, frames, icons and command-bar pictures of `UI/`: they are for the game's own dialogs and the match, which the DLL does not theme.

**Palette.** The picture is dark already; the surfaces are its own leather-brown, a little darker. `redText` (`#dbad82`) is 8.5:1 on `raised`; the default caption colour is 6.2:1.

**Licence.** No licence text in the download. Permission: Gabbo (GreekModTeam) agreed on 2026-10-18 (Discord), as in the top of this file, and the maintainer's statement below. **Not known:** where the shield renders and the leather texture come from; the picture also carries the *Imperivm: Great Battles of Rome, HD Edition* logo (the game's own art, baked into the picture) and the mod's title. **Baked-in text:** the title and the game's logo are part of the picture, so on full screens they show behind the cards (see the mockup); the main menu's scrim hides some. Question for the maintainer in the PR (keep, or crop/shift the picture).

**Not tried in the game** (the DLL's screens cannot be run from here): what the theme looks like on each screen is in the pull request, as a mockup that is not the game (the mockups of the pull request (removed from the tree before merge)) and a checklist. The validator (`sdk/tools/validate-mod.js`, engine `dev-villoh`) on the port's files plus this theme reports 0 errors and nothing about `themes`.

### Themes: permission (2026-12-06)

The maintainer states that the permission of the mod's authors covers the mod's art, including the pictures the theme in `themes/` uses, so the licence and provenance flags above are covered by that statement. It is the maintainer's statement; there is no document to quote. Where a picture comes from is still unknown where the notes say so.

## Help pages (2026-12-09, `tools/lib/mod-help.js`)

The Help screen (engine #112) adds a package's `Local/<language>/help.xml` as a group named after `mod.json`'s `name`. This port's file is written at the end of its build tool from **its own data** (classes with their parents, train commands, `loc/` tables, `ITEMS.XML` additions): **english, spanish, italian**. Details of the generator: docs/PORTING.md, *Help pages*.

- **Measured** (the build, the generator's report, the engine's `helpdoc.cpp` on the three files merged with the game's help): 8 civilizations (mbritain 10u/7b, mcarthage 11u/7b, megypt 10u/7b, mgaul 10u/8b, mgermany 6u/7b, miberia 11u/7b, mimperial 7u/6b, mrome 10u/7b); **63 unit pages, 56 building pages, 0 item pages**, 122 topics; 239 different pictures, all in the port or the game; 140 / 148 / 146 KB (English / Spanish / Italian); ids unique, 0 dead links, 0 dead pictures; the engine's parser reads every file (0 dead links of the package's in the merged help).
- **Names** with a text in the language: Spanish 92%, Italian 92% (the rest show in English: it is the `display_name`, what the class is called in the game when there is no translation). **Descriptions** (orders, researches, items; there are none for units or buildings): Spanish 92%, Italian 92% of those English has; the others are left out, never filled from another language.
- **Numbers**: 63 of 63 unit pages have them (health, attack, both armours, speed, sight, range of ranged units, price and time of the train command); 6 have no price because two train commands disagree. Read from the class XML and the train command, the same fields the engine's card reads; **not seen in game**.
- **Not generated**: the 105 hero classes (same numbers at every level and name; `node tools/mod-help.js ported/mediterranevm-alpha --heroes` writes them), unit and building descriptions (the data has none), upgrade chains. This port is the *alpha* of the same mod: its eight civilizations are clones with the game's names, so Spanish and Italian names come from the game's table.

## Root files at game paths (dropped at the end of the build)

- 13 files **identical to the game's**, dropped: `units/ghero1/bhero1.ent.xml` and the 12 `units/ghero1/larax_*.rle.mmp`. The analysis of #81 counted 478 root files at game paths on the copy installed that day (357 voices, 84 base and neutral classes and commands, 12 scripts, 2 UI); the copy installed on 2026-12-09 and a build from `main` have these 13 only. I did not find out which build had the 478. The alpha has no ruleset and none is built here: nothing of the 13 is a rule (they equal the game's).

The engine ignores a loose file of a package's root whose path the game already has unless a ruleset of the package applies it (`rootrules.cpp`; Content screen: "N rule files of this package are ignored"), and the ones with the game's own bytes change nothing. `tools/lib/drop-ignored.js` takes them out as the last step of the build and `node tools/check-compat.js` lists none (it prints the list per package). Menu-skin paths (`CurrentLang/MenuBackground.bmp`, `Logo*.bmp`, `Menu_16_9.bmp`, `Menu_4_3.bmp`, `tips.xml`, `help.xml`, `ui/menu/`) are not in it: they apply and stay. Checked 2026-12-09 on a copy of the installed package (hard links): the same function leaves `check-compat.js` with no root file at a game path; built and checked, **not played**.

## The voice folder of the neutral horseman (2026-12-09)

`tagCollisions` renamed the sound entity of the mod's own horseman (`VoiceCHorseman_med.xml` plays `CurrentLang/voices/CHorseman_med/`) but skips `Currentlang/`, so the folder kept the name `CHORSEMAN`: the entity named a folder that did not exist (that horseman was silent) and the folder sat at the path of Greek Civilization Mod 4.2's own `CHORSEMAN` voices with other bytes (`node tools/check-compat.js`: `currentlang/voices/chorseman/1..5.wav`). The tool now renames the folder to what its entity names. Built and checked (no dangling voice folder left in the port), **not played**.

## Left out, revised (2026-12-29: everything the mod brings is ported)

The rule agreed with the maintainer: everything the mod brings is ported; what clashes with the game gets a name of its own or goes in the pack's ruleset layer. Only junk, languages the game lacks, the old engine's tricks, duplicates, the author's own tools and files nothing names stay out, each with a reason of the closed list in `extras/mediterranevm-alpha/audit.json` (`why`: junk, language, old-engine-trick, duplicate-of-shipped, author-tool, unreferenced + `proof`; `node tools/audit-completeness.js mediterranevm-alpha --strict` fails on any other). What the earlier ports left out for other reasons ("it would replace the game's", "nobody worked it out") is ported now. Labels: PROVEN = a tool printed it or I read it in the file; GUESS = not checked. Nothing here was tried in the game.

- Nothing was ported or changed here beyond the method fix and the audit reasons; the remaining out rows are voices nothing plays (`unreferenced`), the author's `.txt` and Sound Forge `.sfk` files beside the voices (`junk`) and a script saved in the wrong folder whose twin is shipped.
- **Orders the SDK's clone renamed keep their method** (PROVEN, decompilation of the engine: an order with no `method` takes its name as method and looks it up in the unit's class, `CCmdRegistry::OnXmlStartElement` 004f2240, `ExecuteCommandOnObjList` 004ef3d0, `FindMethodScript` 0059ad40; `heal Cgwarimperial` is a method no class has: the order did nothing and `vxlog.log` said ` Cmd Not resolved to method`). `tools/lib/order-methods.js` adds `method="<old name>"` to every renamed copy (run by `tools/lib/clone-civs.js`); the commands of this pack were rebuilt with it. Orders that still have no method are the game's own (`to_teuton_rider`...) or the mod's own misspellings.
- **Credits**: `credits/<language>.txt` for the engine's Credits screen (`tools/credits.js`, `tools/lib/mod-credits.js`): only the mod's own lines of its `CREDITS.TXT`, verbatim, and its `COPYRIGHTS.TXT` line when it is not the game's; the game's own credits that surround them are not copied. `mod.json` authors were completed from them. The SDK validator accepts the folder (0 errors).
