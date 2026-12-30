# Greek Mod 2.6.1 (GreekModTeam, exe patched by AlexiusItaly; Rattlesmake's Greek Mod continued)

Row 258. Source: Telegram channel [imperivmgreekmod](https://t.me/imperivmgreekmod), received 2026-10-19. `Greek261.zip` (823 MB on disk, `originals/forum/greek-mod-2-6-1/files/`; texts say "Greek Mod 2.6"), SHA-256 `d67bfd7e6c47a31a292c93756b18cbaceea04a78a6e861fd5a2d5c2bab92329b`; `Greek_MapsAdventures.zip` (1.6 GB, separate, **not ported here**: maps and adventures are #8). ClamAV 1.5.4 (signatures of 2026-10-19): 0 detections in both zips and in everything extracted. A full copy of the game as in the 2.5.3 (`Packs\*.pak` with `zGreek.pak` over `data.pak`, `Local\*.pak`, its own `rle.mmp`, `gbr.exe`, the WPF launcher), plus DirectMusic and XACT DLLs. Same structure as the 2.3 and the 2.5.3, so the same tool builds it (`tools/greek-2x.js 2.6.1`, versions table in `tools/lib/greek-2x-versions.js`).

**This port is the mod as ten civilizations of its own, next to the game's** (AGENTS.md). The set is named `Greek Mod 2.6.1`, every civilization is `ai: true`, the lobby names end with `(Greek 2.6.1)`.

| `id` | Letter (explicit) | Base | Lobby name |
|---|---|---|---|
| `w6greece` | `W6gr` | Imperial Rome (own race) | Greece (Greek 2.6.1) |
| `w6rome` | `W6ro` | Republican Rome | Rep. Rome (Greek 2.6.1) |
| `w6imperial` | `W6im` | Republican Rome | Imp. Rome (Greek 2.6.1) |
| `w6punic` | `W6pu` | Republican Rome | Pun. Rome (Greek 2.6.1) |
| `w6gaul` | `W6ga` | Gaul | Gaul (Greek 2.6.1) |
| `w6carthage` | `W6ca` | Carthage | Carthage (Greek 2.6.1) |
| `w6britain` | `W6br` | Britain | Britain (Greek 2.6.1) |
| `w6iberia` | `W6ib` | Iberia | Iberia (Greek 2.6.1) |
| `w6egypt` | `W6eg` | Egypt | Egypt (Greek 2.6.1) |
| `w6germany` | `W6ge` | Germany | Germany (Greek 2.6.1) |

No `index`. Explicit 4-character letters because the derived prefixes (`W6g` x3) would clash (AGENTS.md, *Prefixes*, exception; maintainer's decision). Checked case-insensitively against `docs/CIVILIZATIONS.md` and the engine's `sdk/prefixes.md`: none is listed. Token `w6` is reserved for this version.

## Re-port from the original on the dev-villoh chain (2026-12-21)

The Greek Mod 2.6.1 has no newer original (`originals/forum/greek-mod-2-6-1/files/Greek261.zip`), so this is a rebuild with the audit of #67/#90, a ruleset layer and a behaviour check. It is a mod made for **1.40**: `port-140.js` compares every file with HD **and** 1.40. Labels: PROVEN = a tool printed it here; GUESS = not shown; GAME-ONLY = needs the game.

**Build** (`node tools/greek-2x-source.js 2.6.1`, `node tools/greek-2x.js 2.6.1`, `node tools/greek-2x-layer.js 2.6.1`): built twice, same md5 (3,363 files), with only the ports it is built against present (CGWAR, the 1.8, the 4.2, the 2.3, the 2.5.3 and Imperivm Legacy).
node tools/greek-2x-layer.js 2.6.1    # rulesets/greek-2-6-1/ from the audit's GLOBAL rows

**Audit** (`node tools/audit-completeness.js greek-mod-2-6-1 --strict`, exit 0; decisions in `extras/greek-mod-2-6-1/audit.json`; list `INVENTORY.csv.gz`/`INVENTORY.md.gz`): files CLONED 1,868, SHIPPED-AS-IS 344, IDENTICAL-TO-HD 13,908 (+ 18 members), GLOBAL 477 (all in the layer), DROPPED-ON-PURPOSE 90, **UNCLASSIFIED 0**. Real finding: **the orders of the neutral Numidian tent** (`CTENT.XML`, 6 orders, `src CTent`) were lost by the first port (as in the 4.2, 2.3, 2.5.3): kept as an own file (`DATA/COMMANDS/CTENT_w26.XML`). The 19 files that the audit had no status for are the `_Teuton` alternative AI (nothing names it) and five tactic scripts (`TS_BritishTactic2`, `TS_EgyptTactic2`, `TS_PRomeTactic(2)`, `TS_RRomeTactic2`) that the mod's `GetTacticScript` gives to other civilizations: **left out** like the rest of the other civilizations' tactics (only Greece's are ported, `extras/greek-mod-2-6-1/tactics.json`; the clones keep the game's `GetTacticScript`; the 4.2 does port them for every civilization, GUESS: the 2.x tool never did). Revisitable.

**`UNITS/ISCOUT/{DIE,IDLE,WALK}.RLE`** (the known data defect): re-encoded canonically in the build, same pixels (641,395 -> 217,912 bytes for the walk; 3 of 459 files; `tools/lib/rle-canon.js`); whether the game misreads the original tables: GAME-ONLY.

**The ruleset layer `rulesets/greek-2-6-1/` (new, `tools/greek-2x-layer.js`)**: 459 whole files, 147 INI keys, 51 XML operations, 105 texts, 40 MB: the game's neutral classes, sounds, voices and art it edited, AI and behavior scripts, `CONST.INI`/`AI.INI`, random-map files and `Music/_menu.ogg` (moved from the root). Declared in `mod.json` `rulesets`. `layer-refs.js`: 0 dangling names. **Not tried in game.**

**Behaviour** (`GREEK_PREFIX=W6gr node tools/class-equivalence.js ported/greek-mod-2-6-1 .scratch/w23p --map=h:w6gr --greek`): **242 of 245** equal; the 3 left are the alias artifact of the Greek 1.8 notes.

**Checks**: `validate-mod.js --game` **0 errors**, 110 warnings; `shared-paths.js`: 0 class ids in common; `check-compat.js` (all 13 with this stack): `greek-mod-2-6-1` has **no HARD pair** (cosmetic pairs with Caesar, the 4.2 and alpha: outline pictures and one `UI/ICONS` file; Caesar, built before the Greeks in this stack, is rebuilt last). **GAME-ONLY**: script compilation (`imperivm-mod.log`), the layer, the scout. No engine-side limit met.

## Rebuild

```bash
node tools/greek-2x-source.js 2.6.1   # unpacks the zip into work/, flatten-paks.js, port-140.js (HD + the mod)
node tools/greek-2x.js 2.6.1
```

`work/` is git-ignored. Same hash twice (checked). Reports: `raw/greek-mod-2-6-1-{left-out,own-scripts,global,whole-scripts,script-checks}` and `raw/port-140/greek-mod-2-6-1.md`.

**What has to be there to get the same bytes** (the build renames what it shares with another port, `_w26`, so the result depends on the ports it sees): the ports the branch tracks; `ported/cgwar`, `ported/greek-civilization-mod`, `ported/greek-mod-1-8` and `ported/mediterranevm-alpha` (git-ignored: build them or link the main checkout's); **`ported/greek-mod-2-3` and `ported/greek-mod-2-5-3`, built by `tools/greek-2x.js` of the layers below**; and Imperivm Legacy, `ported/imperivm-legacy`, which the tool looks for in the main checkout (or `LEGACY_PORTED=<ported/ folder>`) and **stops without** (`GREEK2X_NO_LEGACY=1` builds without it on purpose). The SDK is the one next to the main checkout (`SDK=` overrides). Details in `extras/greek-mod-2-3/NOTES.md`.

## What the mod changed (against the 2.5.3)

Measured by MD5 on the unpacked folders: 86 new files, 297 changed, 10 removed. No conquests (as in the 2.5.3). Greece's random-map towns and villages are named **"Imperial Roman Town N" / "Imperial Roman Village N"** in this version's `RandomMapSettlements.bfhp` (the patched `gbr.exe` gave slot 4 the names of Imperial Rome again), with Greek classes inside: `tools/greek-2x.js` finds them by their classes, as it finds the 2.3's and the 2.5.3's "Greek Town N" (7 templates; before this fix the build wrote none and Greece had no city on a random map).

## What was ported

- **Greece** (`w6greece`): as in the 2.5.3 (classes, commands, art, voices, items, formations, hero names, the city and villages of the random map `Greek Mod Two Six One N`, interface, AI `GRW26_*`; tactics `TS_GreekTactic` / `TS_GreekTactic2` from `extras/greek-mod-2-6-1/tactics.json`).
- **The game's civilizations as the mod has them**, cloned from HD with the mod's changes (`tools/lib/clone-civs.js`). **Rome is three civilizations** (`w6rome`, `w6imperial`, `w6punic`): the branch scripts are not ported (AGENTS.md). The mod's classes not Greek or Roman-branch are listed per civilization in the build log.
- **The mod's behavior scripts**: copies of their own, `NAME_w26.vs` (168 copied). **47 scripts took the mod's whole script** because `git merge-file` (HD, 1.40, mod) left conflicts nobody decided by hand (`raw/greek-mod-2-6-1-whole-scripts.txt`): the price is HD's later fixes to those copies. **4 scripts differ from HD's only in comments** (`HEROSKILL DEFAULT.VS`, `HERO_ATTACK.VS`, `HERO_MOVE.VS`, `UNIT_ATTACK_VERIFY.VS`) and stay HD's (nothing of the mod to carry; the first of them had produced a patch that wrapped HD's own comments in the mod's civilizations' block). The build checks that every script has balanced braces and that every patch applies to HD's script with the engine's algorithm; **no script of this version has run in game**.
- **The mod's AI**: `GRW26_*` copies and `TSH_*` blocks inside the game's scripts, only for the mod's civilizations. `GS_EnterSettlement`, `GS_Capture`, `GS_KillEnemies` and `GS_Siege` are **not ported** (the engine picks a group strategy by name).
- **Neutral content** renamed `_w26` (the other ports and Imperivm Legacy have the same ids).
- **Voices per language**: English pack's takes in `currentlang/voices`, the Spanish and Italian packs' in `local/<language>/voices`; not heard in game.
- **Greece's barracks**: the type-2 exit point moves from `-32,-50` to `-16,-50` (same entity, `.pass` and points as the 2.3's: checked byte-identical in the 2.6.1 download). Tried in game in the 2.3 and the 2.5.3, **not in this version**.
- **Three classes used by nothing** (`FArena`, `FTemple`, `FTownhall`, parents the game's `MArena`, `MTemple`, `MTownhall`) come with the mod and are shipped as they are (`FTownhall` renamed `_w26`); they name winter entities that nobody ships (allow-listed below). **Decision (maintainer, 2026-11-02): keep them as they are, respecting the author's work**; the question of leaving them out is closed.

## `gbr.exe` is patched and cannot be carried

`Greek261/gbr.exe` has the text `GBR.exe Patched by AlexiusItaly` in its DOS stub and differs from the Steam HD `gbr.exe` by 532 bytes (the 1.8's by 332, the 2.5.3's by 162), 476 of them against the 2.5.3. Same size, same 258 imported functions as the HD exe (no process, network or registry calls beyond the game's own), same sections. What the 37 changed places do (read from the disassembly, not run):

| Where | What |
|---|---|
| 7 `jmp` sites in `.text` -> code in the free space at the end of `.text` (`0x3aa98b...0x3aaac0`) | Guards: `test esi,esi`, `cmp reg,0x100000` (a pointer below 1 MiB is treated as null), default `1` when a field is 0. These look like crash fixes |
| 2 `jz` -> `jmp`, 1 `jl` -> `nop nop` | Skip a check |
| ~20 edits at `0x2bcb3d...0x2be5d8` | A structure grows by `0x10` bytes (`0x1c->0x2c`, `0x20->0x30`, `0x28->0x38`) and a limit goes from 5 to 9/10 (`cmp ecx,5` -> `cmp ecx,0xa`). Some engine table is bigger |
| `0x2c312f` | `mov esi,[0x826bf8]; call ...` -> `xor esi,esi; jmp +0x38`: it skips a call |
| `0x3c71b0...0x3c7490` (`.rdata`) | The names `Greek`, `Greek Town`, `Greek Village` become `Imperial Roman`, `Imperial Roman Town`, `Imperial Roman Village` |

A Resurrected mod carries data only: the game runs the HD `gbr.exe`, so **none of this reaches the port**. The guards are probably only needed because this exe's own data trips the original code (the HD exe may have fixed some). **The bigger table and the limit 5 -> 9/10 are the risk**: if this version's data needs them (more entries than the HD exe allows) the ported mod could crash or drop content. Which table it is was **not** found; `validate-mod.js --game` finds nothing over the HD limits, and nothing was run in game. The race names in the exe are not used by the data (Greece is a race of its own here); they did change the names of Greece's random-map templates (above). Also in the download and not carried: the WPF launcher and its DLLs, `config.ini`, `Settings.ini`, `update.xml`, DirectMusic (`dm*.dll`) and XACT (`xactengine*.dll`, `X3DAudio1_7.dll`) DLLs: the mod's launcher, settings and audio runtime.

## License and permission

The download has no license text. `CURRENTLANG/CREDITS.TXT` lists the team. `mod.json` credits GreekModTeam, MediterranevmTeam and Rattlesmake with "Villoh (port)", and names Nicoghiro31 (Imperivm Legacy) and Gargolus for the assets. The `gbr.exe` was patched by AlexiusItaly (not carried).

**Permission (2026-11-02):** the maintainer holds the permission of the Greek Team / MediterranevmTeam (authors of the 2.3, 2.5.3, 2.6.1 and Mediterranevm 3.6) **and of Nicoghiro31 and Gargolus (Imperivm Legacy's assets)**, and wants this port redistributable: `mod.json` has `redistributable: true`, row 258 of `docs/MODS.md` reads "authors' permission: granted to the maintainer, per the maintainer 2026-11-02", and `docs/AUTHORS.md` says the same on the Nicoghiro31 and GreekModTeam rows. It is the maintainer's statement, recorded as he gave it; no licence name is recorded (the download has none). Before this, the files below were left out and the question was open.

**Files identical to Imperivm Legacy that ship, by permission.** The files of this version that are new or changed against the **2.3** (the baseline of the line) and byte-identical to a file of Imperivm Legacy 2.4.1 are **in this port**: 55 are listed in `extras/greek-mod-2-6-1/legacy-identical.txt` (made by `tools/greek-2x-legacy.js`; documentation only, no build reads it). Of them, **29 ship**: 27 byte-identical to Legacy's, 848.2 KB together (21 at the same path; 6 renamed `_w26` with their class's folder or name); and 2 scripts (`DRUID_REVITALIZE_GROUND.VS`, `HDRUID_ADVANCE.VS`) as `_w26` copies that the build changed (the `HasSpecial(determination)` fix), so they are no longer Legacy's bytes. **26 are not in the port, by rules that apply to every port and not because of Legacy**: 20 are the game's own files that the mod edited in place (`UI/CMDBAR/CMDBARRROME.BMP`, `UI/ICONS/MHERO1.BMP`, the infobar buttons of Britain, `UI/INFOBAR/UNIT SPECIALS/DETERMINATION*.BMP`, `UNITS/NHERO1/NHERO1.ENT.XML`...), left out as "the game's own file with other bytes: no rule can scope it to the port" (`raw/greek-mod-2-6-1-left-out.txt`), as in the 2.3; and 6 are `DATA/AI/_TEUTON/*` scripts at the game's own path, which the engine calls by name and a clone cannot own. The comparison covers **loose files only**: the sprites in `rle.mmp` were not compared. `shared-paths.js` against `ported/imperivm-legacy`: 113 paths in common with the same bytes, 0 class ids (same-bytes paths are not collisions for the repo; `tagCollisions` renames a path only when the bytes differ or the file is gameplay data), and 4 paths with other bytes, all the menu skin (`currentlang/adventuredefault.bmp`, `logo.bmp`, `menubackground.bmp`, `ui/menu/bonuses.bmp`: the approved cosmetic exception).

## Validation

`validate-mod.js --game "$G" --data originals/game-data/DATA` (SDK of `dev-villoh`): **2837 files checked, 0 errors, 59 warnings** (animations whose `frames` do not match their rows, in the mod's own sprites).

`node tools/shared-paths.js greek-mod-2-6-1`: **0 class ids in common** with the game and the other ports (also 0 files at the same path with other bytes against the 2.3 and the 2.5.3):

```text
cgwar: 1 files in the same path with other bytes, 1 identical, 0 class ids in common
  currentlang/menubackground.bmp
greek-civilization-mod: 4 files in the same path with other bytes, 630 identical, 0 class ids in common
  currentlang/conquerbackground.bmp
  currentlang/logo.bmp
  currentlang/menubackground.bmp
  currentlang/menu_16_9.bmp
greek-mod-1-8: 1 files in the same path with other bytes, 510 identical, 0 class ids in common
  currentlang/menubackground.bmp
mediterranevm-alpha: 1 files in the same path with other bytes, 10 identical, 0 class ids in common
  currentlang/menubackground.bmp
7 collisions
```

Only the menu skin: cosmetic. **The 24 `UI/MENU/*.BMP` of the skin (buttons, frames, arrows, scroll bars) were dropped by the first builds** (the keep filter in `tools/greek-2x.js` had no `i` flag; fixed in the 2.3's layer) and are in the port now; they replace the game's at the game's paths (the approved cosmetic exception; `shared-paths.js` lists them only against HD). Not tried in game. `DATA/INTERFACE/EDITOR/MAPPLACE.INI` and `VIEWCONQUESTMAP.INI` stay out, with their reason in `raw/greek-mod-2-6-1-left-out.txt` (the editor's own INIs, global, not the skin). Script checks (`raw/greek-mod-2-6-1-script-checks.txt`): 351 scripts, 0 errors, 69 warnings (the kinds of the 2.3 and the 2.5.3).

**The 11 layout patches were at the wrong path, and are moved** (found in the 3.6's first in-game test, 2026-11-01; see the 2.3's NOTES for the log lines). They were written to `patches/DATA/INTERFACE/MENU/`, but the engine matches a patch by the exact path the game opens, and the game opens the screens as `menuini/<name>.ini`: the 10 patches other than `TEMPLATE.INI` were dead (never read) in this port. Now every skin INI patch is at `patches/menuini/<name>.ini` and `template.ini` is at both places (same bytes as before; `tools/greek-2x.js`, in the 2.3's layer). **Not tried in game for this version**; the 3.6's log (23:52) proves the rule, not this port.

**The skin's lists of names were not in the patches, and are now** (found with the 4.2, 2026-11-01: its menu showed "Next" and "More Info" with no Tips panel, no frame behind the buttons and no version text, and the maintainer saw it fixed in game after the fix on main, commit `a61f84f3`). `iniChanged` only sees `Key = value` lines; what a menu shows is decided by the **lists of bare names** (`[MainMenu Objects]`: `Caption`, `IniBackFrame`, `TipsBackFrame`, `Version`...), so a section the skin defines but does not list is never drawn. `tools/lib/menu-lists.js` (this stack's own copy of the rule, not a dependency on main) writes `-line` for every line of the game's list and `+line` for every line of the target list, in order (`sdk/patches.md`), inside the same `patches/menuini/<name>.ini` as the keys. **This mod is made from the 1.40 files, so the lists are compared 3-way with the 1.40's** (only what the mod itself edited is applied to HD's list): against HD alone, MAINMENU would show the mod "dropping" `Versionn` and "adding" `Version`/`Copyright`/`TipsBackFrame`, which are HD's own changes since 1.40 and would be undone. Measured on the original (2.6.1, read-only): the mod edited the lists of 4 menu INIs, the same as the 2.5.3: `GSCHAT` (+`PlayerLogDarkBack`), `MAINMENU` (removes `NextTipButton` and `MoreInfoButton`), `OB_LOGIN` (+`SocialText`, `Back`), `OB_PROFILE` (+`T1Race9`; new as a patch). `PREADVENTUREMENU` differs from HD's list only by `Caption`, which is HD's own change: nothing to apply. What the first build lost: the dark back of the chat log, the online login/profile extras and the removal of the two orphan buttons; the version text and the main frame were not lost. Written from the lists, **not seen in game for this version** (the 4.2 log/in-game proves the rule, not this port).

**The menu patches were not faithful to the original, and are rewritten from it** (2026-11-02, found with the 2.6.1 main menu in game: sepia background but no logo, and the button column at x~565 y~10, which is HD's, not the mod's). Two causes. (1) **Keys mixed up by the merge.** `tools/port-140.js` (shared, not touched) merges a 1.40-based mod's INI into HD's with a "by key" fallback (HD "may have moved a key to another section"): a key whose section HD lacks lands on the *last* section of HD with a key of that name. Compared section by section with the original (read-only, `work/scan-menu-patches.js`), the built patches had **9 keys of 119 that the original does not have**: `[CaptionImp] Type = BmpScroll` (the original's is `Type = Button`: a static logo at 90, H-156, 556x66 with `Currentlang/Logo.bmp`, 110,144 bytes; the `BmpScroll` with `Speed`/`UpdateTime` is its `[Back]`, which its list comments out), a loose `[back] Speed/UpdateTime`, `[InfoList] Style = TRANSPARENT` and `VAlign`, and four of `[NickList]`/`[NickList.ScrollDown]`/`[NickList.VScroll]`; the mod's `Width = 360` of the conquest screen's description sections were missing too. The original's main menu has no frame behind the buttons (its list has no `IniBackFrame`; `InfoBackFrame`, `TipsBackFrame` and the Tips buttons are commented with `;`). `tools/lib/menu-lists.js` `modKeys()` now writes the Key = value lines from the mod's own file, section by section, 3-way with the 1.40 (a key the mod did not change stays HD's; a key HD already has is not written; a section HD lacks is HD's section with the same `Id` if there is one, as HD's `[Versionn]` for the mod's `[Version]` (both `Id = 0x1022`), else a new section); the only difference from the original that is left is that deliberate `[Versionn]`. The new `[PlayerLogDarkBack]` and `[Back]` sections (the latter is not in the list, so it is never drawn, as in the original) now come whole. (2) **The button column.** The original's TEMPLATE sets `ButtonSpacing=42`, `ButtonXStart=%ScreenRight% - 272` (x = 1618 at 1920), `ButtonYStart=25` (HD: 40, 564, 10), and the shipped `patches/menuini/TEMPLATE.INI` has exactly those. The maintainer checked the game's own cache: `imperivm-resurrected/_cache/patched/menuini/template.ini` HAS them, but `imperivm-resurrected/_cache/template/1920x1080/template.ini`, the file the main menu reads (its `TmplIni` becomes `data/interface/menu/template-1920x1080.ini`), is HD's unpatched 564/10/40. In the engine (`src/mods/vfs.cpp`, `OpenSizedTemplate`) the sized template is built from the base file with `g_origOpen`, without the mod's patch; `MenuLayoutIsFixed` (`src/mods/menuart.cpp`) decides whether the menus keep the template's own pixels (then the patched template is read, as in the Community Mod's session) or follow the screen (then the sized one is read): a template whose buttons lean on `%ScreenRight%` follows the screen. What a screen's own Params set does apply (seen in game: the 4.2's and 1.8's columns), so the same three values are also written in `[MainMenu Params]` of `patches/menuini/MAINMENU.INI`; the template patch stays. The other screens of the original carry their own `ButtonSpace`/`ButtonXStart`/`Button<N>Rect` and are patched with them; the ones that only read the template's rects (`MPMENU`, `PREADVENTUREMENU`) still get the engine's HD column from the mod side (they could be given the same Params). **Not tried in game.** `Copyright` is empty in the original's INI (no `Text`), as in HD and the 1.40: whether the engine fills `Id = 0x1020` by itself is unknown.

## Pictures, sounds and references (checked offline)

`tools/lib/greek-2x-refs.js`, run by `tools/greek-2x.js` after `tagCollisions`, **stops the build** when a picture (`button`, `queueicon`, `icon`, `transpicon`, `image` of the commands, classes and `patches/DATA/ITEMS.XML`), a sound file of a sound entity, a class's sound entity or sound, or an `entity=` does not resolve in the port or in HD's packs (`gameres/cmdbar|icons|infobar/X` -> `UI/CMDBAR|ICONS|INFOBAR/X`; a plain `button=` -> `UI/CMDBAR/X`), or when a text names a `_w26` file, folder or class that does not exist. Result of the last build: **4287 references checked, 0 that do not resolve**, 28 allowed (below).

**What went wrong and is fixed.** `tagCollisions` (`tools/lib/ported-patch.js`, shared, NOT changed) renames a file that collides with another port's and then rewrites every text that names it by **file name alone**, in every folder. When the renamed copy was another one (the icon under `UI/CMDBAR/UPGRADES` was renamed, the one under `UI/ICONS/UPGRADES` was not; HD's own `ZOMBIFY.BMP` was identical and dropped), every reference that meant the other file now asked for `<name>_w26.BMP`, which nobody wrote: the game draws its placeholder, a solid blue square in the command bar. Found by the maintainer's scan after the same bug in the AsvrMod port (PR #40); the logic of its `asvr-refs.js` is copied here, with the tag as a parameter, because that file is not in this branch and `ported-patch.js` is shared. When that PR merges, both can use one module.

| Reference (what the port named) | File the mod's own text meant | Owner | Fixed as |
|---|---|---|---|
| `queueicon="gameres/icons/upgrades/CSHIELDS_w26.BMP"` (W6CARTHAGE.XML) | `gameres/icons/upgrades/CSHIELDS.BMP` | ours | name put back |
| `queueicon="gameres/icons/upgrades/ZOMBIFY_w26.BMP"` (W6CARTHAGE.XML) | `gameres/icons/upgrades/ZOMBIFY.BMP` | ours | name put back |
| `button="research/ZOMBIFY_w26.BMP"` (W6CARTHAGE.XML) | `research/ZOMBIFY.BMP` | ours | name put back |
| `queueicon="gameres/icons/upgrades/MAHOUT MASTERY_w26.BMP"` (W6CARTHAGE.XML) | `gameres/icons/upgrades/MAHOUT MASTERY.BMP` | ours | name put back |
| `button="actions/train RASTATUS_w26.BMP"` (W6PUNIC.XML) | `actions/train RASTATUS.BMP` | ours | name put back |
| `button="actions/train RTRIARIUS_w26.BMP"` (W6PUNIC.XML) | `actions/train RTRIARIUS.BMP` | ours | name put back |

All the rows above are **ours** (the rename broke them: the unsuffixed name resolves in the port or in HD). The same pass also put back **7 sound entity names** (`sounds attack="MyrmidonFight"`: `MyrmidonFight` is the mod's entity, renamed `MyrmidonFight_w26.XML` because 1.8 and 4.2 ship the same path; the class named it without `.xml`, so the rewrite never reached it and `W..Javelineer`, `Sentry`, `Velit`, `Huntress`, `Slinger`... lost their attack sound) and 11 **order and text names** that spell a renamed class id (`Gaul Spearman`, `Roman Thermae`...; `Roman Thermae` showed as `Roman Thermae_w26` in the editor and in the translation key).

**Allowed (the original's own bugs):**

- `gameres/icons/upgrades/WBreast.bmp`: HD's own BLACKSMITH.XML names it too; HD has the picture only under UI/HELP/UPGRADES, not where the queue icon looks (not this port's)
- `CurrentLang/voices/TTeutonWolf/1.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either
- `CurrentLang/voices/TTeutonWolf/2.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either
- `CurrentLang/voices/TTeutonWolf/3.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either
- `CurrentLang/voices/TTeutonWolf/4.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either
- `CurrentLang/voices/TTeutonWolf/5.wav`: the mod's VoiceTTTeutonWolf.xml names five voice files that no package of the mod or the game has: the original did not resolve either
- `CurrentLang/voices/W6grVillager/Don't underestimate peon's words.wav`: the mod's package names the file with `_` where its own sound entity has `'` (HD's files keep the apostrophe): the original did not resolve either
- `Buildings/MArena/MArena_w.ent.xml`: the 2.6.1's class FArena (parent MArena, used by nothing) name a winter entity that no package of the mod or the game has: the original did not resolve either
- `Buildings/MTemple/MTemple_w.ent.xml`: the 2.6.1's class FTemple (parent MTemple, used by nothing) name a winter entity that no package of the mod or the game has: the original did not resolve either
- `Buildings/MTownhall/MTownhall_w.ent.xml`: the 2.6.1's class FTownhall (parent MTownhall, used by nothing) name a winter entity that no package of the mod or the game has: the original did not resolve either
- `Sounds/entities/VoiceBDruid.xml`: the game's own classes name it the same way and it does not resolve in HD either
- `Sounds/entities/VoiceGDruid.xml`: the game's own classes name it the same way and it does not resolve in HD either
- `Sounds/entities/VoiceTEnchantress.xml`: the game's own classes name it the same way and it does not resolve in HD either
- `Sounds/entities/VoiceIEnchantress.xml`: the game's own classes name it the same way and it does not resolve in HD either

**Renamed random-map templates and the winter Thermae.** `DATA/RANDOMMAP/COMPETITIVE.RM_w26.XML` and `REAL WORLD.RM_w26.XML` (and the 8 pictures of `RANDOMMAP/COMPETITIVE|REAL WORLD`, renamed `010_w26.BMP`...) are the 1.8's (byte-identical), renamed by `tagCollisions` because the 1.8, the 4.2 and the Caesar Mod ship the same path. **Kept on purpose, the maintainer decided** (no change to the build). Evidence: **another mod, not this one**. In the AsvrMod port (PR #40) four templates renamed the same way (`AFRICA.RM_asv.XML`..., pictures `010_asv.BMP`) were tried in game on 2026-10-31: the lobby's *Map type* listed them (22 entries; the log shows `opens data/randommap/africa.rm_asv.xml`) and all four generated a real map with the right shape. HD does not ship them, so they could only come from the renamed files. That contradicts the reading of `FillRandomMapTemplateCombo` (decomp `006c7b60`: the name is cut at the first `.` and `rm.xml` is compared); why it works is not known, and the observation wins.

**Not tried for this port:** that *Competitive* and *Real World* show in the lobby and generate a map with this set active; and what the lobby shows when this set is active together with the 1.8 or the 4.2, which ship byte-identical templates (probably the same name twice in the list).

**`DATA/CLASSES/WINTER/THERMAE.SC_w26.XML` is an open question.** Its name no longer ends in `.sc.xml`, and the class loader is a different one from the random-map list: the AsvrMod test does not cover it. Not claimed to work; not checked in game. If the winter Thermae is not read, the summer class still exists (`ThermaeWinter` only sets the winter sprite of the ruin).

## Names the scripts use (checked offline, added after the 2.6.1's first test)

The 2.6.1's first in-game test (maintainer, 2026-11-01, only this set, installed from the build) loaded and showed three compilation errors that the build had not caught (script checks: 0 errors). `tools/lib/greek-2x-names.js` (run by `tools/lib/greek-2x-checks.js`, so by every build) now reads the port's scripts and the game's scripts that a class or command of the port points to, and **stops the build** on: a bare name or a call that is no variable, member, game function or constant (`sdk/game-functions.txt`), special, AI name, strategy or class; a script file named by a `vs=` / `verify=` or an `AIRun("X.vs")` that is in neither the port nor the game; an order (`AddCommand`, `SetCommand`, `ExecCmd`, `GetCmdStaminaCost`...) that no command or method of the port or the game has. Scripts that nothing points to are not read (counted in the note). What it **cannot** see: the type of an expression and the signature of a call (`x.nme`, a typo after a dot, passes); `Mod_*` names (any passes); a name a string builds at run time; code under `if (false)`; whether a script does what it should. It is calibrated on the game's own live scripts, so it can miss a name that only the game's dead scripts define.

What it found, and what was done (2.6.1; the 2.3 and the 2.5.3 had the first and the second kind too, below):

| Where | What | Cause | Fix |
|---|---|---|---|
| `GRW26_SquadMonitor.vs` (152, 84), 2 places | `StratRunning(...) == GRW26_GS_EnterSettlement`: "No matching function with name GRW26_GS_EnterSettlement" | `own-ai.js` forked the monitor and wrote the prefix into the name of the strategy; the build then left the mod's `GS_*` strategies out (the engine picks a strategy by name, `GetGAIKAStrat` returns the game's) but the monitor kept the renamed constant | the game's own constant `GS_EnterSettlement` (same compare, the strategy that runs is the game's: the mod's variant of that strategy, a different script, is still **not ported**) |
| `GRW26_ES_Stronghold.vs`, `AIRun("ESH_BuildCarthaginianArmy.vs")`, `AIRun("ESH_UpgradeBarracks.vs")` | two scripts of the mod's own AI that are in neither the game nor the port: the Stronghold economy would fail when it reaches them (a Carthaginian-style army request, the barrack upgrades) | `greek-ai.js` only carries scripts that the game also has | shipped as `GRW26_ESH_BuildCarthaginianArmy.vs` and `GRW26_ESH_UpgradeBarracks.vs`, registered in the AI.INI patch |
| `GRW26_ES_Village.vs`, `ExecCmd("repair village ai")` | an order the mod added to the game's `VILLAGE.XML` (`src BaseVillage`, "used only by AI") that the clones do not carry | the game's command files stay the game's | `repair village ai (w26)`, a command of the port's own (`DATA/COMMANDS/W6GRVILLAGEAI.XML`) offered by the 10 village classes of the port; the script names it so |
| HD's `DRUID_REVITALIZE_GROUND.VS` (`(9, 28): No matching function with name revitalize`), run by the priest's right-click on the ground | `.HasSpecial(revitalize)` | **not the rename**: there is no special `revitalize` in HD or in the 1.40 (`UNIT_SPECIALS.INI` has 36 sections in both) and the mod's own copy of that script is HD's text; the mod fixed the sibling `DRUID_REVITALIZE.VS` (the same order on a unit: `.HasSpecial(determination) // fake skill to make revitalize work`) and the priest has Determination, but left this one | `druid_revitalize_ground_w26.vs`: the same one-word fix; its orders were `"revitalize"` and are `"revitalize (w26)"` as the class and the command now call them |

Not run in game: nothing of the above has been tried after the fix. Each of these stopped one script only (the error text says which), the rest of the port kept loading.

## Maps that `require` this mod

None known. `Greek_MapsAdventures.zip` is not ported here (#8).

## In game

**Two tests so far (maintainer, profile with only this set):**
1. 2026-11-01 20:43: it loaded, and the log had three compilation errors (`GRW26_SquadMonitor.vs` twice and HD's `DRUID_REVITALIZE_GROUND.VS`), described and fixed in *Names the scripts use*.
2. 2026-11-01 about 22:01, the build with those fixes (what `ported/` has): **it loads and plays, with no script errors in that session.** The log of the session (about 1.5 minutes) shows the set `Greek Mod 2.6.1` loaded, the AI scripts `GRW26_ESH_UpgradeBarracks` and `GRW26_ESH_BuildCarthaginianArmy` and the `SquadMonitor` opened, 0 compilation errors and 0 `E` lines. **The maintainer did not detail what he exercised**, and 1.5 minutes is not a long AI game.

**NOT tried (not told, so not claimed):** the long game against the Roman AIs, the hero of each arena, the barracks in both Greek town layouts, the 168 script copies (47 whole), the random-map city of Greece (new in this build), the priest's revitalize (both the unit and the ground variant), the icons and attack sounds, the voices, `THERMAE.SC_w26.XML`, the renamed templates, the `gbr.exe` table limits above, two civilization mods together, and the gymnasium, temple and village exits.

**After the permission (2026-11-02), not tried in game:** the 29 files identical to Imperivm Legacy's (or its `_w26` copies) now ship. Against the folder the maintainer installed before: +24 files (777.6 KB), 11 changed, 3 removed (renamed `_w26`). Two of them change behavior and are the first to test: the mod's own `HDRUID_ADVANCE.VS` now ships as `HDRUID_ADVANCE_w26.VS` and the Greek priest's `advance` method points to it instead of `peaceful_move_w26.vs`; and `druid_revitalize_ground_w26.vs` is the mod's own (with its `timeStart` / `Sleep(75)` guard) instead of the 2.3's. The two in-game tests of 2026-11-01 (the 3 compilation errors, then "loads and plays") were of the earlier build without them.

## Pending: independence

- `currentlang/*.bmp` menu skin with the other Greek mods: cosmetic.

## Left out because it is global

(AGENTS.md, *World rules packs*: not built in this task.) What the mod changes and no clone can carry stays out of the civilizations pack. Generated by `tools/greek-2x.js` (`raw/greek-mod-2-6-1-global.md`). The mod's `CONST.INI` also adds keys the game lacks (read only by its own scripts): those ARE shipped, as a patch that only adds keys.

What the mod changes that cannot be scoped to a clone (generated by tools/greek-2x.js; the game's value is HD's, the mod's is what port-140.js merged: HD plus the mod's edits).

### DATA/CONST.INI

35 values the game has and the mod changed (game -> mod), 20 keys the game lacks (those are added by patches/ when a script of the mod reads them).

| section | key | game | mod |
|---|---|---|---|
| GamePlay | DisciplineBonusBase | 10 | 0 |
| GamePlay | RushDamage | 6 | 5 |
| GamePlay | DiseaseHealthDecrease | 40 | 60 |
| GamePlay | StonehengeWisdomLevelLimit | 20 | 40 |
| GamePlay | SpeedPercentPerQuickMarchLevel | 5 | 3 |
| GamePlay | HealthInHolderFactor | 4 | 5 |
| GamePlay | SightPerScoutLevel | 100 | 0 |
| GamePlay | MistDamage | 25 | 45 |
| GamePlay | DisciplineBonusStep | 1 | 0 |
| GamePlay | GOutpostGoldReturn | 10 | 20 |
| GamePlay | HealAmount | 19 | 20 |
| GamePlay | LearningCost | 1 | 0 |
| GamePlay | ArrowsInvisibleDist | 100 ; draw the arrow only if distance is more than this | 10 ; draw the arrow only if distance is more than this |
| GamePlay | LoyaltyRadiusTownhall | 850 | 400 |
| GamePlay | LoyaltyRadius | 1000 | 800 |
| GamePlay | StonehengeSacrificeTimeStep | 2000 | 4000 |
| GamePlay | EgoismSkillCost | 1 | 0 |
| GamePlay | StonehengeStarvationPercentFood | 1 | 2 |
| GamePlay | StonehengeWisdomTime | 30000 | 20000 |
| GamePlay | GOutpostFoodSales | 20 | 40 |
| PlayerColors | id2 | 255, 255, 0 | 240, 244, 279 |
| PlayerColors | id5 | 237, 160, 255 | 240, 190, 214 |
| PlayerColors | id9 | 16, 155, 18 | 16, 168, 18 |
| PlayerColors | id4 | 0, 232, 232 | 135, 206, 235 |
| PlayerColors | id3 | 0, 255, 0 | 124, 252, 0 |
| PlayerColors | id12 | 159, 154, 0 | 0, 139, 139 |
| PlayerColors | id11 | 196, 13, 198 | 153, 102, 204 |
| PlayerColors | id7 | 174, 0, 0 | 205, 92, 92 |
| PlayerColors | id1 | 255, 23, 23 | 255, 36, 0 |
| PlayerColors | id10 | 0, 0, 248 | 65, 105, 225 |
| PlayerColors | id8 | 249, 155, 32 | 255, 140, 0 |
| Ranks | RankPoints10 | 2 | 250 |
| UIBars | CmdBarMaxButtons | 16 | 25 |
| RandomMap | SYMinDistSameBound | 48 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on same sea/land border | 96 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on same sea/land border |
| RandomMap | SYMinDistDiffBound | 48 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on different sea/land borders | 96 ;3072/TERRAIN_TILE_SIZE - distance between two shipyards on different sea/land borders |

### DATA/UNIT_SPECIALS.INI

3 values the game has and the mod changed (game -> mod), 0 keys the game lacks (those are added by patches/ when a script of the mod reads them).

| section | key | game | mod |
|---|---|---|---|
| Determination | descr | Increases the warrior's stamina by 1 each time an enemy hits him | The unit with this skill receives 1 point of stamina each time an enemy hits them and is also able to restore 4 stamina points to the target (does not work on heroes) |
| Determination | stamina_cost | 0 | 1 |
| Invisibility | stamina_cost | 2 | 4 |

### DATA/SKILLS.INI

9 values the game has and the mod changed (game -> mod), 0 keys the game lacks (those are added by patches/ when a script of the mod reads them).

| section | key | game | mod |
|---|---|---|---|
| Quick March | descr | Increases the speed of every attached warrior by 5% per skill point | Increases the speed of every attached warrior by 3% per skill point |
| Discipline | descr | Increases the level of every attached warrior so it is at least 2 plus the number of skill points | Attached warriors passively recover 5 health points per skill point every 10 seconds while fighting |
| Egoism | descr | Once every 5 seconds the hero steals up to 20 health points per skill point from a random warrior attached to him | Once every 5 seconds the hero steals up to 20 health points per skill point from a random warrior attached to him. Additionally, when an attached warrior kills an enemy unit, it has a chance to reduce a nearby enemy hero's experience by 1 point (by 5% per skill point) |
| Scout | rollover | Scout | Battle Knowledge |
| Scout | help_ref | Scout | Battle Knowledge |
| Scout | descr | Increases the hero's sight by 100 per skill point | Attached warriors have a 10% chance per skill point to grant 1 additional level to a nearby ally after killing an enemy unit (does not target heroes) |
| Scout | icon | gameres/InfoBar/Skills/Scout.bmp | gameres/InfoBar/Skills/BattleKnowledge.bmp |
| Epic armor | help_ref | Apic Armor | Epic Armor |
| Epic armor | descr | Increases the hero's armor by 2 per skill point | Increases the hero's armor by 2 per skill point. Additionally, when an attached warrior kills an enemy unit, it has a chance to permanently gain 1 armor point (by 2% per skill point) |

### Other files of the game the mod replaced (data tables, scripts, game modes, item scripts, random map lists)

Scripts the civilizations of the port use are not here: they are copies of their own (`_w26`). These are the files at the game's own path; the ones with Greek content became patches (step 8).

- `DATA/AI HELPERS/GUARD AREA.VS`: 50 lines of the game's changed or removed, 32 added by the mod
- `DATA/AI HELPERS/GUARD.VS`: 87 lines of the game's changed or removed, 53 added by the mod
- `DATA/AI HELPERS/SIEGE GATE.VS`: 81 lines of the game's changed or removed, 123 added by the mod
- `DATA/AI HELPERS/SIEGE.VS`: 136 lines of the game's changed or removed, 193 added by the mod
- `DATA/BONUSSCRIPTS/003 HERO.VS`: 1 lines of the game's changed or removed, 10 added by the mod
- `DATA/COPYRIGHTS.TXT`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/COUNTERUNITS.XML`: 0 lines of the game's changed or removed, 16 added by the mod
- `DATA/FORMATIONS.XML`: 0 lines of the game's changed or removed, 14 added by the mod
- `DATA/GAMESCRIPTS/1 ELIMINATION.VS`: 12 lines of the game's changed or removed, 44 added by the mod
- `DATA/GAMESCRIPTS/2 SCORE LIMIT.VS`: 25 lines of the game's changed or removed, 54 added by the mod
- `DATA/GAMESCRIPTS/3 TIME LIMIT (MILITARY RATING).VS`: 20 lines of the game's changed or removed, 45 added by the mod
- `DATA/GAMESCRIPTS/4 TIME LIMIT (SCORE).VS`: 22 lines of the game's changed or removed, 49 added by the mod
- `DATA/GAMESCRIPTS/5 ALTERNATIVE.VS`: 44 lines of the game's changed or removed, 13 added by the mod
- `DATA/INTERFACE/EDITOR/COMBO/ITEMICONS.INI`: 0 lines of the game's changed or removed, 4 added by the mod
- `DATA/INTERFACE/EDITOR/COMBO/UNITICONS.INI`: 2 lines of the game's changed or removed, 208 added by the mod
- `DATA/INTERFACE/EDITOR/MAPPLACE.INI`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/INTERFACE/EDITOR/VIEWCONQUESTMAP.INI`: 12 lines of the game's changed or removed, 13 added by the mod
- `DATA/ITEMS.XML`: 6 lines of the game's changed or removed, 60 added by the mod
- `DATA/ITEMSCRIPTS/FINGER OF DEATH.VS`: 1 lines of the game's changed or removed, 2 added by the mod
- `DATA/ITEMSCRIPTS/GEM OF WISDOM.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/RANDOMMAP/COASTAL.RM.XML`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/RANDOMMAP/EMPTY.RM.XML`: 10 lines of the game's changed or removed, 10 added by the mod
- `DATA/RANDOMMAP/PLACEOBJECTS.XML`: 171 lines of the game's changed or removed, 179 added by the mod
- `DATA/RANDOMMAP/PLACETREES.XML`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/RANDOMMAP/TERRAINMIX.XML`: 35 lines of the game's changed or removed, 24 added by the mod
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
- `DATA/SUBAI/ACTIVATE_HERO_SKILL.VS`: 9 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/ANIM.VS`: 2 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/ARENA_BEHAVIOR.VS`: 0 lines of the game's changed or removed, 22 added by the mod
- `DATA/SUBAI/ARENA_HIREHERO.VS`: 0 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/ATTACK_INDEPENDENT_VERIFY.VS`: 1 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/AXEMAN_SCHOOL.VS`: 8 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/BARRACK_IDLE.VS`: 2 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/BARRACK_TRAIN.VS`: 0 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/BARRACK_TRAIN_EX.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/BASEMAGE_DO_NOTHING.VS`: 1 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/BBLACKSMITH_ANIM.VS`: 6 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/BDRUID_IDLE.VS`: 3 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/BDRUID_STAND_POSITION.VS`: 3 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/BUILDING_REPAIR.VS`: 2 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/BUILDING_REPAIR_VERIFY.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/BUILD_CATAPULT.VS`: 24 lines of the game's changed or removed, 21 added by the mod
- `DATA/SUBAI/BUILD_CATAPULT_VERIFY.VS`: 6 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/CATAPULT_ATTACK.VS`: 25 lines of the game's changed or removed, 35 added by the mod
- `DATA/SUBAI/CATAPULT_ATTACK_GROUND.VS`: 19 lines of the game's changed or removed, 17 added by the mod
- `DATA/SUBAI/CATAPULT_ATTACK_GROUND_VERIFY.VS`: 3 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/CATAPULT_ATTACK_VERIFY.VS`: 7 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/CATAPULT_AUTOFIRE.VS`: 35 lines of the game's changed or removed, 38 added by the mod
- `DATA/SUBAI/CATAPULT_DISBAND.VS`: 13 lines of the game's changed or removed, 24 added by the mod
- `DATA/SUBAI/CATAPULT_IDLE.VS`: 65 lines of the game's changed or removed, 48 added by the mod
- `DATA/SUBAI/CATAPULT_STOP.VS`: 4 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/CATAPULT_TOWER_GUARD.VS`: 13 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/CBLACKSMITH_ANIM.VS`: 8 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/CMERCENARY_ONDIE.VS`: 14 lines of the game's changed or removed, 26 added by the mod
- `DATA/SUBAI/COUTPOST_BEHAVIOR.VS`: 16 lines of the game's changed or removed, 13 added by the mod
- `DATA/SUBAI/COVEROFMERCY_IDLE.VS`: 5 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/CREATE_BOAT_VERIFY.VS`: 15 lines of the game's changed or removed, 19 added by the mod
- `DATA/SUBAI/CREATE_FOOD_BOAT_BIG.VS`: 14 lines of the game's changed or removed, 16 added by the mod
- `DATA/SUBAI/CREATE_FOOD_BOAT_SMALL.VS`: 14 lines of the game's changed or removed, 16 added by the mod
- `DATA/SUBAI/CREATE_FOOD_BOAT_VERIFY.VS`: 14 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/CREATE_FOOD_MULE_BIG.VS`: 13 lines of the game's changed or removed, 18 added by the mod
- `DATA/SUBAI/CREATE_FOOD_MULE_SMALL.VS`: 13 lines of the game's changed or removed, 18 added by the mod
- `DATA/SUBAI/CREATE_GOLD_BOAT_BIG.VS`: 14 lines of the game's changed or removed, 16 added by the mod
- `DATA/SUBAI/CREATE_GOLD_BOAT_SMALL.VS`: 14 lines of the game's changed or removed, 16 added by the mod
- `DATA/SUBAI/CREATE_GOLD_BOAT_VERIFY.VS`: 14 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/CREATE_GOLD_MULE_BIG.VS`: 14 lines of the game's changed or removed, 18 added by the mod
- `DATA/SUBAI/CREATE_GOLD_MULE_SMALL.VS`: 13 lines of the game's changed or removed, 18 added by the mod
- `DATA/SUBAI/CROW_IDLE.VS`: 68 lines of the game's changed or removed, 72 added by the mod
- `DATA/SUBAI/CROW_MOVE.VS`: 64 lines of the game's changed or removed, 38 added by the mod
- `DATA/SUBAI/DEER_IDLE.VS`: 30 lines of the game's changed or removed, 41 added by the mod
- `DATA/SUBAI/DO_NOTHING_OBJ.VS`: 4 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/DO_NOTHING_VOID.VS`: 4 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/DRUID_EAGLE_SUMMONING.VS`: 3 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/DRUID_GHOUL_SUMMONING.VS`: 3 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/DRUID_HIDE_GROUND.VS`: 7 lines of the game's changed or removed, 45 added by the mod
- `DATA/SUBAI/DRUID_LEARN.VS`: 28 lines of the game's changed or removed, 31 added by the mod
- `DATA/SUBAI/DRUID_ONDIE.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/DRUID_REVITALIZE.VS`: 19 lines of the game's changed or removed, 25 added by the mod
- `DATA/SUBAI/DRUID_REVITALIZE_VERIFY.VS`: 6 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/DRUID_WOLF_SUMMONING.VS`: 3 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/EAGLE_HOVER.VS`: 21 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/EAGLE_IDLE.VS`: 10 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/EAGLE_LESSER_HOVER.VS`: 21 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/EAGLE_MOVE.VS`: 66 lines of the game's changed or removed, 40 added by the mod
- `DATA/SUBAI/EBLACKSMITH_ANIM.VS`: 6 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/EBLACKSMITH_CHARMS.VS`: 24 lines of the game's changed or removed, 24 added by the mod
- `DATA/SUBAI/EBLACKSMITH_CHARMS_VERIFY.VS`: 27 lines of the game's changed or removed, 30 added by the mod
- `DATA/SUBAI/ECHARIOT_ENGAGE.VS`: 23 lines of the game's changed or removed, 26 added by the mod
- `DATA/SUBAI/EMARKET_BUYSLAVES.VS`: 2 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/ETEMPLEOFOSIRIS_ANIM.VS`: 3 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/FISH_IDLE.VS`: 19 lines of the game's changed or removed, 24 added by the mod
- `DATA/SUBAI/GATE_CLOSE.VS`: 4 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/GATE_CLOSE_PERMANENT.VS`: 6 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/GATE_IDLE.VS`: 8 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/GATE_OPEN.VS`: 4 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/GATE_OPEN_PERMANENT.VS`: 6 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/GDRUID_IDLE.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/GDRUID_STAND_POSITION.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/GHOST_ATTACK.VS`: 7 lines of the game's changed or removed, 22 added by the mod
- `DATA/SUBAI/GHOST_IDLE.VS`: 18 lines of the game's changed or removed, 30 added by the mod
- `DATA/SUBAI/GHOST_MOVE.VS`: 6 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/GHOST_SPAWN.VS`: 5 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/GOUTPOST_SELLFOOD.VS`: 4 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/GOUTPOST_SELLGOLD.VS`: 4 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/GROUP_UNITSOUT.VS`: 16 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/HEN_IDLE.VS`: 37 lines of the game's changed or removed, 52 added by the mod
- `DATA/SUBAI/HEROGRAVE_BEHAVIOR.VS`: 56 lines of the game's changed or removed, 64 added by the mod
- `DATA/SUBAI/HERO_CAPTURE.VS`: 82 lines of the game's changed or removed, 88 added by the mod
- `DATA/SUBAI/HERO_DIVINEGRACE.VS`: 7 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/HERO_FORMATION_VERIFY.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/HERO_PATROL.VS`: 28 lines of the game's changed or removed, 29 added by the mod
- `DATA/SUBAI/HERO_SKILL_BEHAVIOUR.VS`: 136 lines of the game's changed or removed, 148 added by the mod
- `DATA/SUBAI/HORSE_ANIM.VS`: 3 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/HORSE_ENTER.VS`: 19 lines of the game's changed or removed, 15 added by the mod
- `DATA/SUBAI/HORSE_ENTER_VERIFY.VS`: 13 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/HORSE_IDLE.VS`: 40 lines of the game's changed or removed, 47 added by the mod
- `DATA/SUBAI/HORSE_TROT.VS`: 7 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/HUNTRESS_SCHOOL.VS`: 8 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/HUNTRESS_VERIFY.VS`: 13 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/IBERIAN_VILLAGE_TRAINISCOUT.VS`: 1 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/IBLACKSMITH_ANIM.VS`: 6 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/IOUTPOST_BEHAVIOR.VS`: 14 lines of the game's changed or removed, 17 added by the mod
- `DATA/SUBAI/ITAVERN_CALLTOARMS.VS`: 28 lines of the game's changed or removed, 18 added by the mod
- `DATA/SUBAI/ITEMPLE_ANIM.VS`: 5 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/LION_ENGAGE.VS`: 52 lines of the game's changed or removed, 38 added by the mod
- `DATA/SUBAI/LION_IDLE.VS`: 49 lines of the game's changed or removed, 32 added by the mod
- `DATA/SUBAI/LION_LEAD.VS`: 48 lines of the game's changed or removed, 47 added by the mod
- `DATA/SUBAI/MACEMEN_SCHOOL.VS`: 8 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/MACEMEN_VERIFY.VS`: 13 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/MAGIC_WELL_BEHAVIOR.VS`: 34 lines of the game's changed or removed, 13 added by the mod
- `DATA/SUBAI/MAHOUT_SCHOOL.VS`: 7 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/MAHOUT_VERIFY.VS`: 23 lines of the game's changed or removed, 16 added by the mod
- `DATA/SUBAI/MILITARY_ONDIE.VS`: 23 lines of the game's changed or removed, 47 added by the mod
- `DATA/SUBAI/MIST_IDLE.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/OBJECT_IDLE.VS`: 5 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/OBJECT_WAIT.VS`: 2 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/ONFINISH_RESEARCH.VS`: 12 lines of the game's changed or removed, 42 added by the mod
- `DATA/SUBAI/OUTPOST_ATTACK.VS`: 16 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/OUTPOST_ATTACK_VERIFY.VS`: 16 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/OUTPOST_BEHAVIOR.VS`: 145 lines of the game's changed or removed, 198 added by the mod
- `DATA/SUBAI/OUTPOST_IDLE.VS`: 84 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/PEACEFUL_MOVE.VS`: 11 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/PLAYER_HEROES_WISDOM.VS`: 9 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/RAM_ATTACK.VS`: 58 lines of the game's changed or removed, 58 added by the mod
- `DATA/SUBAI/RAM_IDLE.VS`: 5 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/RCATAPULT_ATTACK.VS`: 6 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/RCATAPULT_ATTACK_VERIFY.VS`: 3 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/RCATAPULT_AUTOFIRE.VS`: 21 lines of the game's changed or removed, 27 added by the mod
- `DATA/SUBAI/RESEARCH.VS`: 0 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/RUIN_BEHAVIOR.VS`: 52 lines of the game's changed or removed, 45 added by the mod
- `DATA/SUBAI/SCDOC.XML`: 210 lines of the game's changed or removed, 217 added by the mod
- `DATA/SUBAI/SETTLEMENT_BEHAVIOR_AMBIENT.VS`: 188 lines of the game's changed or removed, 151 added by the mod
- `DATA/SUBAI/SHAMAN_ADVANCE.VS`: 1 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/SHAMAN_IDLE.VS`: 5 lines of the game's changed or removed, 15 added by the mod
- `DATA/SUBAI/SHAMAN_STAND_POSITION.VS`: 3 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/SHIP_BOARD_VERIFY.VS`: 3 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/SHRINE_BEHAVIOR.VS`: 5 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/START_TARCHER_VERIFY.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/START_TRIDER_VERIFY.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/START_TWOLF_VERIFY.VS`: 2 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/STONEHENGE_BLOODLUST.VS`: 3 lines of the game's changed or removed, 24 added by the mod
- `DATA/SUBAI/STONEHENGE_BLOODLUST_DISPATCH.VS`: 4 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/STONEHENGE_BLOODLUST_VERIFY.VS`: 9 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/STONEHENGE_IDLE.VS`: 6 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/STONEHENGE_SACRIFICE.VS`: 14 lines of the game's changed or removed, 21 added by the mod
- `DATA/SUBAI/STONEHENGE_SACRIFICE_DISPATCH.VS`: 4 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/STONEHENGE_SACRIFICE_VERIFY.VS`: 9 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/STONEHENGE_SOOTHING.VS`: 15 lines of the game's changed or removed, 19 added by the mod
- `DATA/SUBAI/STONEHENGE_SOOTHING_DISPATCH.VS`: 4 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/STONEHENGE_SOOTHING_VERIFY.VS`: 9 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/STONEHENGE_STARVATION.VS`: 19 lines of the game's changed or removed, 21 added by the mod
- `DATA/SUBAI/STONEHENGE_STARVATION_DISPATCH.VS`: 4 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/STONEHENGE_STARVATION_VERIFY.VS`: 9 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/STONEHENGE_TEUTON_DISASTER.VS`: 17 lines of the game's changed or removed, 94 added by the mod
- `DATA/SUBAI/STONEHENGE_TEUTON_DISASTER_VERIFY.VS`: 5 lines of the game's changed or removed, 15 added by the mod
- `DATA/SUBAI/STONEHENGE_WISDOM.VS`: 15 lines of the game's changed or removed, 17 added by the mod
- `DATA/SUBAI/STONEHENGE_WISDOM_DISPATCH.VS`: 4 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/STONEHENGE_WISDOM_VERIFY.VS`: 9 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/SUMMONING_BEHAVIOR.VS`: 12 lines of the game's changed or removed, 13 added by the mod
- `DATA/SUBAI/TAVERN_INVESTMENT.VS`: 7 lines of the game's changed or removed, 9 added by the mod
- `DATA/SUBAI/TBARRACKS_ANIM.VS`: 9 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/TBLACKSMITH_ANIM.VS`: 6 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/TELEPORT_FORCE_EXIT.VS`: 13 lines of the game's changed or removed, 21 added by the mod
- `DATA/SUBAI/TEMPLEOFTHORFIRE.VS`: 9 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/TEUTONRIDER_SCHOOL.VS`: 8 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/TEUTONRIDER_VERIFY.VS`: 13 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/TEUTON_ARCHER_MUTATE_GV.VS`: 1 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/TEUTON_MUTATE_GD.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/TEUTON_RIDER_MUTATE_GV.VS`: 1 lines of the game's changed or removed, 5 added by the mod
- `DATA/SUBAI/TOWER_ATTACK.VS`: 7 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/TOWER_ATTACK_VERIFY.VS`: 8 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/TOWER_GUARD.VS`: 23 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/TOWNHALL_ADDPOP.VS`: 2 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TOWNHALL_BEHAVIOR_GUARD.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TOWNHALL_BUILDINGSBEHAVIOR.VS`: 14 lines of the game's changed or removed, 40 added by the mod
- `DATA/SUBAI/TOWNHALL_SENTRIES_CONTROL.VS`: 23 lines of the game's changed or removed, 17 added by the mod
- `DATA/SUBAI/TRAINEX_ONADDREMOVE.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TRAIN_EX.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/TTEMPLEOFNEPTUS_ANIM.VS`: 5 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/TTENT_BEHAVIOR.VS`: 158 lines of the game's changed or removed, 105 added by the mod
- `DATA/SUBAI/UNIT_ATTACH_VERIFY.VS`: 2 lines of the game's changed or removed, 19 added by the mod
- `DATA/SUBAI/UNIT_ATTACK.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/UNIT_BOARD_VERIFY.VS`: 3 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/UNIT_BUILD_CATAPULT.VS`: 10 lines of the game's changed or removed, 9 added by the mod
- `DATA/SUBAI/UNIT_CAPTURE.VS`: 2 lines of the game's changed or removed, 12 added by the mod
- `DATA/SUBAI/UNIT_CAPTURE_VERIFY.VS`: 14 lines of the game's changed or removed, 12 added by the mod
- `DATA/SUBAI/UNIT_ENTER_PARRY_MODE.VS`: 0 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/UNIT_ENTER_PARRY_MODE_VERIFY.VS`: 12 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/UNIT_LEAVE_PARRY_MODE.VS`: 0 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/UNIT_LEAVE_PARRY_MODE_VERIFY.VS`: 4 lines of the game's changed or removed, 13 added by the mod
- `DATA/SUBAI/UNIT_ON_ENTER.VS`: 18 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/UNIT_ON_KILL.VS`: 16 lines of the game's changed or removed, 62 added by the mod
- `DATA/SUBAI/UNIT_PATROL.VS`: 13 lines of the game's changed or removed, 16 added by the mod
- `DATA/SUBAI/UNIT_REVEALS.VS`: 13 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/UNIT_REVEALS_VERIFY.VS`: 6 lines of the game's changed or removed, 14 added by the mod
- `DATA/SUBAI/UNIT_TRAIN.VS`: 0 lines of the game's changed or removed, 7 added by the mod
- `DATA/SUBAI/UNIT_TRANSPORT_VERIFY.VS`: 6 lines of the game's changed or removed, 12 added by the mod
- `DATA/SUBAI/VERIFY_CMDCOST_BUILDING.VS`: 18 lines of the game's changed or removed, 10 added by the mod
- `DATA/SUBAI/VERIFY_CMDCOST_UNIT.VS`: 5 lines of the game's changed or removed, 8 added by the mod
- `DATA/SUBAI/VERIFY_RESEARCH.VS`: 3 lines of the game's changed or removed, 4 added by the mod
- `DATA/SUBAI/VERIFY_TRAINEX.VS`: 0 lines of the game's changed or removed, 2 added by the mod
- `DATA/SUBAI/VILLAGE_IDLE.VS`: 7 lines of the game's changed or removed, 3 added by the mod
- `DATA/SUBAI/VILLAGE_REPOPULATE.VS`: 15 lines of the game's changed or removed, 11 added by the mod
- `DATA/SUBAI/VILLAGE_REPOPULATE_VERIFY.VS`: 31 lines of the game's changed or removed, 19 added by the mod
- `DATA/SUBAI/VILLAGE_STOPTRIBUTE.VS`: 1 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/VILLAGE_TRAINPEASANT.VS`: 42 lines of the game's changed or removed, 38 added by the mod
- `DATA/SUBAI/VILLAGE_TRIBUTEFOOD.VS`: 3 lines of the game's changed or removed, 1 added by the mod
- `DATA/SUBAI/VILLAGE_TRIBUTEFOOD_VERIFY.VS`: 8 lines of the game's changed or removed, 6 added by the mod
- `DATA/SUBAI/WAGON_UNLOAD.VS`: 17 lines of the game's changed or removed, 24 added by the mod
- `DATA/SUBAI/WOLF_ENGAGE.VS`: 49 lines of the game's changed or removed, 38 added by the mod
- `DATA/SUBAI/WOLF_IDLE.VS`: 38 lines of the game's changed or removed, 26 added by the mod
- `DATA/SUBAI/WOLF_LEAD.VS`: 63 lines of the game's changed or removed, 41 added by the mod
- `DATA/TERRAINS.XML`: 131 lines of the game's changed or removed, 58 added by the mod
- `DATA/VXNOTIFICATIONS.XML`: 0 lines of the game's changed or removed, 11 added by the mod

### The game's classes the mod changed that no civilization of the port took

Neutral objects and classes of no clone (their changed attributes are in the mod's classes under work/: not ported).

- BearUnit
- Catapult
- Chest
- DLleldoryn (race Gaul)
- HeroGrave
- Horse
- ImperialRomanHero (race RepublicanRome)
- LionF
- LionFUnit
- LionM
- LionMUnit
- LionThrone
- Melee
- MGate7 (race ImperialRome)
- MGate1 (race ImperialRome)
- MGate0 (race ImperialRome)
- MGate2 (race ImperialRome)
- MGate4 (race ImperialRome)
- MGate5 (race ImperialRome)
- MGate6 (race ImperialRome)
- MGate3 (race ImperialRome)
- MHero1b
- MHero1c
- MPeasantMulti
- MTavern (race ImperialRome)
- MTavern2 (race ImperialRome)
- MTemple (race ImperialRome)
- MTower (race ImperialRome)
- MWallsE (race ImperialRome)
- MWallsN (race ImperialRome)
- MWallsNE (race ImperialRome)
- MWallsNW (race ImperialRome)
- MWallsS (race ImperialRome)
- MWallsSE (race ImperialRome)
- MWallsSW (race ImperialRome)
- MWallsW (race ImperialRome)
- NHero1 (race Germany)
- Outpost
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
- WolfUnit

## Main merged, the default commands and what is tried (2026-11-02)

**Main merged** (`origin/main`: #56 conquests keep the end of `territories.xml`, #60 `tagCollisions` renames the strategic-map bitmaps with the entity, #55/#57/#58 English help, #46 Community, #49 Caesar; a merge commit, no force-push). Rebuilt once from this commit; `validate-mod.js`: 2884 files, 0 errors, 59 warnings; names check: 348 scripts read, 0 problems; build hash `2068d3dd0528 (without NOTES.md)` (same from my worktree and from a clean worktree under `community-mods/.wt/`, bottom layers built first).

- **`tools/check-conquests.js`**: the 2.6.1 has no conquests: 0 conquests, 0 damaged (nothing to check).
- **Conquest folders** (`ConquestMaps/<name> (wNN)`: `global.bmp`, `territories.bmp`, `territories.xml`, `ShieldArrow.bmp` and a `Shield<id>.bmp` for every territory of the xml, `work/conquest-folders.js`): no conquests, nothing to check.
- **`tools/check-minimap.js`** (strategic-map bitmaps of every building and map object): before the merge 9 missing (4 renamed + 5 absent), 0 outlines; after 3 missing (0 renamed, 3 absent), 0 outlines. The 3 that stay are `FArena`, `FTemple` and `FTownhall`'s winter entities (`buildings-marena-marena_w`...): the original never had those bitmaps (the classes are kept as they are, maintainer's decision).
- **Against the folder installed before:** +30 minimap/outline bitmaps and 30 removed (renamed with their entities), 181 classes changed (the default commands, which include the two classes the maintainer had patched by hand: `W6grPeltast`, `W6grHoplite`); scripts and everything else byte-identical.

**Default commands (found in game with the 2.5.3 and 2.6.1, fixed in `tools/greek-2x.js` + `tools/lib/default-cmds.js`).** Same cause as in the 2.5.3 (see its NOTES: the engine's right click reads only the acting class's own map for a target that is a kind of one of its keys; the build wrote the mod's changed `Unit`/`WallTarget`/`CTent` blocks into each clone but not `Hero -> attach`). Found in game 2026-11-02 and confirmed with the block added by hand to `W6grPeltast` and `W6grHoplite`. **Fix:** `tools/lib/default-cmds.js` (`tools/greek-2x.js` step 5b). **Before:** 169 unit classes with a map of their own lacked targets, **109 of them shadowed** (Hero, Wagon, WildHorse, ShipBattle, TTent); **written:** 1237 blocks in 181 classes; **after:** 0; the build stops if a unit class lacks one (`raw/greek-mod-2-6-1-default-cmds.txt`). The 51 classes with the same target in two blocks of their own are not changed (whether the engine reaches the second is not known). The 2.6.1's own `unit_attach_verify_w26.vs` (the `modo` race rule) was not the cause and is unchanged.

**Tried in game (maintainer):** the menus of the 2.6.1 (as the maintainer reported, 2026-11-02; I have no log of that session); the first two short sessions of 2026-11-01 (loads and plays, no script errors); **the attach test with the hand overlay:** with the `Hero` block added by hand to `W6grPeltast` and `W6grHoplite` the troops link to the hero (yellow on right click) - that is the diagnosis, not this build. This build was not installed or run.

**NOT tried:** capturing wagons and wild horses and boarding ships by right click after the fix; the strategic map with the renamed bitmaps; the conquests after the fix (the 2.3's `mediterranean (w23)` had its `territories.xml` cut before #56: 0 damaged now, but nobody has opened it); the layout patches of the screens the sessions did not open; two civilization mods active together; a long game against the AI.

## The theme for the engine's own screens (`themes/greek-2x/`)

Since the engine can give its own screens an identity (imperivm-resurrected#96: `mod.json` `themes`, chosen by each player in *Options > Game > Interface > Theme*, [SDK guide](https://github.com/imperivm-resurrected/imperivm-resurrected/blob/main/sdk/themes.md)), this pack carries one, `greek-2x`, as a hand addition: the final files are in `extras/greek-mod-2-6-1/themes/greek-2x/` and the `themes` entry in `extras/greek-mod-2-6-1/mod.json`. `tools/greek-2x.js` copies `extras/greek-mod-2-6-1/` over the port, `themes/` included. **It is only visual**: it does not change gameplay, the room's key or the gameplay hash, and a player who does not pick it sees the engine's own look. It needs an engine with themes; older ones ignore the key. The mod's old menu files (`CURRENTLANG/`, menu INIs) stay as they were: the engine ignores them, they are shipped on purpose. Mockups (not the game): the mockups of the pull request (removed from the tree before merge).

**One identity for the 2.x line.** The 2.3, 2.5.3 and 2.6.1 use the same main menu picture, so the three packages carry **the same theme** (`greek-2x`: identical `backdrop.jpg` and `theme.json`, md5 `96be6c4a` of the JPEG), each listed in its own `mod.json` with its own name (the choice is stored as `<package id>/<theme id>`, so they do not collide). Not one theme per version.

**Art used:**

- `themes/greek-2x/backdrop.jpg` is `CURRENTLANG/MENUBACKGROUND.BMP` (1920x1080, 24-bit, md5 `3847706c`, the same in the three packages; the Mediterranean map in olive tones that the 2.x's own main menu shows) converted with `magick MENUBACKGROUND.BMP -colorspace sRGB -type TrueColor -quality 88 -sampling-factor 4:2:0 -strip backdrop.jpg` (PSNR 40.8 dB; 282 KB instead of 5.9 MB). Not enlarged. It is not byte-identical to any other port's picture (checked by md5 against every 1920x1080 BMP of `ported/`, Imperivm Legacy and Mediterranevm included).
- `themes/greek-2x/theme.json`: the accent `#b9a74f` (the olive-gold glow of the compass, from the picture's `#948445` and `#897744`, lightened so it reads on the panels) and olive-brown surfaces (`#14110a` to `#484028`) in the picture's tones (mean `#4f4125`). `onRed` is dark (7.8:1; white would be 2.4:1). My choices from the pixels, not the authors'.

**Art not used:** `CURRENTLANG/LOGO.BMP` (md5 `149f63f7`, shared with the 1.8 and the Caesar Mod; opaque); `CURRENTLANG/MENU_16_9.BMP` (`fd56e88c`, the same artwork with other bytes) and `MENU_4_3.BMP` (`f1f6337b`); `CURRENTLANG/old/*` (the pictures the mod replaced, the game's or older); `CURRENTLANG/CONQUERBACKGROUND.bmp` (md5 `4ed09b11`, a marble bust on stone, the conquest screen's picture; only in the 2.5.3 and 2.6.1: **a second identity if the maintainer wants a theme for the 2.5+ alone**, but their main menu is the 2.x's, so none was made); the buttons and frames of `UI/MENU/`; no isotype.

**Licence.** No licence text; `CURRENTLANG/CREDITS.TXT` lists the team (graphic design IL_PRINS, Nicoghiro31, Vjenko, CellTV) without saying which picture is whose. The maintainer holds the permission of the Greek Team / MediterranevmTeam and of Nicoghiro31 and Gargolus (2026-11-02, see *License and permission*). **Not known:** who made the map picture and what it was built from; it is not Imperivm Legacy's by bytes, but Nicoghiro31 is credited in graphic design. Flagged for the maintainer.

**Not tried in the game** (the DLL's screens cannot be run from here): the SDK validator (`node sdk/tools/validate-mod.js`, engine `dev-villoh`) reports no problems on `mod.json` + `themes/`; what the theme looks like on each screen is in the mockups and the PR's checklist.

### Themes: permission (2026-12-06)

The maintainer states that the permission of the mod's authors covers the mod's art, including the pictures the theme in `themes/` uses, so the licence and provenance flags above are covered by that statement. It is the maintainer's statement; there is no document to quote. Where a picture comes from is still unknown where the notes say so.

## Help pages (2026-12-09, `tools/lib/mod-help.js`)

The Help screen (engine #112) adds a package's `Local/<language>/help.xml` as a group named after `mod.json`'s `name`. This port's file is written at the end of its build tool from **its own data** (classes with their parents, train commands, `loc/` tables, `ITEMS.XML` additions): **english, spanish, italian**. Details of the generator: docs/PORTING.md, *Help pages*.

- **Measured** (the build, the generator's report, the engine's `helpdoc.cpp` on the three files merged with the game's help): 10 civilizations (w6britain 10u/7b, w6carthage 11u/7b, w6egypt 10u/7b, w6gaul 11u/8b, w6germany 6u/7b, w6greece 9u/6b, w6iberia 11u/7b, w6imperial 10u/7b, w6punic 10u/7b, w6rome 10u/7b); **80 unit pages, 70 building pages, 10 item pages**, 164 topics; 294 different pictures, all in the port or the game; 188 / 195 / 192 KB (English / Spanish / Italian); ids unique, 0 dead links, 0 dead pictures; the engine's parser reads every file (0 dead links of the package's in the merged help).
- **Names** with a text in the language: Spanish 82%, Italian 83% (the rest show in English: it is the `display_name`, what the class is called in the game when there is no translation). **Descriptions** (orders, researches, items; there are none for units or buildings): Spanish 80%, Italian 79% of those English has; the others are left out, never filled from another language.
- **Numbers**: 80 of 80 unit pages have them (health, attack, both armours, speed, sight, range of ranged units, price and time of the train command); 6 have no price because two train commands disagree. Read from the class XML and the train command, the same fields the engine's card reads; **not seen in game**.
- **Not generated**: the 160 hero classes (same numbers at every level and name; `node tools/mod-help.js ported/greek-mod-2-6-1 --heroes` writes them), unit and building descriptions (the data has none), upgrade chains. **The three 2.x ports do not share a file** (the engine's identical-file rule would show one copy only): their class ids carry the version's prefix (`W`, `W5`, `W6`) and their pages differ (about 140-200 lines of 6,300 apart between two versions once the prefixes are made equal; 9-13 topics only in one of them), so each keeps its own group under its own name, and with two of them active the player sees both. Wiring: `tools/greek-2x.js`, at its end.

## Root files at game paths (dropped at the end of the build)

- 3 files with other bytes than the game's, dropped: `currentlang/adventuredefault.bmp`, `local/italian/credits.txt`, `local/spanish/credits.txt`.

The engine ignores a loose file of a package's root whose path the game already has unless a ruleset of the package applies it (`rootrules.cpp`; Content screen: "N rule files of this package are ignored"), and the ones with the game's own bytes change nothing. `tools/lib/drop-ignored.js` takes them out as the last step of the build and `node tools/check-compat.js` lists none (it prints the list per package). Menu-skin paths (`CurrentLang/MenuBackground.bmp`, `Logo*.bmp`, `Menu_16_9.bmp`, `Menu_4_3.bmp`, `tips.xml`, `help.xml`, `ui/menu/`) are not in it: they apply and stay. Checked 2026-12-09 on a copy of the installed package (hard links): the same function leaves `check-compat.js` with no root file at a game path; built and checked, **not played**.

## Left out, revised (2026-12-29: everything the mod brings is ported)

The rule agreed with the maintainer: everything the mod brings is ported; what clashes with the game gets a name of its own or goes in the pack's ruleset layer. Only junk, languages the game lacks, the old engine's tricks, duplicates, the author's own tools and files nothing names stay out, each with a reason of the closed list in `extras/greek-mod-2-6-1/audit.json` (`why`: junk, language, old-engine-trick, duplicate-of-shipped, author-tool, unreferenced + `proof`; `node tools/audit-completeness.js greek-mod-2-6-1 --strict` fails on any other). What the earlier ports left out for other reasons ("it would replace the game's", "nobody worked it out") is ported now. Labels: PROVEN = a tool printed it or I read it in the file; GUESS = not checked. Nothing here was tried in the game.

- **Tactics of every civilization** (`tactics.json`): the 2.6.1's `GetTacticScript` gives Greece, Gaul, Iberia, Germany, Egypt and Britain 30%/60% of two tactics (`TS_BritishTactic2`, `TS_EgyptTactic2`, `TS_GreekTactic`/`2` are the mod's new ones), Carthage 100%, Republican, Punic and Imperial Rome 50%/50% of `TS_RRomeTactic`/`2`, `TS_PRomeTactic`/`2`, `TS_MRomeTactic`/`2`. Copies `GRW26_TS_*`. Not tried in the game.
- **Orders the SDK's clone renamed keep their method** (PROVEN, decompilation of the engine: an order with no `method` takes its name as method and looks it up in the unit's class, `CCmdRegistry::OnXmlStartElement` 004f2240, `ExecuteCommandOnObjList` 004ef3d0, `FindMethodScript` 0059ad40; `heal Cgwarimperial` is a method no class has: the order did nothing and `vxlog.log` said ` Cmd Not resolved to method`). `tools/lib/order-methods.js` adds `method="<old name>"` to every renamed copy (run by `tools/lib/clone-civs.js`); the commands of this pack were rebuilt with it. Orders that still have no method are the game's own (`to_teuton_rider`...) or the mod's own misspellings.
- **Credits**: `credits/<language>.txt` for the engine's Credits screen (`tools/credits.js`, `tools/lib/mod-credits.js`): only the mod's own lines of its `CREDITS.TXT`, verbatim, and its `COPYRIGHTS.TXT` line when it is not the game's; the game's own credits that surround them are not copied. `mod.json` authors were completed from them. The SDK validator accepts the folder (0 errors).

## Ruleset clashes (2026-12-29)

With ONE ruleset in use the Content screen compares that pack's root and ruleset with the roots of the other packs; `tools/check-compat.js` (second section) now does the same, and agrees with the engine's own code (`tools/engine-probe/`).

- **German tactics** (`GRW26_TS_GermanyTactic.vs`, `GRW26_TS_GermanyTactic2.vs`): the log says `Constant expected after barrack=` at (60, 31). The compiler (`CScriptCompiler::ParseVariableDeclaration`, `00690e90`, `imperivm-iii-research/export/decomp/0069/`; PROVEN by the decompilation and by the mod's own header: "VERSIONE FUNZIONANTE (con errori Constant expected)") takes only a literal after the `=` of a declaration; the scripts had `Barrack barrack = set.BestBarrack(5);` and 11 `int nNeeded = <expression>;`, and the game stops a script at the first error, so Germany had no tactic since PR #106 wired it. `tools/lib/greek-ai.js` splits each into a declaration and an assignment (`splitDeclInit`, as the game's own `TS_GermanyTactic.vs` writes it). Sweep of **every** `.vs` of the 13 packs (root, rulesets, patches) with `declInitProblems`: 12 sites, all in these two scripts; the game's own scripts (`originals/game-data/DATA`): 0. `checkAbsolute` (used by the other tools) and `greek-2x-checks.js` now stop a build on any. Not tried in game: GUESS that nothing else in them stops the compiler (the compiler reports the first error only).
- Its `_w26` copies of the item and Stonehenge-fatigue scripts have the plain names now (the 4.2 moved its own to its layer, so nothing collides), and the layer's commands and `DECORS.INI` follow.

## Menu skin: the in-game pictures moved into the ruleset (2026-12-30)

**24 pictures of `UI/MENU/`** moved to `rulesets/greek-2-6-1/UI/MENU/`; none stays.

Why (maintainer's decision): `UI/MENU/` is not only menus, it also draws in-game dialogs (`menures/frame.bmp`, buttons), and the engine lets a package's root carry whole files there (`RootIsMenuSkin`: `data/interface/menu/`, `ui/menu/`), so a mod that was merely enabled reskinned everybody's game. The look goes with the mod's ruleset now: `tools/lib/skin-to-ruleset.js`, the last step of the build, moves into `rulesets/greek-2-6-1/` the root files of those two folders that the game has at the same path with other bytes. It stays in the root: what the game does not have by name (only the mod's own INIs name it) and the main menu's shell (`mainmenu*.ini`, `menuback*.ini`, `menubackground*`, `logo*`, `menu_16_9`, `menu_4_3`), which the engine passes over in a root and in a layer alike (`IsMenuShellFile`), so the main menu is the same as before. The menu INI patches (`patches/menuini/`, `patches/DATA/INTERFACE/MENU/TEMPLATE.INI`) did not move: the engine applies `data/interface/` patches whatever the ruleset is.

- **Proven (read in the engine and the files)**: `RoOpen` and `PatchWalk` skip the shell files wherever they are; a layer's loose files are mounted when its ruleset is in use (`mods_mount.cpp`, `add(layer->loosePaths ...)`); the build log says how many files moved; `audit-completeness.js --strict` and `validate-mod.js --game` give 0 errors.
- **Measured**: the files that moved, by md5 against `originals/game-data/paks` (the list is in the build log: `menu skin: N files ...`).
- **Not tried in the game**: that the dialogs of a match show the mod's frame and buttons only with the ruleset on and the game's own without it; that the menu screens look right with the INI patches and without the pictures (ruleset off): the patches move layout keys, not pictures, but nobody has looked.
