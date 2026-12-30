# AsvrMod VII Ancient Generals a0.8.1 (Asvr)

Row 6, issue #29. `asvrmod_7a_081.rar` (GameBanana 729311, THIONG's upload, 280 MB, `originals/gamebanana/729311/`): 1.40 files over the game folder (`DATA`, `UNITS`, `BUILDINGS`, `UI`, `SOUNDS`, `OUTLINES`, `MINIMAP`, `RANDOMMAP`, `CURRENTLANG`, a 414 MB `rle.mmp`, and three `.exe`). Permission: OK via Shaul R. No license in the download (the folder has a `NOTAS.txt` that is the author's changelog, not a license). `authors`: Asvr and `Villoh (port)`.

**This port is the mod's balance as eight civilizations of its own, next to the game's** (AGENTS.md, *Civilizations are independent*; decided in #15: copies + room set). The game's eight are not touched, and nothing here is an exclusive ruleset. The reserved token is `a`: every id starts with it.

| `id` | Prefix (derived) | Base | Lobby name | Classes |
|---|---|---|---|---|
| `agaul` | `Aga` | Gaul | Gaul (Asvr) | 92 |
| `arome` | `Aro` | RepublicanRome | Rep. Rome (Asvr) | 85 |
| `aimperial` | `Aim` | ImperialRome | Imp. Rome (Asvr) | 63 |
| `acarthage` | `Aca` | Carthage | Carthage (Asvr) | 80 |
| `abritain` | `Abr` | Britain | Britain (Asvr) | 79 |
| `aiberia` | `Aib` | Iberia | Iberia (Asvr) | 78 |
| `aegypt` | `Aeg` | Egypt | Egypt (Asvr) | 76 |
| `agermany` | `Age` | Germany | Germany (Asvr) | 79 |

No `index` (the engine assigns it, #37), every civilization `ai: true`, `random` at its default, no `replacesBase`, `variant` or `ownAi`. The set is named after `mod.json` `name`: **AsvrMod VII a0.8.1** (18 characters, #38); the longest lobby name, `Rep. Rome (Asvr)`, is 16.

## Re-port from the original on the dev-villoh chain (2026-12-21)

AsvrMod VII a0.8.1 has no newer original (`originals/gamebanana/729311/asvrmod_7a_081.rar`, 1.40 files over the game), so this is a rebuild with the audit of #67/#90, a ruleset layer, a behaviour check and a rename against the ports built before it. Labels: PROVEN = a tool printed it here; GUESS = not shown; GAME-ONLY = needs the game. `tools/port-140.js` compares every file with HD and with 1.40 (`originals/game-140`).

**Names against the other ports (check-compat, PROVEN).** The build renames what another port has with other bytes (`tools/lib/ported-patch.js`, `tagCollisions`, tag `asv`) against the ports that are in `ported/`: CGWAR (`NSecuaz`/`NVael`: both mods draw them), the Greek 4.2 and MCI (`require-ports.js` stops if one is missing; the Greek ones are the main checkout's, linked into this worktree). Built this way, **`check-compat.js` finds no clash with Asvr in the 13-set**: before, `asvrmod-vii-civs <-> greek-civilization-mod` (31 files, 10 gameplay), `<-> mci` (5) and `<-> cgwar` (21) were HARD; now `asvrmod-vii-civs` is PASS with 0 overlaps. The three HARD pairs left in the set (`caesar <-> imperivm-legacy`, `greek-civilization-mod <-> mediterranevm-alpha`, `greek-mod-1-8 <-> mediterranevm-alpha`) are not Asvr's. Asvr must be built **after** CGWAR, the Greek 4.2 and MCI, and rebuilt if one of them changes.

**Audit** (`node tools/audit-completeness.js asvrmod-vii-civs --strict`, exit 0; decisions in `extras/asvrmod-vii-civs/audit.json`; list `INVENTORY.csv.gz`/`INVENTORY.md.gz`): files CLONED 1,587, SHIPPED-AS-IS 164, IDENTICAL-TO-HD 295, GLOBAL 116 (all carried in the layer), DROPPED-ON-PURPOSE 61, **UNCLASSIFIED 0** (before the rules: 15, all of them written down in these notes already: the other author's modes and bonuses, `Punto`, `NOTAS.txt`, the menu pictures not shipped, the commands of the mod's own neutral classes, a cursor and a thumbnail cache). Nothing of the original is missing without a reason.

**The ruleset layer `rulesets/asvrmod-vii/` (new)**: what the notes below list as *Left out because it is global* is now built from the audit's GLOBAL rows (`lib/mci-layer.js`): 103 whole files, 90 INI keys, 62 XML operations, 3.1 MB: the game's neutral classes the mod edited, 26 walking sounds, interface lists, `CONST.INI` and the tables as patches, the AI and sub-AI scripts it rewrote. The 9 menu INIs and `CONQUESTDEFAULT.BMP` that the notes already say are not shipped are DROPPED rows (the audit had put them in the layer as GLOBAL: menu skin belongs to a skin, not a ruleset). Four hero classes (`Caesar`, `Keltill`, `Larax`, `NHero1`) differ from the game's only by the missing `edittree_pos` line (the editor's tree): they are in the layer as the mod has them. Declared in `mod.json` `rulesets`. **Not tried in game.**

**Behaviour** (`node tools/class-equivalence.js ported/asvrmod-vii-civs .scratch/asvr-merged`): **329 of 329** classes the mod re-defined have every `<properties>` value equal in their clone (PROVEN for `<properties>`).

**Checks (2026-12-21)**: `validate-mod.js --game` 0 errors, 33 warnings; `shared-paths.js`: 0 class ids in common with the game and any port (only skin pictures share paths); built twice, same md5 (2,183 files). **GAME-ONLY**: script compilation (`imperivm-mod.log`), the layer. Engine-side limits met: 0 new (`CURRENTLANG/MENUBACKGROUND.bmp` and `UI/MENU/*` stay in the root: skin, engine #55).

**Layer references (`tools/layer-refs.js`, 2026-12-21): 0 dangling names** after the tag-following of `lib/mci-layer.js` (the first run listed `DruidHouse`, HD's own dangling name, and `Cazaperro`, which is an `<nsrc>` (an exclusion) of a class the mod does not ship; exclusions are not reported now: PROVEN by reading the patch).


## Rebuild

```bash
G="$HOME/.local/share/Steam/steamapps/common/Imperivm - Great Battles of Rome HD" node tools/asvrmod-vii.js [id ...]     # no id: all eight
```

It unpacks the rar into `.scratch/asvr-src` (inside the worktree, git-ignored; nothing is written under `originals/`), drops the three `.exe` and `NOTAS.txt`, runs `tools/port-140.js` on it into `.scratch/asvr-pristine` (HD + 1.40 + mod, three-way: `raw/port-140/asvrmod-vii-civs.md` lists the 28 conflicts, in which the mod's side was used), copies that into `ported/asvrmod-vii-civs` and does the rest (below). The same build twice gives the same files (2060 files, checked with md5). `extras/asvrmod-vii-civs/mod.json` is copied over at the end; there are no other hand fixes: the fixes the build applies are in the tool, each with its reason. `raw/asvrmod-vii-civs-left-out.txt` and `raw/asvrmod-vii-civs-own-scripts.txt` list what the build left out and which scripts it copied. Libraries: `tools/lib/asvr-ai.js` (the AI), `tools/lib/asvr-inline.js` (behaviors the clones inherit), and `tools/lib/own-scripts.js` / `clone-civs.js` with the small changes listed in `PR-NOTES.md`.

## What `AsvrMod.exe` changed (nobody had looked)

Nothing that can be ported, and nothing of its own logic. Compared byte by byte (sections and resources) with the HD `gbr.exe`, with the Greek Mod 1.8's `gbr.exe` (`originals/greek-mod-1.8-full/`) and the three:

- `AsvrMod.exe` has exactly the size of `gbr.exe` (4,456,448 bytes). Its `.text` is the 1.40 one: the only four differences with HD are the same seven bytes in four places (the default window `push 0x1e0 / push 0x280`, 480x640, where HD has `0x300 / 0x500`), which the Greek 1.8's `.exe` also has. So it is the stock 1.40 `gbr.exe`, not a patched build.
- `.rdata`/`.data`: 1.40's strings (the GameSpy host names and `gamespy` product strings HD changed to `imperivm`); the 1.8's `.exe` differs from it in the Greece strings, not this one.
- The PE header: the *large address aware* flag is set (`Characteristics` `0x012f`, HD's `0x010f`), which is what `4gb_patch.exe` does (the notes tell to patch `AsvrMod.exe` and `gbr.exe` with it).
- `.rsrc`: another icon (`ICON 1`, 296 -> 16,936 bytes, and its group) and five other cursors (22 resources instead of 30). Nothing else.
- `Arch.EXE` (164 KB, a 2003 tool) packs and unpacks the `.pak` files ("Haemimont Pack File"): the notes say to name a pack `zdata.pak` so it loads after `data.pak`. `4gb_patch.exe` (44 KB) sets the flag above.

So the three executables only let the 1.40 game start from the mod's folder with the mod's loose files, 4 GB of address space and its own icon. A mod cannot ship executables and the port has nothing of them to carry: the engine of Resurrected loads the mod's files itself and does not need the 4 GB patch (it is the HD `gbr.exe`, whose flag is set by the DLL's launcher). The notes' "removed music / arcane market" are covered below.

## What is a civilization's, what is not

- **A civilization's** (the eight): the mod's version of every game class of the civilization (stats, commands, costs, specials, **the 5 skills of the hero variants**), cloned from HD by `clone-civilization.js --all-orders` (`tools/lib/clone-civs.js`). The mod's own classes of a civilization come with it: `?Hero1c..4f` (the hero variants), `?Lider`, `?Lider1-4` (the *leaders* the arenas hire: "Reclutar xLider"), `?Sentry2`, `Boadicea`, `BHorseman`, `Anibal`, `CMERCENARIO`, `NSECUAZ` (Carthage), `GAncientDruid`, `NVAEL`, `Hipatista`, `PINMORTAL`, `GTracio`, `EHOPLITA`, `TaxCollector`. The ones the mod gave a race other than the civilization that trains them (its Macedonian hoplite `EHOPLITA` has race Carthage and is trained in the Republican barracks; `Hipatista` is Carthage's and Imperial Rome's; `PINMORTAL` Carthage's and Egypt's; `GTracio` Iberia's; `TaxCollector` ImperialRome's, trained in both Romes' arenas) are renamed for the civilization that trains them: `clone-civs.js` takes `asBase` for that now (one line, see `PR-NOTES.md`).
- **What the mod changed in the base classes** (`Unit`, `Military`, `Melee`, `Ranged`, `ShortRanged`, `Hero`, `HeroMounted`, `Horse`, `Catapult`, `Sentry`, `Outpost`, `BaseBarracks`, `BaseArena`, `BaseTavern`, `BaseTownhall`, `BaseVillage`, `BaseShipyard`, `BaseTownBuilding`, `BaseAnimal`): written **inside each clone** (81-165 elements each, by civilization), never in HD's class.
- **Scripts the mod edited** (`tools/lib/own-scripts.js`, tag `asv`): 67 copies `<name>_asv.vs` (and `_asv_<id>` where the class ids the script writes as text differ per civilization: `barrack_train`, `unit_on_kill`, `arena_hirehero`, `teuton_convert`...), which only the clones' classes and commands point to; the game's scripts are the game's. The methods the clones inherit from the game's classes whose script the mod edited (`unit_attack`, `unit_engage`...) are written inside each clone (3,972 `<method>` in 464 classes).
- **Behaviors the clones inherit and the mod edited** (`arena_behavior.vs` of every barracks and arena, which is where the *Lider* is hired with the civilization's own `?Lider`; `outpost_behavior.vs`, the garrison of the outposts; `village_behavior_givefood.vs`): a copy cannot replace an inherited behavior (the game lets a class list 8 and counts the same path once), so each goes as one block per civilization **inside a patch of the game's script** (`patches/DATA/SUBAI/`, `tools/lib/asvr-inline.js`), at the first line of code, `if (Mod_TrueRace(This) == Agaul) { <the mod's body with the clone's class ids> return; }`. The game's civilizations never enter a block. **A compilation error in one of these three patches stops the script for every civilization**: read `imperivm-mod.log` for `compilation error` first.
- **The tests of the civilization in the mod's scripts**: the mod wrote `.race == Gaul` (98 scripts do something like it); the race of a clone's object is the clone's, so each test also accepts the clone: `(X.race == Gaul || Mod_TrueRace(X) == Agaul)`, and `IsHeirOf("CLider2")` / `Count(player, "GArcher")` also accept the clones' classes. `GetPlayerRace` is left alone (it returns the base for a clone).
- **Items** (`patches/DATA/ITEMS.XML`): the **141 items the mod adds** (new ids; `Anillo de la fuerza`, `Roca supurante`, the *Elegidos*, the ranks `Guerrero..Leyenda`, the Lider items...) with their item scripts (117 files in `DATA/ITEMSCRIPTS`), icons and sounds. The 20 game items it edits are left out (list below).
- **The mod's own neutral classes** (nobody's): `Lider` (the base of every `?Lider`: it carries `especialidad.vs`), `GreatTavern`, `IronMine` (renamed `IronMine_asv`: the MCI has the same id), `MercadoArcano` (the arcane market: the mod itself removed it from standard games; here it is only in the editor, with its 5 scripts), `Momia`, `AnubisGhost`, `Bubo`, `Fenrir`, `LionNemea`, `OsoGuardian`, `Perro`, `Vision`, `BearSummoned`/`Melee3`/`Pt3`/`Ruins2` (renamed `_asv`), `AxeRanged`, `Manto`, `Melee2`, `Ranged1`, `Pt1`, `Pt2`, `LionSummoned`. The summons that the item scripts place by name (`Momia`, `AnubisGhost`...) stay as they are so the scripts find them whoever owns the item. The iron mine is placed by the random maps through a patch of `PLACEOBJECTS.XML` (3 lines).
- **Commands**: each civilization's file (`DATA/COMMANDS/A<CIV>.XML`, 57-73 commands), the shared orders (barracks, temple, tavern, arena...) patched to name the clones, `ASVRMODVII.XML` for the neutral classes (10 commands) and the base classes (13).
- **Other additions as patches**: `CONST.INI` (17 keys of its own, the Stonehenge and outpost constants), `FORMATIONS.XML` (4 formations), `BONUS.XML` (7 bonuses of the clones' spearmen against horses).
- **Sounds, art, voices**: 15 sounds and 732 interface pictures (the icons of the commands, researches, items and help), the sprites of the new units (`UNITS/<id>_asv/*.rle`, 110 new sprites; the 86 the mod ships that are HD's own are not carried), `VoiceHipatista`. All additive; names the other ports have with other bytes are renamed `_asv` (`tagCollisions`: 5 classes, 7 art folders, ~170 files, 15 orders).
- **Random maps**: the 12 new templates (`Hispania`, `Galia`, `Britania`...) and their bitmaps are additive and stay; the changes to the game's own (`COASTAL.RM.XML`, the counts in `PLACEOBJECTS.XML`) do not.

## The AI

The AI is the main risk of this port (31 files in `AI/`, and the economy loops); read engine issue #15 (a `Sleep` inside a script run by `AIRun` crashes the game) before touching it. What the mod's AI changes, against HD: the AI **uses items** (`SquadMonitor`: the potions, `Odre del agua inagotable`...; `TS_AttackAtWill`: `Bubo`, `Amuleto de Nemea`...), buys and researches the mod's new things (`ESH_ResearchTraining` and `ES_Stronghold`: the Arena units `Hipatista`, `PINMORTAL`, `NVAEL`, `GTracio`, the leaders, `Generales`, `Banquete de Belenos`...), gives the Market a free income, picks the tactic of each civilization (`GetTacticScript`), and the Teuton tent / army-need timings. The game's AI sees a clone as its base (`"ai": true`), so these scripts name the game's classes and the engine translates them; the mod's new classes are named by the id the clone step gave them (`MHipatista` for Imperial Rome's `Hipatista`).

Done as `tools/lib/asvr-ai.js` does, with the rules of #15:

1. **The economy loops** `ES_Stronghold`, `ES_Village`: copies `ASV_ES_Stronghold` / `ASV_ES_Village` in `[EconomyScripts]` (patch of `AI.INI`), returned by a patch of `GetEconomyScript.vs` only for the eight civilizations (`Mod_TrueRace(set.GetCentralBuilding)`). They are **never started with `AIRun`**. The mod's `ES_Village` says `Settlement set, Obj This` in its first line and uses neither the second parameter nor that signature: the copy has the game's (`void, Settlement set`).
2. **The helpers** the loops start with `set.AIRun` (`ESH_ArenaUnits`, `ESH_BuildArmy`, `ESH_BuildGermanArmy`, `ESH_CombatMagic`, `ESH_Market`, `ESH_NeedTech`, `ESH_ResearchTraining`): copies `ASV_ESH_*`, declared in `AI.INI`, started by the copies of the loops (the build writes the names of the copies into each other, so `ASV_ES_Stronghold` runs `set.AIRun("ASV_ESH_NeedTech.vs")`). None of them calls `Sleep` (checked: they do their work and return, as the game's do), the game's own helpers are not patched, and a game AI never reaches them.
3. **The tactics**: `ASV_TS_GaulTactic2`, `TS_IberianTactic2`, `TS_GermanyTactic2`, `TS_EgyptTactic`, `TS_BritishTactic`, `TS_CarthageTactic2`, `TS_RRomeTactic`, `TS_MRomeTactic2` in `[TacticScripts]`, picked by a patch of `GetTacticScript.vs` for each civilization in the first 5 seconds (the mod's own value; HD's is 2), and `ASV_TS_AttackAtWill` (the tactics `AIRun` it, with its `Sleep`, as HD's own do).
4. **`SquadMonitor`** (the items): `ASV_SquadMonitor`, started by a patch of `Main.vs` for the AI players of the eight civilizations together with the game's other five monitors (`Mod_PlayerCiv(AIGetPlayer)`); it sleeps, and HD starts it the same way.
5. **What the engine calls by name** and returns a value: `CalcGAIKAPriority` (70 % instead of 100 %), `GetArmyNeed` (the timings), `TSH_ArenaRecruit`: the mod's body as a block inside the game's script that only runs for the eight civilizations (`Mod_PlayerCiv(idPlayer)`); a compilation error there stops that script for every AI.
6. **AI variables**: the mod adds one the game lacks (`AIV_MaxNSECUAZ`) and no copy reads it, so no key is added. **The mod's tuning of `AI.INI` is not ported** (26 values of keys the game has, *global*, below).
7. Not ported: `AIOSendSquad` (the engine calls it by name with no player), `GS_KillEnemies` and `GSH_SynchApproach` (log lines and one constant; the engine picks the strategy), the mod's `AI/DEFENSIVE/` profile (`Main`, `EvalRecruit`, `AI.INI`).

## Left out because it is global

What the mod changes that cannot be scoped to a clone (AGENTS.md, *World rules packs*): a rules pack (`asvrmod-vii-civs-rules`) can carry it later; it is not built in this task. Originals are the HD game's values; the mod's are what the original ships (its 1.40 values where the mod did not touch the key are not listed).

#### `DATA/CONST.INI`: 16 values

| Section | Key | Game (HD) | Mod |
|---|---|---|---|
| GamePlay | `EgoismSkillCost` | 1 | 0 |
| GamePlay | `RageCost` | 4 | 2 |
| GamePlay | `CripplingAttackCost` | 1 | 2 |
| GamePlay | `RegenerationCost` | 4 | 2 |
| GamePlay | `TriumphCost` | 3 | 0 |
| GamePlay | `LearningCost` | 1 | 0 |
| GamePlay | `DiseaseCost` | 3 | 4 |
| GamePlay | `ToughnessHealthIncrease` | 5 | 10 |
| GamePlay | `RegenerationHealth` | 40 | 50 |
| GamePlay | `DiseaseHealthDecrease` | 40 | 60 |
| GamePlay | `DiseaseMinHealthPercent` | 50 | 25 |
| GamePlay | `GhostMinHealthPercent` | 20 | 0 |
| GamePlay | `TTentInitialArmy` | 20 | 15 |
| GamePlay | `TTentCapturedArmy` | 3 | 5 |
| GamePlay | `TTentActiveArmy` | 12 | 10 |
| GamePlay | `TTentUnitSpawnRate` | 16000 | 20000 |

#### `DATA/AI/AI.INI`: 26 values

| Section | Key | Game (HD) | Mod |
|---|---|---|---|
| Vars.All | `AIV_MaxMilUnits` | -1 | 400 |
| Vars.All | `AIV_MilHeavyWant` | 10000 | 30000 |
| Vars.All | `AIV_Druids` | 10 | 20 |
| Vars.All | `AIV_Training` | 60 | 30 |
| Vars.All | `AIV_FeedWithWagons` | 0 | 1 |
| Vars.All | `AIV_UseRuins` | 0 | 1 |
| Vars.All | `AIV_TimeStrongholdDefences1` | 40 | 30 |
| Vars.All | `AIV_TimeStrongholdDefences2` | 60 | 40 |
| Vars.Easy | `AIV_Druids` | 0 | 20 |
| Vars.Easy | `AIV_MaxMilUnits` | 100 | 250 |
| Vars.Easy | `AIV_UseForts` | 0 | 1 |
| Vars.Easy | `AIV_MaxAttentionPoints` | 1 | 2 |
| Vars.Easy | `AIV_Tribute` | 0 | 1 |
| Vars.Easy | `AIV_MaxIMountaineers` | 0 | -1 |
| Vars.Normal | `AIV_Druids` | 10 | 30 |
| Vars.Normal | `AIV_DruidAttach` | 15 | 90 |
| Vars.Normal | `AIV_TradeGold` | 1 | 2 |
| Vars.Normal | `AIV_Training` | 60 | 20 |
| Vars.Normal | `AIV_Tribute` | 0 | 1 |
| Vars.Hard | `AIV_Druids` | 20 | 30 |
| Vars.Hard | `AIV_DruidAttach` | 25 | 90 |
| Vars.Hard | `AIV_TradeGold` | 2 | 3 |
| Vars.Hard | `AIV_TrainingRush` | 40 | 20 |
| Vars.Hard | `AIV_ArenaHire` | 40 | 45 |
| Vars.Hard | `AIV_ArenaRush` | 7 | 9 |
| Vars.Hard | `AIV_ArenaUpgradeHires` | -1 | 1 |

#### `DATA/UNIT_SPECIALS.INI`: keys of the game's own specials

| Special | Key | Game (HD) | Mod |
|---|---|---|---|
| Regeneration | `stamina_cost` | 4 | 1 |
| Rage | `stamina_cost` | 4 | 2 |
| Triumph | `stamina_cost` | 3 | 0 |
| Disease attack | `stamina_cost` | 3 | 4 |
| Sneak | `name` | Sneak | Revitalizar |
| Sneak | `stamina_cost` | 0 | 1 |
| Invisibility | `stamina_cost` | 2 | 1 |
| Learning | `stamina_cost` | 1 | 0 |
| Cripple | `stamina_cost` | 1 | 2 |

Not listed above and also global: the mod's `UNIT_SPECIALS.INI` changes the *text* of the Health, Sneak (it renames "Sneak" to "Revitalizar") and others; `SKILLS.INI`, `COUNTERUNITS.XML` and `ZBINS.XML` are not changed by the mod.

**Items.** 20 items of the game with other contents (`Spoils of War`, `Veteran Guild`, `Veteran Medal`, `Veteran Offence`, `Veteran Defence`, `Veteran Health`, `Noble Offence`, `Noble Defence`, `Bear teeth amulet`, `Belt of might`, `Rye spikes`, `Poison mushroom`, `Healing herbs`, `Snake skin`, `Belt of snakes`, `Eagle feather`, `King's belt`, `Golden Ankh`, `Fur gloves of health`, `Concentration stone`): 13 of them keep the id and become another item (`Eagle feather` is *Anillo de la vitalidad*, `Healing herbs` *Pocion curativa*...); `ITEMS.XML` goes from 42 game items to 162 and the mod **drops 21 of the game's** (`Gold`, `Finger of death`, `Gem of Wisdom`, `Bloodstone`, `Scroll of Death`, `God's Gift` is kept but edited, ...). `Gem of Power`, `Ring of Power`, `Horn of victory`, `Elephant Tusk`... stay in the game: a mod cannot remove them. The script of `God's Gift` (the mod adds a check of `RLider3`) and `ITEMSCRIPTS/` of the other game items are the game's.

**The game's neutral classes** (only what differs from HD, from `DATA/CLASSES`; the respawn items name the mod's items):

| Class | What the mod changes | Game | Mod |
|---|---|---|---|
| `baseruins` | `interface` | thumb,building,items | thumb,building,items,holder |
| `baseruins` | `minlevel` | 4 | 5 |
| `baseruins` | `levelperitem` | 4 | 5 |
| `basewell` | `respawn_time` | - | 500000 |
| `basewell` | `respawn_item` | - | Healing water |
| `bearunit` | `maxhealth` | 400 | 700 |
| `bearunit` | `damage` | 16 | 30 |
| `bearunit` | `armor_slash` | 2 | 4 |
| `bearunit` | `armor_pierce` | 2 | 4 |
| `bearunit` | `speed` | 50 | 60 |
| `boarunit` | `damage` | 16 | 20 |
| `boulder` | `respawn_item` | Snake skin | Anillo misterioso |
| `boulder` | `respawn_time` | 600000 | 500000 |
| `catapulttower` | `range` | 800 | 1000 |
| `catapulttower` | `sight` | 0 | 1000 |
| `chest` | `respawn_item` | - | Anillo misterioso |
| `chest` | `respawn_time` | - | 500000 |
| `deadtree` | `respawn_item` | Eagle feather | Rye spikes |
| `facepillar` | `respawn_item` | - | Anillo misterioso |
| `facepillar` | `respawn_time` | - | 500000 |
| `lionf` | `maxhealth` | 300 | 500 |
| `lionf` | `damage` | 16 | 50 |
| `lionfunit` | `maxhealth` | 300 | 500 |
| `lionfunit` | `damage` | 16 | 50 |
| `lionm` | `maxhealth` | 300 | 600 |
| `lionm` | `damage` | 16 | 60 |
| `lionmunit` | `maxhealth` | 300 | 600 |
| `lionmunit` | `damage` | 16 | 60 |
| `lionthrone` | `respawn_time` | - | 750000 |
| `lionthrone` | `respawn_item` | - | Hechizo misterioso |
| `obelisk1` | `respawn_time` | - | 1000000 |
| `obelisk1` | `respawn_item` | - | Hechizo misterioso |
| `obelisk2` | `respawn_time` | - | 1000000 |
| `obelisk2` | `respawn_item` | - | Hechizo misterioso |
| `ribcage` | `respawn_time` | - | 500000 |
| `ribcage` | `respawn_item` | - | Pocion misteriosa |
| `ruins1` | `itemtype` | - | Daga de la manticora |
| `sculltree` | `respawn_time` | - | 500000 |
| `sculltree` | `respawn_item` | - | Pocion misteriosa |
| `shipbattle` | `sight` | 700 | 850 |
| `shipbattle` | `damage` | 100 | 200 |
| `shipbattle` | `splash_radius` | - | 100 |
| `shipbattle` | `range` | 700 | 800 |
| `shipbattle` | `max_units_to_board` | 120 | 70 |
| `shipbattle` | `unit_specials` |  | Penetration, Freedom |
| `shipbattle` | `healthbar_type` | 0 | 1 |
| `shipbattle` | `maxstamina` | - | 100 |
| `shipbattle` | `damage_type` | pierce | siege |
| `ships` | `healthbar_type` | 0 | 1 |
| `stonehenge` | <method sig="abundancia" vs="data/subai/stonehenge_abundancia.vs"/> | - | added |
| `stonehenge` | <method sig="estertor" vs="data/subai/stonehenge_estertor.vs"/> | - | added |
| `stonehenge` | <method sig="locura" vs="data/subai/stonehenge_locura.vs"/> | - | added |
| `stonehenge` | <method sig="momia" vs="data/subai/stonehenge_momia.vs"/> | - | added |
| `stonehenge` | <method sig="oso" vs="data/subai/stonehenge_oso.vs"/> | - | added |
| `stonehenge` | <method sig="paz" vs="data/subai/stonehenge_paz.vs"/> | - | added |
| `stonehenge` | <method sig="suicidio" vs="data/subai/stonehenge_suicidio.vs"/> | - | added |
| `stonehenge` | <method sig="terremoto" vs="data/subai/stonehenge_terremoto.vs"/> | - | added |
| `stonehenge` | <method sig="tormenta" vs="data/subai/stonehenge_tormenta.vs"/> | - | added |
| `stonepile` | `respawn_item` | Poison Mushroom | Pocion misteriosa |
| `stonepile` | `respawn_time` | 300000 | 500000 |
| `tombstone` | `respawn_time` | 120000 | 500000 |
| `tombstone` | `respawn_item` | Healing water | Anillo misterioso |
| `treetrunk` | `respawn_item` | Healing herbs | Poison Mushroom |
| `treetrunk` | `respawn_time` | 120000 | 600000 |
| `ttent` | `settlement_food` | 2400 | 0 |
| `ttent` | `settlement_maxgold` | 0 | 100000000 |
| `wolfsummoned` | `stamina_dec_time` | 18000 | 5000 |
| `wolfsummoned` | `inventory_size` | - | 1 |
| `wolfsummoned` | <behavior script="data/subai/miedo.vs"/> | - | added |
| `wolfunit` | `maxhealth` | 240 | 150 |
| `wolfunit` | `damage` | 16 | 30 |
| `witch hut` | `respawn_time` | 300000 | 500000 |
| `witch hut` | `respawn_item` | Rye spikes | Pocion misteriosa |

**Scripts of the game edited at their own path, not scoped:** `ruin_behavior.vs` (`BaseRuins`: the ruins), the `BONUSSCRIPTS` (`001 Wealth`, `002 Riches`, `003 Hero`: the starting bonuses), `GAMESCRIPTS` (the game modes). The mod's `RANDOMMAP/PLACEOBJECTS.XML` changes the counts of the game's own objects (`ROutpost` `max 2 -> 1`, `Stonehenge1/2`, `Ruins1` min/max and a `RaceAlternative` of `Ruins2`, `Shrine`), `COASTAL.RM.XML` loses `no_ruins`, and `DATA/INTERFACE/` (the help and editor lists and the menu INIs but two), the loading, credits, help and options screens of `Currentlang/` (`CARGAR`, `CREDITS.TXT`, `HELP`, `OPTIONS`, `CONQUESTDEFAULT`: HD does not read them by those paths) and the other menu INIs of the rar do nothing or re-skin the game: left out. The main menu skin (two INIs, `UI/MENU`, the wall) is the exception, below.  The 26 walk sounds `SOUNDS/WALK/HORSE_ARMY_*` and the icons the mod redrew at the game's paths (`UI/ICONS`, `UI/CMDBAR`, `UI/INFOBAR`, `UI/HELP`: 22 files) replace the game's own: left out (`raw/asvrmod-vii-civs-left-out.txt` has the list).

**Not global but not ported either.** The three game modes the mod adds (`6 Destruccion`, `9 Portuacion`, `10 Rey de los bandidos`) and the two starting bonuses it adds (`004 Wealth`, `005 People`): the modes say "By El Jüsticiero Misteryoso, no plagiar", so they are another author's code that the Asvr permission does not cover; their numbers (`6`...`10`, `004`, `005`) are the ones the 4.2's modes and bonuses take, so the room could not tell them apart; and none belongs to a civilization. The build drops them.

## The main menu (the one exception to "patches only")

**Why it is an exception.** AGENTS.md: what is not a civilization's goes only as a patch that adds its own part, never as a whole file at the game's path. A menu skin cannot be a patch: it is the pictures of every menu screen and two whole layout files. The maintainer approved it explicitly for this mod, as **cosmetic**: it changes no rule, no unit and no text of the game; **only one menu skin shows at a time** (whichever mod loads first wins, the player orders the mods in the content manager); and it is the same trade the other menu skins make (Imperivm Legacy ships `MAINMENU.INI` whole; the 1.8 and the 4.2 patch the menu files and ship pictures at the game's paths). It replaces the first try (`patches/menuini/MAINMENU.INI`: a patch that scrolls the strip), which cannot coexist with a whole `MAINMENU.INI`.

`tools/lib/asvr-menu.js` writes it from the rar (deterministic; nothing under `originals/`; no ImageMagick: a node BMP writer). It is written at the end of step 6, after the steps that compare files with the game's, which would remove them. The build stops if a file is missing, an edit does not apply exactly once, a text table or another menu INI would ship, or `UI/MENU` is not 20 pictures.

| File | What it is |
|---|---|
| `DATA/INTERFACE/MENU/MAINMENU.INI` | the rar's, with **two edits for HD** (CRLF as the rar has it): `ButtonXStart = 790` and `ButtonYStart = 20` added in `[MainMenu Params]`, after `TmplIni=Menuini/template.ini` (the green buttons go to the right of the window); `[TipsBackFrame]` `RectWH` `140, 260, 450, 248` -> `25, 25, 450, 248` (the tips panel inside the 1024x768 window) |
| `DATA/INTERFACE/MENU/MENUBACK.INI` | the rar's, with one edit: `[MenuBack]` `RectWH` `0, 0, 1920, 1080` -> `0, 0, %Larghezza%, %Altezza%` (the size of the screen, whatever it is) |
| `UI/MENU/*.BMP` (20) | the rar's, byte for byte: the green buttons and frames (they show on every menu screen) |
| `CURRENTLANG/titulo.bmp`, `CREDITS.bmp` | byte for byte (`MENUBACK.INI` reads them). **`TIPS.XML` is no longer here** (issue #54): see *Tips and help, by language* below |
| `CURRENTLANG/MENUBACKGROUND.bmp` (1920x1080) | the mod's `titulo.bmp` (the stone wall) with the first 1024x768 frame of `GENERALS.bmp` pasted at (448, 156), so the window is not green behind the screens that read `MenuBackground.bmp`; 24-bit |
| `CURRENTLANG/GENERALS.bmp` (8192x768), `titulo3.bmp` (1024x768, pure green 0,255,0 = transparent) | byte for byte: the strip of generals that scrolls, and the title *AsvrMod VII: Ancient Generals* |

The two INIs were checked byte for byte against the files the maintainer tried (they were made from the converted package; these are generated from the rar with the three edits above, and are identical, CRLF included).

**Not shipped, on purpose**: `GAME.LOC.XML` and `TRANSLATION.LOC.XML` (the Spanish text table of the whole game, 755 KB each: it would translate the game for everybody), the other nine menu INIs of the rar, `MENUBACKGROUNDIMPERIVM.bmp`, `CARGAR`, `HELP.bmp`, `OPTIONS`, `CONQUESTDEFAULT`, `CREDITS.TXT` (the mod's credits: it would replace HD's Spanish credits; the author is credited in `mod.json`), and anything else of `UI/`. (`TIPS.XML` and `HELP.XML` are not at `CURRENTLANG/` either; they ship for Spanish only, below.)

### Tips and help, by language (issue #54)

The skin switches the main menu's Tips panel on (HD has it commented out) and its Help button. HD's **English** pack has no `tips.xml` and no `help.xml` (only the Spanish and Italian packs do: `sdk/languages.md`). The mod's `CURRENTLANG/TIPS.XML` (59 tips) and `HELP.XML` (240 topics; HD's Spanish has 208, the 32 more are the mod's units, heroes and buildings) are **Spanish**. The mod has no English and no Italian version of either (checked in the rar).

- **Before this change** the build shipped `CURRENTLANG/TIPS.XML` (a path that applies to every language) *and* `local/spanish/{TIPS,HELP}.XML` and `CREDITS.TXT` (written by `port-140.js` because they differ from HD's). So: Spanish, the mod's tips and help; **Italian, the mod's Spanish tips instead of HD's Italian ones** (HD's help kept); **English, Spanish tips** and the Help button failing (`currentlang/help.xml -> does not exist`).
- **Now** `CURRENTLANG/TIPS.XML` is gone (the build stops if `currentlang/tips.xml` or `currentlang/help.xml` ships, or a `tips.xml`/`help.xml` in a `local/` folder other than `spanish` and `english`), and **English players get tips and help** (next point). Compared with the build before #54, the port differs in the files `CURRENTLANG/TIPS.XML` (gone) and `local/english/TIPS.XML`, `local/english/HELP.XML` (new): nothing else (md5 of the whole port). Each language sees:

| Language | Tips panel | Help button |
|---|---|---|
| Spanish | the mod's 59 tips (`local/spanish/TIPS.XML`, byte for byte the rar's; HD's 46 are replaced for this language, 11 of them are not in the mod's) | the mod's help (`local/spanish/HELP.XML`: the rar's with the picture names the port renamed to `_asv`) |
| Italian | **HD's own** | **HD's own** |
| English | the **4.2's English tips** (`local/english/TIPS.XML`, 80 tips, the original English game's, byte for byte the 4.2's file) | the **English help** (`local/english/HELP.XML`, the canonical one of `extras/english-help/`) |

- **`CREDITS.TXT` is not shipped** (maintainer, 2026-11-02). `port-140.js` wrote the mod's credits (8 KB) to `local/spanish/CREDITS.TXT`, in place of HD's Spanish credits (30 KB) for Spanish players; the older notes said it was not shipped, and it was. `tools/asvrmod-vii.js` now drops it after `port-140.js` (a shared tool, not edited), and the build stops if any `credits.txt` or `help.bmp` is in `local/<lang>/` or `currentlang/`. Nothing else in the port names it (searched). The mod's credits stay in `mod.json` (`authors`: Asvr and `Villoh (port)`). `HELP.bmp` is not shipped either (decided the same day).
- `HELP.bmp` of the rar is not needed: it is the picture the **rar's** `HELP.INI` reads (`Image = CurrentLang/Help.bmp`), and that INI is not shipped (`DATA/INTERFACE/HELP/` is global); HD's `HELP.INI` does not read it.
- **English** (second step of #54): both files are files HD's English pack lacks (the build reads the pack's index and stops otherwise): nothing is replaced, nothing goes to `CURRENTLANG/`, Spanish and Italian are untouched. They are the **same bytes the 4.2's port ships** (`md5` `4434569e...` and `507a9639...`), so the two ports do not differ; they do collide by path with the Caesar Mod's own English tips and help, accepted until the skin selector (imperivm-resurrected#55). The English **help is an UNREVIEWED model translation of HD's Spanish help** (`extras/english-help/NOTES.md`): it describes **HD's** civilizations and units, not this mod's eight (the mod's 32 extra topics, its Spanish rebalance, are in the Spanish help only). The English tips are the original game's and say nothing of the mod either. The English panel's tips are English, which the mod never had.
- Pictures named by the Spanish help the port ships: 756; 27 are in neither HD's `UI` nor the port (with `gameres/` read as `ui/`; HD's own Spanish help has 13 such names). The English help names 631, 13 of them without a file, the same 13 as HD's Spanish help. (An earlier version of this note said 92 and 74: it did not read `gameres/` as `ui/`.) Not tried in game.
- **Not tried in game**: any of this. To try: main menu in English (tips panel with English tips and *Next*; **Help** opens, topics, *See also* links and scrolling work), Spanish (the mod's tips and help), Italian (HD's tips and help).

**Tried in game on 2026-10-31 (the maintainer, a prototype with these files installed in `asvrmod-vii-civs`)**: the main menu looks like the original GameBanana one (green buttons at the right of the window, tips panel, `1.40`, the wall, the scrolling generals, the title) and `imperivm-mod.log` has no errors and no compilation errors. **Not looked at**: the other screens that use the green buttons and frames (conquest, options, multiplayer, lobby, load game).

**What differs from the original menu**:
- The labels are the game's language: the original showed Spanish ones because of the text tables, which are not shipped.
- The tip text is Spanish (`TIPS.XML` is the original's) and only the Spanish game shows it: see below.
- The line at the bottom reads *Haemimont Games, FX Interactive, ImperivmWorld (2021)* (HD's `data/copyrights.txt`) instead of the original's *AsvrMod VII (2014-2017)*: not fixed. `1.40` shows, as in the original.
- Resurrected's heart and Discord icons are bottom-left.
- The wall has the first general baked in (the pasted frame), and the strip scrolls over it.

**Overlap (`node tools/shared-paths.js asvrmod-vii-civs`)**: one skin shows at a time, and the winner of each file is chosen by the load order of the mods or by the player in the content manager ("Use the files of ...", per pair of mods and per file); no `incompatibleWith`. The patches of another skin's INI stack on top of whichever file wins: not tried.
- `DATA/INTERFACE/MENU/MAINMENU.INI`: shipped whole by **Imperivm Legacy** (other bytes). The Greek Mod 1.8 and the 4.2 do not ship it whole in this repository: they patch it (`patches/DATA/INTERFACE/MENU/MAINMENU.INI`, `TEMPLATE.INI`; the 4.2 also `MENUBACK.INI`), so their patches would apply on top of whichever file wins. That combination has not been tried.
- `DATA/INTERFACE/MENU/MENUBACK.INI`: shipped whole by no other port; patched by the 4.2.
- `UI/MENU/*`: **the 1.8** has 16 of the same names with other bytes (`BIGGOLD`, `BUTTON`, `BUTTON60`, `CHECKBUTTON`, `DOWNARROW`, `FRAME`, `HERO`, `MMENBUT`, `SCROLLBACK`, `SMALLGOLD`, `TAPAL`, `TAPAR`, `TEAMS`, `UPARROW`, `BONUSES`, `VOLUME_CONTROL`); `BONUSES.BMP` is also shipped by Imperivm Legacy and the MCI, `FOOD.BMP` and `PEOPLE.BMP` by the MCI. The 4.2's pictures have other names.
- `CURRENTLANG/titulo.bmp`, `CREDITS.bmp`, `GENERALS.bmp`, `titulo3.bmp`: no other port. `local/spanish/TIPS.XML` and `HELP.XML`: the MCI ships its own `local/spanish/TIPS.XML` and `HELP.XML` (other bytes; Spanish game only).
- `CURRENTLANG/MENUBACKGROUND.bmp`: CGWAR, the 4.2, the 1.8, Imperivm Legacy, the MCI and Mediterranevm (other bytes).

## The theme for the engine's own screens (`themes/asvr/`)

The engine can give its own screens an identity (imperivm-resurrected#96: `mod.json` `themes`, chosen by each player in *Options > Game > Interface > Theme*, [SDK guide](https://github.com/imperivm-resurrected/imperivm-resurrected/blob/main/sdk/themes.md)). The engine draws the main menu itself and ignores the menu INIs and `UI/MENU` pictures this port ships (kept on purpose, untouched); a theme is the way this mod shows itself there. The final files are in `extras/asvrmod-vii-civs/themes/asvr/` and the `themes` entry in `extras/asvrmod-vii-civs/mod.json`; `tools/asvrmod-vii.js` copies `extras/` over the port (step 7), so the build gets both. **Only visual**: no gameplay, no room key, no gameplay hash; a player who does not pick it sees the engine's own look. Older engines ignore the key.

**Art used:**

- `themes/asvr/backdrop.jpg` is the port's `CURRENTLANG/MENUBACKGROUND.bmp` (1920x1080, 24-bit: the mod's stone wall with Latin inscriptions, `titulo.bmp`, with the gold frame and the first general of `GENERALS.bmp` pasted in the middle by `tools/lib/asvr-menu.js`) converted with `magick MENUBACKGROUND.bmp -quality 88 -sampling-factor 4:2:0 -strip backdrop.jpg` (PSNR 35.5 dB; 626 KB instead of 5.9 MB). Not enlarged (already 1080p). The BMP is untouched.
- `themes/asvr/theme.json`: accent `#d9b44a` (the gold of the frame and pillars, `#ddca70` to `#f9f08c` in the picture, a little darker so it reads as text on dark panels) and surfaces `#180f07` to `#573a1f` in the wall's own hue (the wall averages `#643d16` outside the window). `onRed` is dark: white on this gold is 2.0:1, `#1a0f06` is 9.5:1. Colours are my reading of the pixels, not the author's: a visual decision for the maintainer. Palette is close to the Caesar theme's bronze family but more saturated and yellower.

**Art not used:**

- No `logo.png`, no `isotype.png`. (The overlay is discussed with the scrolling strip, above.) `CURRENTLANG/titulo3.bmp` (the title *AsvrMod VII: Ancient Generals* over the *IMPERIVM III* plate) is the mod's own, but it is a 1024x768 BMP keyed on pure green with the title in its bottom-left corner (not a wide transparent PNG), and the plate is the game's name and logo. Cutting it out would be a redraw. The engine tints its own logo with the accent and writes the theme's name under the tagline.
- `titulo.bmp` (wall with a green window: not usable as a backdrop), `CREDITS.bmp`, the green buttons and frames of `UI/MENU/` (game dialogs, which the DLL covers), the menu INIs.

**Licence / flags for the maintainer (not decided here):**

- The download has **no licence** (see top: only the author's `NOTAS.txt`), and permission is "via Shaul R.", not confirmed with Asvr. The backdrop is a derivative of the mod's file, so it carries the same status as the rest of the port.
- **Unclear:** the painting in the middle (a Roman general on a white horse with a legion behind, first frame of `GENERALS.bmp`) and the other generals look like painted promotional art of a commercial game (Total War: Rome II style), and the wall texture may be stock. `CREDITS.TXT` of the mod credits no artist for any picture. If that art is somebody else's the theme should not ship it. Fallback: a palette-only theme (delete `backdrop.jpg`), or a backdrop made from the wall alone.

**The scrolling main menu (`scroll.jpg`, engine PR imperivm-resurrected#114).** The original's main menu has a moving panorama: `MAINMENU.INI` `[Back] Type = BmpScroll, Image = CurrentLang/GENERALS.bmp, Speed = 30, UpdateTime = 20` (the game's `CVXUIBmpScrollCtl`: the picture drawn twice side by side, moved left `Speed` pixels a second at 1024x768, wrapping at its width). The theme now has it:

- `themes/asvr/scroll.jpg` is `CURRENTLANG/GENERALS.bmp` (8192x768, 24-bit, 18.9 MB) as a JPEG, `-quality 82 -sampling-factor 4:4:4 -strip`, 1.29 MB, 8192x768 (25 MB decoded, inside the engine's 16384 / 4096 / 16 Mpixel limits). The strip is seamless: its last column and its first differ (MAE 0.09 of 1.0) less than two neighbouring ones do (0.15), both are the golden pillar.
- `theme.json` `"scroll": { "speed": 30, "rect": [0.2333, 0.1444, 0.5333, 0.7111] }`: the original's own `Speed`, and the part of `backdrop.jpg` the strip moves in (engine PR imperivm-resurrected, `scroll.rect`). Without `rect` the strip took the whole window and hid the golden frame; with it the parchment, the Latin letters, the frame and the dark panel of the menu are the still `backdrop.jpg` and only the picture inside the frame moves. The strip is scaled to the rect's height (768 pixels at 1080p, the strip's own 768 almost 1:1), so it moves about 30 pixels a second at 1080p.
- **How the rect was measured** (`backdrop.jpg` is 1920x1080, `magick` and pixel reads): the picture area inside the frame is x 448 to 1471 and y 156 to 923 (the dark line of the frame's inner border is at 446-447 and 1472-1473, 153-155 and 924-925). The rect is exactly that area, 1024x768 (the original menu's own size), as fractions 0.2333, 0.1444, 0.5333, 0.7111. A second version kept it 3 pixels inside the border on every side (x 451 to 1467, y 159 to 920) and left a still strip of the old picture along the four sides, about 6 pixels at 4K (maintainer's report). **The two golden pillars of the still picture (their capitals reach into the area, the left one to x 575, the right one from x 1346) are covered by the moving strip, on purpose**: a first version kept the rect between the capitals (x 584 to 1338) and, tested in game at 4K 16:9, left two still bands of the old picture beside the pillars that did not fit the frame (maintainer's report). The strip has golden columns of its own between the generals, as in the original. The border of the frame (the thin gold line and its dark edges) stays whole. An offline composite (the backdrop with a crop of `scroll.jpg` at the rect's height put in the rect) looked right. Not in the tree (no mockups there).
- **An engine without `rect`** (the build of #114): the unknown key is a warning (`scroll.rect: unknown key, ignored`) and the strip moves over the whole window, hiding the frame, as before this change. A build without `scroll` shows the still `backdrop.jpg` whole.
- It scrolls on the main menu only; the full screens keep the still `backdrop.jpg`, which stays for them (and for engine builds without the feature: they ignore `scroll` and `scroll.jpg`: the old validator says `"scroll": unknown key, the game ignores it`, and the DLL's `ThemeParse` has always put an unknown key in a warning and gone on).
- **Not in the theme: the overlay `titulo3.bmp`.** The original draws the title (*AsvrMod VII: Ancient Generals* over the *IMPERIVM III* plate) over the strip, bottom left. The engine has no overlay layer: the only place for it is `logo.png`, which replaces the DLL's own logotype on the main menu (`kThemeLogo = kReplace`) and would put the game's name there instead of the brand's. That is the maintainer's choice, not a port detail. The cut-out is easy if wanted: `magick titulo3.bmp -fuzz 12% -transparent '#00ff00' -trim +repage logo.png` gives a 555x168 transparent PNG (105 KB, a thin dark outline left on the letters, as in the original).

**Validated** with the engine's `sdk/tools/validate-mod.js` (dev-villoh, `32c1667`) on the package composed from `ported/` + `extras/`: 0 errors, no message about `themes` (checked that it does report a bad `theme.json`). **Not tried in game**: the DLL's screens cannot be run from here; mockups (not the game) are in the mockups of the pull request (removed from the tree before merge).

## Not ported, and why

- **The music.** The mod removed its own new music ("la nueva musica, sospechosa de generar crasheos, eliminada") and ships none.
- **The mod's `.exe`s**: see above.
- **The old engine's tricks**: no `rand(776+player)` sentinel, launcher or town hall choice in this mod; no branch to choose (nothing of `Choose*`).
- **`Punto`**, the feedback object of the rally point: it names an entity (`Visuals/Punto/Punto.ent.xml`) that nobody has (the mod does not ship it either; validate-mod.js said so); the class is dropped. The rally-point *commands* (`PUNTO`, `ANULAR_PUNTO`) stay and `Place("Pt3_asv")` places the mod's own marker.
- **The IronMine entity** has 10 `<state>` and the engine allows 8 (validator): the last two (copies of the others, every row 0) are cut.
- **`outpost_idle`'s `gold_sales`**: the mod's declaration dropped it and the script still reads it: 1.40 let it pass, HD's compiler does not. The declaration is put back in the three copies.
- **Unit art with frames the rows do not have** (`NSECUAZ`, `NVAEL`, `HIPATISTA`, `CMERCENARIO`, `EHOPLITA`, the `*Sentry2` entities): the validator warns (19 warnings, all of the mod's art: rows, frames, empty `.pass`). The game does not stop; a unit can look wrong.
- **The Italian translation** (`ported/asvrmod-vii-traduzione-italiana`, a `loc/` file made on a0.7) and the **three maps that `require` the mod**: #8, see below.

## Maps and the translation that need this mod (not done here: #8, last)

The three maps `require` `gamebanana-729311`, which is the old `originals/mods` class copy and not a mod for Resurrected. They must be pointed at this port and the classes below rewritten to the clones' (and need the set of civilizations of the mod). The classes each places, from the `.bfhp` (`node tools/hpfs.js`):

| Map | Classes of the mod it places | They become |
|---|---|---|
| `arena-asurmod` (row 283) | `CMERCENARIO`, `EHOPLITA`, `Hipatista`, `NSECUAZ`, `NVAEL`, `PINMORTAL` | `AcaMERCENARIO`, `AroEHOPLITA`, `AimHipatista`, `AcaNSECUAZ`, `AgeNVAEL`, `AegPINMORTAL` (a map that places them for another player needs the civilization that trains them) |
| | `Bubo`, `Fenrir`, `GreatTavern`, `LionNemea`, `Momia`, `Perro`, `IronMine` | the same (neutral; `IronMine` is `IronMine_asv`) |
| `cesare-e-le-7-mogli-asurmod` (289) | `CMERCENARIO`, `GTracio`, `NSECUAZ`, `NVAEL`, `PINMORTAL`, `TLider` | `AcaMERCENARIO`, `AibGTracio`, `AcaNSECUAZ`, `AgeNVAEL`, `AegPINMORTAL`, `AgeLider` |
| | `LionNemea`, `IronMine` | neutral |
| `cneo-poza` (188) | `Anibal`, `BHorseman`, `CHero4a`, `EHOPLITA`, `GAncientDruid`, `GLider1`, `GLider3`, `GTracio`, `Hipatista`, `NVAEL`, `PINMORTAL`, `THero1e` | `AcaAnibal`, `AbrHorseman`, `AcaHero4a`, `AroEHOPLITA`, `AgaAncientDruid`, `AgaLider1`, `AgaLider3`, `AibGTracio`, `AimHipatista`, `AgeNVAEL`, `AegPINMORTAL`, `AgeHero1e` |
| | `Lider` | neutral |

(The two `ported/*-asurmod` folders also ship `data/classes/` guards of their own (`BGuardia`...); they are the maps' own and are not touched.)

The mod's version of the class ids is in `ported/asvrmod-vii-civs/civs/*.json` (`alias.classes`: the id the clone step started from, so `MHipatista`, `REHOPLITA`, `GTracio`... are the keys for the renamed ones). `ported/asvrmod-vii-traduzione-italiana` translates by text (its `loc/` keys are the Spanish strings, not class ids), so it should still match the commands and items; the 15 orders renamed with `(asv)` and the 3,887 vs 3,474 texts of a0.7/a0.8.1 are to check then.

## imperivm-resurrected #37 and #38

- **#37**: prefixes derived from the ids by the SDK (first three characters: `Aga`, `Aro`, `Aim`, `Aca`, `Abr`, `Aib`, `Aeg`, `Age`), no `index`. They are not in the table of `docs/CIVILIZATIONS.md` or in `sdk/prefixes.md` of the SDK (rows for the maintainer are in `PR-NOTES.md`). They need a DLL of `dev-villoh`.
- **#38**: the set is `AsvrMod VII a0.8.1`; every civilization has `ai: true`.
- **#45** (a conquest with a mod civilization): the mod ships no conquest.
- Prefix clash: none of the eight prefixes is another port's (checked against `docs/CIVILIZATIONS.md` and the ports in `ported/`).

## Independence check

`node tools/shared-paths.js asvrmod-vii-civs` (with every other port in `ported/` linked: CGWAR, the 1.8, the 4.2, Mediterranevm, MCI, Imperivm Legacy, Secuter Fun, Community Mod, Caesar Mod...):

```text
no collisions
```

0 class ids in common with the game and with every port; the paths shared are the menu skin's (cosmetic, one skin shows at a time: *The main menu*). Not run: two civilization mods active together in game.

## Validation

`validate-mod.js --game "$G" --data originals/game-data/DATA` (SDK of `dev-villoh`): **2060 files checked, 0 errors, 19 warnings** (the unit art: 5 empty footprints, frame and row counts that do not match, in the mod's own units). The validator ignores what the patches do (engine #6) and does not read the code of script patches, so the build checks every script it writes (`tools/lib/script-checks.js`, step 8 of `tools/asvrmod-vii.js`; **the build stops** on any failure):

- **(a) every shipped script, absolute** (333 copies and rewrites, and the mod's own): in the text without comments and strings, no `)`, `}` or `]` ever closes nothing, every `(`, `{` and `[` is closed at the end, and no `return` is followed by another statement of the same block (the engine's *"Code after return operator - skipped"* is a compilation error). It does not compare with the mod's script: the mod's own scripts are sometimes broken. A second check compares the balance with the source's (after the repair below) to catch what a rewrite adds, and rejects `Mod_TrueRace` without an object.
- **(b) patches**: each of the 9 patches of the game's scripts is applied to the HD script with the engine's algorithm (`PatchScriptText`, `src/mods/patchxml.cpp`): every anchor is found, every block is balanced, the result has the game's balance, and the result has no problem of (a) that the game's own script does not have.
- **(c) classes written as text**: every class named in `Place`, `GetRandomHeroClass`, `IsHeirOf`, `Count`, `Mutate`... (2,589 literals) is a class of the game or of this port, and every `GetRandomHeroClass` base (`AgaLider`...`AgeLider`) has a descendant with an entity (`PickRandomHeroClass`, `00531060.c`, draws until a candidate has one). Two literals are allowed by name in the tool: `IsHeirOf("RArcher2")` in `RCHARIOT2_MUTATE_GV.VS` (the mod's; no class has that id and nothing names the script) and `Count(..., "TTeutonRiders")` in the Germany tactic (HD's own script has the same typo).

**These are not a compiler.** They reproduce the errors that the game's compiler has reported so far (a `}` that closes nothing, code after a `return`) and the shapes that broke earlier builds, nothing more: an undeclared variable, a wrong type, a function that does not exist or a wrong number of arguments pass them. The test is the game's log (`compilation error`).

What went wrong, and is fixed:

1. First build: the `.race == X` rewrite wrote `Mod_TrueRace(() == Acarthage)` 332 times in 34 files; the arena patch hired `GetRandomHeroClass("CLider")`, `"BLider"`... (the mod's ids, which do not exist here). Now only the comparison is matched and the object is the script's own, and each civilization's block hires its own `AcaLider`... The `Place("CSentry2")` of the outposts and the `Count("MHipatista")` of the AI are the clone's classes too (3 scripts).
2. First game test (`imperivm-mod.log`, 18:53): `unit_on_kill_asv*.vs (56, 3) Closing } without correspond opening`. **The mod's `UNIT_ON_KILL.VS` has two `}` that close nothing** (lines 56 and 71; 46 `{` against 48 `}`; HD's script, 20/20): the mod removed the `if (!Victim.IsSentry) {` of the Egyptian *Path of the dead* block and of the *Spoils of war* block (its sentries now get those too) and left their closing braces. 1.40's compiler tolerated it, this one does not. The build removes a `}` that closes nothing from every script of the mod before any copy is made (`removeStrayBraces`): the two in `UNIT_ON_KILL.VS` (3 copies shipped), and one in `TTENT_BEHAVIOR.VS` (line 550; the tent's script is left out as global, so nothing shipped has it). No other script of the port had the defect. I had called the first finding a false alarm because it equalled the original's balance: wrong, the original was broken.
3. First game test: `data/ai/CalcGAIKAPriority.vs(55, 3)` and `GetArmyNeed.vs(151, 3)` *Code after return operator*: the block of a patch always ended with `return;`, after the mod's own `return nPriority;` / `return nEval;`. The block gets a `return;` only when its body does not end in a return of its own (`tools/lib/asvr-inline.js`). The other seven patches end in `return;` after a loop or an `if`, not after a return.
4. Found in game by the maintainer (Imperial Rome (Asvr), *Gladiator shows*: a solid blue square instead of the icon; the tooltip was fine). `AIMPERIAL.XML` and `AROME.XML` said `Upgrades/Gladiator show_asv.bmp`, a file that exists nowhere: the rar's own command says `Gladiator show.bmp` and the picture is HD's. **The suffix was ours.** `tagCollisions` (`tools/lib/ported-patch.js`, step 6) renames a file that collides with another port's and then rewrites **every text that names it by file name alone**; the rar's `UI/CMDBAR/ACTIONS/show.bmp` collides, so `Gladiator show.bmp` (a name that only ends in `show.bmp`) became `Gladiator show_asv.bmp`. The same shape renamed 16 references to pictures that were never renamed: a name that only ends the same way (`Wall of SHIELDS`, `train BSHIELDBEARER`, `hire CWARELEPHANT`, from `SHIELDS.BMP`, `BSHIELDBEARER.BMP`, `CWARELEPHANT.BMP`) and a file of the same name in another folder (the mod's `UI/ICONS/ITEMS/SPOILS OF WAR.BMP`, `CHARM OF ISIS.bmp`, `VETERAN OFFENCE.BMP` against HD's `UI/CMDBAR/...` pictures that the commands mean; `actions/HEAVY HORSESHOES.BMP`, which was not renamed, against `UI/ICONS/UPGRADES/HEAVY HORSESHOES.BMP`, which was). The shared library does not know where the engine looks for a picture, so `tools/lib/asvr-refs.js` does, right after it: a picture reference that does not resolve and ends in `_asv` goes back to the mod's own name (the engine's rule: `gameres/cmdbar|icons|infobar/X` is `UI/CMDBAR|ICONS|INFOBAR/X`, a plain `button=` is `UI/CMDBAR/X`). 17 references were put back (the build log lists them): `train BSHIELDBEARER`, `HEAVY HORSESHOES` (Britain); `hire CWARELEPHANT`, `SPOILS OF WAR` x2 (Carthage); `CHARM OF ISIS` x2 (Egypt); `Gladiator show` x2 (Imperial Rome) and x2 (Rome); `VETERAN OFFENCE` x2, `Wall of SHIELDS` x2 (Rome); and the two gate queue icons (below). The library is not changed: other ports rely on it.
   A **check that stops the build** (same file) reads every picture named by a command, a class or an item (`button`, `queueicon`, `icon`, `transpicon`, `image`: 2,182 references) and requires it in the port or in HD's packs, and requires every text that names an `_asv` file, folder or class to find it. Four references are allowed by name, because **the mod's own package already lacks them** (checked in the rar and in HD; nothing was invented): `gameres/icons/upgrades/WBreast.bmp` (HD's own `BLACKSMITH.XML` names it too, HD has the picture only under `UI/HELP/UPGRADES`); the queue icons `gameres/icons/upgrades/OPEN GATE PER.BMP` and `CLOSE GATE PER.BMP` (the rar ships them only as `UI/CMDBAR/ACTIONS/`, the button); and the item image `gameres/icons/items/CHARM OF OSIRIS.bmp` (the rar's file is `CHARM OF OSIRIS .BMP`, with a space before the dot). Each shows in game as the same blue square the original would. Sounds, entity folders (`UNITS/<name>_asv`), class ids and item scripts were scanned the same way: every `_asv` name they carry resolves (the folder renames follow a different, path-aware rule in `tagCollisions`). The names of the random-map templates are inconsistent: four are `AFRICA.RM_asv.XML`, `ALEATORIO`, `BRITANIA` and `ITALIA` (the MCI and Secuter ship the same paths) and the other eight are plain; they work (below). What happens with the MCI or Secuter active together was not tried. The rar's `RANDOMMAP/ALEATORIO` has 51 files and the port 50: the missing one is `Thumbs.db`, dropped on purpose.

## In game

**Tried in game**: 2026-10-31, Linux/Wine, `dev-villoh` DLL, a profile with only this mod.

- (a) First build: the game's compiler reported 3 errors (`unit_on_kill_asv*.vs`: stray braces; `CalcGAIKAPriority` and `GetArmyNeed`: *code after return*). Fixed in the tool (*What went wrong*, above). The build after the fix loaded with 0 errors and 0 compilation errors in `imperivm-mod.log` (session 20:51). The patches that touch every player (`ARENA_BEHAVIOR`, `OUTPOST_BEHAVIOR`, `VILLAGE_BEHAVIOR_GIVEFOOD`) compiled without error in that session, but their behavior was not played.
- (b) The main menu looks like the original GameBanana one (green buttons, tips panel, `1.40`, scrolling generals, title); the maintainer compared screenshots.
- (c) Random maps, 2026-10-31 (the maintainer): a skirmish with each of Africa, Aleatorio, Britania and Italia (the four renamed `.RM_asv.XML`, pictures `NNN_asv.BMP`) and Hispania (control, plain names). All five generated a real map with the right shape (Africa, a large landmass with a gulf; the British Isles; Italy; Iberia), and the game lists them in *Map type* (22 entries in `imperivm-mod.log`). The two kinds of names work. Not tried: the MCI or Secuter active together with this mod (they ship the same template paths).

**Not tried**: the eight `(Asvr)` civilizations in the lobby, a room with only this set, a skirmish (barracks, hero hire, the arena's `*Lider`, items, the iron mine), the AI `(Asvr)` playing, the other screens with the green buttons (conquest, options, multiplayer, lobby), two civilization mods together, save and load, the three maps that require the mod and the Italian translation.

**To try, in this order** (copy `ported/asvrmod-vii-civs` to `$G/mods`; a room with only this set):

1. The main menu (looks right, tried) and **the other screens with the green buttons** (conquest, options, multiplayer, lobby, load game: not looked at). The lobby: the eight `(Asvr)` civilizations show, with their names, and the game's eight are as they were. The dropdowns list only the eight, Random draws one of them.
2. `Logs\imperivm\imperivm-mod.log`: `compilation error` (the three inherited-behavior patches, `GetEconomyScript`, `GetTacticScript`, `Main.vs`, `CalcGAIKAPriority`, `GetArmyNeed`, `TSH_ArenaRecruit`) and `Logs\comp_out.txt` / `vxlog.log` for the scripts of the mod.
3. A skirmish with an `(Asvr)` civilization on a random map: a barracks trains, a hero is hired, **a Lider is hired at the arena** (the `?Lider` classes with the nominated-leader sound and its items), the mod's new units are trained, the iron mine shows on the map, a captured outpost fills with its villagers (the inherited `outpost_behavior`).
4. The AI: an `(Asvr)` AI player plays for several minutes (economy loop, tactic, army). If it hangs or stops buying, `imperivm-mod.log` and `Logs\\vxlog.log` say which `ASV_*` script.
5. The same skirmish with the game's civilizations too, and with another civilization mod active (the 1.8, GBR Tactics, Mediterranevm); a second player in a filtered room; saving and loading.
6. Items: use an item of the mod (`Fauces pavorosas` summons `Momia`, `Convocar espiritus` `AnubisGhost`) as an `(Asvr)` hero and as a hero of the game.

## Pending

- **The id (done).** The port is `asvrmod-vii-civs`: `asvrmod-vii` is the id the game's GameBanana downloader gives the original 7a 0.8 package (it overwrote the first build of this port on 2026-10-31). Profiles that listed `asvrmod-vii` for this port must now list `asvrmod-vii-civs`. The three maps and the Italian translation still `require` `gamebanana-729311` (the original), see #8.
- **Permission** is "via Shaul R.", not confirmed directly with Asvr.

- *Pending: independence*: none known; the sprites are standalone `.rle` (no `rle.mmp.tail`), so there is no graphics-tail conflict with the 4.2 or Imperivm Legacy.
- The tuning of `AI.INI`, the game's items it edited, the neutral classes and the other global changes wait for a rules pack.
- The three maps and the Italian translation (#8).
- The game modes and bonuses it adds are another author's and collide by number (above): to decide with the maintainer.
- Nothing to credit under *Licenses*: no third-party file other than the mod's own.

### Themes: permission (2026-12-06)

The maintainer states that the permission of the mod's authors covers the mod's art, including the pictures the theme in `themes/` uses, so the licence and provenance flags above are covered by that statement. It is the maintainer's statement; there is no document to quote. Where a picture comes from is still unknown where the notes say so.

## Help pages (2026-12-09, `tools/lib/mod-help.js`)

The Help screen (engine #112) adds a package's `Local/<language>/help.xml` as a group named after `mod.json`'s `name`. This port's file is written at the end of its build tool from **its own data** (classes with their parents, train commands, `loc/` tables, `ITEMS.XML` additions): **english, italian**. Details of the generator: docs/PORTING.md, *Help pages*.

- **Measured** (the build, the generator's report, the engine's `helpdoc.cpp` on the three files merged with the game's help): 8 civilizations (abritain 10u/7b, acarthage 9u/7b, aegypt 9u/7b, agaul 12u/8b, agermany 5u/7b, aiberia 9u/7b, aimperial 9u/6b, arome 10u/7b); **63 unit pages, 56 building pages, 141 item pages**, 264 topics; 431 different pictures, all in the port or the game; 218 / 201 / 199 KB (English / Spanish / Italian); ids unique, 0 dead links, 0 dead pictures; the engine's parser reads every file (0 dead links of the package's in the merged help).
- **Names** with a text in the language: Spanish 52%, Italian 52% (the rest show in English: it is the `display_name`, what the class is called in the game when there is no translation). **Descriptions** (orders, researches, items; there are none for units or buildings): Spanish 43%, Italian 43% of those English has; the others are left out, never filled from another language.
- **Numbers**: 63 of 63 unit pages have them (health, attack, both armours, speed, sight, range of ranged units, price and time of the train command); 6 have no price because two train commands disagree. Read from the class XML and the train command, the same fields the engine's card reads; **not seen in game**.
- **Not generated**: the 228 hero classes (same numbers at every level and name; `node tools/mod-help.js ported/asvrmod-vii-civs --heroes` writes them), unit and building descriptions (the data has none), upgrade chains. **Kept as it is**: the mod's own `local/spanish/HELP.XML` (the game's help with the mod's civilizations' units, written for the original mod's numbers). **Generated**: English and Italian. The mod writes its unit names in Spanish in `display_name` (`Legionario Hastatus`), so the English pages show those names and the Spanish/Italian name column of the table is lower (52%). **The generic English help (`extras/english-help/HELP.XML`) is no longer shipped** (issue #54): the engine brings its own English base, and a copy of it is shown once; `Local/english/TIPS.XML` stays.

## Variables of the patches of the game's scripts (2026-12-09)

`arena_behavior.vs`, `outpost_behavior.vs` and `village_behavior_givefood.vs` are patched with a block per civilization, and the variables the block uses that the game's script lacks are declared with `@top`: once for every pack in the game's script. Two packs that declared the same name (`punto`: this one and MCI in `arena_behavior.vs`; `mod`: Community Mod and Imperivm Legacy in `village_behavior_givefood.vs`) stopped the script for every AI with `Variable already declared: punto` (the editor's log, 2026-12-09). `tools/lib/asvr-inline.js` now appends the port's tag to each name it declares (`punto` -> `puntoAsv`), in the declaration and in the block (members, strings and comments are left alone; `node tools/lib/asvr-inline.js` checks it). Rebuilt and checked with the tool's own script checks; **not played** (the compile error is the game's: read `imperivm-mod.log` for `Variable already declared` after loading the profile).

## Orders the classes name (2026-12-29, `tools/command-refs.js`)

`Unknown Command: robo` (1 class) and `revitalize` (1 class). PROVEN in the files: the SDK's `clone-civilization.js` with `--all-orders` copied the mod's orders under a name of its own (`robo Acarthage`, `revitalize Agaul`: `civs/*.json` `alias.commands`) but left the classes' `<defaultcmd>` with the mod's name, which nothing defines any more (`AcaShaman`, `AgaDruid`). The same happened in the Legacy port (`revitalize Lbritain`). `tools/lib/class-orders.js` (step 6b of `tools/asvrmod-vii.js`) makes the classes name the copy, only when the mod's name is defined nowhere else.

**Liberties** (not taken verbatim from the original):
- **`method="revitalize"` added** to `revitalize Agaul`: the mod's order has no `method`, so the engine takes the order's name as the method (research, `CCmdDesc +0x24`); the copy's name is no longer the `<method sig="revitalize">` of the druid. (`robo Acarthage` already has `method="robo"`.) The same kind of copy without `method` exists in every cloned port (35 in this one whose base name is a `sig` of a class, e.g. `b_ghoul_summoning Abritain`); not touched here (GUESS: the 25 `Cmd Not resolved to method` lines of the match log come from them).
- **Not tried in game**: the Gaul druid's heal and the Carthaginian shaman's life steal, by button or by right click.

## Left out, revised (2026-12-29: everything the mod brings is ported)

The rule agreed with the maintainer: everything the mod brings is ported; what clashes with the game gets a name of its own or goes in the pack's ruleset layer. Only junk, languages the game lacks, the old engine's tricks, duplicates, the author's own tools and files nothing names stay out, each with a reason of the closed list in `extras/asvrmod-vii-civs/audit.json` (`why`: junk, language, old-engine-trick, duplicate-of-shipped, author-tool, unreferenced + `proof`; `node tools/audit-completeness.js asvrmod-vii-civs --strict` fails on any other). What the earlier ports left out for other reasons ("it would replace the game's", "nobody worked it out") is ported now. Labels: PROVEN = a tool printed it or I read it in the file; GUESS = not checked. Nothing here was tried in the game.

- **Game modes 6, 9, 10 and starting bonuses 004, 005** (El Jüsticiero Misteryoso's, signed "No plagiar"; maintainer's decision 2026-12-29): in the ruleset layer whole under names and numbers of their own (`20 DESTRUCCION (ASVR)`, `21 PORTUACION (ASVR)`, `22 REY DE LOS BANDIDOS (ASVR)`, bonuses `040 WEALTH (ASVR)`, `041 PEOPLE (ASVR)`); credited in `mod.json`.
- **Menu INIs**: 9 patches (conquestgame, creditsmenu, gameoptions, loadgame, loadgamefrommainmenu, mpgamemenu, mpmenu, preadventuremenu, profile), the mod's changes against 1.40 (`tools/menu-edits.js`); the skin's pictures `CARGAR`, `HELP`, `OPTIONS`, `CONQUESTDEFAULT` are in the layer. Not tried in the game.
- `Punto` class and the `arow2.cur` cursor: `unreferenced` with the grep proof in `audit.json`.
- **Orders the SDK's clone renamed keep their method** (PROVEN, decompilation of the engine: an order with no `method` takes its name as method and looks it up in the unit's class, `CCmdRegistry::OnXmlStartElement` 004f2240, `ExecuteCommandOnObjList` 004ef3d0, `FindMethodScript` 0059ad40; `heal Cgwarimperial` is a method no class has: the order did nothing and `vxlog.log` said ` Cmd Not resolved to method`). `tools/lib/order-methods.js` adds `method="<old name>"` to every renamed copy (run by `tools/lib/clone-civs.js`); the commands of this pack were rebuilt with it. Orders that still have no method are the game's own (`to_teuton_rider`...) or the mod's own misspellings.
- **Credits**: `credits/<language>.txt` for the engine's Credits screen (`tools/credits.js`, `tools/lib/mod-credits.js`): only the mod's own lines of its `CREDITS.TXT`, verbatim, and its `COPYRIGHTS.TXT` line when it is not the game's; the game's own credits that surround them are not copied. `mod.json` authors were completed from them. The SDK validator accepts the folder (0 errors).

## Ruleset clashes (2026-12-29)

With ONE ruleset in use the Content screen compares that pack's root and ruleset with the roots of the other packs; `tools/check-compat.js` (second section) now does the same, and agrees with the engine's own code (`tools/engine-probe/`).

- `STONEHENGE_{ESTERTOR,LOCURA,SUICIDIO,TORMENTA}{,_DISPATCH,_VERIFY}.VS` of the root had the same paths as the MCI's ruleset with other bytes: with the MCI's ruleset in use the Content screen said "use only one". They are `..._asv.VS` now (`tools/lib/ported-patch.js` `tagCollisions` compares with the other ports' rulesets; `settleCollisions` runs it again after `tagNames`, which rewrote the dispatch and verify scripts); the layer's `STONEHENGE.SC.XML` and the commands patch follow. MEASURED (`tools/check-compat.js`, agrees with the engine's own `ClashAnalyze`): 0 "use only one" pairs with any of the 13 rulesets in use. Not tried in game.

## Menu skin: the in-game pictures moved into the ruleset (2026-12-30)

**18 of the 20 pictures of `UI/MENU/`** moved to `rulesets/asvrmod-vii/UI/MENU/`. `FOOD.BMP` and `PEOPLE.BMP` stay in the root (the game has no such names; `patches/menuini/MPGAMEMENU.INI` names them). The two whole INIs (`DATA/INTERFACE/MENU/MAINMENU.INI`, `MENUBACK.INI`) are the main menu's shell: they stay where they are and the engine does not use them.

Why (maintainer's decision): `UI/MENU/` is not only menus, it also draws in-game dialogs (`menures/frame.bmp`, buttons), and the engine lets a package's root carry whole files there (`RootIsMenuSkin`: `data/interface/menu/`, `ui/menu/`), so a mod that was merely enabled reskinned everybody's game. The look goes with the mod's ruleset now: `tools/lib/skin-to-ruleset.js`, the last step of the build, moves into `rulesets/asvrmod-vii/` the root files of those two folders that the game has at the same path with other bytes. It stays in the root: what the game does not have by name (only the mod's own INIs name it) and the main menu's shell (`mainmenu*.ini`, `menuback*.ini`, `menubackground*`, `logo*`, `menu_16_9`, `menu_4_3`), which the engine passes over in a root and in a layer alike (`IsMenuShellFile`), so the main menu is the same as before. The menu INI patches (`patches/menuini/`, `patches/DATA/INTERFACE/MENU/TEMPLATE.INI`) did not move: the engine applies `data/interface/` patches whatever the ruleset is.

- **Proven (read in the engine and the files)**: `RoOpen` and `PatchWalk` skip the shell files wherever they are; a layer's loose files are mounted when its ruleset is in use (`mods_mount.cpp`, `add(layer->loosePaths ...)`); the build log says how many files moved; `audit-completeness.js --strict` and `validate-mod.js --game` give 0 errors.
- **Measured**: the files that moved, by md5 against `originals/game-data/paks` (the list is in the build log: `menu skin: N files ...`).
- **Not tried in the game**: that the dialogs of a match show the mod's frame and buttons only with the ruleset on and the game's own without it; that the menu screens look right with the INI patches and without the pictures (ruleset off): the patches move layout keys, not pictures, but nobody has looked.
