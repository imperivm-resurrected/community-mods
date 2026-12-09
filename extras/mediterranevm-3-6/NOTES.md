# Mediterranevm 3.6 (MediterranevmTeam)

Row 386. Three RARs (`MediterranevmMod_3.6_ENG.rar`, `_ES.1.rar`, `_ITA.rar`, ModDB, `originals/moddb/mediterranevm-mod-3-6/files/`): each is a full game install (`Packs/*.pak`, loose files over them, the mod's own `rle.mmp` of 420 MB, `local/<language>.pak`), no `.exe`/`.dll`. The `Packs/*.pak` of the ENG one are HD's (flattened and compared: 14531 files, 0 changed, 0 new). The data is the same in the three; only `Currentlang` (voices, texts, menu pictures) differs.

**Tried in game once, very briefly (see *In game*, below); almost nothing is tried.** The maintainer installs and tests. Permission: see *License and permission* below.

**This port is the mod's changes to the game's eight civilizations as eight civilizations of its own, next to the game's** (AGENTS.md, *Civilizations are independent*), plus the mod's neutral map objects. The 3.6 has no Greece and no branch scripts, so there are eight clones, like the alpha (row 200).

| `id` | Prefix (derived) | Base | Lobby name |
|---|---|---|---|
| `ggaul` | `Gga` | Gaul | Gaul (Med 3.6) |
| `grome` | `Gro` | RepublicanRome | Rep. Rome (Med 3.6) |
| `gimperial` | `Gim` | ImperialRome | Imp. Rome (Med 3.6) |
| `gcarthage` | `Gca` | Carthage | Carthage (Med 3.6) |
| `gbritain` | `Gbr` | Britain | Britain (Med 3.6) |
| `giberia` | `Gib` | Iberia | Iberia (Med 3.6) |
| `gegypt` | `Geg` | Egypt | Egypt (Med 3.6) |
| `ggermany` | `Gge` | Germany | Germany (Med 3.6) |

The set is `Mediterranevm 3.6` (17 characters); the longest lobby name is `Rep. Rome (Med 3.6)` (19). The prefixes are derived from the ids (first three characters, all distinct; engine rule in `sdk/prefixes.md`: prefix + uppercase letter, compared case-insensitively), no `index`. Token `g`. Not in `docs/CIVILIZATIONS.md` or `sdk/prefixes.md` (checked, case-insensitive; of 8977 class ids scanned none starts with a prefix + uppercase letter).

## License and permission

The three RARs have no license text. `mod.json` credits MediterranevmTeam and Villoh (port).

**Permission (2026-11-02):** the maintainer holds the permission of the MediterranevmTeam / Greek Team (authors of the 2.3, 2.5.3, 2.6.1 and Mediterranevm 3.6) **and of Nicoghiro31 and Gargolus (Imperivm Legacy's assets, which this mod shares as its ancestor)**, and wants this port redistributable: `mod.json` has `redistributable: true`, row 386 of `docs/MODS.md` reads "authors' permission: granted to the maintainer, per the maintainer 2026-11-02". It is the maintainer's statement, recorded as he gave it; no licence name is recorded. The files identical to Imperivm Legacy's were never left out of this port (they are the 3.6's own); nothing was restored here. `shared-paths.js` against `ported/imperivm-legacy`: 222 paths in common with the same bytes, 0 class ids, and 2 paths with other bytes (`currentlang/menubackground.bmp`, the approved cosmetic exception, and `rle.mmp.tail`, the graphics tail: see *Graphics*). Same-bytes paths are not collisions for the repo (AGENTS.md; `tagCollisions` renames a path only when the bytes differ or the file is gameplay data).

## Rebuild

```bash
G="$HOME/.local/share/Steam/steamapps/common/Imperivm - Great Battles of Rome HD" node tools/mediterranevm-3-6.js
```

It unpacks the three RARs in a temporary folder (nothing under `originals/`; `bsdtar`), drops `Packs/`, `local/` and `Settings.ini`, runs the SDK's `shrink-mod.js` on the ENG data against `$G` (what is identical to the game stays out: 536 files), and makes the clones with `tools/lib/clone-civs.js`, the scripts with `tools/lib/own-scripts.js` and `own-ai.js`, and the checks of `tools/lib/greek-2x-refs.js`, `greek-2x-names.js` and `greek-2x-checks.js` (references, names and scripts stop the build). The texts of `loc/spanish.loc.xml` and `loc/italian.loc.xml` come from the ES and ITA archives' `GAME.LOC.XML` (only the entries that are new or for the clones). Names that another port (or the game's adventures) has with other bytes are renamed `_g36` by `tagCollisions`, after comparing with the ports of the worktree **and Imperivm Legacy**, looked up in the main checkout (the build stops without it; `GREEK2X_NO_LEGACY=1` builds without). The same result twice, and from a clean worktree under `.wt/` (checked: same hash).

## What is a civilization's, what is not

- **A civilization's** (the eight): the mod's version of each game class of the civilization (stats, commands, costs, specials), cloned from HD. 166 classes and 30 command files of the mod are kept; 109 of the game's classes changed; the 125 classes of the game's own that the mod only carries are left out.
- **Neutral** (nobody's, shipped as they are, renamed `_g36` because Imperivm Legacy, the alpha or the 2.x line have the same ids or paths): the Numidian tent `CTent` and the mercenaries it hires (`CHorseman`, `CMercenaryTuareg`), the Greek garrison `HOutpost`, `HHoplite`, `Fisherman`, `Snake`, plus `BlackWolf*`, `RThermae`, `Ruins2` and the Desert oracle.
- **Voices are the clones' own** (79 entities of their own, 79 folders copied as `<folder>_g36`: 367 files). Spanish and Italian: only the files that are not the game's own go to `local/<language>/voices` (20 and 25). The 83 voice folders at the root of the ENG archive's `local/spanish.pak` are **HD's own Spanish voices** (388 of 388 files byte-identical to HD's `spanish` voices and to the ES archive's pak), not the mod's: they are not ported.
- **Texts**: 278 texts in each of `spanish` and `italian`; the texts that change the game's own are left out (25 and 35).

## Menu skin (shipped; seen working by the maintainer on 2026-11-01, the main menu, the multiplayer game screen and the settings)

AGENTS.md, *Civilizations are independent*, the cosmetic exception: only what the skin changes, no text table, an INI as a patch of its changed keys, pictures whole at the game's path (only one skin shows; the content manager lets the player choose "Use the files of ...", per mod and per file; no `incompatibleWith`).

- **Pictures** (whole, at the game's paths, `Currentlang/`): `MENUBACKGROUND.BMP` (6,220,856 bytes), `LOGO.bmp` (216,876), `ADVENTUREDEFAULT.BMP` (316,856). All three differ from the game's (`MENUBACKGROUND` vs `Currentlang/MENUBACKGROUND.bmp` of the install, md5 `028cef…` vs `b48d4f…`; the other two were kept by `shrink-mod.js`, which only keeps files that are not the game's own, and differ from the Spanish and the Italian game's too) and are the same bytes in the ENG, ES and ITA archives. Not tried with the game in Spanish or Italian (those languages ship their own `Currentlang` pictures in `local/<language>.pak`; which wins was not checked).
- **Layout INIs** (`patches/menuini/<name>.ini`, and the template also at `patches/DATA/INTERFACE/MENU/TEMPLATE.INI`; only the keys the mod changed; 14 comments at the end of a line, which the engine does not strip, were dropped from the values): of the 48 `MENU` files in the archive, **13 differ from the game's** and are shipped; the other 35 are byte-identical (`shrink-mod.js` already left them out), among them `MENUBACK.INI`.

| file | keys changed | what |
|---|---|---|
| `MAINMENU.INI` | 9 | the panel and logo (`Currentlang/Logo.bmp`) at the right, the version line `Mediterranevm Mod v3.6` |
| `TEMPLATE.INI` | 23 | `ButtonXStart`/`ButtonYStart` and the `Button0..16Rect` of every menu (the skin's button column) |
| `MAINMENU_SCROLLING.INI`, `SETTINGS.INI`, `CONQUESTMENU.INI` | 1 each | window size / `ButtonYStart` |
| `MPMENU.INI` | 20 | the multiplayer panel moved by the skin's +277,+156 offset; `Text = Go to Lobby`, `Go to LAN/VPN` |
| `PREADVENTUREMENU.INI`, `PROFILE.INI`, `SELECTMAP.INI`, `MPGAMEMENU.INI`, `MPCHAT.INI`, `GSCHAT.INI`, `CONQUESTGAME.INI` | 13, 12, 5, 6, 2, 3, 8 | the same offsets for those panels |

  The skin is a 1920x1080 layout that moves every panel by (+277,+156); `TEMPLATE.INI` and `MAINMENU.INI` place it and the others follow it, which is why all 13 are shipped (the validator finds 0 errors). **`CONQUESTGAME.INI`**: the mod points `[BackImage]` at `UI/Interface/MenuMod.bmp`, which is in none of the three archives or in the game (the mod's own bug): that key is **not shipped** (the conquest screen keeps the game's `CurrentLang/MenuBackground.bmp`, which is now the skin's); the other 8 keys are. The patches contain no text table.
- **Where the patches go (found in game, 2026-11-01 23:34).** The first build put the 13 patches at `patches/DATA/INTERFACE/MENU/`, which is where the files are in `data.pak`. The game log of the maintainer's session showed only **one** of them applied (`patch: (mediterranevm-3-6) data/interface/menu/template.ini applied`), while the screens were opened as `menuini/mainmenu.ini`, `menuini/menuback.ini`, `menuini/mpgamemenu.ini` (also `paused`, `creditsmenu`, `gameoptions`, `confirm`, `ob_login`... in the other retained logs; the engine's own built-in patch is `menuini/mainmenu.ini` and logs `patch: (Imperivm Resurrected) menuini/mainmenu.ini applied`). The engine matches a patch by the exact path the game **opens** (`src/mods/patch.cpp`, `PatchApply(rel)`, called with the normalized open path in `src/mods/vfs.cpp`; there is no alias between the two folders, `sdk/publishing.md` names `menuini\` as the menu folder). So a patch at `data/interface/menu/mainmenu.ini` was never read: the main menu showed the skin's **background** (a picture the game's own `MENUBACK.INI` already names) but not the version line, the logo or the frame, and the other panels kept the game's layout. Now the 12 screens are at `patches/menuini/` and the template is at **both** paths. **Seen in the maintainer's log of 2026-11-01 23:52 (session started 23:52:51, `30 patch files for 29 game files`):** `patch: (mediterranevm-3-6) menuini/mainmenu.ini applied`, `menuini/template.ini applied`, `data/interface/menu/template.ini applied`, `menuini/mpgamemenu.ini applied`, `menuini/settings.ini applied` (next to the engine's own `menuini/mainmenu.ini`). So the template is read under **both** names (it was an assumption in the first fix; it is not any more), and the skin is seen working in game for those screens (the maintainer saw it); the other 8 screens' patches were not opened in that session.
- **The skin's lists of names (found with the 4.2, 2026-11-01).** `iniChanged` only sees `Key = value` lines, but what a menu draws is decided by the **lists of bare names** (`[MainMenu Objects]`). The 4.2's menu showed "Next" and "More Info" with no Tips panel, no frame behind the buttons and no version text, and the maintainer saw it fixed in game after the fix on main (commit `a61f84f3`). Measured on this mod's original (read-only, against HD's files, which this mod is made from, 2-way): of the 48 `MENU` INIs, **one has a changed list**: `MAINMENU.INI [MainMenu Objects]` **adds `IniBackFrame`** (and a line `:NextTipButton`, which looks like a typo for `;` and is carried over as the mod has it) and **removes `NextTipButton` and `MoreInfoButton`** (the mod has no Tips panel). So in the build seen in game on 2026-11-01 23:52 the `[Versionn]` text and the logo showed (`Versionn` and `CaptionImp` are in HD's list) but **the frame behind the buttons did not**: its section `[IniBackFrame]` was in the patch but never listed, and HD's two orphan buttons stayed. `tools/lib/menu-lists.js` (this stack's own copy of the rule, no dependency on main) now writes `-line` for every line of the game's list and `+line` for every line of the mod's, in the mod's order (`sdk/patches.md`), inside the same `patches/menuini/MAINMENU.INI` as its keys. **Not tried in game** after this change.
- **Is the template patch dropped here? No (read-only check, 2026-11-02).** The engine builds the sized template (`template-WxH.ini`, the one the menus read when "the menus follow the screen's size") from the game's file without any mod's patch (`src/mods/vfs.cpp`, `OpenSizedTemplate`); the game's cache showed it for the 2.6.1 (`_cache/patched/menuini/template.ini` has the mod's `ButtonXStart`, `_cache/template/1920x1080/template.ini` is HD's). What decides is `MenuLayoutIsFixed` (`src/mods/menuart.cpp`, called from `MenusFollowScreen` at `vfs.cpp:456-470`): the menus keep the template's own pixels (and so its patch) when the main menu's first dialog fills the frame, no key of the main menu or the template that is not a definition (`Larghezza`, `Altezza`, `Screen*`) starts a piece at `%Larghezza%`, `%Altezza%`, `%ScreenRight%` or `%ScreenBottom%`, and a `Button<N>Rect` (or the main menu's `RectWH`) starts at x >= 1366 or y >= 768. This port's patched main menu and template have no such edge (all pixels; `Button12Rect` starts at 1436), so it is "fixed pixels" and the patched template is read: that is why the x = 1159 column showed in game. A crude re-run of the edge test on the built patches (`work/fixed-check.js`) agrees; the 3.6 session log with the "fixed pixels" line is no longer retained (the game keeps five logs), so the proof here is the maintainer's observation plus the code. The Community Mod's log of 2026-11-02 10:28 does say "the main menu is laid out in fixed pixels, so the menus keep the size and background of their template": its template patch is read too. The 2.x ports are the other case: their `[CaptionImp] RectWH = 90, #%Altezza% - 156#` and `ButtonXStart = %ScreenRight% - 272` lean on the edges, so the menus follow the screen and the template patch is lost (they also carry the column in `[MainMenu Params]`). Compared with the original section by section (`work/scan-menu-patches.js`): 0 of this port's 104 patch keys differ from the original (it is made from HD's files with a two-way diff, never merged by key). **Not tried in game.**
- **`Currentlang/Logo.bmp` (216,876 bytes) is used only by the `MAINMENU.INI` patch** (`[CaptionImp] Image = Currentlang/Logo.bmp`); nothing else in the port names it. `MENUBACKGROUND.BMP` is used by the game's own `MENUBACK.INI`, which is why the new background showed even when the patches were not applied; `ADVENTUREDEFAULT.BMP` is read by the engine by name.
- **Ports that share each file** (`shared-paths.js`; the winner is chosen by load order or by the player in the content manager, per pair and per file; the combination of patches on top of whichever file wins is not tried):
  - `Currentlang/MENUBACKGROUND.BMP`: other bytes in `cgwar`, `greek-civilization-mod` (4.2), `greek-mod-1-8`, `greek-mod-2-3`, `-2-5-3`, `-2-6-1`, `mediterranevm-alpha`, `mci` and Imperivm Legacy (`MENUBACKGROUND.bmp` `2b41b5…`).
  - `Currentlang/LOGO.bmp` and `ADVENTUREDEFAULT.BMP`: other bytes in the 4.2, the 1.8 and the three 2.x versions; **the same bytes as Imperivm Legacy's** (Legacy is the descendant).
  - Layout patches: the 4.2, the 1.8 and the 2.x versions patch `MAINMENU.INI`/`TEMPLATE.INI` too (patches stack: where two change the same key the later wins); `community-mod-civs` patches eight of these 13 files (and `MENUBACK.INI`); Imperivm Legacy ships the same 13 files whole (7 byte-identical to this mod's originals, 6 not: `CONQUESTGAME.INI`, `MAINMENU.INI`, `MPGAMEMENU.INI`, `MPMENU.INI`, `PREADVENTUREMENU.INI`, `TEMPLATE.INI`).

## Graphics: `rle.mmp.tail`

The mod's own `rle.mmp` is 419.8 MB. `shrink-mod.js` keeps only the sprites that are new or different from the game's `rle.mmp`: **`rle.mmp.tail`, 30,164,723 bytes (28.8 MB)**, appended after the game's, with the fingerprint of the game's `rle.mmp` it was made for (`sdk/reference.md`, `publishing.md`). The `.rle.MMP` files of the mod are small cells that store a byte offset into that combined file; **renaming an entity folder (`tagCollisions`) does not change them**: checked, 66 cells of the six renamed folders (`CHorseman`, `HHoplite`, `Fisherman`, `HOutpost`, `Numidian_Tent`, `CMercenaryTuareg`) are byte-identical to `shrink-mod.js`'s output before the rename. Not tried in game (the sprites, the offsets).

**Only one active pack can have a graphics tail** (`sdk/reference.md`). With this one it makes the port incompatible with the packs that have one: **Greek Civilization Mod 4.2, Mediterranevm (alpha), Imperivm Legacy and Caesar Mod 1.1.0** (`shared-paths.js` reports `rle.mmp.tail` as the one shared path with each). No `incompatibleWith` is declared, as the alpha does not either: the engine reports it. *Pending: independence*: this, until the engine merges tails.

## Left out because it is global (for a rules pack, later)

- `DATA/CONST.INI`: 3 keys the game lacks are added by a patch (including `DoubleHealAmount`); 12 values of the game's own keys are left out (`raw/mediterranevm-3-6-const-ini.txt`): `DiseaseCost` 3→10, `StonehengeBloodlustTime` 60000→30000, `LoyaltyRadiusTownhall` 850→100, `LoyaltyRadius` 1000→300, and eight `PlayerColors`.
- `DATA/ITEMS.XML`: 2 elements patched in; the two the mod edits in the game's items (`herb amulet of luck`, `gem of wisdom`) are left out; `DATA/ITEMSCRIPTS/` (`GEM OF WISDOM.VS`, `BATTLE DRUMS OF RAGE.VS`) are left out.
- `DATA/RANDOMMAP/PLACEOBJECTS.XML`: the mod places `HOutpost` and `CTent` in every random map. Not ported. The other random-map templates, `UNIT_SPECIALS.INI`, `terrains.xml`, `vxnotifications.xml`, `RANDOM_MAP.OBJ.XML`, three game scripts, `RandomMapSettlements.bfhp` and the 18 interface `.ini` of the menu skin are not ported either.
- **Global, reason 1: the terrain textures** (`TERRAIN/`, `MINIMAP/ZOOM*/TERRAIN/`): they go with `terrains.xml` (global, not ported), so no class of the port uses them, and the mini-map ones replace the game's `grass3.bmp` and others at the game's paths. **Global, reason 2: the in-game bars and the editor combo** (`DATA/INTERFACE/CMDBAR/CMDBAR.INI`, `CMDBARIBERIA.INI`, `CMDBARRROME.INI`, `INFOBAR/INFOBAR_IBERIA.INI`, `EDITOR/COMBO/UNITICONS.INI`): the engine reads them by path and they move or extend the game's own civilizations' bars; they are not the menu skin. **Global, reason 3: engine-read files the mod edits at the game's paths** (random maps, game scripts, `terrains.xml`, `vxnotifications.xml`, the pictures of the game's own in-game bars). `raw/mediterranevm-3-6-left-out.txt` gives the reason on each line: three global reasons, and "no class, entity or script of the port names it" for scripts and pictures of the game that the mod edited (the earlier "nothing uses it" label was wrong for engine-read files and is gone).
- The game's texts the mod changes (above) and the game's neutral objects the mod edits in place (`Shrine`'s icon, `Stonehenge`'s orders).
- The whole list: `raw/mediterranevm-3-6-left-out.txt` (200 files), `raw/mediterranevm-3-6-const-ini.txt`.

## AI

The mod's 28 AI scripts at the game's own paths (`ES_STRONGHOLD`, `ESH_*`, `TS_*TACTIC`, `GETGAIKASTRAT`, `GETTACTICSCRIPT`, `EVALRECRUIT`, `SQUADMONITOR`, `AI.INI`...) are **not ported**: the engine calls them by name and a clone cannot own them (`raw/mediterranevm-3-6-ai-left-out.txt`). The clones play with the game's AI. The mod's `DATA/AI/_TEUTON/` (19 files, a second AI) is kept as `_TEUTON_g36`.

- **How the engine picks an AI folder** (from the decompiled `gbr.exe`, `imperivm-iii-research`; the engine's own `src/` was not read): `RegisterAIProfile` @00443190 adds the name in UPPERCASE to `g_aiProfileNames` and loads `data/ai/[name/]ai.ini`; `ScanAIProfiles` @004433b0 lists the default profile plus **one profile per subfolder of `data/ai`**; `LoadAllAIScripts` @0043eb90 loads the scripts of the base folder and of each profile folder. The lobby has an "AI profile" combo. So `_TEUTON_g36` should be listed there as a profile. Not seen in game.
- **GS_\* strategies**: the mod has no `GS_*` script of its own: its five (`GS_CAPTURE`, `GS_ENTERSETTLEMENT`, `GS_GUARD`, `GS_KILLENEMIES`, `GS_SIEGE`) are the game's names with other contents, in the base folder (not ported) and in `_TEUTON` (ported as `_TEUTON_g36/`). Of all the `GS_` names its AI scripts call, the only one that is not a script of the game is `GS_NONE`, which the game defines as a constant (`GS_NONE = 0`). So nothing that only the mod defines is called: the 2.6.1's case (a mod-only strategy or constant, `GS_EnterSettlement`) does not repeat here. Names check: 206 scripts read, 0 problems. Before the AI scripts were left out, `ESH_ENABLEDUNITS` failed on `AIV_MaxRAstatus`, `AIV_MaxRCretanArcher` and others (constants of the mod's `AI.INI`), which is why they stay out.

## Building exit points

Checked against each `.PASS` for the 17 changed or new buildings: all reach outside the building except:

- **`HOutpost`, second point `(100,130)`**: on a blocked cell (the same garrison post as the 2.x line). Blocked cell, untested in game, **unchanged**.
- **`RHouse02`**: the mod moved the point from the game's; the check finds its cell free, but it is listed with the other as asked: untested in game, **unchanged** (this port moves neither).

Barracks and town halls are untouched by the mod.

## Fixes

- `RThermae`: the class named the entity under `Buildings/Thermae/`; the mod ships `Buildings/RThermae/` (its own typo): the path is put on the folder it ships.
- `gameres/icons/upgrades/sacredhealing.bmp` is named by the mod's Sacred Healing research and is in none of the three archives (the original did not resolve either): allowed in the reference check, as the mod's own bug.
- 39 picture references and 6 sound or voice folders that `tagCollisions` renamed are put back to the name the mod's text had (or follow it).

## Overlap with other ports (`node tools/shared-paths.js mediterranevm-3-6`)

0 class ids and 0 entity folders in common with the game and with `cgwar`, `greek-mod-1-8`, `greek-civilization-mod`, `greek-mod-2-3`, `-2-5-3`, `-2-6-1`, `mediterranevm-alpha`, `imperivm-legacy`. The only path shared with other bytes is `rle.mmp.tail` (above). Not compared here: the ports of the other open pull requests are not built in this branch (they were looked at read-only from their worktrees: see the pull request).

## In game

Maintainer, 2026-11-01 23:16-23:18, the build of PR #51 head `71c164be`, profile with only this set. From his report and `imperivm-mod.log`:

- The set **loaded** (`Mediterranevm 3.6 3.6, 1875 files`) and the **eight civilizations registered** (`gbritain` … `grome`, indexes 10-17). The main menu was the game's own **because that build shipped no menu skin**; the skin below was added after this test; it was tried afterwards (next bullet).
- He started a **skirmish with random civilizations** (slots with 3.6 civilizations: 15, 12, 17, 14); it ran about **13 seconds on screen**. The session ended cleanly (130 s): **0 errors, 0 compilation errors**; the 6 warnings are a `winmm` export note and room slots whose saved civilization no longer exists. His words: "no hubo mayor problema".
- That is: **it loads, starts a match, and shows no script errors in that very short session.** Nothing more.

- **Second test, the skin (build with the patches at `menuini/`), 2026-11-01 23:52.** The maintainer saw the skin working (new background, version line, logo and frame). The log: `menuini/mainmenu.ini`, `menuini/template.ini`, `data/interface/menu/template.ini`, `menuini/mpgamemenu.ini`, `menuini/settings.ini` applied (`patch: (mediterranevm-3-6) ... applied`). Not seen applied in that session: the other 8 layout patches (their screens were not opened).

## Not tried

The tests above do **not** show: the 8 layout patches whose screens were not opened (conquest, pre-adventure, profile, select map, chats...), the skin with the game in Spanish or Italian; a long game; the AI playing the 3.6 civilizations for minutes (the log opened only 2 `data/ai` patch lines); heroes; the voices in the three languages; icons; the sprites through the `rle.mmp.tail` (offsets); the new units and orders (`RThermae`, `RAstatus`, `RTriarius`); the `_TEUTON_g36` profile in the lobby; the units and orders the clones changed; two civilization mods active together.

## Main merged, the default commands and what is tried (2026-11-02)

**Main merged** (`origin/main`: #56 conquests keep the end of `territories.xml`, #60 `tagCollisions` renames the strategic-map bitmaps with the entity, #55/#57/#58 English help, #46 Community, #49 Caesar; a merge commit, no force-push). Rebuilt once from this commit; `validate-mod.js`: 1939 files, 0 errors, 9 warnings; names check: 206 scripts read, 0 problems; build hash `ab3928b51526 (without NOTES.md)` (same from my worktree and from a clean worktree under `community-mods/.wt/`, bottom layers built first).

- **`tools/check-conquests.js`**: the 3.6 has no conquests: 0 conquests, 0 damaged (nothing to check).
- **Conquest folders** (`ConquestMaps/<name> (wNN)`: `global.bmp`, `territories.bmp`, `territories.xml`, `ShieldArrow.bmp` and a `Shield<id>.bmp` for every territory of the xml, `work/conquest-folders.js`): no conquests, nothing to check.
- **`tools/check-minimap.js`** (strategic-map bitmaps of every building and map object): before the merge 15 missing (13 renamed + 2 absent) and 6 missing outlines; after 1 missing (0 renamed, 1 absent), 0 outlines. The one that stays is `Ruins2_g36`'s entity `mapobjects-desert_oracul_g36-desert_oracul`: the mod's class names an entity folder the mod ships without that bitmap (the original never had it). The 13 renamed and the 6 outlines were this port's own bug (entities renamed `_g36` whose bitmaps kept the old name), fixed by #60 in `tagCollisions`; this tool's own renaming of those pictures finds nothing left to do.
- **Against the folder installed before:** +69 minimap/outline bitmaps and 24 removed (renamed with their entities), 2 classes changed (the two neutral animals' default commands below); the menu patches and everything else byte-identical. One regression of the merge was caught on the way: main's `menu-skin.js` now writes `patches/menuini/` itself, and this tool's clean-up of end-of-line comments and of the `MenuMod.bmp` key looked only at the old folder; it now cleans both.

**Default commands (found in game with the 2.5.3 and 2.6.1, fixed in `tools/greek-2x.js` + `tools/lib/default-cmds.js`).** Same mechanism as in the 2.5.3 and 2.6.1 (a class with a map of its own shadows its parent's for targets that are a kind of its keys; engine `FindDefaultCommand` @004ed310), but the 3.6's unit classes carry only a `CTent_g36` block of their own (109 of 130 classes), which shadows nothing: the troops of the 3.6 should link to their hero. **The check found 2 classes**: `BlackWolfUnit_g36` and `SnakeUnit_g36` (neutral animals: `Unit` without `Hero`, `Wagon`, `ShipBattle`, as HD's own `WolfUnit`); 121 unit classes lack some target of their reference, but only those 2 shadow anything. **After:** the two animals are completed (24 blocks) and the build stops if any unit class has a shadowed target: 0. This adds `Hero -> attach` to the animals, which HD's own wolf does not have; it is what the maintainer asked for (`tools/lib/default-cmds.js`, `raw/mediterranevm-3-6-default-cmds.txt`).

**Tried in game (maintainer):** the main menu skin (background, version line, logo, frame and buttons), the multiplayer game screen and the settings (2026-11-01 logs, see *In game* above); short matches. Nothing else. The 3.6's troops linking to the hero was not tried (the maintainer has not tested it yet).

**NOT tried:** capturing wagons and wild horses and boarding ships by right click after the fix; the strategic map with the renamed bitmaps; the conquests after the fix (the 2.3's `mediterranean (w23)` had its `territories.xml` cut before #56: 0 damaged now, but nobody has opened it); the layout patches of the screens the sessions did not open; two civilization mods active together; a long game against the AI.

## The theme for the engine's own screens (`themes/med36/`)

Since the engine can give its own screens an identity (imperivm-resurrected#96: `mod.json` `themes`, chosen by each player in *Options > Game > Interface > Theme*, [SDK guide](https://github.com/imperivm-resurrected/imperivm-resurrected/blob/main/sdk/themes.md)), this pack carries one, `med36`, as a hand addition: the final files are in `extras/mediterranevm-3-6/themes/med36/` and the `themes` entry in `extras/mediterranevm-3-6/mod.json`. `tools/mediterranevm-3-6.js` copies `extras/mediterranevm-3-6/` over the port (step 7), so the port gets both. **It is only visual**: it does not change gameplay, the room's key or the gameplay hash, and a player who does not pick it sees the engine's own look. It needs an engine with themes; older ones ignore the key and read the folder as loose files that nothing uses. The mod's old menu files (`Currentlang/` pictures, `patches/menuini/`) are untouched.

**Art used:**

- `themes/med36/backdrop.jpg` is `Currentlang/MENUBACKGROUND.BMP` (1920x1080, 24-bit; md5 `028cefc5473b6f1dca1d1388a5f5a7a4`, the Lady of Elche at the left and the Iberian inscription on golden stone, the picture the mod's own main menu shows) converted to JPEG: `magick MENUBACKGROUND.BMP -quality 88 -sampling-factor 4:2:0 -strip backdrop.jpg` (PSNR 34.4 dB against the BMP; 723 KB instead of 5.9 MB). **Not enlarged**: it is already 1080p. The BMP in `Currentlang/` is untouched.
- `themes/med36/theme.json`: the accent `#cf9a52` (the ochre of the stone, lightened so it reads on dark panels) and brown surfaces and lines (`#18120b` to `#4f3d25`) from the picture's dark tones (mean `#95764f`, much lighter: a theme's panels must be dark). `onRed` is dark because white on this accent is 2.5:1, dark text 7.3:1. These are my choices, from the pixels, not the authors': a visual decision for the maintainer.

**Art not used:**

- No `logo.png` and no `isotype.png`: the engine tints the Imperivm Resurrected brand's red logo with the theme's accent by itself (imperivm-resurrected#102, PR #103). Ship one only if a theme wants a different logo. Without a logo the engine writes the theme's name (*Mediterranevm 3.6*) under the tagline.
- `Currentlang/LOGO.bmp` (390x185, the word IMPERIVM III with a roman numeral on a round shield, opaque on a green key; md5 `8490d2721f29a961de7fef22221420ab`): **byte-identical to Imperivm Legacy's `CURRENTLANG/LOGO.bmp`**, so it is not this mod's own art and it names the game, not the mod. It is not wide (2.1:1 against the brand's 4.5:1 logotype) and has no transparency.
- `Currentlang/ADVENTUREDEFAULT.BMP` (440x360): byte-identical to the Community Mod's and Imperivm Legacy's picture (md5 `368a82fe…`), and it is a conquest/adventure picture, not a menu one.
- The buttons, frames, icons and command-bar pictures of `UI/`: they are for the game's own dialogs and the match, which the DLL does not theme.

**Palette.** The mean tone of the picture is a mid ochre, too light for panels: the surfaces are the dark end of the same hue family (as the Caesar theme does). Accent contrast: `redText` (30 % toward white, `#ddb886`) is 8.7:1 on `raised`; the default caption colour is 5.9:1.

**Licence.** The mod's `LICENSE` does not exist (the three RARs carry no licence text); the credits are MediterranevmTeam and Villoh (port). Permission as recorded in *License and permission* above (2026-11-02) and the maintainer's statement below. **Not known:** where the photographs of the Lady of Elche and of the inscription come from (museum photograph, stock image); the maintainer's statement covers it, the repository cannot know. The same inscription photograph seems to be in Imperivm Legacy's menu picture (`MENUBACKGROUND.bmp`, other bytes, no bust), so the two mods look alike on that side; the md5s differ, so nothing here is byte-identical to it.

**Not tried in the game** (the DLL's screens cannot be run from here): what the theme looks like on each screen is in the pull request, as a mockup that is not the game (the mockups of the pull request (removed from the tree before merge)) and a checklist. The validator (`sdk/tools/validate-mod.js`, engine `dev-villoh`) on the port's files plus this theme reports 0 errors and nothing about `themes`.

### Themes: permission (2026-12-06)

The maintainer states that the permission of the mod's authors covers the mod's art, including the pictures the theme in `themes/` uses, so the licence and provenance flags above are covered by that statement. It is the maintainer's statement; there is no document to quote. Where a picture comes from is still unknown where the notes say so.

## Help pages (2026-12-09, `tools/lib/mod-help.js`)

The Help screen (engine #112) adds a package's `Local/<language>/help.xml` as a group named after `mod.json`'s `name`. This port's file is written at the end of its build tool from **its own data** (classes with their parents, train commands, `loc/` tables, `ITEMS.XML` additions): **english, spanish, italian**. Details of the generator: docs/PORTING.md, *Help pages*.

- **Measured** (the build, the generator's report, the engine's `helpdoc.cpp` on the three files merged with the game's help): 8 civilizations (gbritain 10u/7b, gcarthage 11u/7b, gegypt 10u/7b, ggaul 10u/8b, ggermany 6u/7b, giberia 10u/7b, gimperial 7u/6b, grome 10u/7b); **62 unit pages, 56 building pages, 2 item pages**, 124 topics; 260 different pictures, all in the port or the game; 142 / 151 / 150 KB (English / Spanish / Italian); ids unique, 0 dead links, 0 dead pictures; the engine's parser reads every file (0 dead links of the package's in the merged help).
- **Names** with a text in the language: Spanish 95%, Italian 95% (the rest show in English: it is the `display_name`, what the class is called in the game when there is no translation). **Descriptions** (orders, researches, items; there are none for units or buildings): Spanish 97%, Italian 98% of those English has; the others are left out, never filled from another language.
- **Numbers**: 62 of 62 unit pages have them (health, attack, both armours, speed, sight, range of ranged units, price and time of the train command); 6 have no price because two train commands disagree. Read from the class XML and the train command, the same fields the engine's card reads; **not seen in game**.
- **Not generated**: the 125 hero classes (same numbers at every level and name; `node tools/mod-help.js ported/mediterranevm-3-6 --heroes` writes them), unit and building descriptions (the data has none), upgrade chains.

## Root files at game paths (dropped at the end of the build)

- 1 file with other bytes than the game's, dropped: `currentlang/adventuredefault.bmp` (the skin keeps `MenuBackground`, `Logo` and `Menu_16_9`, which apply).

The engine ignores a loose file of a package's root whose path the game already has unless a ruleset of the package applies it (`rootrules.cpp`; Content screen: "N rule files of this package are ignored"), and the ones with the game's own bytes change nothing. `tools/lib/drop-ignored.js` takes them out as the last step of the build and `node tools/check-compat.js` lists none (it prints the list per package). Menu-skin paths (`CurrentLang/MenuBackground.bmp`, `Logo*.bmp`, `Menu_16_9.bmp`, `Menu_4_3.bmp`, `tips.xml`, `help.xml`, `ui/menu/`) are not in it: they apply and stay. Checked 2026-12-09 on a copy of the installed package (hard links): the same function leaves `check-compat.js` with no root file at a game path; built and checked, **not played**.
