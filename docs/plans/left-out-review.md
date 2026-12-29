# Left-out review of the 13 big packs (rule: everything the mod brings is ported)

One row per group of DROPPED-ON-PURPOSE rows of each pack's audit (`extras/<id>/INVENTORY`). Verdict: OUT = stays out for a reason of the closed list (junk, language, old-engine-trick, duplicate-of-shipped, author-tool, unreferenced); PORT = to be ported; CHECK = read the file first; DECIDE = no closed reason fits, parent decides.

## asvrmod-vii-civs

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 21 | ui-art: `BUILDINGS/MERCADOARCANO/Thumbs.db`… | OUT | junk — Windows/editor leftover |
| 9 | menu-ini: `DATA/INTERFACE/MENU/CONQUESTGAME.INI`… | **PORT** | menu INIs as skin patches (menuini/) — keys the skin changes |
| 4 | menu-skin-art: `CURRENTLANG/CARGAR.bmp`… | **PORT** | menu skin art (skin layer) — class 3 art, no collision |
| 4 | game-mode: `DATA/GAMESCRIPTS/1 ELIMINATION.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | meta: `4gb_patch.exe`… | OUT | junk — executable |
| 3 | game-mode: `DATA/GAMESCRIPTS/10 REY DE LOS BANDIDOS.VS`… | **DECIDE** | permission (other author: no plagiar) — author asks not to copy; layer already carries Legacy's modes |
| 3 | script-subai: `DATA/SUBAI/ACTIVATE_HERO_SKILL.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | entity: `UNITS/TARCHER/TARCHER.ENT.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | game-bonus: `DATA/BONUSSCRIPTS/004 WEALTH.VS`… | **DECIDE** | permission (other author: no plagiar) — author asks not to copy; layer already carries Legacy's modes |
| 1 | menu-skin-art: `CURRENTLANG/CONQUESTDEFAULT.BMP`… | **PORT** | menu skin art (skin layer) — class 3 art, no collision |
| 1 | other: `CURRENTLANG/CREDITS.TXT`… | **DECIDE** | credits text — replaces HD's credits for everybody; no closed kind covers it |
| 1 | script-ai: `DATA/AI/GS_CAPTURE.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | class: `DATA/CLASSES/PUNTO.SC.XML`… | OUT | unreferenced — names an entity nobody ships (validate-mod error) |
| 1 | class: `DATA/CLASSES/WAGON.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | script-subai: `DATA/SUBAI/STONEHENGE_STARVATION.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | other: `NOTAS.txt`… | OUT | author-tool — author's notes |
| 1 | ui-art: `UI/CURSORS/arow2.cur`… | **CHECK** | cursor — HD has same path? layer or own name |
| 1 | sprite-store: `rle.mmp`… | OUT | duplicate-of-shipped — sprites resolved to .rle files |

## caesar-mod-civs

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 448 | other: `Local/czech/CREDITS.TXT`… | OUT | language — Czech is not a game language |
| 17 | other: `CHANGELOG_ENG.txt`… | OUT | author-tool — author's tools/changelogs |
| 6 | script-subai: `DATA/SUBAI/RARENA_ENABLE_OR_DISABLE_CMD.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 2 | menu-ini: `DATA/INTERFACE/MENU/OB_LOBBY.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | class-neutral: `DATA/CLASSES/DESTLOCK.SC.XML`… | OUT | duplicate-of-shipped — same class, entity path case only |
| 1 | commands: `DATA/COMMANDS/RTOWNHALL_CHOICE.XML`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 1 | table: `DATA/COUNTERUNITS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | sound-entity: `DATA/SOUND ENTITIES/DESKTOP.INI`… | OUT | junk — Windows/editor leftover |
| 1 | other: `Local/english/SPLASH.INI`… | **PORT** | intro movie + SPLASH.INI (skin layer) — Caesar intro |
| 1 | movie: `Movies/Intro.avi`… | **PORT** | intro movie + SPLASH.INI (skin layer) — Caesar intro |
| 1 | entity: `UI/DEBUG/DESTLOCK.ENT.XML`… | OUT | duplicate-of-shipped — same marker re-saved |

## cgwar

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 32 | member: `Packs/RandomMapSettlements.bfhp::Maps/1/Notes.xml`… | **PORT** | random-map settlements the pack lacks — ruleset/own towns |
| 28 | meta: `BUILDINGS/FREE_HOUSE01/Thumbs.db`… | OUT | junk — Windows/editor leftover |
| 26 | member: `Adventures/GreatBattles/5_Great_Battles_Britain.bfhp::Local/TempLangua`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 24 | member: `Adventures/GreatBattles/6_Great_Battles_Danube.bfhp::Local/TempLanguag`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 15 | member: `Adventures/GreatChallenges/2_Great_loses_Spain.BFHP::Maps/2/Sequences/`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 14 | member: `Adventures/GreatChallenges/3_Great_Losses_Egypt.bfhp::Maps/1/Sequences`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 14 | member: `Adventures/GreatChallenges/5_Great_Loses_German.BFHP::Maps/2/Sequences`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 13 | member: `Adventures/GreatChallenges/6_Great_loses_Boudicca.BFHP::Maps/1/Sequenc`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 12 | member: `Adventures/GreatChallenges/1_Great_Losses_Rome.BFHP::Maps/1/Sequences/`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 11 | member: `Adventures/GreatBattles/3_Great_Battles_Alesia.bfhp::Maps/5/Sequences/`… | **PORT** | cgwar 8 adventures — own names (Great Battles/Challenges) |
| 8 | map: `Adventures/GreatBattles/3_Great_Battles_Alesia.bfhp`… | **PORT** | cgwar 8 adventures — own names |
| 2 | menu-ini: `DATA/INTERFACE/MENU/CONQUESTGAME.INI`… | **CHECK** | menu INIs 1024x768 — diff vs HD; patch the keys that matter or OUT old-engine-trick with proof |
| 1 | script-subai: `DATA/SUBAI/Technology_of_Rome_Buildings.vs`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 1 | map-pack: `Packs/RandomMapSettlements.bfhp`… | **PORT** | random-map settlements the pack lacks — ruleset |
| 1 | sprite-store: `rle.mmp`… | OUT | duplicate-of-shipped — sprites resolved to .rle files |

## community-mod-civs

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 6 | menu-ini: `DATA/INTERFACE/MENU/GSCHAT.INI`… | **PORT** | menu INIs as skin patches (menuini/) — keys the skin changes |
| 3 | script-subai: `DATA/SUBAI/CHARITY_OF_CERES_BEHAVIOR.VS`… | OUT | unreferenced — no class/order/script names them (proof in NOTES) |
| 2 | meta: `.fingerprint`… | OUT | author-tool — package metadata (extras mod.json) |
| 2 | meta: `DATA/COMMANDS/HERO.XML.bak`… | OUT | junk — Windows/editor leftover |
| 2 | skin-text: `Local/italian/TIPS.XML`… | **DECIDE** | TIPS in a language HD has — engine #55 |
| 1 | class: `DATA/CLASSES/GHERO7A.SC .XML`… | undefined |  — space-in-name class |
| 1 | class: `DATA/CLASSES/RCATAPULT.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |

## greek-civilization-mod

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 35 | sound-entity: `DATA/SOUND ENTITIES/VOICEBVIKINGLORD.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 22 | voice: `Local/czech/voices/cmaceman/you're the boss.wav`… | OUT | language — Czech is not a game language |
| 19 | script-ai: `DATA/AI/_TEUTON/AI.INI`… | OUT | unreferenced — no class/script/AI.INI names _TEUTON (grep proof) |
| 18 | script-subai: `DATA/SUBAI/BTAVERN_ENABLE_OR_DISABLE_CMD.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 15 | other: `Local/english/SPLASH.INI`… | OUT | old-engine-trick — needs the package's engine fork |
| 9 | menu-ini: `DATA/INTERFACE/MENU/CREDITSMENU.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 5 | game-mode: `DATA/GAMESCRIPTS/1 ELIMINATION.VX`… | OUT | old-engine-trick — needs the package's engine fork |
| 3 | script-ai: `DATA/AI/TS_PROMETACTIC.VS`… | **PORT** | Roman/other tactics of the mod (greek-4-2.js wiring) — clones keep no tactic of the mod |
| 3 | class: `DATA/CLASSES/BASEHOUSE.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | interface-list: `DATA/INTERFACE/EDITOR/CMDBAREDITOR.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | commands: `DATA/COMMANDS/CHT_SCELTA_CARTAGINE.XML`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 2 | script-item: `DATA/ITEMSCRIPTS/HORN OF VICTORY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | script-subai: `DATA/SUBAI/CTOWNHALL_CAPTURED_BY_AI.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 2 | member: `Scenarios/00_Ludus_Martis.BFHP::Maps/1/Sequences/seq31.vs`… | **PORT** | Ludus Martis (4.2) own-name map — own name |
| 1 | sound-entity: `DATA/SOUND ENTITIES/DESKTOP.INI`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `DATA/SUBAI/HERO_SET_FINAL_PARTY_ORIENTATION.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | menu-skin-art: `currentlang/ADVENTUREDEFAULT.BMP`… | **PORT** | menu skin art (skin layer) — class 3 art, no collision |
| 1 | meta: `mod.json`… | OUT | author-tool — package metadata (extras mod.json) |

## greek-mod-1-8

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 35 | sound-entity: `DATA/SOUND ENTITIES/VOICEBVIKINGLORD.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 27 | script-subai: `DATA/SUBAI/HERO_ATTACK.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 19 | class: `DATA/CLASSES/BASEHOUSE.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 13 | meta: `MAPOBJECTS/EUROPE/COLOSSEUM/COLOSSEUM.PASS.BAK`… | OUT | junk — Windows/editor leftover |
| 9 | menu-ini: `DATA/INTERFACE/MENU/ADVENTUREMENU.INI`… | **CHECK** | menu INIs 1024x768 — diff vs HD; patch the keys that matter or OUT old-engine-trick with proof |
| 6 | script-subai: `DATA/SUBAI/RARENA_ENABLE_OR_DISABLE_CMD.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 5 | commands: `DATA/COMMANDS/BBARRACKS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 4 | script-ai: `DATA/AI/CALCGAIKAPRIORITY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 4 | script-item: `DATA/ITEMSCRIPTS/FINGER OF DEATH.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | menu-ini: `DATA/INTERFACE/MENU/MPCHAT.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | ini: `DATA/SKILLS.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | commands: `DATA/COMMANDS/RHT_SCELTA_ROMA.XML`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 1 | table: `DATA/COUNTERUNITS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | sound-entity: `DATA/SOUND ENTITIES/DESKTOP.INI`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `DATA/SUBAI/@ FIND WORD.PY`… | OUT | author-tool — author helper |

## greek-mod-2-3

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 35 | sound-entity: `DATA/SOUND ENTITIES/VOICEBVIKINGLORD.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 22 | script-subai: `DATA/SUBAI/HERO_ATTACK.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 11 | class: `DATA/CLASSES/BASEHOUSE.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 6 | script-subai: `DATA/SUBAI/RARENA_ENABLE_OR_DISABLE_CMD.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 4 | script-ai: `DATA/AI/CALCGAIKAPRIORITY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | commands: `DATA/COMMANDS/BBARRACKS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | menu-ini: `DATA/INTERFACE/MENU/MPCHAT.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | script-item: `DATA/ITEMSCRIPTS/HORN OF VICTORY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | ini: `DATA/SKILLS.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | script-ai: `DATA/AI/TS_MROMETACTIC3.VS`… | **PORT** | Roman/other tactics of the mod (greek-4-2.js wiring) — clones keep no tactic of the mod |
| 1 | other: `DATA/CLASSES/CBARRACKS.XML`… | OUT | duplicate-of-shipped — stray copy; twin shipped at its right folder |
| 1 | commands: `DATA/COMMANDS/RHT_SCELTA_ROMA.XML`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 1 | table: `DATA/COUNTERUNITS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | sound-entity: `DATA/SOUND ENTITIES/DESKTOP.INI`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `DATA/SUBAI/@ FIND WORD.PY`… | OUT | author-tool — author helper |
| 1 | script-subai: `DATA/SUBAI/RTOWNHALL_CAPTURED_BY_AI.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |

## greek-mod-2-5-3

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 35 | sound-entity: `DATA/SOUND ENTITIES/VOICEBVIKINGLORD.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 19 | script-ai: `DATA/AI/_TEUTON/AI.INI`… | OUT | unreferenced — no class/script/AI.INI names _TEUTON (grep proof) |
| 17 | script-subai: `DATA/SUBAI/HERO_FORMATION_MENU_VERIFY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 13 | class: `DATA/CLASSES/BASEHOUSE.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 6 | script-subai: `DATA/SUBAI/RARENA_ENABLE_OR_DISABLE_CMD.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 3 | script-ai: `DATA/AI/HEROSKILL DEFAULT.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | menu-ini: `DATA/INTERFACE/MENU/MPCHAT.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | commands: `DATA/COMMANDS/MBARRACKS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | script-item: `DATA/ITEMSCRIPTS/HORN OF VICTORY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | script-ai: `DATA/AI/TS_MROMETACTIC3.VS`… | **PORT** | Roman/other tactics of the mod (greek-4-2.js wiring) — clones keep no tactic of the mod |
| 1 | commands: `DATA/COMMANDS/RHT_SCELTA_ROMA.XML`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 1 | sound-entity: `DATA/SOUND ENTITIES/DESKTOP.INI`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `DATA/SUBAI/@ FIND WORD.PY`… | OUT | author-tool — author helper |
| 1 | meta: `DATA/SUBAI/ATTACK_INDEPENDENT_VERIFY.VS.BAK`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `DATA/SUBAI/RTOWNHALL_CAPTURED_BY_AI.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |

## greek-mod-2-6-1

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 35 | sound-entity: `DATA/SOUND ENTITIES/VOICEBVIKINGLORD.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 19 | script-ai: `DATA/AI/_TEUTON/AI.INI`… | OUT | unreferenced — no class/script/AI.INI names _TEUTON (grep proof) |
| 11 | class: `DATA/CLASSES/BASEHOUSE.SC.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 6 | script-subai: `DATA/SUBAI/RARENA_ENABLE_OR_DISABLE_CMD.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 5 | script-ai: `DATA/AI/TS_BRITISHTACTIC2.VS`… | **PORT** | Roman/other tactics of the mod (greek-4-2.js wiring) — clones keep no tactic of the mod |
| 3 | menu-ini: `DATA/INTERFACE/MENU/MPCHAT.INI`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | commands: `DATA/COMMANDS/MBARRACKS.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | script-item: `DATA/ITEMSCRIPTS/HORN OF VICTORY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 2 | script-subai: `DATA/SUBAI/HERO_FORMATION_MENU_VERIFY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | script-ai: `DATA/AI/TS_BRITISHTACTIC.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | commands: `DATA/COMMANDS/RHT_SCELTA_ROMA.XML`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |
| 1 | sound-entity: `DATA/SOUND ENTITIES/DESKTOP.INI`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `DATA/SUBAI/@ FIND WORD.PY`… | OUT | author-tool — author helper |
| 1 | script-subai: `DATA/SUBAI/RTOWNHALL_CAPTURED_BY_AI.VS`… | OUT | old-engine-trick — Rome/Carthage branch choice; each branch is a civilization |

## imperivm-legacy

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 560 | member: `Adventures/Tutorial.BFHP::Local/English/Maps/2/conversations/cnv0.conv`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 499 | member: `Adventures/Basic_Tutorial.BFHP::Local/English/Maps/1/conversations/cnv`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 418 | voice: `CURRENTLANG/VOICES/BBOWMAN/1.WAV`… | **PORT** | legacy voices — 238 lines HD lacks; 180 identical to HD (duplicate) |
| 81 | member: `Adventures/Naval_Tutorial.BFHP::Local/Italian/Maps/1/conversations/cnv`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 34 | member: `Scenarios/[LM]Map_2.BFHP::Maps/1/Notes.xml`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 34 | member: `Scenarios/[LM]Map_5.BFHP::Maps/1/Notes.xml`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 33 | member: `Scenarios/[LM]Map_1.BFHP::Maps/1/Notes.xml`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 33 | member: `Scenarios/[LM]Map_3.BFHP::Maps/1/Notes.xml`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 33 | member: `Scenarios/[LM]Map_4.BFHP::Maps/1/Notes.xml`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 33 | member: `Scenarios/[LM]Map_6.BFHP::Maps/1/Notes.xml`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 19 | script-ai: `DATA/AI/_TEUTON/AI.INI`… | OUT | unreferenced — no class/script/AI.INI names _TEUTON (grep proof) |
| 12 | map: `Adventures/GreatBattles/1_Great_Battles_Zama.bmp`… | **PORT** | legacy adventure pictures — own names |
| 11 | map: `Adventures/Basic_Tutorial.BFHP`… | **PORT** | legacy tutorials + [LM] scenarios — own names, Legacy classes |
| 9 | meta: `MINIMAP/ZOOM16/TERRAIN/AUTUMN/THUMBS.DB`… | OUT | junk — Windows/editor leftover |
| 3 | other: `CURRENTLANG/SPLASH.INI`… | OUT | junk — installer update info / launcher strings |
| 1 | skin-text: `CURRENTLANG/TIPS.XML`… | **DECIDE** | TIPS in a language HD has — engine #55 |
| 1 | script-subai: `DATA/SUBAI/VILLAGE_TRIBUTEFOOD.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | script-subai: `DATA/SUBAI/VILLAGE_TRIBUTEFOOD_VERIFY.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |

## mci

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 25 | meta: `Adventures/Thumbs.db`… | OUT | junk — Windows/editor leftover |
| 3 | game-mode: `DATA/GAMESCRIPTS/10 ZONA TEUTONA.VS`… | **DECIDE** | permission (other author: no plagiar) — author asks not to copy; layer already carries Legacy's modes |
| 3 | menu-skin-art: `UI/MENU/BONUSES.BMP`… | **DECIDE** | permission (other author: no plagiar) — author asks not to copy; layer already carries Legacy's modes |
| 3 | entity: `UNITS/TARCHER/TARCHER.ENT.XML`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 3 | movie: `movies/Cesar_vs_Mixt.avi`… | **PORT** | MCI 3 movies — own folder |
| 2 | skin-text: `CURRENTLANG/HELP.XML`… | **PORT** | MCI help.xml (own pages) ; tips -> DECIDE — AGENTS: own pages fine |
| 2 | game-bonus: `DATA/BONUSSCRIPTS/004 WEALTH.VS`… | **DECIDE** | permission (other author: no plagiar) — author asks not to copy; layer already carries Legacy's modes |
| 2 | script-subai: `DATA/SUBAI/UNIT_ATTACH.VS`… | OUT | duplicate-of-shipped — mod left it as the 1.40 base; HD's version is the game's |
| 1 | table: `DATA/COPYRIGHTS.TXT`… | **DECIDE** | credits text — replaces HD's credits for everybody; no closed kind covers it |
| 1 | interface-list: `DATA/INTERFACE/COMBO/ITEMICONS.INI`… | **CHECK** | ITEMICONS editor list — does anything in HD read COMBO/? |
| 1 | menu-ini: `DATA/INTERFACE/MENU/MPGAMEMENU.INI`… | **DECIDE** | permission (other author: no plagiar) — author asks not to copy; layer already carries Legacy's modes |
| 1 | sprite-store: `rle.mmp`… | OUT | duplicate-of-shipped — sprites resolved to .rle files |

## mediterranevm-3-6

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 53 | voice: `Currentlang/Voices/CHERO/1.WAV`… | OUT | unreferenced — voice lines nothing plays (proof: build list) |
| 31 | voice: `Currentlang/Voices/BDRUID/1.wav`… | OUT | unreferenced — voice lines nothing plays (proof: build list) |
| 25 | member: `Packs/temp000.BFHP::Maps/1/Terrain.decor.grid`… | **CHECK** | temp000 pack — a map the author left; is it playable? |
| 9 | meta: `Minimap/ZOOM16/TERRAIN/AUTUMN/THUMBS.DB`… | OUT | junk — Windows/editor leftover |
| 5 | member: `Packs/RandomMapSettlements.bfhp::Maps/1/Terrain.decor.grid`… | **PORT** | random-map settlements the pack lacks — ruleset/own towns |
| 1 | pack: `Packs/RandomMapSettlements.bfhp`… | **PORT** | random-map settlements the pack lacks — ruleset |
| 1 | pack: `Packs/temp000.BFHP`… | **CHECK** | temp000 pack — a map the author left; is it playable? |
| 1 | other: `Settings.ini`… | OUT | junk — old install's settings |
| 1 | sprite-store: `rle.mmp`… | OUT | duplicate-of-shipped — sprites resolved to .rle files |

## mediterranevm-alpha

| Files | Entry | Verdict | Reason kind / item |
|---:|---|---|---|
| 41 | voice: `Currentlang/Voices/BDRUID/1.wav`… | OUT | unreferenced — voice lines nothing plays (proof: build list) |
| 25 | voice: `Currentlang/Voices/BBOWMAN/LONGBOWMAN.txt`… | OUT | junk — author's .txt notes beside voices |
| 21 | voice: `Currentlang/Voices/CHERO/A GOOD OMEN!.sfk`… | OUT | junk — Sound Forge .sfk peak files |
| 2 | voice: `Currentlang/Voices/BMALEVILLAGER/4.WAV`… | OUT | unreferenced — voice lines nothing plays (proof: build list) |
| 1 | meta: `Buildings/HOUTPOST/HOUTPOST.PASS.bak`… | OUT | junk — Windows/editor leftover |
| 1 | script-subai: `Data/Commands/FISHERMANENTER.VS`… | OUT | duplicate-of-shipped — twin shipped in DATA/SUBAI |
| 1 | sprite-store: `rle.mmp`… | OUT | duplicate-of-shipped — sprites resolved to .rle files |
