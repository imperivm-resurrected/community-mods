# Greek Mod 2.3 (MediterranevmTeam, Rattlesmake's Greek Mod continued)

Row 385. `Greek23.zip` (845 MB, ModDB, 2024-04-14, MD5 `e25ffddcab10f002a413441bccc1884d`, `originals/moddb/greek-mod-2-3/files/`): a full copy of the game (1.40 base, `Packs\\*.pak` with `zGreek.pak` over `data.pak`, `Local\\{czech,english,italian,spanish}.pak`, its own 457 MB `rle.mmp`, `Conquests`, `ConquestMaps`, `Music`) plus `gbr.exe`, `Launcher.exe` and the dxwrapper DLLs. Same structure as the 1.8 (Greece in Imperial Rome's slot with the letter H, the Roman branches chosen at the town hall), so it is ported with the 1.8's steps and the 4.2's scripts, AI and conquests.

**This port is the mod as ten civilizations of its own, next to the game's** (AGENTS.md, *Civilizations are independent*). The set is named `Greek Mod 2.3` (`mod.json`), every civilization is `ai: true`, the lobby names end with `(Greek 2.3)`.

| `id` | Prefix (derived) | Base | Lobby name |
|---|---|---|---|
| `wgreece` | `Wgr` | Imperial Rome (own race) | Greece (Greek 2.3) |
| `wrome` | `Wro` | Republican Rome | Rep. Rome (Greek 2.3) |
| `wimperial` | `Wim` | Republican Rome | Imp. Rome (Greek 2.3) |
| `wpunic` | `Wpu` | Republican Rome | Pun. Rome (Greek 2.3) |
| `wgaul` | `Wga` | Gaul | Gaul (Greek 2.3) |
| `wcarthage` | `Wca` | Carthage | Carthage (Greek 2.3) |
| `wbritain` | `Wbr` | Britain | Britain (Greek 2.3) |
| `wiberia` | `Wib` | Iberia | Iberia (Greek 2.3) |
| `wegypt` | `Weg` | Egypt | Egypt (Greek 2.3) |
| `wgermany` | `Wge` | Germany | Germany (Greek 2.3) |

No `index`, no `letter` (derived by the engine, imperivm-resurrected#37). Token `w` is reserved for this line (issue #14). Needs the DLL of `dev-villoh`.

## Re-port from the original on the dev-villoh chain (2026-12-21)

The Greek Mod 2.3 has no newer original (`originals/moddb/greek-mod-2-3/files/Greek23.zip`), so this is a rebuild with the audit of #67/#90, a ruleset layer and a behaviour check. It is a mod made for **1.40**: `port-140.js` compares every file with HD **and** 1.40 (`originals/game-140`). Labels: PROVEN = a tool printed it here; GUESS = not shown; GAME-ONLY = needs the game.

**Build** (`node tools/greek-2x-source.js 2.3`, `node tools/greek-2x.js 2.3`, `node tools/greek-2x-layer.js 2.3`): built twice, same md5 (2,962 files), with only the ports it is built against present (CGWAR, the 1.8, the 4.2 and Imperivm Legacy; the later ones hidden: the line is built oldest first).

**Audit** (`node tools/audit-completeness.js greek-mod-2-3 --strict`, exit 0; decisions and rename rules in `extras/greek-mod-2-3/audit.json`; list `INVENTORY.csv.gz`/`INVENTORY.md.gz`): files CLONED 1,534, SHIPPED-AS-IS 360 (+ 245 map members), IDENTICAL-TO-HD 14,198 (+ 159), GLOBAL 349 (all in the layer), DROPPED-ON-PURPOSE 95, **UNCLASSIFIED 0**. Before the rules 381 files had no status (the audit did not know the port's `H` -> `Wgr` renames: `altNames`); the real losses were two.

**Two real defects found and fixed.** (1) **The orders of the mod's neutral Numidian tent** (`CTENT.XML`, 8 orders, `src CTent`) were dropped (no clone owns the class; the Greek 4.2 had the same loss): kept as an own file (`DATA/COMMANDS/CTENT.XML`, renamed `(w23)` where another port has the same names). (2) **`UNITS/ISCOUT/{DIE,IDLE,WALK}.RLE`**, the Iberian scout's standalone sprites made from the mod's `rle.mmp`, carry row tables the SDK's encoder does not write (641,395 bytes where the canonical file has 217,912; the pixels are identical, PROVEN by `read-rle.js --verify` and by the round trip of `tools/lib/rle-canon.js`): re-encoded in the build to the canonical form when, and only when, every frame's pixels are identical after the round trip (3 of 459 files; the same files are in the 2.5.3 and 2.6.1). The maintainer's note says such a file is a data defect of the mod; whether the game misreads the row tables is GAME-ONLY.

**The ruleset layer `rulesets/greek-2-3/` (new, `tools/greek-2x-layer.js`)**: 334 whole files, 48 INI keys, 31 XML operations, 63 texts, 39 MB: the mod's four game modes, the game's neutral classes, sounds and art it edited, AI and behavior scripts, `CONST.INI`/`AI.INI`, the random-map files, `Music/_menu.ogg` (moved from the root: the engine ignores a root file at a game path). The menu INIs are patches of the root (`patches/menuini`). `tools/layer-refs.js`: 0 classes the layer names that nobody has. Declared in `mod.json` `rulesets`. **Not tried in game.**

**Behaviour** (`GREEK_PREFIX=Wgr node tools/class-equivalence.js ported/greek-mod-2-3 .scratch/w23p --map=h:wgr --greek`): **184 of 187** classes equal; the 3 (`MTemple`, `MTavern`, `MTavern2` -> `WgrTemple`...) are the alias artifact explained in the Greek 1.8 notes (the Greek temple is `HTemple`, radius 300).

**Checks**: `validate-mod.js --game` 0 errors, 109 warnings; `shared-paths.js`: 0 class ids in common; `check-compat.js` (main's, with the stack's builds): `greek-mod-2-3` FAIL, **HARD only against `mediterranevm-alpha` (5 files: mod 7 must rename against the Greeks, EXPECTED)**, cosmetic pairs with the other Greeks (outline pictures; the 2.5.3 `UNITS/ISCOUT` files differ until the 2.5.3 is rebuilt with the same re-encoding). **GAME-ONLY**: script compilation (`imperivm-mod.log`), the layer, the scout's sprites. No engine-side limit met.

## Rebuild

\`\`\`bash
node tools/greek-2x-source.js 2.3    # unpacks the zip into work/, flatten-paks.js, port-140.js (HD + the mod) into ported/greek-mod-2-3
node tools/greek-2x.js 2.3           # the civilizations (stages in the header of the tool)
node tools/greek-2x-layer.js 2.3     # rulesets/greek-2-3/ from the audit's GLOBAL rows
\`\`\`

`work/` is git-ignored (nothing is written under `originals/`). The same result twice (checked: the hash of every file of `ported/greek-mod-2-3` is equal). `raw/greek-mod-2-3-{left-out,own-scripts,global}.txt|md` and `raw/port-140/greek-mod-2-3.md` are the build's reports.

**What has to be there to get the same bytes.** The build renames what it shares with another port (`_w23`), so the result depends on the ports it sees. It reads: the ports the branch tracks, **`ported/cgwar`, `ported/greek-civilization-mod`, `ported/greek-mod-1-8` and `ported/mediterranevm-alpha`** (git-ignored: build them with their tools or link the main checkout's), and **Imperivm Legacy**, `ported/imperivm-legacy` (git-ignored in the main checkout), which it looks for in the main checkout (the parent of the git common dir, so a worktree anywhere finds it) or in `LEGACY_PORTED=<a ported/ folder>`. **Without Imperivm Legacy the build stops** (`GREEK2X_NO_LEGACY=1` builds without it on purpose: 176 files of the 2.3, such as `MINIMAP/ZOOM16/TERRAIN/WINTER/GRASS4.BMP` and the `CHorseman` classes, would keep names that collide with Legacy's other bytes). The SDK is the one of `imperivm-resurrected` next to the main checkout (`SDK=<folder>` overrides). Found by a clean worktree under `community-mods/.wt/` that built a 2.3 with 176 files different from the installed one: the tool looked for Legacy at `ROOT/../community-mods/ported/`, which does not exist there. Checked after the fix: the same commit built in a worktree next to the main checkout and in one under `.wt/` gives the same bytes.

## What the mod changed (against the 1.8, the previous version of the line already ported)

Measured on the flattened folders (`work/greek-2-3-flat` against `originals/greek-mod-1.8-flat`): the 2.3 has no maps, adventures or videos (the 1.8 had 124 `.bfhp`); it has 2 conquests. New: the Numidian tent and what it hires (`CTent`, `CHorseman`, `CCamelRider`), the Greek garrison `HOutpost`, the fisherman, the Roman units `RAstatus`, `RTriarius`, `RHorseman`, `RExtrordina`, the Peltast and the Cataphract of Greece, 40 new command-bar pictures, 45 icons, 53 voices of Greece, 35 classes and 23 scripts; changed: 117 files of the Greek walls, 70 classes, 44 scripts, 19 command files, the interface bars.

## What was ported

- **Greece** (`wgreece`): its classes, commands (`DATA/COMMANDS/WGREECE.XML`, with the sources the mod added to the game's commands as patches), art, voices (`CurrentLang/Voices/WGR*`), items and formations (patches), the hero names (`WgrName00x` in a `CONST.INI` patch), the city and villages of the random map (`Greek Wgr Town N`, a patch of `randommapsettlements`), its interface (`INFOBAR_WGREECE.INI`, `CMDBARWGREECE.INI`, the frame in a `FRAMES.INI` patch), its AI (`GRW23_ES_Stronghold` and the helpers, started only for Greek settlements; the tactic `TS_HGreeceTactic` as `GRW23_TS_HGreeceTactic`, `extras/greek-mod-2-3/tactics.json`). The H of its 135 names became the prefix (`HHoplite` -> `WgrHoplite`, `trainpeasanth` -> `trainpeasantwgr`, art folders `WGRHOPLITE`).
- **The game's civilizations as the mod has them**, cloned from HD with the mod's stats, costs, commands and specials (`tools/lib/clone-civs.js`, `--all-orders`), and what the mod changed in the base classes (`Unit`, `Melee`, `Hero`, `Horse`, `Ranged`, `Sentry`, `BaseVillage`...) written inside each clone: 73 / 74 / 85 / 75 / 63 / 59 / 64 / 57 / 60 classes (Republican, Imperial and Punic Rome, Gaul, Carthage, Britain, Iberia, Egypt, Germany). **Rome is three civilizations** (`ChooseRepublicanRome`, `ChooseImperialRome`, `ChoosePunicRome`, the `R*_Enable_Or_Disable_Cmd.vs` scripts and `RHT_SCELTA_ROMA` are not ported: AGENTS.md); each has the commands its branch left visible (`tools/lib/branch.js`). The Imperial and Punic Velit and Praetorian are copies with the branch's race (`asBase`).
- **The mod's behavior scripts** (`unit_attack`, `unit_on_kill`, `barrack_train`, `onfinish_research`, `druid_*`, `shaman_*`...): copies of their own, `NAME_w23.vs`, that the clones' classes point to (68 copied, `raw/greek-mod-2-3-own-scripts.txt`; the ones that read the branch flags are written with the flags as true or false for each civilization, the class ids a script writes as text are each clone's own: `tools/lib/own-scripts.js`). Each is HD's script plus the mod's edits (port-140.js merges HD, 1.40 and the mod); the conflicts it settled with the mod's side are in `raw/port-140/greek-mod-2-3.md` (54 items). The ones that cannot stay so are decided in `tools/lib/greek-2x-versions.js` (`RESOLVE_23`): `unit_on_kill` (the mod's side left an unbalanced brace: it would not compile), `onfinish_research`, `military_ondie`, `unit_attach_verify`, `unit_capture`, `RCatapult`. Checked: no script of the port has unbalanced braces or parentheses. The Gaul guard post's Greek test (`pRace == ImperialRome -> "H"`) is out of its copy.
- **The mod's AI** (`tools/lib/own-ai.js`): `TSH_RecruitArmy`, `TSH_HeroRecruit` and `TSH_ArenaRecruit` as blocks inside the game's scripts that only run for the mod's civilizations other than Rome's three (they read the old branch flags: Rome keeps the game's AI). The mod's `GS_Capture` is not ported (the engine picks the group strategy by name).
- **Conquests**: `ConquestRemake` and `mediterranean`, renamed by `tools/lib/conquests.js` before `tagCollisions` (`ConquestRemake (w23).bfhp`, `mediterranean (w23).BFHP`, folders `ConquestRemake (w23)`... the Mediterranean's own folder is the game's `1 - GBR Europe` copied under its new name, as in the 4.2; `(Greek 2.3)` in the menu). Their Greek classes are renamed inside the `.bfhp`. **The Greece territory plays as `wgreece`: `interface` = 15**, which is the index the engine gives it with this set alone in the profile (lowest free number from 10, ids in order: `wbritain` 10 ... `wgreece` 15 ... `wrome` 19). With another civilization mod active the number changes and the territory would play another civilization: read the `imperivm-mod.log` line `starting city of player 1 (civilization N ...)` and tell me. Needs a DLL with imperivm-resurrected#45; with the 1.0 release the value is ignored. Not tried.
- **Neutral content** (nobody's, shipped as is, renamed `_w23` because the alpha, the 4.2 and Imperivm Legacy have the same ids): the Numidian tent and its horsemen (`CTent`, `CHorseman`, `CCamelRider`), the Greek garrison post `HOutpost`, the fisherman, `Crixus`, `Gannicus`, `GOathsworn`... their voices (`Voices/CHORSEMAN_w23`, `FISHERMAN_w23`) 14 classes, 14 art folders and 170 other files in all (`tagCollisions`, tag `w23`; list in the log of the build).
- **Voices per language**: the mod's 11 voice folders (Greece's units, the fisherman and the Numidian horseman) come from each language pack of the download: `currentlang/voices` (every language) has the English pack's takes (44.1 kHz 16 bit; the Spanish pack's are 22 kHz 8 bit, other takes), `local/spanish/voices` and `local/italian/voices` their own pack's. The English pack has no recording of the Greek villagers: `currentlang/voices/WGRVILLAGER` keeps the Spanish pack's for everybody. Until 2026-10-30 the port had only the Spanish pack's, for every language (`tools/flatten-paks.js` reads `spanish.pak` only); not heard in game, only compared as files. `czech.pak` is not a language of the game and is left out.
- **Italian and Spanish texts**: `loc/italian.loc.xml` (314 entries) and `loc/spanish.loc.xml` (339), without what changes the game's own texts for everybody (7 Spanish and 25 Italian entries, 13 kept for the clones' commands).
- **Menu skin** (`CURRENTLANG/*`, `UI/MENU/*.BMP` whole, `DATA/INTERFACE/MENU` as patches of the keys it changed): kept, cosmetic. **The 24 `UI/MENU/*.BMP` (the skin's buttons, frames, arrows and scroll bars: 632 to 144,152 bytes) were dropped by the first builds** (the keep filter in `tools/greek-2x.js` had no `i` flag and the mod's folders are upper case); fixed, they are in the port now. Not tried in game. `DATA/INTERFACE/EDITOR/MAPPLACE.INI` and `VIEWCONQUESTMAP.INI` stay out, with their reason in `raw/greek-mod-2-3-left-out.txt`: the editor's own INIs with other bytes than the game's, global, not the menu skin.
  **The 11 layout patches were at the wrong path, and are moved** (found in the 3.6's first in-game test, 2026-11-01). They were written to `patches/DATA/INTERFACE/MENU/`, where the files are in `data.pak`, but the engine matches a patch by the exact path the game **opens** (`PatchApply(rel)` in `src/mods/patch.cpp`, called from `src/mods/vfs.cpp`; no alias between the folders) and the game opens the screens as `menuini/<name>.ini`. The log of the 3.6 showed only `data/interface/menu/template.ini` applied; after moving that port's patches to `patches/menuini/` the log read `patch: (mediterranevm-3-6) menuini/mainmenu.ini applied`, `menuini/template.ini`, `menuini/mpgamemenu.ini`, `menuini/settings.ini`, and `data/interface/menu/template.ini` still applied (23:52). So, as in the 3.6: **every skin INI patch is at `patches/menuini/<name>.ini` and `template.ini` is at both places** (`ADVENTUREMENU`, `CONQUESTGAME`, `GSCHAT`, `MAINMENU`, `MPGAMEMENU`, `MPMENU`, `OB_HALLOFFAME`, `OB_LOGIN`, `PREADVENTUREMENU`, `PROFILE`, `TEMPLATE`: same bytes as before, only the path changes; `tools/greek-2x.js`). Until then these 10 patches were **dead** (never read) in this port. **Not tried in game for this version**: the 3.6's log proves the rule, not this port.
  **The skin's lists of names were not in the patches, and are now** (found with the 4.2, 2026-11-01: its menu showed "Next" and "More Info" with no Tips panel, no frame behind the buttons and no version text, and the maintainer saw it fixed in game after the fix on main, commit `a61f84f3`). `iniChanged` only sees `Key = value` lines; what a menu shows is decided by the **lists of bare names** (`[MainMenu Objects]`: `Caption`, `IniBackFrame`, `TipsBackFrame`, `Version`...), so a section the skin defines but does not list is never drawn. `tools/lib/menu-lists.js` (this stack's own copy of the rule, not a dependency on main) writes `-line` for every line of the game's list and `+line` for every line of the target list, in order (`sdk/patches.md`), inside the same `patches/menuini/<name>.ini` as the keys. **This mod is made from the 1.40 files, so the lists are compared 3-way with the 1.40's** (only what the mod itself edited is applied to HD's list): against HD alone, MAINMENU would show the mod "dropping" `Versionn` and "adding" `Version`/`Copyright`/`TipsBackFrame`, which are HD's own changes since 1.40 and would be undone. Measured on the original (2.3, read-only): the mod edited the lists of 5 menu INIs: `CONQUESTGAME` (+`Shield8`..`Shield11`, the shields of players 8 to 11), `GSCHAT` (+`PlayerLogDarkBack`), `MAINMENU` (removes `NextTipButton` and `MoreInfoButton`: the mod has no Tips panel; before, HD's two buttons showed with nothing to act on), `OB_LOGIN` (+`SocialText`, `Back`), `OB_PROFILE` (+`T1Race9`, the 9th race's row of the online profile; this file is new as a patch, it had no key change).. `PREADVENTUREMENU` differs from HD's list only by `Caption`, which is HD's own change (the mod has the 1.40's list): nothing to apply. The 5 of the first build lost: the extra shields on the conquest screen, the dark back of the chat log, the online login/profile extras and the removal of the two orphan buttons; the version text and the main frame were not lost (HD's are kept). Written from the lists, **not seen in game for this version** (the 4.2 log/in-game proves the rule, not this port).
  **The menu patches were not faithful to the original, and are rewritten from it** (2026-11-02, found with the 2.3 main menu in game: sepia background but no logo, and the button column at x~565 y~10, which is HD's, not the mod's). Two causes. (1) **Keys mixed up by the merge.** `tools/port-140.js` (shared, not touched) merges a 1.40-based mod's INI into HD's with a "by key" fallback (HD "may have moved a key to another section"): a key whose section HD lacks lands on the *last* section of HD with a key of that name. Compared section by section with the original (read-only, `work/scan-menu-patches.js`), the built patches had **10 keys of 119 that the original does not have**: `[CaptionImp] Type = BmpScroll` (the original's is `Type = Button`: a static logo at 90, H-156, 556x66; the `BmpScroll` with `Speed`/`UpdateTime` is its `[Back]`, which its list comments out), a loose `[back] Speed/UpdateTime`, `[InfoList] Style = TRANSPARENT` and `VAlign` (the original's are `HIDDEN` and `0, 1, 0`), `[Shield7] RectWH`, and four of `[NickList]`/`[NickList.ScrollDown]`/`[NickList.VScroll]`. `tools/lib/menu-lists.js` `modKeys()` now writes the Key = value lines from the mod's own file, section by section, 3-way with the 1.40 (a key the mod did not change stays HD's; a key HD already has is not written; a section HD lacks is HD's section with the same `Id` if there is one, as HD's `[Versionn]` for the mod's `[Version]` (both `Id = 0x1022`), else a new section); the only difference from the original that is left is that deliberate `[Versionn]`. The new `[Shield8]`..`[Shield11]`, `[PlayerLogDarkBack]` and `[Back]` sections now come whole. (2) **The button column.** The original's TEMPLATE sets `ButtonSpacing=42`, `ButtonXStart=%ScreenRight% - 272` (x = 1618 at 1920), `ButtonYStart=25` (HD: 40, 564, 10), and the shipped `patches/menuini/TEMPLATE.INI` has exactly those. The maintainer checked the game's own cache: `imperivm-resurrected/_cache/patched/menuini/template.ini` HAS them, but `imperivm-resurrected/_cache/template/1920x1080/template.ini`, the file the main menu reads (its `TmplIni` becomes `data/interface/menu/template-1920x1080.ini`), is HD's unpatched 564/10/40. In the engine (`src/mods/vfs.cpp`, `OpenSizedTemplate`) the sized template is built from the base file with `g_origOpen`, without the mod's patch; `MenuLayoutIsFixed` (`src/mods/menuart.cpp`) decides whether the menus keep the template's own pixels (then the patched template is read, as in the Community Mod's session) or follow the screen (then the sized one is read): a template whose buttons lean on `%ScreenRight%` follows the screen. What a screen's own Params set does apply (seen in game: the 4.2's and 1.8's columns), so the same three values are also written in `[MainMenu Params]` of `patches/menuini/MAINMENU.INI`; the template patch stays. The other screens of the original carry their own `ButtonSpace`/`ButtonXStart`/`Button<N>Rect` and are patched with them; the ones that only read the template's rects (`MPMENU`, `PREADVENTUREMENU`) still get the engine's HD column from the mod side (they could be given the same Params). **Not tried in game.** `Copyright` is empty in the original's INI (no `Text`), as in HD and the 1.40: whether the engine fills `Id = 0x1020` by itself is unknown.
- **Music**: the tracks of the mod that are not the game's.

## What the original did through its `.exe` and DLLs (not shipped: a mod carries data only)

- `gbr.exe` (149 bytes different from HD's, read by comparing both): the race names of slot 4 (`Imperial Rome` -> `Greece`, `Imperial Roman` -> `Greek`, `Imperial Roman Town` -> `Greek Town`, `Imperial Roman Village` -> `Greek Village`), its letter (`M`/`m` -> `H`/`h` at `0x3c8ea0`) and 4 bytes of the PE header. It is the old engine trick (Greece = Imperial Rome); here Greece is a race of its own.
- `Launcher.exe` (66 MB, a Godot program), `config.ini`, `Settings.ini`: the mod's launcher and its settings (resolution, language, window). Nothing of the game's data.
- `d3d8.dll`, `dinput8.dll`, `dsound.dll`, `dxwrapper.dll` + `dxwrapper.ini`: the dxwrapper compatibility layer for the 2003 engine on modern Windows (DirectX 8 to 9, input, sound). Resurrected's DLL does that.

## License and permission

The download has **no license and no readme**; `CURRENTLANG/CREDITS.TXT` (shipped, `local/`) lists the team: original ideators Axaros, Consul123, Nicoghiro31, Taiga; programming Axaros, Camarada, Taiga, IL_PRINS, Nicoghiro31, Consul123, Vjenko; asset creation, modelling and animation Nicoghiro31; graphic design IL_PRINS, Nicoghiro31, Vjenko, CellTV; voice dubbing Coom Slayer, Manuel Esposito; translations Coom Slayer, Axaros; maps Il Mietitore. Nicoghiro31 is the author of Imperivm Legacy. Measured against `ported/imperivm-legacy` (Legacy 2.4.1): 603 files of the 2.3 are byte-identical to Legacy's (sounds 106, minimap 58, UI 73, terrain 19, `local/spanish` 248, map objects 22, buildings 13, units 33...: loose files only; the sprites of both live in `rle.mmp` / `rle.mmp.tail` and were not compared). The maintainer's instruction: the 2.3 has no flagged assets (the diagram of the line marks the Legacy assets without permission from 2.5), so it is ported in full. **Permission (2026-11-02):** the maintainer holds the permission of the Greek Team / MediterranevmTeam (authors of the 2.3, 2.5.3, 2.6.1 and Mediterranevm 3.6) and of Nicoghiro31 and Gargolus (Imperivm Legacy's assets), and wants this port redistributable: `mod.json` has `redistributable: true`; row 385 of `docs/MODS.md` reads "authors' permission: granted to the maintainer, per the maintainer 2026-11-02". It is the maintainer's statement, recorded here as he gave it; no licence name is recorded (the download has none). `mod.json` credits MediterranevmTeam and Rattlesmake, with "Villoh (port)".

## Validation

`validate-mod.js --game "$G" --data originals/game-data/DATA` (SDK of `dev-villoh`): **2479 files checked, 0 errors, 68 warnings** (animations whose `frames` do not match their rows, in the mod's own sprites).

`node tools/shared-paths.js greek-mod-2-3`: **0 class ids in common** with the game and with the CGWAR, the 4.2, the 1.8 and Mediterranevm alpha. The files at the same path with other bytes:

\`\`\`text
cgwar: 1 files in the same path with other bytes, 1 identical, 0 class ids in common
  currentlang/menubackground.bmp

greek-civilization-mod: 3 files in the same path with other bytes, 576 identical, 0 class ids in common
  currentlang/logo.bmp
  currentlang/menubackground.bmp
  currentlang/menu_16_9.bmp

greek-mod-1-8: 1 files in the same path with other bytes, 516 identical, 0 class ids in common
  currentlang/menubackground.bmp

mediterranevm-alpha: 1 files in the same path with other bytes, 10 identical, 0 class ids in common
  currentlang/menubackground.bmp

6 collisions
\`\`\`

Only the menu skin (`currentlang/menubackground.bmp`, `logo.bmp`, `menu_16_9.bmp`; and the 24 `UI/MENU/*.BMP`, which replace the game's at the game's paths and are shipped by no other port: `shared-paths.js` lists them only against HD): cosmetic, the content manager lets the player choose (as already among the Greek mods). Not checked against Imperivm Legacy (it is not in this worktree's `ported/`): the names that collide with it were renamed (`tagCollisions` also compares with the main checkout's `ported/imperivm-legacy`).

## Pictures, sounds and references (checked offline)

`tools/lib/greek-2x-refs.js`, run by `tools/greek-2x.js` after `tagCollisions`, **stops the build** when a picture (`button`, `queueicon`, `icon`, `transpicon`, `image` of the commands, classes and `patches/DATA/ITEMS.XML`), a sound file of a sound entity, a class's sound entity or sound, or an `entity=` does not resolve in the port or in HD's packs (`gameres/cmdbar|icons|infobar/X` -> `UI/CMDBAR|ICONS|INFOBAR/X`; a plain `button=` -> `UI/CMDBAR/X`), or when a text names a `_w23` file, folder or class that does not exist. Result of the last build: **3329 references checked, 0 that do not resolve**, 16 allowed (below).

**What went wrong and is fixed.** `tagCollisions` (`tools/lib/ported-patch.js`, shared, NOT changed) renames a file that collides with another port's and then rewrites every text that names it by **file name alone**, in every folder. When the renamed copy was another one (the icon under `UI/CMDBAR/UPGRADES` was renamed, the one under `UI/ICONS/UPGRADES` was not; HD's own `ZOMBIFY.BMP` was identical and dropped), every reference that meant the other file now asked for `<name>_w23.BMP`, which nobody wrote: the game draws its placeholder, a solid blue square in the command bar. Found by the maintainer's scan after the same bug in the AsvrMod port (PR #40); the logic of its `asvr-refs.js` is copied here, with the tag as a parameter, because that file is not in this branch and `ported-patch.js` is shared. PR #40 has merged and `tools/lib/asvr-refs.js` is in `main`: it does the picture part of the same job but has `_asv` written into it (no tag parameter) and neither the sound-entity names, the order names nor the sound/entity checks, so unifying would mean editing the AsvrMod build. **Not unified**: both stay, to be merged into one tag-parameterized module in a later change (decision for the maintainer).

| Reference (what the port named) | File the mod's own text meant | Owner | Fixed as |
|---|---|---|---|
| `queueicon="gameres/icons/upgrades/CSHIELDS_w23.BMP"` (WCARTHAGE.XML) | `gameres/icons/upgrades/CSHIELDS.BMP` | ours | name put back |
| `queueicon="gameres/icons/upgrades/ZOMBIFY_w23.BMP"` (WCARTHAGE.XML) | `gameres/icons/upgrades/ZOMBIFY.BMP` | ours | name put back |
| `button="research/ZOMBIFY_w23.BMP"` (WCARTHAGE.XML) | `research/ZOMBIFY.BMP` | ours | name put back |
| `queueicon="gameres/icons/upgrades/MAHOUT MASTERY_w23.BMP"` (WCARTHAGE.XML) | `gameres/icons/upgrades/MAHOUT MASTERY.BMP` | ours | name put back |
| `button="actions/train RASTATUS_w23.BMP"` (WPUNIC.XML) | `actions/train RASTATUS.BMP` | ours | name put back |
| `button="actions/train RTRIARIUS_w23.BMP"` (WPUNIC.XML) | `actions/train RTRIARIUS.BMP` | ours | name put back |

All the rows above are **ours** (the rename broke them: the unsuffixed name resolves in the port or in HD). The same pass also put back **7 sound entity names** (`sounds attack="MyrmidonFight"`: `MyrmidonFight` is the mod's entity, renamed `MyrmidonFight_w23.XML` because 1.8 and 4.2 ship the same path; the class named it without `.xml`, so the rewrite never reached it and `W..Javelineer`, `Sentry`, `Velit`, `Huntress`, `Slinger`... lost their attack sound) and 6 **order and text names** that spell a renamed class id (`Gaul Spearman`, `Roman Thermae`...; `Roman Thermae` showed as `Roman Thermae_w23` in the editor and in the translation key).

**Allowed (the original's own bugs, or left out on purpose):**

- `gameres/icons/upgrades/WBreast.bmp`: HD's own BLACKSMITH.XML names it too; HD has the picture only under UI/HELP/UPGRADES, not where the queue icon looks (not this port's).
- `CurrentLang/voices/TTeutonWolf/1.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either.
- `CurrentLang/voices/TTeutonWolf/2.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either.
- `CurrentLang/voices/TTeutonWolf/3.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either.
- `CurrentLang/voices/TTeutonWolf/4.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either.
- `CurrentLang/voices/TTeutonWolf/5.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either.
- `CurrentLang/voices/WgrVillager/Don't underestimate peon's words.wav`: the mod's package names the file with `_` where its own sound entity has `'` (HD's files keep the apostrophe): the original did not resolve either.
- `CurrentLang/voices/WgrPriest/I'll help the injured.wav`: the mod's package names the file with `_` where its own sound entity has `'` (HD's files keep the apostrophe): the original did not resolve either.
- `CurrentLang/voices/WgrPriest/I'll invoke the power of the Gods!.wav`: the mod's package names the file with `_` where its own sound entity has `'` (HD's files keep the apostrophe): the original did not resolve either.
- `Sounds/entities/VoiceBDruid.xml`: the game's own classes name it the same way and it does not resolve in HD either.
- `Sounds/selection/briton_morrigansmonument.wav`: the game's own classes name it the same way and it does not resolve in HD either.
- `Sounds/selection/Egyptian_market.wav`: the game's own classes name it the same way and it does not resolve in HD either.
- `Sounds/entities/VoiceGDruid.xml`: the game's own classes name it the same way and it does not resolve in HD either.
- `Sounds/entities/VoiceTEnchantress.xml`: the game's own classes name it the same way and it does not resolve in HD either.
- `Sounds/selection/German_SanctuaryOfVotan.wav`: the game's own classes name it the same way and it does not resolve in HD either.
- `Sounds/entities/VoiceIEnchantress.xml`: the game's own classes name it the same way and it does not resolve in HD either.

**Renamed random-map templates and the winter Thermae.** `DATA/RANDOMMAP/COMPETITIVE.RM_w23.XML` and `REAL WORLD.RM_w23.XML` (and the 8 pictures of `RANDOMMAP/COMPETITIVE|REAL WORLD`, renamed `010_w23.BMP`...) are the 1.8's (byte-identical), renamed by `tagCollisions` because the 1.8, the 4.2 and the Caesar Mod ship the same path. **Kept on purpose, the maintainer decided** (no change to the build). Evidence: **another mod, not this one**. In the AsvrMod port (PR #40) four templates renamed the same way (`AFRICA.RM_asv.XML`..., pictures `010_asv.BMP`) were tried in game on 2026-10-31: the lobby's *Map type* listed them (22 entries; the log shows `opens data/randommap/africa.rm_asv.xml`) and all four generated a real map with the right shape. HD does not ship them, so they could only come from the renamed files. That contradicts the reading of `FillRandomMapTemplateCombo` (decomp `006c7b60`: the name is cut at the first `.` and `rm.xml` is compared); why it works is not known, and the observation wins.

**Not tried for this port:** that *Competitive* and *Real World* show in the lobby and generate a map with this set active; and what the lobby shows when this set is active together with the 1.8 or the 4.2, which ship byte-identical templates (probably the same name twice in the list).

**`DATA/CLASSES/WINTER/THERMAE.SC_w23.XML` is an open question.** Its name no longer ends in `.sc.xml`, and the class loader is a different one from the random-map list: the AsvrMod test does not cover it. Not claimed to work; not checked in game. If the winter Thermae is not read, the summer class still exists (`ThermaeWinter` only sets the winter sprite of the ruin).

## Names the scripts use (checked offline, added after the 2.6.1's first test)

The 2.6.1's first in-game test (maintainer, 2026-11-01, only this set, installed from the build) loaded and showed three compilation errors that the build had not caught (script checks: 0 errors). `tools/lib/greek-2x-names.js` (run by `tools/lib/greek-2x-checks.js`, so by every build) now reads the port's scripts and the game's scripts that a class or command of the port points to, and **stops the build** on: a bare name or a call that is no variable, member, game function or constant (`sdk/game-functions.txt`), special, AI name, strategy or class; a script file named by a `vs=` / `verify=` or an `AIRun("X.vs")` that is in neither the port nor the game; an order (`AddCommand`, `SetCommand`, `ExecCmd`, `GetCmdStaminaCost`...) that no command or method of the port or the game has. Scripts that nothing points to are not read (counted in the note). What it **cannot** see: the type of an expression and the signature of a call (`x.nme`, a typo after a dot, passes); `Mod_*` names (any passes); a name a string builds at run time; code under `if (false)`; whether a script does what it should. It is calibrated on the game's own live scripts, so it can miss a name that only the game's dead scripts define.

What it found in this version: `GRW23_TS_HGreeceTactic.vs` ran `AIRun("GRW23_TS_AttackAtWill.vs")` twice, a script this port does not ship (the mod's 2.3 has no own `TS_AttackAtWill`; the renaming of the tactics wrote the prefix into the call anyway): it is the game's `TS_AttackAtWill.vs` now. **The Greek AI's tactic would have failed at that call**; not seen in game (the 2.3's tests had no long game against the Roman AIs).

## Maps that `require` this mod

None: `requires` on `greek-mod-2-3` in `docs/MODS.md`: none (the 2.3 has no maps of its own). Out of scope (#8).

## In game

**First test (maintainer, 2026-10-30, profile with only this set, random map, `wgreece` against the `wimperial`, `wrome` and `wpunic` AIs):** it hung. The log (`imperivm-mod.crashed.log`) had two defects, both of this port and both fixed; **the scripts copies (`*_w23`) and the script patches are the first thing the game compiled and ran of this port**, so more can show up.

1. `COMPILATION ERROR (90, 5): Unexpected starting token for factor` right after `data/subai/outpost_idle.vs applied`. `patches/DATA/SUBAI/OUTPOST_IDLE.vs` (a patch on the game\'s script, which every outpost of every player runs) was three lines: the mod\'s `if (IsHeirOf("WgrHoplite") ...) {` had lost its body. The mod had re-indented the game\'s `olLibyansOut.Add(.Units[i]);` (trailing spaces) and added a second `olLibyansOut.Add(.Units[i]);`; `vsPatch` (`tools/lib/ported-patch.js`) dropped *every* inserted line with the text of a deleted one, so the second went with the first. Fixed: one inserted copy per deleted line. And the build now **applies every script patch to the game\'s script with the engine\'s algorithm** (`tools/lib/script-patch.js`, the same as `PatchScriptText` of `src/mods/patchxml.cpp`: the first line that contains the anchor, the body below, trailing blank lines dropped) and compares the result with what the kept hunks say; any difference stops the build. The directives are emitted from the bottom of the file to the top so that what one inserts never holds the anchor of the next. `tools/lib/greek-2x-checks.js` repeats it on the finished port (every anchor exists, braces and parentheses balance, no `if (...) {` is followed at once by the game\'s `}`).
2. `HANG` (`PickRandomHeroClass`, `gbr.exe+1313de`, called by `GetRandomHeroClass`). Read in `export/decomp/0053/00531060.c` and `00530e40.c`: `CollectDerivedClasses` keeps the classes `c` with `IsKindOfName(c, base)`, which walks `c`\'s parent chain and so includes the base itself; `PickRandomHeroClass` then draws from them at random until `CVXScriptClass::HasEntity` (the class\'s own entity name or the station\'s is not empty) is true. A base that exists, has `entity=""` and has no descendant with an entity is a candidate list of one with no entity: the loop never ends. A base that does not exist gives an empty list and "No heroes found" (no hang). `arena_hirehero.vs` of the mod chose the hero base by the branch flags (`GetRandomHeroClass("ImperialRomanHero", ...)`), and the copy for `wimperial` asked for `WimImperialRomanHero`, which is such a class: the Imperial branch hires `MHero1..4`, the game\'s Imperial Rome heroes (race ImperialRome), and the clone of Republican Rome never had them. The same string rule was broken in the other two: `wpunic` asked for `AncientRomanHero` (not a class of the game: "No heroes found"; the clone\'s is `WpuAncientRomanHero`) and `wrome` for `RepublicanRomanHero`, **the game\'s** class (it would have hired the game\'s heroes). Fixed: each copy names its own hero base (`WromeHero`, `WimImperialRomanHero`, `WpuAncientRomanHero`; the other branches\' strings are `if (false)` and name the same one); `wimperial` now has the Imperial heroes (`WimMHero1`...`WimMHero4`, the children of `WimImperialRomanHero`, `asBase` in `tools/greek-2x.js` plus one line in `tools/lib/clone-civs.js` that renames an `asBase` class like an extra, `RMHero1` -> `WimMHero1`, since the SDK would turn both `RHero1` and `MHero1` into `WimHero1`); `wpunic`\'s hire order now carries `WpuAncientRomanHero` as its parameter (as the 4.2 does). Not changed, found while reading it: the mod\'s dangling `else` in that script binds to the last `if`, so with the branch flags written in, a hero is placed twice per hire (the live branch and the `cmdparam` one). It is the mod\'s own script; to confirm in game.

**Second test (same day), two more defects:**

- Defect 3: **No hero ever left Greece's arena** (and no clone's but the Roman ones). `ARENA_HIREHERO.VS` places a hero when `ChooseXxx != "researched"` for the three Roman branches ("none chosen"). `tools/lib/own-scripts.js` folds those tests into `true`/`false` at build time; for a copy with no civilization entry the `!=` test came out `false` (`undefined === false`), so the copy read `if ((false) && (false) && (false))` and nothing was placed. Fixed in the tool (`civ?.flags?.[name] === true`): the copy now reads `(true) && (true) && (true)`. Confirmed in game: the hero comes out.
- Defect 4: **Troops stuck on the barracks' steps in one of the two Greek town layouts** (barracks north-west of the town hall, "Greek Town 2"; with the barracks south-west, "Greek Town 1", they came out). The barracks had ONE exit point (type 2, `-32,-50` = cell 61,68 of its `.pass`, read with the SDK's `pass.js`), the very end of a 1-2 cell dead-end corridor. **Fixed: tried in game (maintainer, 2.5.3, Greek Town 2 and Greek Town 1).** The fix is minimal: that point moves to `-16,-50` (cell 62,68); the points of type 10 and 12 stay at `-32,-50` and nothing else changes (checked with `diff` against the previous build: the barracks entity is the only file that differs). Tried, one run each, not repeated: `-32,-50` (original) stuck in Town 2 (2.5.3, as in 2.3); `-16,-50` out well in Town 2 **and** Town 1; `0,-34` (cell 63,67) also worked in Town 2; three door points (`64,22`, `80,34`, `96,45`) worked in the 2.3 but are not needed; two tries outside the building (200 units south; at the mouth of the corridor) made the troops come out but far from the door. Row 68 of the `.pass` has free cells 61, 62 and 63 only; 61 is the end of the corridor (free 3x3: 4/9, against 6/9 for 62): that fits, but **why the engine fails there is NOT proven**. **The 2.3 with the single moved point `-16,-50`: tried in game (maintainer, 2026-11-01, installed from this build): the barracks "also works"** (it had been tried before with the three-point version, which worked too). **Not tried:** the 2.6.1; and the gymnasium (arena), temple and village, which have the same single-exit shape and were not touched.

**Still to try after the fixes:** a room with only this set and the three Roman AIs for long enough that each hires a hero at its arena (`imperivm-mod.log` for `compilation error` and a hang), `wimperial`\'s Imperial heroes (`WimMHero1..4`) in its arena, outposts of every civilization (the patched `outpost_idle.vs`), the Greek hoplites of the garrison, the icons and the attack sounds of this build (the renames put back, *Pictures, sounds and references*); the 2.6.1 and the gymnasium, temple and village exits are not tried either; then the list below.

**The offline check** (`tools/lib/greek-2x-checks.js`, in the build; `raw/greek-mod-2-3-script-checks.txt`): every `GetRandomHeroClass("X")` and every `hirehero` order\'s parameter must name a class of the port or the game with at least one descendant (or itself) that has an entity; otherwise the build stops. It also checks `Place("X")`, `IsHeirOf("X")`, `ClassPlayerObjs("X")`, `ObjsInCircle(..., "X")`, `GetPlayerUnits(.., "X")` and the random map\'s `GameObj class="X"` (a warning: they do not hang) and every `GetConst("K")` (an error: the key must be in the game\'s or the port\'s `CONST.INI`). Code under `if (false) { }` is not read (what a branch flag becomes). **What it found in the 2.3 beyond the two defects:** 0 more errors; 33 warnings, all of two kinds: (a) `"BHorseman"` in `iberian_village_trainIScout.vs`, a class that neither the game nor the mod has (the mod\'s own bug: its Britain branch of the Iberian scout script places nothing); (b) a clone\'s copy that names the game\'s class of **another** civilization in a branch it never takes (`onfinish_research`: `GGuardPost`, `IEnchantress`; `outpost_idle`: `ROutpost`, `EOutpost`, `CMaceman`): the civilization whose class it is has its own copy with its own id, the others never reach the line.

## Pending: independence

- `currentlang/menubackground.bmp` (and `logo.bmp`, `menu_16_9.bmp` with the 4.2) with the other Greek mods: cosmetic.
- The graphics tail: this port has none (the 2.3's sprites became standalone `.rle` files), so it does not clash with the 4.2 or Imperivm Legacy; Mediterranevm alpha does.
- What the maps of the 1.8 / 4.2 / CGWAR place and the 2.3 shares by name was renamed (`_w23`).

## Left out because it is global

(AGENTS.md, *World rules packs*: not built in this task.) What the mod changes and no clone can carry stays out of the civilizations pack. Generated by `tools/greek-2x.js` (`raw/greek-mod-2-3-global.md`), the game's value is HD's, the mod's is what port-140.js merged. The mod's `CONST.INI` also adds 18 keys the game lacks (read only by its own scripts): those ARE shipped, as a patch that only adds keys.

What the mod changes that cannot be scoped to a clone (generated by tools/greek-2x.js; the game's value is HD's, the mod's is what port-140.js merged: HD plus the mod's edits).

What the mod changes that cannot be scoped to a clone (generated by tools/greek-2x.js; the game's value is HD's, the mod's is what port-140.js merged: HD plus the mod's edits).

### DATA/CONST.INI

15 values the game has and the mod changed (game -> mod), 22 keys the game lacks (those are added by patches/ when a script of the mod reads them).

| section | key | game | mod |
|---|---|---|---|
| GamePlay | FastMetabolismSpeed | 5 | 5 //not used |
| PlayerColors | id2 | 255, 255, 0 | 240, 244, 279 |
| PlayerColors | id5 | 237, 160, 255 | 240, 190, 214 |
| PlayerColors | id9 | 16, 155, 18 | 16, 168, 18 |
| PlayerColors | id4 | 0, 232, 232 | 135, 206, 235 |
| PlayerColors | id3 | 0, 255, 0 | 124, 252, 0 |
| PlayerColors | id12 | 159, 154, 0 | 0, 139, 139 |
| PlayerColors | id11 | 196, 13, 198 | 152, 16, 120 |
| PlayerColors | id7 | 174, 0, 0 | 205, 92, 92 |
| PlayerColors | id1 | 255, 23, 23 | 255, 36, 0 |
| PlayerColors | id10 | 0, 0, 248 | 65, 105, 225 |
| PlayerColors | id8 | 249, 155, 32 | 255, 140, 0 |
| Ranks | RankPoints10 | 2 | 250 |
| RandomMap | SYMinDistSameBound | 48 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on same sea/land border | 96 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on same sea/land border |
| RandomMap | SYMinDistDiffBound | 48 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on different sea/land borders | 96 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on different sea/land borders |

### Other files of the game the mod replaced (data tables, scripts, game modes, item scripts, random map lists)

Scripts the civilizations of the port use are not here: they are copies of their own (`_w23`). These are the files at the game's own path; the ones with Greek content became patches (step 8).

- `DATA/BONUSSCRIPTS/003 HERO.VS`: 1 lines of the game's changed or removed, 8 added by the mod
- `DATA/COPYRIGHTS.TXT`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/FORMATIONS.XML`: 0 lines of the game's changed or removed, 14 added by the mod
- `DATA/GAMESCRIPTS/1 ELIMINATION.VS`: 12 lines of the game's changed or removed, 44 added by the mod
- `DATA/GAMESCRIPTS/2 SCORE LIMIT.VS`: 25 lines of the game's changed or removed, 54 added by the mod
- `DATA/GAMESCRIPTS/3 TIME LIMIT (MILITARY RATING).VS`: 20 lines of the game's changed or removed, 45 added by the mod
- `DATA/GAMESCRIPTS/4 TIME LIMIT (SCORE).VS`: 22 lines of the game's changed or removed, 49 added by the mod
- `DATA/GAMESCRIPTS/5 ALTERNATIVE.VS`: 44 lines of the game's changed or removed, 13 added by the mod
- `DATA/INTERFACE/EDITOR/COMBO/ITEMICONS.INI`: 0 lines of the game's changed or removed, 4 added by the mod
- `DATA/INTERFACE/EDITOR/COMBO/UNITICONS.INI`: 2 lines of the game's changed or removed, 202 added by the mod
- `DATA/INTERFACE/EDITOR/MAPPLACE.INI`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/INTERFACE/EDITOR/VIEWCONQUESTMAP.INI`: 12 lines of the game's changed or removed, 13 added by the mod
- `DATA/ITEMS.XML`: 6 lines of the game's changed or removed, 51 added by the mod
- `DATA/ITEMSCRIPTS/FINGER OF DEATH.VS`: 1 lines of the game's changed or removed, 2 added by the mod
- `DATA/ITEMSCRIPTS/GEM OF WISDOM.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/RANDOMMAP/COASTAL.RM.XML`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/RANDOMMAP/PLACEOBJECTS.XML`: 2 lines of the game's changed or removed, 16 added by the mod
- `DATA/RANDOMMAP/PLACETREES.XML`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SOUND ENTITIES/ARENASELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/BARRACKSSELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/BLACKSMITHSELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/CAMELDEATH.XML`: 14 lines of the game's changed or removed, 3 added by the mod
- `DATA/SOUND ENTITIES/HORSEUNITDEATH.XML`: 16 lines of the game's changed or removed, 16 added by the mod
- `DATA/SOUND ENTITIES/HORSEWALK.XML`: 8 lines of the game's changed or removed, 4 added by the mod
- `DATA/SOUND ENTITIES/HOUSESELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/TAVERNSELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/TEMPLESELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/TOWNHALLSELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/UNITARROWFIGHT.XML`: 23 lines of the game's changed or removed, 32 added by the mod
- `DATA/SOUND ENTITIES/UNITDEATH.XML`: 10 lines of the game's changed or removed, 44 added by the mod
- `DATA/SOUND ENTITIES/UNITMACEFIGHT.XML`: 6 lines of the game's changed or removed, 11 added by the mod
- `DATA/SOUND ENTITIES/UNITPIKEFIGHT.XML`: 10 lines of the game's changed or removed, 29 added by the mod
- `DATA/SOUND ENTITIES/UNITSWORDFIGHT.XML`: 25 lines of the game's changed or removed, 50 added by the mod
- `DATA/SOUND ENTITIES/VILLAGESELECT.XML`: 4 lines of the game's changed or removed, 9 added by the mod
- `DATA/SOUND ENTITIES/VOICERGLADIATOR.XML`: 5 lines of the game's changed or removed, 10 added by the mod
- `DATA/SOUND ENTITIES/VOICERHASTATUS.XML`: 5 lines of the game's changed or removed, 10 added by the mod
- `DATA/SOUND ENTITIES/VOICERPRIEST.XML`: 5 lines of the game's changed or removed, 10 added by the mod
- `DATA/SOUND ENTITIES/VOICERPRINCIPLE.XML`: 5 lines of the game's changed or removed, 10 added by the mod
- `DATA/SOUND ENTITIES/VOICERSCOUT.XML`: 5 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/ARENA_BEHAVIOR.VS`: 0 lines of the game's changed or removed, 12 added by the mod
- `DATA/SUBAI/ARENA_HIREHERO.VS`: 0 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/ATTACK_INDEPENDENT_VERIFY.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/BARRACK_TRAIN.VS`: 0 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/BARRACK_TRAIN_EX.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/BDRUID_IDLE.VS`: 3 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/BDRUID_STAND_POSITION.VS`: 3 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/CREATE_BOAT_VERIFY.VS`: 2 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/DRUID_HIDE_GROUND.VS`: 7 lines of the game's changed or removed, 45 added by the mod
- `DATA/SUBAI/DRUID_ONDIE.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/GDRUID_IDLE.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/GDRUID_STAND_POSITION.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/GGUARDPOST_SENTRIES.VS`: 5 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/HEROGRAVE_BEHAVIOR.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/HERO_CAPTURE.VS`: 0 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/HERO_FORMATION_VERIFY.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/HORSE_ENTER.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/HORSE_IDLE.VS`: 7 lines of the game's changed or removed, 0 added by the mod
- `DATA/SUBAI/IBERIAN_VILLAGE_TRAINISCOUT.VS`: 1 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/MILITARY_ONDIE.VS`: 0 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/ONFINISH_RESEARCH.VS`: 0 lines of the game's changed or removed, 21 added by the mod
- `DATA/SUBAI/OUTPOST_BEHAVIOR.VS`: 0 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/OUTPOST_IDLE.VS`: 0 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/SETTLEMENT_BEHAVIOR_AMBIENT.VS`: 2 lines of the game's changed or removed, 0 added by the mod
- `DATA/SUBAI/SHAMAN_ADVANCE.VS`: 1 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/SHAMAN_IDLE.VS`: 5 lines of the game's changed or removed, 15 added by the mod
- `DATA/SUBAI/SHAMAN_STAND_POSITION.VS`: 3 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/STONEHENGE_BLOODLUST_DISPATCH.VS`: 1 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/TOWNHALL_BEHAVIOR_GUARD.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TOWNHALL_SENTRIES_CONTROL.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/TRAINEX_ONADDREMOVE.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TRAIN_EX.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TTENT_BEHAVIOR.VS`: 0 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/UNIT_ATTACH_VERIFY.VS`: 0 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/UNIT_ATTACK.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/UNIT_CAPTURE.VS`: 2 lines of the game's changed or removed, 12 added by the mod
- `DATA/SUBAI/UNIT_ENTER_PARRY_MODE.VS`: 0 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/UNIT_ENTER_PARRY_MODE_VERIFY.VS`: 12 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/UNIT_LEAVE_PARRY_MODE.VS`: 0 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/UNIT_LEAVE_PARRY_MODE_VERIFY.VS`: 4 lines of the game's changed or removed, 13 added by the mod
- `DATA/SUBAI/UNIT_ON_KILL.VS`: 1 lines of the game's changed or removed, 15 added by the mod
- `DATA/SUBAI/UNIT_REVEALS.VS`: 13 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/UNIT_REVEALS_VERIFY.VS`: 6 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/UNIT_TRAIN.VS`: 0 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/VERIFY_RESEARCH.VS`: 0 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/VERIFY_TRAINEX.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/VILLAGE_TRAINPEASANT.VS`: 2 lines of the game's changed or removed, 3 added by the mod
- `DATA/TERRAINS.XML`: 0 lines of the game's changed or removed, 45 added by the mod
- `DATA/VXNOTIFICATIONS.XML`: 2 lines of the game's changed or removed, 13 added by the mod

### The game's classes the mod changed that no civilization of the port took

Neutral objects and classes of no clone (their changed attributes are in the mod's classes under work/: not ported).

- Catapult
- Chest
- HeroGrave
- Horse
- ImperialRomanHero (race RepublicanRome)
- Melee
- MGate7 (race ImperialRome)
- MGate1 (race ImperialRome)
- MGate0 (race Imperial Rome)
- MGate2 (race Imperial Rome)
- MGate4 (race Imperial Rome)
- MGate5 (race Imperial Rome)
- MGate6 (race Imperial Rome)
- MGate3 (race ImperialRome)
- MPeasantMulti
- MTavern (race ImperialRome)
- MTavern2 (race ImperialRome)
- MTemple (race ImperialRome)
- MTower (race Imperial Rome)
- MWallsE (race Imperial Rome)
- MWallsN (race Imperial Rome)
- MWallsNE (race Imperial Rome)
- MWallsNW (race Imperial Rome)
- MWallsS (race Imperial Rome)
- MWallsSE (race Imperial Rome)
- MWallsSW (race Imperial Rome)
- MWallsW (race Imperial Rome)
- PeasantFemale
- Ranged
- Sentry
- ShipBattle
- Shrine
- Stonehenge
- Teleport
- TOutpost (race German)
- TTent
- Unit
- WildHorse
- WolfSummoned

Not in any list above and global too: the 109 classes of the game the mod re-defined were cloned into the ten civilizations (the clone carries the mod's version); the art of the game's units the mod redrew (`Units/CNumidianRider`, `TTeutonWolf`, `WHorse`, `RHouse01/02`, `RArena`, `RTemple`, `GGuardPost`...: 357 files in `raw/greek-mod-2-3-left-out.txt`) stays the game's for everybody, as in the 1.8 and the 4.2.

## Main merged, the default commands and what is tried (2026-11-02)

**Main merged** (`origin/main`: #56 conquests keep the end of `territories.xml`, #60 `tagCollisions` renames the strategic-map bitmaps with the entity, #55/#57/#58 English help, #46 Community, #49 Caesar; a merge commit, no force-push). Rebuilt once from this commit; `validate-mod.js`: 2611 files, 0 errors, 68 warnings; names check: 230 scripts read, 0 problems; build hash `2c5e218922f3` (before the conquest-screen fix of 2026-11-03; now `af6dad9650b9`) (without NOTES.md) (same from my worktree and from a clean worktree under `community-mods/.wt/`, bottom layers built first).

- **`tools/check-conquests.js`**: 2 conquests, 0 damaged (before the merge: `mediterranean (w23).BFHP` was damaged, "NUL bytes from 6574; ends in `\t</conques` + 7 NUL bytes"; `ConquestRemake (w23)` was ok).
- **Conquest folders** (`ConquestMaps/<name> (wNN)`: `global.bmp`, `territories.bmp`, `territories.xml`, `ShieldArrow.bmp` and a `Shield<id>.bmp` for every territory of the xml, `work/conquest-folders.js`): both complete, 12 files each (8 territories: Spain, Britain, Gaul, Greece, Italy, Carthage, Egypt, Germany; `ShieldGreece.bmp` is in the port's folders, the game's own `1 - GBR europe` has no Greece shield).
- **`tools/check-minimap.js`** (strategic-map bitmaps of every building and map object): before the merge 6 missing (4 renamed + 2 absent), 0 outlines; after 0 missing, 0 outlines. The 4 `rename` ones were this port's own bug (a renamed entity whose bitmaps kept the old name: `HOutpost`, `Numidian_Tent`...); #60 fixes it in `tagCollisions`. The 2 that were `absent` (the original never had them) are not reported by the new check.
- **Against the folder installed before:** +30 minimap/outline bitmaps and 30 removed (renamed `_w23` with their entities), 2 conquests changed (the `territories.xml` kept whole); classes, scripts and everything else byte-identical.

**Default commands (found in game with the 2.5.3 and 2.6.1, fixed in `tools/greek-2x.js` + `tools/lib/default-cmds.js`).** The 2.3's clones have no `<defaultcmd>` of their own (0 of 186 unit class files), so they inherit HD's whole map and nothing needed fixing; the build now runs the check anyway: **0 unit classes lack a target** (before the check existed: 0). Troops linked to the hero in this version (maintainer: the peltasts did).

**Tried in game (maintainer):** the menus of the 2.3 (as the maintainer reported, 2026-11-02; I have no log of that session); short skirmishes; **the Greek peltasts link to the hero** (right click on the hero turns yellow). Nothing else of this version.

**NOT tried:** capturing wagons and wild horses and boarding ships by right click after the fix; the strategic map with the renamed bitmaps; the conquests after the fix (the 2.3's `mediterranean (w23)` had its `territories.xml` cut before #56: 0 damaged now, but nobody has opened it); the layout patches of the screens the sessions did not open; two civilization mods active together; a long game against the AI.

## The conquest screen: the shields strip and the Greece index (2026-11-03)

**Found in game** (`mediterranean (w23)`, build `1c2ecebf`): after clicking Rome the shields strip at the top-left drew the Roma shield on top of the round Hellas shield in the first slot, then the arrow, and the second slot was empty. Caesar Mod's conquest (same screen, same engine) showed `[Hellas] -> arrow -> [selected]`.

**What was ruled out, by the maintainer in game.** (1) Removing `[Shield8]..[Shield11]` (copied from the original, all with `Id = 0x1037`, the id of `[Shield7]`; the engine's `UpdateTerritoryButtons` @006c9220 fills only `0x1031..0x1037` and the arrow `0x1038`): the overlap stayed. (2) Seven `Test` conquests built from the real one, each with ONE factor changed (the folder's `territories.xml` with `state="1"` everywhere, the 4.2's picture folder, `user_interface` 1, Greece last in the xml, Greece `interface` 4, HD's own Mediterranean, Caesar's Mediterranean) under the 2.3's layout: **the overlap stayed in all seven**, HD's and Caesar's included. (3) With `patches/menuini/CONQUESTGAME.INI` deleted (HD's layout): the strip is right.

**Cause.** The mod's own `CONQUESTGAME.INI` (the 1.40 layout: `[ShieldsFrame]` 1024x90, the map moved to the left, a 400x610 frame, Shield8..11) is the cause; which of its keys exactly was not isolated. I could not explain from the decompilation why the Hellas shield ends up under the Roma one: nothing in `UpdateTerritoryButtons` or `LoadXml` @00505500 puts a shield in slot 0 when `ConqueredOrder` is empty. **HD's layout has its own problem**: its info frame (x 1097..1445 at 1920x1080) covers almost all of Hellas (selectable by a few pixels at its left edge) and the Hellas text overlaps *Select starting area*.

**Fix.** `tools/lib/conquest-layout.js` (called from `tools/greek-2x.js`, only for the versions with `conquestLayout`: the 2.3) replaces the mod's patch with a **layout-only** one: 17 sections (`Save`, `Start`, `Select`, `Quit`, `DescriptionFrame`, the title and texts, the scroll buttons, `SelectStartAreaText*`, `DifficultyType*`, `ShieldsFrame`), only `RectWH` and `Width` keys, **no `-`/`+` list lines, no Shield8..11, no pictures**; HD's list of objects stays. The numbers are Caesar Mod 1.1.0's (PR #49: its panel at the screen's right edge; `raw/caesar-mod-civs-conquest-layout.md` there says Greece is covered 0 px of 8916), copied from the patch it ships, not from its tools. The build stops if a section is not in HD's file. 153 lines -> 41.

**Greece's index.** `civs/wgreece.json` has an explicit `"index": 60` (before: none, and the build wrote 15 in the territory, the number the engine would give with this set alone, not proven in game). The Greece territory of **both** conquests (`mediterranean (w23)`, `ConquestRemake (w23)`) has `interface="60"` (read back from the `.bfhp`). The SDK accepts an explicit index from 10 to 127 (`civilizations.md`). Rows in `docs/CIVILIZATIONS.md` (EN, ES): 60 = `wgreece`, 61-63 reserved for the 2.5.3, 2.6.1 and 3.6 if they ever get a conquest. In `mediterranean (w23)` the Greece territory's `visualname` is already `Hellas` (the map art says HELLAS); in `ConquestRemake (w23)` it is `Grecia` (the original's; its art was not looked at).

**Checks (the build after the fix).** `validate-mod`: 2611 files, 0 errors, 68 warnings. Names: 230 scripts, 0 problems. `check-conquests`: 2 conquests, 0 damaged; folders: both complete (12 files, 8 territories). `check-minimap`: 0 missing. Default commands: 0. `shared-paths` against Imperivm Legacy: 97 paths with the same bytes, 4 with other bytes, 0 class ids. Against the folder installed (with the 7 scratch `Test` conquests of the bisect, which are not in the port): `patches/menuini/CONQUESTGAME.INI` and `civs/wgreece.json` changed, the two conquests' `territories.xml` changed (interface 15 -> 60); nothing else. Hash (without `NOTES.md`): `af6dad9650b9` for the first version of this patch (superseded below: `af7324c71dea`).

**Tried in game:** the bisect above (what failed and what did not). **NOT tried:** Caesar's layout on the 2.3 (it is Caesar's own numbers, seen working in Caesar's port, with the 2.3's template and conquests; the maintainer installs it next); **starting a 2.3 conquest as Greece** (interface 60 and the explicit index were never played); the 2.3's `ConquestRemake (w23)` screen. The 2.5.3, 2.6.1 and 3.6 ship their own `CONQUESTGAME.INI` patches too (the 2.5.3/2.6.1 the 1.40 layout without Shield8..11 and with a `ShieldsFrame` 592x90 at `left(GameMap)+10`; the 3.6 a few buttons) and were NOT changed: whether they show the same overlap is not known.

### Quit at the corner (0,0): a layout patch must not reference a control created later (2026-11-03)

**Found in game** with the layout-only patch above: everything right except **Quit**, drawn at the screen's top-left corner. **Cause** (the maintainer's, from the engine's behaviour): the engine evaluates the `RectWH` formulas in the order of `[ConquestGame Objects]`, and a reference to a control that is not created yet is 0. HD's order is `BackImage, GameMap, Start, Save, Quit, Select, DescriptionFrame, ...`; Caesar's formulas (`[Start]` = `#left(Save)#, #bottom(Save)+6#`, `[Quit]` = `#left(Start)#...`) work in Caesar's port only because its patch **reorders the list** (Save first, by `-`/`+` lines), which this one does not (HD's list stays). So `Start` had Save = 0 and `Quit` inherited it. I copied the numbers without the order they rely on: my mistake.

**Fix.** `[Start]`, `[Select]` and `[Quit]` are absolute: `#%ScreenRight%-305#, #%Altezza%/2+200+44#` (Start, Select) and `+88` (Quit), `Save` stays `+200`; the 44-pixel step is HD's own (its `[Start]` is `+200+44`, `[Quit]` `+200+88`), the maintainer's numbers; Caesar's own gap (`bottom(Save)+6`) depends on `%ButtonHeight%` and is not the same, so the buttons may sit a few pixels differently from Caesar's (not measured). **Rule, now a build check** (`forwardRefs` in `tools/lib/conquest-layout.js`): the patch applied to HD's file and list is read in the list's order, and every `left/right/top/bottom/width/height(X)` of every section must name a control that comes BEFORE it; otherwise the build stops and lists section, key and control. Audited: the 17 sections, `DescriptionFrame`/`ShieldsFrame` (use `Save` and `GameMap`, both earlier), titles, texts, scroll buttons and difficulty controls: no other forward reference (and none in HD's own file). Build after the fix: hash without `NOTES.md` `af7324c71dea`, my worktree = a clean one.

**Other ports' patches of this screen (installed, read-only; same check):** Caesar 1.1.0, CGWAR, Community Mod, Greek Civilization Mod 4.2, Greek Mod 2.5.3, 2.6.1, Mediterranevm 3.6 and Imperivm Legacy: **no forward reference**. The Greek Mod 1.8 ships no patch of this screen. Only the 2.3 had it. **NOT tried in game:** this fix (Quit at its place); the rest as in the section above.


## The theme for the engine's own screens (`themes/greek-2x/`)

Since the engine can give its own screens an identity (imperivm-resurrected#96: `mod.json` `themes`, chosen by each player in *Options > Game > Interface > Theme*, [SDK guide](https://github.com/imperivm-resurrected/imperivm-resurrected/blob/main/sdk/themes.md)), this pack carries one, `greek-2x`, as a hand addition: the final files are in `extras/greek-mod-2-3/themes/greek-2x/` and the `themes` entry in `extras/greek-mod-2-3/mod.json`. `tools/greek-2x.js` copies `extras/greek-mod-2-3/` over the port, `themes/` included. **It is only visual**: it does not change gameplay, the room's key or the gameplay hash, and a player who does not pick it sees the engine's own look. It needs an engine with themes; older ones ignore the key. The mod's old menu files (`CURRENTLANG/`, menu INIs) stay as they were: the engine ignores them, they are shipped on purpose. Mockups (not the game): the mockups of the pull request (removed from the tree before merge).

**One identity for the 2.x line.** The 2.3, 2.5.3 and 2.6.1 use the same main menu picture, so the three packages carry **the same theme** (`greek-2x`: identical `backdrop.jpg` and `theme.json`, md5 `96be6c4a` of the JPEG), each listed in its own `mod.json` with its own name (the choice is stored as `<package id>/<theme id>`, so they do not collide). Not one theme per version.

**Art used:**

- `themes/greek-2x/backdrop.jpg` is `CURRENTLANG/MENUBACKGROUND.BMP` (1920x1080, 24-bit, md5 `3847706c`, the same in the three packages; the Mediterranean map in olive tones that the 2.x's own main menu shows) converted with `magick MENUBACKGROUND.BMP -colorspace sRGB -type TrueColor -quality 88 -sampling-factor 4:2:0 -strip backdrop.jpg` (PSNR 40.8 dB; 282 KB instead of 5.9 MB). Not enlarged. It is not byte-identical to any other port's picture (checked by md5 against every 1920x1080 BMP of `ported/`, Imperivm Legacy and Mediterranevm included).
- `themes/greek-2x/theme.json`: the accent `#b9a74f` (the olive-gold glow of the compass, from the picture's `#948445` and `#897744`, lightened so it reads on the panels) and olive-brown surfaces (`#14110a` to `#484028`) in the picture's tones (mean `#4f4125`). `onRed` is dark (7.8:1; white would be 2.4:1). My choices from the pixels, not the authors'.

**Art not used:** `CURRENTLANG/LOGO.BMP` (md5 `149f63f7`, shared with the 1.8 and the Caesar Mod; opaque); `CURRENTLANG/MENU_16_9.BMP` (`fd56e88c`, the same artwork with other bytes) and `MENU_4_3.BMP` (`f1f6337b`); `CURRENTLANG/old/*` (the pictures the mod replaced, the game's or older); the buttons and frames of `UI/MENU/`; no isotype.

**Licence.** The download has no licence and no readme; `CURRENTLANG/CREDITS.TXT` lists the team (graphic design IL_PRINS, Nicoghiro31, Vjenko, CellTV) without saying which picture is whose. **Not known:** who made the map picture and what it was built from; it is not Imperivm Legacy's by bytes, but Nicoghiro31 is credited in graphic design. Flagged for the maintainer.

**Not tried in the game** (the DLL's screens cannot be run from here): the SDK validator (`node sdk/tools/validate-mod.js`, engine `dev-villoh`) reports no problems on `mod.json` + `themes/`; what the theme looks like on each screen is in the mockups and the PR's checklist.

### Themes: permission (2026-12-06)

The maintainer states that the permission of the mod's authors covers the mod's art, including the pictures the theme in `themes/` uses, so the licence and provenance flags above are covered by that statement. It is the maintainer's statement; there is no document to quote. Where a picture comes from is still unknown where the notes say so.

## Help pages (2026-12-09, `tools/lib/mod-help.js`)

The Help screen (engine #112) adds a package's `Local/<language>/help.xml` as a group named after `mod.json`'s `name`. This port's file is written at the end of its build tool from **its own data** (classes with their parents, train commands, `loc/` tables, `ITEMS.XML` additions): **english, spanish, italian**. Details of the generator: docs/PORTING.md, *Help pages*.

- **Measured** (the build, the generator's report, the engine's `helpdoc.cpp` on the three files merged with the game's help): 10 civilizations (wbritain 10u/7b, wcarthage 11u/7b, wegypt 10u/7b, wgaul 10u/8b, wgermany 6u/7b, wgreece 9u/6b, wiberia 11u/7b, wimperial 10u/7b, wpunic 10u/7b, wrome 10u/7b); **79 unit pages, 70 building pages, 7 item pages**, 160 topics; 285 different pictures, all in the port or the game; 179 / 188 / 185 KB (English / Spanish / Italian); ids unique, 0 dead links, 0 dead pictures; the engine's parser reads every file (0 dead links of the package's in the merged help).
- **Names** with a text in the language: Spanish 86%, Italian 87% (the rest show in English: it is the `display_name`, what the class is called in the game when there is no translation). **Descriptions** (orders, researches, items; there are none for units or buildings): Spanish 86%, Italian 85% of those English has; the others are left out, never filled from another language.
- **Numbers**: 79 of 79 unit pages have them (health, attack, both armours, speed, sight, range of ranged units, price and time of the train command); 6 have no price because two train commands disagree. Read from the class XML and the train command, the same fields the engine's card reads; **not seen in game**.
- **Not generated**: the 156 hero classes (same numbers at every level and name; `node tools/mod-help.js ported/greek-mod-2-3 --heroes` writes them), unit and building descriptions (the data has none), upgrade chains. **The three 2.x ports do not share a file** (the engine's identical-file rule would show one copy only): their class ids carry the version's prefix (`W`, `W5`, `W6`) and their pages differ (about 140-200 lines of 6,300 apart between two versions once the prefixes are made equal; 9-13 topics only in one of them), so each keeps its own group under its own name, and with two of them active the player sees both. Wiring: `tools/greek-2x.js`, at its end.

## Root files at game paths (dropped at the end of the build)

- 3 files with other bytes than the game's, dropped: `currentlang/adventuredefault.bmp`, `local/italian/credits.txt`, `local/spanish/credits.txt`.

The engine ignores a loose file of a package's root whose path the game already has unless a ruleset of the package applies it (`rootrules.cpp`; Content screen: "N rule files of this package are ignored"), and the ones with the game's own bytes change nothing. `tools/lib/drop-ignored.js` takes them out as the last step of the build and `node tools/check-compat.js` lists none (it prints the list per package). Menu-skin paths (`CurrentLang/MenuBackground.bmp`, `Logo*.bmp`, `Menu_16_9.bmp`, `Menu_4_3.bmp`, `tips.xml`, `help.xml`, `ui/menu/`) are not in it: they apply and stay. Checked 2026-12-09 on a copy of the installed package (hard links): the same function leaves `check-compat.js` with no root file at a game path; built and checked, **not played**.

## Left out, revised (2026-12-29: everything the mod brings is ported)

The rule agreed with the maintainer: everything the mod brings is ported; what clashes with the game gets a name of its own or goes in the pack's ruleset layer. Only junk, languages the game lacks, the old engine's tricks, duplicates, the author's own tools and files nothing names stay out, each with a reason of the closed list in `extras/greek-mod-2-3/audit.json` (`why`: junk, language, old-engine-trick, duplicate-of-shipped, author-tool, unreferenced + `proof`; `node tools/audit-completeness.js greek-mod-2-3 --strict` fails on any other). What the earlier ports left out for other reasons ("it would replace the game's", "nobody worked it out") is ported now. Labels: PROVEN = a tool printed it or I read it in the file; GUESS = not checked. Nothing here was tried in the game.

- **Tactics of every civilization** (`extras/greek-mod-2-3/tactics.json`, wired by `tools/lib/greek-ai.js` as `tools/greek-4-2.js` does): the first port wired only Greece's. Read from the mod's `GETTACTICSCRIPT.VS`: Gaul, Iberia, Germany and Carthage 10%/80% of two tactics, Egypt and Britain 100%, the three Roman branches by the civilization they are (`TS_RRomeTactic`, `TS_MRomeTactic3` for the Punic, `TS_MRomeTactic`/`2` for the Imperial). Scripts the mod changed are copies (`GRW23_TS_*`); the ones it did not are the game's own, named as they are. `TS_MRomeTactic3` is the mod's new one. PROVEN by the build's name checks; not tried in the game.
- **Orders the SDK's clone renamed keep their method** (PROVEN, decompilation of the engine: an order with no `method` takes its name as method and looks it up in the unit's class, `CCmdRegistry::OnXmlStartElement` 004f2240, `ExecuteCommandOnObjList` 004ef3d0, `FindMethodScript` 0059ad40; `heal Cgwarimperial` is a method no class has: the order did nothing and `vxlog.log` said ` Cmd Not resolved to method`). `tools/lib/order-methods.js` adds `method="<old name>"` to every renamed copy (run by `tools/lib/clone-civs.js`); the commands of this pack were rebuilt with it. Orders that still have no method are the game's own (`to_teuton_rider`...) or the mod's own misspellings.
- **Credits**: `credits/<language>.txt` for the engine's Credits screen (`tools/credits.js`, `tools/lib/mod-credits.js`): only the mod's own lines of its `CREDITS.TXT`, verbatim, and its `COPYRIGHTS.TXT` line when it is not the game's; the game's own credits that surround them are not copied. `mod.json` authors were completed from them. The SDK validator accepts the folder (0 errors).

## Menu skin: the in-game pictures moved into the ruleset (2026-12-30)

**24 pictures of `UI/MENU/`** moved to `rulesets/greek-2-3/UI/MENU/`; none stays.

Why (maintainer's decision): `UI/MENU/` is not only menus, it also draws in-game dialogs (`menures/frame.bmp`, buttons), and the engine lets a package's root carry whole files there (`RootIsMenuSkin`: `data/interface/menu/`, `ui/menu/`), so a mod that was merely enabled reskinned everybody's game. The look goes with the mod's ruleset now: `tools/lib/skin-to-ruleset.js`, the last step of the build, moves into `rulesets/greek-2-3/` the root files of those two folders that the game has at the same path with other bytes. It stays in the root: what the game does not have by name (only the mod's own INIs name it) and the main menu's shell (`mainmenu*.ini`, `menuback*.ini`, `menubackground*`, `logo*`, `menu_16_9`, `menu_4_3`), which the engine passes over in a root and in a layer alike (`IsMenuShellFile`), so the main menu is the same as before. The menu INI patches (`patches/menuini/`, `patches/DATA/INTERFACE/MENU/TEMPLATE.INI`) did not move: the engine applies `data/interface/` patches whatever the ruleset is.

- **Proven (read in the engine and the files)**: `RoOpen` and `PatchWalk` skip the shell files wherever they are; a layer's loose files are mounted when its ruleset is in use (`mods_mount.cpp`, `add(layer->loosePaths ...)`); the build log says how many files moved; `audit-completeness.js --strict` and `validate-mod.js --game` give 0 errors.
- **Measured**: the files that moved, by md5 against `originals/game-data/paks` (the list is in the build log: `menu skin: N files ...`).
- **Not tried in the game**: that the dialogs of a match show the mod's frame and buttons only with the ruleset on and the game's own without it; that the menu screens look right with the INI patches and without the pictures (ruleset off): the patches move layout keys, not pictures, but nobody has looked.
