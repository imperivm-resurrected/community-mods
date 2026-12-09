# Cross-compatibility of the big mods: why they clash, and what "all 13 at once" takes

Part of #53 (rulesets) and engine #59 (hot switch). Analysis only: no port, no extras, no tool is changed by this document.

**Target (maintainer, overrides the first brief).** All 13 big mods enabled in one profile, zero hard clashes, nothing that says *use only one*. Content (civilizations, maps, items, themes, language files) coexists; every change a mod makes to the base game lives in a **ruleset** of that mod, chosen per match. Mutual exclusion (`incompatibleWith`) is not an answer for the forks; it appears only as an explicit last resort per file (section 8), and none is needed today.

How each claim is marked: **[measured]** = computed by a script over the installed packages and the game's own paks; **[read]** = from the engine source or the SDK docs, with `file:line`; **[guess]** = my inference, to be checked.

Contents: 1 summary · 2 how the engine decides · 3 measurement · 4 per package · 5 the forks · 6 engine features missing · 7 acceptance test · 8 order of work, last resorts, questions · 9 what was and was not checked.

---

## 1. The 10 facts that matter

1. **[measured]** The 13 packages share **1379 paths** (after the engine drops the root files at game paths). **1193 (86 %) have identical bytes in every package that ships them.** Counted per pair of packages: 10 095 shared-path incidences, 9 602 (95 %) identical. Almost nothing clashes because mods *disagree*; they clash because the engine compares **paths, not bytes** (`modclash.cpp:163`, `ClashMod` has no hash, `modclash.h:11-18`).
2. **[measured]** The hard "use only one" comes from **118 shared gameplay-path files in 8 pairs of packages. 90 of the 118 are byte-identical copies.** Only **28 differ**: 13 class/entity XML, 15 `data/subai/*.vs` scripts. 86 of the 118 are in 3 groups: `asvr+mci` 52 (51 identical `data/randommap/*.rm.xml`), `caes+g1.8` 11 and `lega+m3.6` 7 (identical decor `.pass` files).
3. **[measured]** The 8 hard pairs: Asvr–Greek 4.2, Asvr–MCI, Asvr–CGWAR, Greek 4.2–Med alpha, Greek 1.8–Med alpha, Caesar–Greek 1.8, Caesar–Legacy, Legacy–Med 3.6. My replica of the engine reproduces the Content screen of the maintainer's run exactly: the same 9 packages "with problems", the 3 named hard clashes, and the wins/loses numbers (Community 16/1, Greek 2.3 30/599, 2.5.3 2/672, 2.6.1 0/684). See 3.2.
4. **[measured]** The "it has problems" of 5 of those 9 comes from a different rule: **only one package may carry an `rle.mmp.tail`** (Caesar 57 MB, Greek 4.2 93 MB, Legacy 51 MB, Med 3.6 29 MB, Med alpha 17 MB). Each of the five says it about the other four (`mods_order.cpp:324`). This is the one real engine limit that blocks all 13 together.
5. **[measured]** Class ids and civilization letters are nearly independent already: **6 class ids** are shared by name across the 13 (`melee3`, `pt3` Asvr/4.2; `ctent`, `hhoplite`, `houtpost` 4.2/Med alpha; `fisherman` 1.8/Med alpha). The civilizations model works; the remaining clashes are files.
6. **[measured]** Of the 186 shared paths whose bytes differ, 22 are menu-skin art by the engine's own `RootIsMenuSkin` test (`ui/menu/*`, `currentlang/menubackground.bmp`, `help.xml`...) that the themes made dead, and 71 are unit/building sprites under the same folder name in two mods (`units/chorseman`, `buildings/houtpost`, `units/nvael`...). These are "rename into your own namespace" cases, not rule changes.
7. **[measured]** **Mediterranevm alpha ships 478 root files at paths the game already has** (455 with other bytes: 357 unit voices, 84 base/neutral classes and commands, 12 scripts, 2 UI; 23 identical to the game). Under the game's own rules the engine **ignores all of them silently** (log: `mediterranevm-alpha: 478 files of its root replace the game's and are ignored`, it is a note on the card, not a problem). Its rule layer is, in effect, switched off in this profile. Imperivm Legacy has 14 (12 identical to the game: drop them).
8. **[read + log]** Rule changes inside root patches are also skipped unless the package's own ruleset is chosen: CGWAR 3 operations (`ai.ini [Vars.All] -AIV_SquanderGoldAmount`...), Greek 1.8 9, Med alpha 1 (`const.ini DiseaseCost`). So "CGWAR clashes with AsvrMod" in the card text is the *hard clash* (3 gameplay files, 2 differ), and the "3 root-patch operations skipped" under it is a different, softer note.
9. **[read]** Only rule layers can fix what a clone cannot carry, and **none of the 13 has one yet**: MCI (#67) and Community (#68) are open drafts; the other 11 list their global changes in `extras/<id>/NOTES.md` ("Left out because it is global") and nothing more. Rulesets are chosen one per profile (`sdk/rulesets.md`, *How the host chooses it*), so layers never need to coexist: that part of the target is by design.
10. **[read]** What the engine cannot do yet, found while tracing each blocker (section 6): content-addressed de-duplication of identical files (G1), several graphics tails at once (G2), ignoring menu-skin paths in the clash (G3). With G1 + G3 alone, **hard clashes fall from 118 files to 28**, and 8 pairs to 6. The 28 left are renames and rulesets, which are port work.

---

## 2. How the engine decides

Reference: `imperivm-resurrected` `origin/dev-villoh` @ `28af7dad`. The installed build (`6b194019`, 2026-12-09) is not a commit I can find; the log strings it prints (`root patch files compared with the game's own`, `files of its root replace the game's and are ignored`) exist at that commit. The local checkout `dev-villoh` @ `1f58fdad` is older and lacks the root-ignore code: do not read it for this.

### 2.1 What goes into the comparison

- Each package gives a set of **paths** and a subset of them that are **loose** (not inside a `.pak`) (`mods_manifest.cpp:439,453` for root paks and loose files). Keys are `NormPath`: lowercase, `/`, no leading `/` (`modrules.cpp:15`). Volume aliases are **not** translated here (`gameres/` stays `gameres/`); `RootGamePath` does that only for the "does the game have it" test (`rootrules.cpp:48`).
- Not in the set: `mod.json`, dotfiles, root documents (`.txt .md .pdf .html .htm .rtf`), `hidden.txt`, `rle.mmp.tail`, `loc/` (texts are merged by key, never by path: `mods_manifest.cpp:401`), `themes/` (`:386`), `patches/` (they are compared by value, 2.4), `local/<other language>/`.
- **Language matters.** `local/<lang>/...` enters as `currentlang/...` only for the game's language (`mods_manifest.cpp:421-424`), read from `Settings.ini [Language] Default` and changeable at run time (`LanguageRef`). The installed game has `Default=Spanish` at scan time (boot log: Greek 4.2 has 4 root files at game paths) and the screen showed English numbers (Greek 4.2 197). The set of clashes is therefore **not constant across language changes**; the acceptance test must run per language (7.1).
- **Root files at game paths are removed first.** A loose root file of a rules package whose real path exists in the game (index of `Packs/*.pak`, `local/*.pak` `currentlang/` names, loose `Units/`, `Currentlang/`: 15 145 names, the number the log prints) is *global* and, unless the package's own ruleset is in use, ignored and taken out of the clash (`mods_manifest.cpp:524`, `rootrules.cpp:48`, `mods_order.cpp:100-105`, `mods_internal.h:88`). Menu-skin paths are exempt (`rootrules.cpp:39`). Files inside a root `.pak` are not filtered (documented limit).

### 2.2 Hard: "Changes the same gameplay files as X: use only one"

`ClashAnalyze` (`modclash.cpp:153`) builds `path -> owners`. For every path with 2 or more owners:

- **Kind** = `ClashKindOf(path)` (`:102`): *gameplay* if `IsGameplayPath` (`modrules.cpp:97`: `data/`, `civs/`, `specials/`, `events/`, `rules/`, `modes/`, `options/`, `randommap/`, `rulesets/`, `randommapsettlements/`, `packs/*.bfhp`, `units|buildings|mapobjects|visuals/*.xml`, `units|buildings|mapobjects/*.pass`); *content* for `scenarios/ adventures/ conquests/ conquestmaps/`; otherwise *cosmetic*.
- **Winner** (`fallback`) = the first loose owner in load order, else the first owner (`:173-179`). Load order for these 13: all are kind *rules*, nobody has `requires`/`loadAfter`/`loadBefore`, so it is alphabetical by `id` (`modorder.cpp:46-47` (kind rank, then `id`)).
- If the kind is gameplay, **every other owner makes `pairs[(winner, loser)].problem = true`**, unless `Declared(winner, loser)` (`:190`): one names the other in `requires`, `loadAfter` or `loadBefore` (`:46`, `mods_order.cpp:111`). Bytes are never compared.
- A card shows the problem when `ov.problem` is true and no earlier problem names the same package (`mods_order.cpp:360`). The text is `ClashProblemText` (`:150`), "Changes the same gameplay files as %s: use only one", and the profile-level list adds "%s and %s change the same gameplay files: use only one" once per pair (`mods_problems.cpp:278`). The "!" icon and the **With problems** filter count any card whose `problems` list is not empty (`modui.cpp:122`).
- Consequence: a hard problem needs **a gameplay path, present in two or more mounted packages, with no declared order**. A `loadAfter` silences it without changing who serves the file, so for different bytes it hides a loss rather than fixing it.

### 2.3 Soft: "wins N, loses M"

Same loop. Cosmetic and content paths are not problems; they are counted per pair (`ClashPair.files/gameplay/content`, `:163-170`) and `choosable = no gameplay and no content` (`:201`). `ClashSummaryOf` (`modui.cpp:129`) adds, per overlapping package, `mine` (this package serves the file) to *wins* and `theirs` to *loses*, and the card text is "It shares N files with K packs: it wins W and loses L." (`modui_paint.cpp:820`). The **With conflicts** filter is "active and (pairs > 0 or values > 0)" (`modui.cpp:186`): any overlap at all, identical or not. That is why all 13 show it.

For cosmetic files the player may pick a package per pair or per file (`ModsChooseFiles`, `ModsChooseFile`); that changes nothing for gameplay paths (`modclash.cpp:220`, only `kClashCosmetic` is re-chosen).

### 2.4 Values: "Changes the same values as X in file"

Patches are not in the path set. Each patch is parsed into `(file, key, value)` (`PatchValues`) and, for XML, resolved against the others (`ResolvePatchedValues`, `mods_order.cpp`). Two packages that set the **same key to different values** give a notice, not a problem (`modclash.cpp:72-96`, `mods_order.cpp:398`); equal values are ignored (`SameValue`, `:87`). In the log: 21 pairs, 2 to 101 values each. [measured from the log] almost all are interface INIs (`menuini/*.ini` `RectWH`, `data/interface/menu/template.ini`, editor `uniticons.ini`); the only game-rule ones I found are 4 keys of `[GamePlay]` in `data/const.ini` (`TentActiveArmy`, `TentCapturedArmy`, `TentUnitSpawnRate`, `MaxMyrmidonsValue`, 8 differing pairs; e.g. Caesar 10, Legacy 12).

### 2.5 Other things that make a card say "it has problems"

All in `IssuesOf` (`mods_order.cpp:271`), before and after the "is it active" test (`:276`):

| Text (abridged) | Rule | Line |
|---|---|---|
| Contains disallowed files / mod.json has errors / content pack is empty | scan | 277-279 |
| `rle.mmp.tail` damaged | scan | 280 |
| Ruleset / theme "ignored: ..." | manifest | 281-282 |
| Patch error | patch parse | 283-286 |
| Feature problems (civilization index or bit clash: "clashes with ... ignored") | `features.cpp:32` | 287 |
| Needs "X" / Needs X version | `requires` | 315-316 |
| Another version of this content pack is active | same id or same GameBanana id | 322 |
| **Only one content pack can add graphics to rle.mmp, and X also does** | both have a tail (root or active ruleset) | 324 |
| Not compatible with X / X is not compatible with this content pack | `incompatibleWith` | 326-329 |
| **Changes the same gameplay files as X: use only one** | 2.2 | 360 |

Notes (root files ignored, root patch operations skipped) and "Changes the same values" are *notices*, not problems (`mods_order.cpp:334-347,398`).

### 2.6 What the user can still enable together

The profile is never refused: every one of these is shown, and the game loads all 13 (the log says `profile "Themes" mounted (13 mods)`). What happens in the game is: for a hard-clash path the **alphabetically first** package serves it (the loser's copy is shadowed); for the tail only the first tail is mounted. So a hard clash is a **warning plus a shadowed file**, not a refusal: the player can still enable them, with those files silently coming from one package. Multiplayer rooms hash the gameplay of each package, so a room with a shadowed rule file is still consistent between players who have the same set. **Whether any of the 28 differing files breaks a civilization in play is not tested.**

---

## 3. Measurement

### 3.1 Method **[measured]**

A throwaway script in `/tmp` (not committed; read-only on the game folder, streaming sha1, 190-540 MB RSS). It replicates 2.1-2.3:

- It indexes the 13 packages in `mods/`, applies the exclusions of 2.1, reads `Local/*.pak` and `Packs/*.pak` indexes with the engine's front-coded index format (`pak.cpp`), and builds the game's own name set from the real `Packs/`, `local/`, `Units/`, `Currentlang/`: 15 145 names, the number in the engine log.
- Removes root files whose real path is in the game (except menu skin). Orders the 13 by `id`. Builds `path -> owners`, marks gameplay / content / cosmetic, hard pairs and wins/loses exactly as `ClashAnalyze`.
- Hashes each shared path (size first, sha1 only when sizes tie) to say identical or different. Also compares every removed root file with the game's own bytes.
- Classifies every shared path: **(a)** identical to a base-game file, **(b)** gameplay data (classes, commands, items, entities, `.pass`, random maps), **(c)** interface art and ini (`ui/`, `gameres/`, `menuini/`), **(d)** scripts and AI (`*.vs`, `data/subai`, `data/ai`, `ai.ini`), **(e)** language (`currentlang/`, `local/`), **(f)** other (unit/building/outline/sound/minimap art, maps). Identical-to-game files are root files at game paths, counted in 4; between two packages the split is "same bytes" / "other bytes".
- Patches: shared targets by path, and a rough key/value overlap with my own parser (INI keys, XML `set` attributes). **The patch value numbers are approximate**; I use the engine's own log lines for the real ones.
- Everything was run for `english`, `spanish` and `italian` as the game language.

### 3.2 Validation: my replica against the maintainer's screen **[measured]**

| What the Content screen showed | Replica (English) |
|---|---|
| With problems: 9 of 19 | 9 (Asvr, Caesar, CGWAR, Greek 4.2, Greek 1.8, Legacy, MCI, Med 3.6, Med alpha). The 6 other installed packs (`clash-a..d`, the example, Piel de Toro) are not in the profile |
| With conflicts: 13 | 13 (every active pack overlaps another) |
| CGWAR clashes with AsvrMod; Greek 4.2 clashes with AsvrMod; Greek 1.8 clashes with Caesar | all three are hard pairs |
| Community wins 16 loses 1; Greek 2.3 wins 30 loses 599; 2.5.3 wins 2 loses 672; 2.6.1 loses 684 | 16/1, 30/599, 2/672, 0/684 |
| Legacy and Med 3.6 "have problems" | the tail rule plus Legacy–Med 3.6 (7 identical `.pass`) |
| 3 root-patch operations skipped (CGWAR) | log: `cgwar: 3 operations of its root patches ... skipped` |

Under `spanish` (the language at scan time) the numbers differ by 0-3 per package (Community 16/0, Greek 1.8 18/661) and the Greek 4.2 root-ignored count is 4 instead of 197. That is explained by `local/<lang>` entering as `currentlang/`.

### 3.3 Pair matrix **[measured]**

Each cell: **shared paths / of which gameplay (hard) / of which byte-identical**. `asvr`=AsvrMod VII, `caes`=Caesar, `cgwr`=CGWAR, `comm`=Community, `g4.2`=Greek 4.2, `g1.8`/`g2.3`/`g253`/`g261`=Greek 1.8/2.3/2.5.3/2.6.1, `lega`=Legacy, `mci`=MCI, `m3.6`=Mediterranevm 3.6, `malp`=Mediterranevm alpha.

```text
       caes      cgwr     comm     g4.2       g1.8       g2.3       g253       g261       lega      mci        m3.6      malp
asvr   21/0/3    31/3/9   1/0/0    76/20/28   31/0/2     32/0/2     32/0/2     32/0/2     2/0/0     91/52/85   1/0/0     1/0/0
caes   .         1/0/1    1/0/0    608/0/607  622/11/622 506/0/497  503/0/494  505/0/496  52/1/50   -          48/0/48   17/0/8
cgwr             .        -        26/0/24    2/0/1      2/0/1      2/0/1      2/0/1      1/0/0     2/0/0      1/0/0     1/0/0
comm                      .        5/0/4      -          4/0/4      4/0/4      4/0/4      -         -          -         -
g4.2                               .          565/0/561  592/0/572  655/0/626  666/0/628  55/0/52   8/0/6      65/0/51   104/15/31
g1.8                                          .          528/0/527  522/0/521  521/0/520  39/0/36   1/0/0      38/0/36   15/9/11
g2.3                                                     .          608/0/608  605/0/605  41/0/38   1/0/0      41/0/39   11/0/10
g253                                                                .          669/0/669  44/0/41   1/0/0      48/0/46   11/0/10
g261                                                                           .          45/0/42   1/0/0      50/0/48   11/0/10
lega                                                                                       .         1/0/0      257/7/256 2/0/1
mci                                                                                                  .          1/0/0     1/0/0
m3.6                                                                                                            .         2/0/1
```

(Within one pair, `shared paths` counts a path once even when a third package also ships it.) Reading it: the five Greek packages plus Caesar form a block of 500-670 shared paths with each other, 97-100 % identical (the Greek 2.x line is a version chain: 2.3/2.5.3/2.6.1 share 605-669 paths, **all identical** with each other except 2.3–2.5.3: 608/608, 2.3–2.6.1: 605/605). Legacy and Med 3.6 share 257, 256 identical. Everything else is tiny.

### 3.4 Classification of the shared paths **[measured]**

1379 paths shared by two or more packages (English run):

| Kind | Identical | Different | Total |
|---|---|---|---|
| (b) gameplay data | 82 | 13 | 95 |
| (c) interface | 487 | 75 | 562 |
| (d) scripts / AI | 8 | 15 | 23 |
| (e) language | 12 | 12 | 24 |
| (f) other art, sound, maps | 604 | 71 | 675 |
| **Total** | **1193** | **186** | **1379** |

(a) *identical copy of a base-game file* is a property of root files, so it is outside this table: it is the 12 (Legacy) + 23 (Med alpha) files of 2.1 that are byte-equal to the game's; they are the only "drop" cases. The other 455 + 2 + 3 root files at game paths differ from the game's (they are rule changes or language files: see 4, rows `malp` and 4.2).

By hard-clash scope (the 118 gameplay shared paths): 90 identical, 28 different, all listed below.

```text
 51 identical  asvr+mci   data/randommap/*.rm.xml   (random-map templates)
 11 identical  caes+g1.8  mapobjects/decors/*.pass
 10 identical  asvr+g4.2  data/sound entities/voicehipatista.xml, units/cmercenario/*.ent.xml ...
  7 identical  g1.8+malp  data/subai/*.vs (fisherman, shipyard food ...)
  7 identical  lega+m3.6  mapobjects/decors/desert trees/*.pass
  3 identical  g4.2+malp  buildings/houtpost.pass, numidian_tent.pass, stop_chorseman_verify.vs
  1 identical  asvr+cgwr  units/nsecuaz/earcher.pass
 -- different (28) --
 10 asvr+g4.2   data/subai/{anular_punto,anular_punto_verify,contracaballeria,contraelefantes,contraheroes,miedo,punto,valor}.vs, data/classes/{melee3,pt3}.sc.xml
 12 g4.2+malp   data/classes/{ctent,hhoplite,houtpost}.sc.xml, buildings/{houtpost,numidian_tent}/*.ent.xml,
                units/{chorseman,hhoplite}/*.ent.xml, data/sound entities/voicechorseman.xml, data/subai/{ctent_behavior,ctent_numidian_production,houtpost_behavior,start_chorseman_verify}.vs
  2 g1.8+malp   data/classes/fisherman.sc.xml, data/subai/start_storing_food_verify.vs
  2 asvr+cgwr   units/nsecuaz/nsecuaz.ent.xml, units/nvael/nvael.ent.xml
  1 asvr+mci    data/subai/beh_punto.vs
  1 caes+lega   data/subai/druid_hide_verify.vs
```

The 71 "other" different paths are sprites with the same folder name (`units/chorseman`, `units/hhoplite`, `buildings/houtpost`, `buildings/numidian_tent` 4.2 vs Med alpha: 42; `units/nvael`, `nsecuaz` Asvr vs CGWAR: 19; the outlines of 6 packs: 9; 4.2/2.5.3/2.6.1/Med 3.6: 1). The 58 non-skin different interface paths are `ui/icons|cmdbar/*.bmp` with the same name and other pixels (hero portraits `ehero12`, orders `anular punto`...); the 22 differing skin paths (`ui/menu/*, `currentlang/menubackground*.bmp`, `help.xml`, `logo.bmp`) are for screens the themes replaced.

### 3.5 The five or ten biggest offenders **[measured]**

1. **Caesar ↔ Greek 4.2 / 1.8 / 2.x / Legacy / Med 3.6**: ~500-620 shared paths each, 97-100 % identical (decors, sounds, `ui/cmdbar` icons). The weight of "wins 2769" for Caesar. Example `mapobjects/decors/bigcypress/bigcypress.pass` (hard with 1.8).
2. **Greek 4.2 ↔ 2.x line**: 565-666 shared, 95-99 % identical. Example `ui/cmdbar/actions/military training food.bmp`.
3. **Greek 2.x line among itself**: 600-670 shared, 100 % identical. Example `sounds/fight/*.wav`.
4. **Asvr ↔ MCI**: 52 hard, 51 identical `data/randommap/*.rm.xml` (`aleatorio.rm.xml`, `britania.rm.xml`).
5. **Greek 4.2 ↔ Med alpha**: 15 hard, 12 different: the same Numidian/hoplite class ids with different code (`data/classes/ctent.sc.xml`, `units/chorseman`).
6. **Asvr ↔ Greek 4.2**: 20 hard, 10 different (`data/subai/anular_punto.vs`, `data/classes/melee3.sc.xml`).
7. **Legacy ↔ Med 3.6**: 257 shared, 7 hard, all identical (`mapobjects/decors/desert trees/*.pass`).
8. **Asvr ↔ CGWAR**: 31 shared, 3 hard, 2 different (`units/nvael/nvael.ent.xml`) plus 19 same-name sprite files.
9. **Med alpha root**: 478 files at game paths, silently ignored (`data/classes/basebarracks.sc.xml`, `currentlang/voices/...`).
10. **The five tails**: 247 MB of `rle.mmp.tail`, one slot.

---

## 4. Per package: what blocks it, what it takes

"Effort to coexist" is what it takes for the package to show no hard clash and no tail problem with the other 12 while keeping its civilizations. "Ruleset layer" is a separate job (its game-global changes into `rulesets/<id>/`); it does not block coexisting but without it those changes are lost in a shared profile (they are ignored or left out). S = under a day, M = a few days, L = a week or more; reasons in the row. All counts **[measured]** unless marked.

| Package | Blocks coexistence | How it gets there | Effort to coexist | Ruleset layer today |
|---|---|---|---|---|
| **AsvrMod VII** (2063 files, 98 MB) | Hard with **Greek 4.2** (20 files, 10 differ), **MCI** (52, 51 identical), **CGWAR** (3, 2 differ). 191 shared paths, 114 identical. No tail | **Own namespace** for the 8 `data/subai` scripts (`anular_punto`, `punto`, `valor`...) and the 2 classes `melee3`/`pt3` (rename inside Asvr, or inside 4.2: the Asvr names are shorter and generic; tool `tagCollisions`). **Own namespace** for `units/nsecuaz`, `units/nvael`. The 51 `data/randommap/*.rm.xml` identical with MCI: **G1** (de-dup) or each pack renames its templates; random-map types are game-global, so long term they go to the **ruleset** (the Map type list follows the ruleset). 43 differing `ui/*` icon files: rename or drop as menu art | **M** (about 12 scripts/classes + 2 unit folders; the scripts call each other by name so renames need the ported-ref tooling `tools/lib/*-refs.js`) | none. NOTES: 16 `CONST.INI` values, 26 `AI.INI` values, 3 modes, 2 start bonuses "left out because global" → needs `rulesets/asvrmod-vii/` |
| **Caesar Mod 1.1.1** (3576, 968 MB) | **Tail** (57 MB). Hard with **Greek 1.8** (11 identical `.pass`), **Legacy** (1 different script `druid_hide_verify.vs`). 708 shared, 680 identical | **G2** for the tail, or rebuild its sprites as standalone `.rle`, as `port-140.js` already does for the Greek 2.x and Asvr (**S/M tool work**, the pixel data grows). 11 identical `.pass`: **G1**. 1 script: rename the Legacy or Caesar copy | **M** (tail) | none. NOTES: neutral classes, `CONST`, `UNIT_SPECIALS`, `SKILLS`, 9 inherited behaviors left the game's → ruleset, **L** (big list) |
| **CGWAR 6** (1061, 77 MB) | Hard with **Asvr** (3). Shared 55, 32 identical | Namespace the 2 unit folders (shared with Asvr). Nothing else | **S** | none. 3 root patch ops skipped now (`ai.ini [Vars.All] -AIV_SquanderGoldAmount`...), `HORSE_IDLE`, the AI squad monitor left out → ruleset **M** |
| **Community Mod 12** (2175, 206 MB) | Nothing hard. 5 shared paths, 4 identical; 1 root file at a game path (`currentlang/conquestdefault.bmp`, a picture) | The conquest picture is a class 3 skin item: keep or drop. Interface `menuini` patches overlap by value with 6 packages (4-81 values): drop, themes replaced them | **S** | **PR #68** open draft (434 files, 508 GLOBAL rows, "nothing of the layer has been tried in game"). Merge after in-game test |
| **Greek Civilization Mod 4.2** (4409, 945 MB) | **Tail** (93 MB). Hard with **Asvr** (20), **Med alpha** (15, 12 differ). 931 shared, 776 identical. 4 root files at game paths in Spanish (`game.loc.xml`, `translation.loc.xml`, `credits.txt`, `adventuredefault.bmp`), 197 in English (voices for `currentlang/voices/*`) | Tail as Caesar. Namespace 3 classes (`ctent`, `hhoplite`, `houtpost`) with their entities, voice entity and 4 scripts against Med alpha (or the other way). The root `game.loc.xml`/`translation.loc.xml` must be `loc/<lang>.loc.xml` (merge by key) or in the ruleset | **L** (tail + two partners + texts) | none. 3 engine rules (per #53) → ruleset |
| **Greek 1.8** (2589 files, 2864 MB) | Hard with **Caesar** (11 identical), **Med alpha** (9, 2 differ). 675 shared, 640 identical. 9 root patch ops skipped (`unit_specials.ini`, `skills.ini`); 2 root bmp | **G1** for Caesar. Rename `fisherman` class and `start_storing_food_verify.vs` (the other 7 are identical). Patch ops → ruleset | **S** | none. `unit_specials.ini`, `skills.ini` → ruleset **M** |
| **Greek 2.3 / 2.5.3 / 2.6.1** (~2600-2900, ~300 MB) | **Nothing hard.** 600-670 shared paths among themselves and with 4.2/1.8/Caesar, **100 % identical among the three**; "wins 30/2/0 loses 599/672/684" is the soft noise | **G1** removes the noise at no port work. Without G1: a library package for the identical art (decision Q4). Menu skin art → delete (dead, themes) | **S** (nothing) | none. `raw/greek-mod-2-x-global.md` lists the globals (generated by `tools/greek-2x.js`) → one ruleset each; they are versions of one line, so the ruleset id can be `v2-3`, `v2-5-3`, `v2-6-1` in one package only if decision Q3 says so |
| **Imperivm Legacy 2.4.1** (2548, 120 MB) | **Tail** (51 MB). Hard with **Med 3.6** (7 identical) and **Caesar** (1 different). 14 root files at game paths: **12 byte-identical to the game** (`units/ghero1/*.rle.mmp`) + 2 pictures | **Drop** the 12 identical copies. Tail as Caesar. **G1** for the `.pass`. Rename the script | **M** (tail) | none. 47 `CONST.INI` lines, `AI.INI`, outposts' loops → ruleset **M-L** |
| **MCI 9.0** (1350, 115 MB) | Hard with **Asvr** (52: 51 identical `rm.xml`, 1 different `beh_punto.vs`). No tail | Same random-map templates as Asvr: G1, or move to the rulesets. Rename `beh_punto.vs` | **S** | **PR #67** open draft (`rulesets/mci/`, from `audit-completeness.js`). Nothing tried in game |
| **Mediterranevm 3.6** (1942, 94 MB) | **Tail** (29 MB). Hard with **Legacy** (7 identical `.pass`). 1 root bmp | Tail. G1 | **M** (tail) | none. 12 `CONST` values, 2 items, `ITEMSCRIPTS`, terrains, `PLACEOBJECTS.XML` (HOutpost, CTent in every random map) → ruleset **M** |
| **Mediterranevm alpha** (719, 65 MB) | **Tail** (17 MB). Hard with **Greek 4.2** (15, 12 differ), **1.8** (9, 2 differ). **478 root files at game paths, ignored today** (357 voices, 84 base/neutral classes and commands, 12 scripts, 2 UI) | Everything in the 478 **moves into `rulesets/mediterranevm-alpha/`** (the 23 identical-to-game are dropped). The 3+1 class ids shared with 4.2/1.8 get a prefix (its names are the generic ones; or 4.2's, decision) | **L** (ruleset with art/voices means restart on switch (`sdk/rulesets.md`), tail, 2 partners) | none. 25 items, `DiseaseCost` patch op skipped, `HOutpost`/`CTent`... |

Totals **[measured]**: if G1 and G3 existed and the 12 + 23 identical-to-game root files were dropped, 6 pairs would still have a hard problem (asvr–g4.2, asvr–cgwr, asvr–mci, g4.2–malp, g1.8–malp, caes–lega), all from the 28 different files; with the renames of the 4.2/Asvr/Med alpha classes and scripts they go to zero.

### The status of the rule layers (draft state)

| Pack | State | Where |
|---|---|---|
| MCI | draft, `rulesets/mci/`, no in-game test | PR #67 (also adds `tools/audit-completeness.js`) |
| Community Mod | draft, `rulesets/community-mod/`, 434 files, no in-game test | PR #68; inventory in the comment "Investigation: Community Mod v12" on #53 |
| Secuter Fun Mod (not one of the 13) | the only built rules pack, `secuter-fun-mod-rules` (class patches on 21 neutral classes), pre-ruleset design | `ported/secuter-fun-mod-rules` |
| the other 11 | none; global changes listed in `extras/<id>/NOTES.md` under *Left out because it is global* (Asvr, Caesar, Greek 2.3/2.5.3/2.6.1, Med 3.6) or in the notes of the port (CGWAR, Legacy, 1.8) | issue #53 table: "not assessed" |
| Engine examples | `sdk/examples/ruleset-example`, `ruleset-const-example`, `ruleset-rooms-example`, `ruleset-assets-example`, `ruleset-clash-example` | engine repo |

---

## 5. The forks, under the target "all together"

The Greek packages (1.8, 2.3, 2.5.3, 2.6.1, 4.2), Asvr, CGWAR and Caesar are variants of related lines. What is inherent and what is not **[measured]**:

- **Inherent**: they ship the same art, sounds and interface icons because they descend from the same files. That is 1193 identical shared paths. The bytes agree; nothing about the *rules* conflicts there. The design question is only how the engine/the ports serve identical bytes once.
- **Not inherent**: 28 different gameplay files and 71 same-name sprites. They arise because two mods used the same class id or entity folder for different content (Numidian tent, hoplite, outpost, the AI scripts of Asvr and 4.2). They are fixed by naming (AGENTS.md "Names and paths", the tool `tagCollisions`).

**Design, in order of preference** (none uses exclusion):

1. **Civilizations and their art stay in each package's root**, each under its own ids, folders and prefixes (already the model; 6 class ids and ~30 files remain to rename).
2. **Every change to the base game goes into a ruleset of that package** (`rulesets/<id>/`), including the 478 Med alpha files and the root patch operations. The host's *Ruleset* choice makes the layers alternatives; `sdk/rulesets.md` says the card shows "X is an alternative to Y", never a clash.
3. **Identical shared bytes**: either **G1** in the engine (preferred: no port work, no new install dependency) or, if G1 is refused, a **library package** that holds the identical Greek-line art and is `requires`'d by the five Greek packages (decision Q4). Not needed for the identical *base game* copies: those are dropped.
4. **A line with several versions** (2.3 → 2.5.3 → 2.6.1): the engine treats them as three packages (`ModsSameMod` is by id or GameBanana id, they differ). They can be enabled together today and share 100 % identical art. Whether the three *rules layers* should instead be 3 rulesets of one package is Q3: the user picks a ruleset per match either way; one package halves the shared bytes.
5. **Graphics tails**: engine feature G2, or standalone `.rle` sprites in the ports (the Greek 2.x line and Asvr already did that).

---

## 6. What the engine cannot do yet (findings, not reasons to stop)

| # | Missing | Evidence | What it blocks | Proposed engine change |
|---|---|---|---|---|
| **G1** | **Identical bytes are a clash.** The clash is by path; `ClashMod` carries no hash | `modclash.h:11-18`, `modclash.cpp:163,190` | 90 of the 118 hard files; the "wins 30 loses 599" noise (1193 identical shared paths) | A content hash per path in the scan (the room already hashes gameplay files: `ProfileGameplayHash`); `ClashAnalyze` skips a path whose owners all share one hash (no pair, no winner, no problem). Cosmetic: keep the choice UI only for differing bytes |
| **G2** | **Only one `rle.mmp.tail`** | `mods_order.cpp:324`; `rletail.cpp:73` `RleTailFileOffset(baseSize, ...)`; `mods_rle.cpp:125` `HookGetData` answers one `g_activeTail`; `mods_hotswap.cpp:250`; `sdk/rulesets.md` limits | 5 packages, 247 MB; each gets 4 problems | Several tails need a distinct address window per package so the `pamm` offsets in each package's descriptors do not overlap. `[guess]` two ways: (a) `shrink-mod.js` builds each tail for a **slot base** (`baseSize + slot * 2^k`) and the DLL maps a table `slot -> view` in `HookGetData` (the hook is already a lookup by offset); (b) relocate the offsets when the descriptor is read. The SDK says "our reading, not confirmed" for why only one; ask the engine owner first |
| **G3** | **The clash ignores that menu-skin paths are dead** | `rootrules.cpp:39` `RootIsMenuSkin` exists but `ClashAnalyze` does not use it; `skins-after-ui-redesign.md` §0 (themes replaced the skins) | 31 shared skin paths (22 differing), 21 pairs of interface-INI value notices (`RectWH` etc.), 8 `menuini` patch files per pack | Exclude paths where `RootIsMenuSkin(RootGamePath(p))` from the clash and the value notices; later also `ui/menu/**` that no engine dialog opens |
| **G4** | **The root-ignore rule is language dependent and silent** | `mods_manifest.cpp:421-424` (`currentlang/` only for the current language); `mods_order.cpp:338-339` is a note | 4.2: 4 vs 197 ignored files with the language; Med alpha: 478 dead files with only a note | Show it as a **problem** ("N rule files are ignored because this package has no ruleset") and compute it for every installed language, so the manifest-time list does not move |
| **G5** | **A hard problem is only reported between the winner and each loser** | `modclash.cpp:190` | A three-way share shows 2 of 3 pairs. Not blocking | Report every pair, or say "N packages" once. Minor |
| **G6** | **A `.pak` in the root is not filtered by the global rule** | `sdk/rulesets.md` *Limitation*; `mods_manifest.cpp:436-441` | Med alpha's `Local/english.pak` (47 entries in the English run) applies under every ruleset | Filter by entries, or the validator already warns: ports ship loose files only |
| **G7** | **Rulesets that carry art/sounds/civs/specials restart** | `sdk/rulesets.md` *What still restarts* | Med alpha, Caesar and 4.2 layers (voices, `.pass`, `rle.mmp.tail` in root, `specials`, `events`, `options`, `.pak` in patches) switch with a restart | Fine for the target (maintainer: restart is acceptable); document per ruleset which ones restart |
| **G8** | **No `requires`-free way to share a library** (only if G1 is refused) | `sdk/README.md` `requires` is "Needs X" (a problem if absent) | Option 3 of section 5 | Not needed if G1 |
| **G9** | **Volume aliases are not normalised in the clash key** | `modrules.cpp:15` vs `rootrules.cpp:48` | **0 hidden overlaps in these 13** (checked) but a latent hole: `gameres/x.bmp` in one pack and `ui/x.bmp` in another are not seen as shared | Use `RootGamePath` in `ClashMod` paths |

None of G3-G9 is large. G1 is a hash per scanned file; the room hash (`ProfileGameplayHash`) already reads the gameplay files; G2 is the real engineering item.

---

## 7. The acceptance test

"Cross-compatible" = a script, no game, says **PASS** for the installed (or `ported/`) packages. Proposed tool `tools/check-compat.js`, **specified here, not written**.

### 7.1 Inputs

- A list of package folders (default: the profile `Themes`, or `ported/<id>` for each id), and the game folder or its `Packs/` and `local/`, `Units/`, `Currentlang/` (read-only) for the game's own name set and bytes.
- `--lang <english|spanish|italian>`: default all three; PASS requires all three.
- Option `--order id1,id2,...` to emulate a profile; default `id` order.

### 7.2 What it computes (the engine's own rules, 2.1-2.3, plus the identical-bytes rule of G1)

1. Paths per package exactly as 2.1, with the root files at game paths removed (global), and, per package, whether the package ships a **ruleset** that holds them (`mod.json rulesets`, folder inside `rulesets/`).
2. Hash of every shared path (size first).
3. Hard pairs as 2.2 but **skipping paths where all owners are byte-identical** (G1) and **skipping menu skin paths** (G3).
4. Tails: number of packages with `rle.mmp.tail` in the root or in the default ruleset.
5. Patches: for each pair of packages, `(file, key)` set to different values in **non-interface** patch files; operations skipped by the root-patch rule (read from the original game's `data.pak`; the engine's `PatchSkippedOps` logic).
6. Class ids, entity folders, civilization letters/prefixes and indices across packages (the `shared-paths.js` check across all of them, not 2).

### 7.3 PASS conditions (thresholds)

| Check | PASS |
|---|---|
| Hard clashes (2.2) | **0** pairs. A path shared by two packages is accepted only if **all owners have identical bytes** and it is not at a game path (otherwise it is a root file that should be dropped) |
| Differing shared paths of any kind | **0 outside menu skin**. Different bytes at the same path is a namespace error even for cosmetic art |
| Root files at game paths (`globalLoose`) | **0 in the root**: each is in a ruleset (`rulesets/<id>/`) or dropped (identical to the game). Counted per language |
| Root patch operations that change the game's values | **0 in the root**, all in a ruleset |
| Tails | at most 1 in the roots, or G2 mounted: then each tail slot declared and non-overlapping |
| Class ids, entity folders, civ prefixes, civ indices | no duplicates among packages |
| `incompatibleWith` / `requires` | **no `incompatibleWith`** anywhere; `requires` only on library packages that are in the profile |
| Rulesets | each package's ruleset ids unique; each ruleset's own gameplay files may overlap another's **only** (they are alternatives; the engine already says so, `RulesetCompare`, `modclash.cpp:109`) |
| Values | **0** "same key, different value" outside rulesets and interface patches; interface patches are not allowed in the packages at all (themes) |

### 7.3.1 Output

One line per check with the count, then for every failure the path, the owning packages and the hashes (first 10), exit code 1 on any FAIL. A `--json` flag for CI. A `--table` flag prints the pair matrix of 3.3.

### 7.4 What the Content screen must show with the 13 on

- **With problems: 0.** No card has "Changes the same gameplay files...", none has "Only one content pack can add graphics...", none has "Not compatible".
- **With conflicts**: may still list packs that share *identical* art if G1 is not merged; with G1 it is 0 or only the rulesets "is an alternative to" lines (`AddRulesetLines`, `mods_order.cpp:288`).
- Each card with a ruleset lists it ("Rulesets: X (in use)") and **no "files of its root replace the game's and are ignored"** line (that line means a root that should have been a ruleset).
- No "root patches ... are skipped" line.
- In the log: `profile "Themes" mounted (13 mods)` and zero `W content: file ... it is not clear which of these served it` (today 4 appear: `voicehipatista.xml`, `stop_storing_food_verify.vs`, `stop_chorseman_verify.vs`, `music/_menu.ogg`: identical or hard-clash files).

---

## 8. Order of work, last resorts, decisions

### 8.1 Recommended order

Stage 0 is engine and decisions; stages 1-3 are ports and can run in parallel by package.

0. **Engine: G1 (hash de-dup) and G3 (menu skin out of the clash).** Together they take the hard-clash files from 118 to 28 and remove the soft noise, with **no port change**. G4 (root-ignore as a problem, every language) next: it is the one that tells a port author "your rule layer is dead". G2 (several tails) is the only large one; start it now, it has the longest lead time.
1. **Cheap ports (S)**, in any order: CGWAR, Community (finish #68 after an in-game test), Greek 1.8, MCI (finish #67), Greek 2.3/2.5.3/2.6.1 (no change, check only), drop the 12 + 23 identical-to-game root files of Legacy and Med alpha.
2. **Namespace the 28 different files** (Asvr scripts/classes/units, 4.2 vs Med alpha classes/entities, 1.8 vs Med alpha fisherman, Caesar–Legacy `druid_hide_verify.vs`). Mechanical but needs the refs tools; do all pairs of one family in one commit each.
3. **Tails**: either G2 or rebuild the five sprites as standalone `.rle` in the ports.
4. **Rule layers**, one per package, in the order of expected return: **Med alpha** (the 478 root files are lost today), **CGWAR** (3 skipped ops), **Greek 1.8** (9), **Asvr**, **Legacy**, **Med 3.6**, **Caesar**, **Greek 4.2**, **Greek 2.x**. MCI and Community are in review. Each ends with `tools/check-compat.js` passing and an in-game test with the layer chosen and not chosen.
5. **The acceptance tool** (`tools/check-compat.js`, section 7) written before stage 2, so every PR can show it.

### 8.2 Last resorts (exclusion), per file

None is needed for the 13 as measured. If a file cannot be renamed or de-duplicated (a script that two mods call by name and that the engine reads by name), the order is: (1) rename in the later package; (2) a **patch** of the shared script instead of a copy; (3) move to the ruleset of that package; only then (4) `loadAfter` between the two packages (the engine then serves the later one; this hides the problem), and as the very last (5) `incompatibleWith`, written down with the file and the reason in the NOTES of both packages and in this document. Currently listed: **nothing**.

### 8.3 Questions for the maintainer, with a default

1. **G1 first or tool first?** Do you accept the engine hash de-dup (G1) so identical copies stop being clashes, instead of editing 90 identical files out of 6 ports? *Default: yes, G1 in the engine (a hash is already computed for rooms), plus dropping the 35 identical-to-game copies in the ports.*
2. **Tails: G2 or standalone `.rle`?** *Default: ask the engine owner about G2 now; in the meantime the 5 ports stay as they are.* A standalone-`.rle` rebuild is a port-side fallback, with a size cost not measured here.
3. **Greek 2.3 / 2.5.3 / 2.6.1: three packages or one package with three rulesets?** *Default: three packages as today (the engine treats them fine, they are 100 % identical in the art).*
4. **If G1 is refused: a library package for the identical Greek-line art?** *Default: no.*
5. **Who keeps the name in a clash between two forks** (4.2 vs Med alpha: `ctent`, `hhoplite`, `houtpost`; Asvr vs 4.2: `melee3`, `pt3`, the 8 scripts)? *Default: the later-ported or smaller package renames (Med alpha, Asvr), because AGENTS.md says "the one being ported is renamed".*
6. **Med alpha's 478 dead root files**: build `rulesets/mediterranevm-alpha/` now (L) or leave the alpha's rule changes out for the shared profile? *Default: build it, with voices and art in the ruleset (restart on switch).*
7. **Menu-skin paths in the ports** (the 22 differing and the `menuini` patches): delete from the ports (themes made them dead) or keep until the engine ignores them (G3)? *Default: keep, G3 first.*
8. **`check-compat.js` as a hard CI gate** on PRs that touch `ported/` or `extras/`? *Default: yes, once the 13 pass.*
9. **Language of the acceptance run**: all three (default) or only English? Because root files at game paths depend on the language (G4).

---

## 9. What was measured, read and guessed

**Measured** (script over the installed packages in `~/.local/share/Steam/.../mods/` and the game's real paks; shown by section 3 and replicated against the maintainer's screen): all counts of shared paths, identical or different bytes, hard pairs, wins/loses, root files at game paths, tails, class-id sharing, per-language differences, patch targets. The patch-value counts are approximate (own parser); I used the engine log's counts where it prints them.

**Read** (engine source at `origin/dev-villoh` @ `28af7dad`, SDK docs, the log, the issue #53 text, `extras/*/NOTES.md`): the decision rules in 2.1-2.6, which of the 9 problem cards come from which rule, the state of PRs #67/#68, what the hot switch supports, what the notes list as "left out because global". Every `file:line` was read in the files at that commit.

**Guessed / not checked**:
- The installed build is not a commit I could find; the log strings match `28af7dad`, but a local change in the build could differ.
- Whether a shadowed identical file is "harmless" is true for bytes; it is **not tested in game** that any 28 differing files break a civilization when the other package wins.
- G2 (several tails) is my reading of `HookGetData` and the SDK text; the SDK itself says why "only one" is "our reading, not confirmed". The standalone-`.rle` fallback's size cost is not measured.
- The effort labels (S/M/L) are estimates from file counts and the notes, not from work done.
- I did not run the game, did not open the 13 together, did not check `Piel de Toro`, `clash-a..d` or the example pack (they are not in the profile).
- The partial `Spanish`/`Italian` runs differ from English by 0-3 shared paths per package, as expected from the language rule; the results above are the English run, which is the one that matches the maintainer's screen.
- No port, extras or tool file was changed.
