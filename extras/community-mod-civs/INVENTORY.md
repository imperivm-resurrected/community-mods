# community-mod-civs: completeness audit

Original: `.scratch/audit/community-mod-civs/orig/Community Mod`. Port: `ported/community-mod-civs` (2470 files, with a ruleset layer). Tags: cm. Made by `tools/audit-completeness.js`; `INVENTORY.csv` has one row per file and per container member (columns in docs/TOOLS.md).

## 1. Totals

| status | files | members |
|---|---|---|
| CLONED | 1390 | 0 |
| SHIPPED-AS-IS | 166 | 808 |
| IDENTICAL-TO-HD | 46 | 1288 |
| GLOBAL | 427 | 0 |
| DROPPED-ON-PURPOSE | 17 | 0 |
| **UNCLASSIFIED** | 0 | 0 |
| **sum** | **2046** | **2096** |

UNCLASSIFIED: **0** (of which LOST, a file of the original with no twin in the port and no explanation: **0**). The audit passes.

## 2. By kind and status

| status | kind | files | members |
|---|---|---|---|
| CLONED | class | 146 | 0 |
| CLONED | class-base | 13 | 0 |
| CLONED | commands | 17 | 0 |
| CLONED | entity | 126 | 0 |
| CLONED | script-ai | 8 | 0 |
| CLONED | script-item | 12 | 0 |
| CLONED | script-subai | 117 | 0 |
| CLONED | sound | 6 | 0 |
| CLONED | sound-entity | 9 | 0 |
| CLONED | ui-art | 375 | 0 |
| CLONED | voice | 561 | 0 |
| SHIPPED-AS-IS | class-new | 1 | 0 |
| SHIPPED-AS-IS | conquest | 2 | 0 |
| SHIPPED-AS-IS | map | 30 | 0 |
| SHIPPED-AS-IS | map-member | 0 | 808 |
| SHIPPED-AS-IS | menu-ini | 10 | 0 |
| SHIPPED-AS-IS | menu-skin-art | 3 | 0 |
| SHIPPED-AS-IS | randommap-art | 105 | 0 |
| SHIPPED-AS-IS | randommap-table | 15 | 0 |
| IDENTICAL-TO-HD | class-neutral | 1 | 0 |
| IDENTICAL-TO-HD | commands | 2 | 0 |
| IDENTICAL-TO-HD | map-member | 0 | 1288 |
| IDENTICAL-TO-HD | ui-art | 43 | 0 |
| GLOBAL | class-neutral | 33 | 0 |
| GLOBAL | commands | 13 | 0 |
| GLOBAL | game-mode | 6 | 0 |
| GLOBAL | ini | 2 | 0 |
| GLOBAL | ini-const | 1 | 0 |
| GLOBAL | interface-list | 2 | 0 |
| GLOBAL | items | 1 | 0 |
| GLOBAL | map | 3 | 0 |
| GLOBAL | map-pack | 2 | 0 |
| GLOBAL | mapobject-art | 36 | 0 |
| GLOBAL | menu-skin-art | 1 | 0 |
| GLOBAL | other | 1 | 0 |
| GLOBAL | randommap-art | 14 | 0 |
| GLOBAL | randommap-table | 1 | 0 |
| GLOBAL | script-ai | 1 | 0 |
| GLOBAL | script-item | 18 | 0 |
| GLOBAL | script-subai | 46 | 0 |
| GLOBAL | sound-entity | 4 | 0 |
| GLOBAL | table | 3 | 0 |
| GLOBAL | text-table | 3 | 0 |
| GLOBAL | ui-art | 5 | 0 |
| GLOBAL | voice | 231 | 0 |
| DROPPED-ON-PURPOSE | class | 2 | 0 |
| DROPPED-ON-PURPOSE | menu-ini | 6 | 0 |
| DROPPED-ON-PURPOSE | meta | 4 | 0 |
| DROPPED-ON-PURPOSE | script-subai | 3 | 0 |
| DROPPED-ON-PURPOSE | skin-text | 2 | 0 |

## 3. Art class and where it must live

Class 1: art of a civilization or with names of its own (root). 2: global in-game art/sound/text at a path of the game (the ruleset layer). 3: outside the match, the menu skin (root until the engine has skins, #55). Blank: not art.

| art class | lives in | status | rows |
|---|---|---|---|
| 1 | root | CLONED | 1077 |
| 1 | root | SHIPPED-AS-IS | 105 |
| 2 | - | IDENTICAL-TO-HD | 43 |
| 2 | rulesets/community-mod-civs/ | GLOBAL | 278 |
| 3 | - | DROPPED-ON-PURPOSE | 8 |
| 3 | skins/community-mod-civs/ (root until #55) | GLOBAL | 1 |
| 3 | skins/community-mod-civs/ (root until #55) | SHIPPED-AS-IS | 13 |

| lives in (all rows) | rows |
|---|---|
| - | 1351 |
| root | 2351 |
| rulesets/community-mod-civs/ | 426 |
| skins/community-mod-civs/ (root until #55) | 14 |

### Skin (class 3): 22 rows

- `DATA/INTERFACE/MENU/CONQUESTGAME.INI` SHIPPED-AS-IS -> patches/menuini/CONQUESTGAME.INI
- `DATA/INTERFACE/MENU/CONQUESTMENU.INI` SHIPPED-AS-IS -> patches/menuini/CONQUESTMENU.INI
- `DATA/INTERFACE/MENU/GSCHAT.INI` DROPPED-ON-PURPOSE
- `DATA/INTERFACE/MENU/INGAMECHAT.INI` DROPPED-ON-PURPOSE
- `DATA/INTERFACE/MENU/MAINMENU.INI` SHIPPED-AS-IS -> patches/menuini/MAINMENU.INI
- `DATA/INTERFACE/MENU/MAINMENU_SCROLLING.INI` DROPPED-ON-PURPOSE
- `DATA/INTERFACE/MENU/MENUBACK.INI` SHIPPED-AS-IS -> patches/menuini/MENUBACK.INI
- `DATA/INTERFACE/MENU/MPCHAT.INI` SHIPPED-AS-IS -> patches/menuini/MPCHAT.INI
- `DATA/INTERFACE/MENU/MPGAMEMENU.INI` SHIPPED-AS-IS -> patches/menuini/MPGAMEMENU.INI
- `DATA/INTERFACE/MENU/MPMENU.INI` SHIPPED-AS-IS -> patches/menuini/MPMENU.INI
- `DATA/INTERFACE/MENU/PREADVENTUREMENU.INI` SHIPPED-AS-IS -> patches/menuini/PREADVENTUREMENU.INI
- `DATA/INTERFACE/MENU/PROFILE.INI` SHIPPED-AS-IS -> patches/menuini/PROFILE.INI
- `DATA/INTERFACE/MENU/SELECTMAP.INI` DROPPED-ON-PURPOSE
- `DATA/INTERFACE/MENU/SETTINGS.INI` DROPPED-ON-PURPOSE
- `DATA/INTERFACE/MENU/TEMPLATE.INI` SHIPPED-AS-IS -> patches/DATA/INTERFACE/MENU/TEMPLATE.INI
- `DATA/INTERFACE/MENU/_GUIDE.INI` DROPPED-ON-PURPOSE
- `Local/italian/TIPS.XML` DROPPED-ON-PURPOSE
- `Local/spanish/TIPS.XML` DROPPED-ON-PURPOSE
- `UI/MENU/CHATBUTTON1.BMP` SHIPPED-AS-IS -> UI/MENU/CHATBUTTON1.BMP
- `UI/MENU/CHATBUTTON2.BMP` SHIPPED-AS-IS -> UI/MENU/CHATBUTTON2.BMP
- `UI/MENU/CHATBUTTON3.BMP` SHIPPED-AS-IS -> UI/MENU/CHATBUTTON3.BMP
- `currentlang/CONQUESTDEFAULT.BMP` GLOBAL -> rulesets/community-mod/currentlang/CONQUESTDEFAULT.BMP

## 4. GLOBAL: what a ruleset layer carries

427 rows, 427 with a copy in a layer of the port.

| path | kind | class | carried | note |
|---|---|---|---|---|
| `Adventures/GreatBattles/1_Great_Battles_Zama.bmp` | map | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Adventures/GreatBattles/1_Great_Battles_Zama.bmp |
| `Adventures/GreatBattles/5_Great_Battles_Britain.bmp` | map | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Adventures/GreatBattles/5_Great_Battles_Britain.bmp |
| `Adventures/Tutorial.BMP` | map | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Adventures/Tutorial.BMP |
| `DATA/AI/AIOSENDSQUAD.VS` | script-ai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/AI/AIOSENDSQUAD.VS (bytes differ: the build edited it) |
| `DATA/CLASSES/BEAR.SC.XML` | class-neutral |  | layer | class Bear of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/BEAR.SC.XML |
| `DATA/CLASSES/BEARUNIT.SC.XML` | class-neutral |  | layer | class BearUnit of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/BEARUNIT.SC.XML |
| `DATA/CLASSES/BOAR.SC.XML` | class-neutral |  | layer | class Boar of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/BOAR.SC.XML |
| `DATA/CLASSES/BOARUNIT.SC.XML` | class-neutral |  | layer | class BoarUnit of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/BOARUNIT.SC.XML |
| `DATA/CLASSES/BOULDER.SC.XML` | class-neutral |  | layer | class Boulder of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/BOULDER.SC.XML |
| `DATA/CLASSES/DEADTREE.SC.XML` | class-neutral |  | layer | class DeadTree of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/DEADTREE.SC.XML |
| `DATA/CLASSES/DEER.SC.XML` | class-neutral |  | layer | class Deer of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/DEER.SC.XML |
| `DATA/CLASSES/EAGLESUMMONED.SC.XML` | class-neutral |  | layer | class EagleSummoned of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/EAGLESUMMONED.SC.XML |
| `DATA/CLASSES/FAKETOWER.SC.XML` | class-neutral |  | layer | class FakeTower of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/FAKETOWER.SC.XML |
| `DATA/CLASSES/HEN2.SC.XML` | class-neutral |  | layer | class Hen of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/HEN2.SC.XML |
| `DATA/CLASSES/LIONF.SC.XML` | class-neutral |  | layer | class LionF of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/LIONF.SC.XML |
| `DATA/CLASSES/LIONFUNIT.SC.XML` | class-neutral |  | layer | class LionFUnit of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/LIONFUNIT.SC.XML |
| `DATA/CLASSES/LIONM.SC.XML` | class-neutral |  | layer | class LionM of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/LIONM.SC.XML |
| `DATA/CLASSES/LIONMUNIT.SC.XML` | class-neutral |  | layer | class LionMUnit of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/LIONMUNIT.SC.XML |
| `DATA/CLASSES/MPEASANTMULTI.SC.XML` | class-neutral |  | layer | class MPeasantMulti of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/MPEASANTMULTI.SC.XML |
| `DATA/CLASSES/MULTIONE.SC.XML` | class-neutral |  | layer | class MultiOne of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/MULTIONE.SC.XML |
| `DATA/CLASSES/MULTIONESHIP.SC.XML` | class-neutral |  | layer | class MultiOneShip of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/MULTIONESHIP.SC.XML |
| `DATA/CLASSES/OAKSTUMP.SC.XML` | class-neutral |  | layer | class OakStump of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/OAKSTUMP.SC.XML |
| `DATA/CLASSES/SHIPBATTLE.SC.XML` | class-neutral |  | layer | class ShipBattle of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/SHIPBATTLE.SC.XML |
| `DATA/CLASSES/SHIPS.SC.XML` | class-neutral |  | layer | class ShipS of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/SHIPS.SC.XML |
| `DATA/CLASSES/SHRINE.SC.XML` | class-neutral |  | layer | class Shrine of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/SHRINE.SC.XML |
| `DATA/CLASSES/STONEHENGE.SC.XML` | class-neutral |  | layer | class Stonehenge of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/STONEHENGE.SC.XML |
| `DATA/CLASSES/STONEPILE.SC.XML` | class-neutral |  | layer | class StonePile of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/STONEPILE.SC.XML |
| `DATA/CLASSES/TOMBSTONE.SC.XML` | class-neutral |  | layer | class Tombstone of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/TOMBSTONE.SC.XML |
| `DATA/CLASSES/TOUTPOST.SC.XML` | class-neutral |  | layer | class TOutpost of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/TOUTPOST.SC.XML |
| `DATA/CLASSES/TREETRUNK.SC.XML` | class-neutral |  | layer | class TreeTrunk of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/TREETRUNK.SC.XML |
| `DATA/CLASSES/WAGONFOOD.SC.XML` | class-neutral |  | layer | class WagonFood of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WAGONFOOD.SC.XML |
| `DATA/CLASSES/WAGONGOLD.SC.XML` | class-neutral |  | layer | class WagonGold of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WAGONGOLD.SC.XML |
| `DATA/CLASSES/WELL2.SC.XML` | class-neutral |  | layer | class well2 of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WELL2.SC.XML |
| `DATA/CLASSES/WITCH HUT.SC.XML` | class-neutral |  | layer | class Witch hut of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WITCH HUT.SC.XML |
| `DATA/CLASSES/WOLF.SC.XML` | class-neutral |  | layer | class Wolf of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WOLF.SC.XML |
| `DATA/CLASSES/WOLFSUMMONED.SC.XML` | class-neutral |  | layer | class WolfSummoned of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WOLFSUMMONED.SC.XML |
| `DATA/CLASSES/WOLFUNIT.SC.XML` | class-neutral |  | layer | class WolfUnit of the game edited by the mod, carried in the ruleset layer: rulesets/community-mod/patches/DATA/CLASSES/WOLFUNIT.SC.XML |
| `DATA/COMMANDS/CATAPULT.XML` | commands |  | layer | 6 elements: 1 equal to the game's, 1 new (1 carried), 4 edits of the game's (2 carried); checked by name, the values of XML elements are not compared; 2 not carried (cmd:autofire [edit]; cmd:stop [edit]) |
| `DATA/COMMANDS/CBARRACKS.XML` | commands |  | layer | 10 elements: 2 equal to the game's, 2 new (2 carried), 6 edits of the game's (6 carried); checked by name, the values of XML elements are not compared; the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/COMMANDS/CTEMPLE.XML` | commands |  | layer | 7 elements: 5 equal to the game's, 1 new (1 carried), 1 edit of the game's (1 carried); checked by name, the values of XML elements are not compared; the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/COMMANDS/DRUID.XML` | commands |  | layer | 25 elements: 7 equal to the game's, 2 new (2 carried), 16 edits of the game's (16 carried); checked by name, the values of XML elements are not compared; the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/COMMANDS/ETEMPLEOFOSIRIS.XML` | commands |  | layer | 7 elements: 1 equal to the game's, 1 equal to the 1.40 base (HD's change stays), 1 new (1 carried), 4 edits of the game's (4 carried); checked by name, the values of XML elements are not compared; the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/COMMANDS/GATE.XML` | commands |  | layer | 5 elements: 1 equal to the game's, 0 new (0 carried), 4 edits of the game's (4 carried); checked by name, the values of XML elements are not compared; the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/COMMANDS/HERO.XML` | commands |  | layer | 23 elements: 10 equal to the game's, 1 new (1 carried), 12 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 12 not carried (cmd:stand_ground [edit]; cmd:form-line-menu [edit]; cmd:form-front-menu [edit]; cmd:form-block-menu [edit]; ...) |
| `DATA/COMMANDS/SHIP.XML` | commands |  | layer | 2 elements: 0 equal to the game's, 0 new (0 carried), 2 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 2 not carried (cmd:boardunit [edit]; cmd:unboardall [edit]) |
| `DATA/COMMANDS/SHIPYARD.XML` | commands |  | layer | 7 elements: 0 equal to the game's, 0 new (0 carried), 7 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 7 not carried (cmd:createfoodboat1 [edit]; cmd:createfoodboat2 [edit]; cmd:creategoldboat1 [edit]; cmd:creategoldboat2 [edit]; ...) |
| `DATA/COMMANDS/STONEHENGE.XML` | commands |  | layer | 6 elements: 4 equal to the game's, 1 new (1 carried), 1 edit of the game's (0 carried); checked by name, the values of XML elements are not compared; 1 not carried (cmd:soothing [edit]) |
| `DATA/COMMANDS/TAVERN.XML` | commands |  | layer | 47 elements: 8 equal to the game's, 3 new (3 carried), 36 edits of the game's (35 carried); checked by name, the values of XML elements are not compared; 1 not carried (cmd:repayloan [edit]) |
| `DATA/COMMANDS/UNIT.XML` | commands |  | layer | 27 elements: 14 equal to the game's, 2 new (2 carried), 11 edits of the game's (3 carried); checked by name, the values of XML elements are not compared; 8 not carried (cmd:explore [edit]; cmd:attach [edit]; cmd:patrol [edit]; cmd:capture [edit]; ...) |
| `DATA/COMMANDS/WAGON.XML` | commands |  | layer | 7 elements: 3 equal to the game's, 0 new (0 carried), 4 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 4 not carried (cmd:loadgold1 [edit]; cmd:loadgold2 [edit]; cmd:loadfood1 [edit]; cmd:loadfood2 [edit]) |
| `DATA/FORMATIONS.XML` | table |  | layer | 7 elements: 6 equal to the game's, 0 new (0 carried), 1 edit of the game's (0 carried); checked by name, the values of XML elements are not compared; 1 not carried (FormationClass:Line [edit]) |
| `DATA/GAMESCRIPTS/1 ELIMINATION.VS` | game-mode |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/GAMESCRIPTS/1 ELIMINATION.VS (bytes differ: the build edited it) |
| `DATA/GAMESCRIPTS/2 [CM] COMPETITIVE CONQUEST.VS` | game-mode |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/GAMESCRIPTS/2 [CM] COMPETITIVE CONQUEST.VS |
| `DATA/GAMESCRIPTS/3 [CM] COMPETITIVE TEMPO.VS` | game-mode |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/GAMESCRIPTS/3 [CM] COMPETITIVE TEMPO.VS |
| `DATA/GAMESCRIPTS/4 SCORE LIMIT.VS` | game-mode |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/GAMESCRIPTS/4 SCORE LIMIT.VS |
| `DATA/GAMESCRIPTS/5 TIME LIMIT (MILITARY RATING).VS` | game-mode |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/GAMESCRIPTS/5 TIME LIMIT (MILITARY RATING).VS |
| `DATA/GAMESCRIPTS/6 TIME LIMIT (SCORE).VS` | game-mode |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/GAMESCRIPTS/6 TIME LIMIT (SCORE).VS |
| `DATA/INTERFACE/EDITOR/COMBO/ITEMICONS.INI` | interface-list |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/INTERFACE/EDITOR/COMBO/ITEMICONS.INI (bytes differ: the build edited it) |
| `DATA/INTERFACE/EDITOR/COMBO/UNITICONS.INI` | interface-list |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/INTERFACE/EDITOR/COMBO/UNITICONS.INI (bytes differ: the build edited it) |
| `DATA/ITEMS.XML` | items |  | layer | 56 elements: 17 equal to the game's, 14 new (14 carried), 25 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 25 not carried (item:Bear teeth amulet [edit]; item:Belt of might [edit]; item:Herb amulet of luck [edit]; item:Rye spikes [edit]; ...) |
| `DATA/ITEMSCRIPTS/ASH OF DRUID HEART DINAMIC CHARGES.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/ASH OF DRUID HEART DINAMIC CHARGES.VS |
| `DATA/ITEMSCRIPTS/ASH OF DRUID HEART.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/ASH OF DRUID HEART.VS |
| `DATA/ITEMSCRIPTS/BELT OF SNAKES CONDITION.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/BELT OF SNAKES CONDITION.VS |
| `DATA/ITEMSCRIPTS/BELT OF SNAKES.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/BELT OF SNAKES.VS |
| `DATA/ITEMSCRIPTS/DROP ITEM.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/DROP ITEM.VS |
| `DATA/ITEMSCRIPTS/ELEPHANT TUSK.VS` | script-item |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/ITEMSCRIPTS/ELEPHANT TUSK.VS (bytes differ: the build edited it) |
| `DATA/ITEMSCRIPTS/FEATHER AMULET CONDITION.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/FEATHER AMULET CONDITION.VS |
| `DATA/ITEMSCRIPTS/FEATHER AMULET.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/FEATHER AMULET.VS |
| `DATA/ITEMSCRIPTS/FINGER OF DEATH DINAMIC CHARGES.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/FINGER OF DEATH DINAMIC CHARGES.VS |
| `DATA/ITEMSCRIPTS/FINGER OF DEATH.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/FINGER OF DEATH.VS |
| `DATA/ITEMSCRIPTS/FUR GLOVES OF HEALTH.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/FUR GLOVES OF HEALTH.VS |
| `DATA/ITEMSCRIPTS/HEALING HERBS FEEDBACK.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/HEALING HERBS FEEDBACK.VS |
| `DATA/ITEMSCRIPTS/HEALING WATER FEEDBACK.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/HEALING WATER FEEDBACK.VS |
| `DATA/ITEMSCRIPTS/HORN OF VICTORY DINAMIC CHARGES.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/HORN OF VICTORY DINAMIC CHARGES.VS |
| `DATA/ITEMSCRIPTS/HORN OF VICTORY.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/HORN OF VICTORY.VS |
| `DATA/ITEMSCRIPTS/MUSHROOM FEEDBACK.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/MUSHROOM FEEDBACK.VS |
| `DATA/ITEMSCRIPTS/MUSHROOM.VS` | script-item |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/ITEMSCRIPTS/MUSHROOM.VS (bytes differ: the build edited it) |
| `DATA/ITEMSCRIPTS/RYE SPIKES FEEDBACK.VS` | script-item |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/ITEMSCRIPTS/RYE SPIKES FEEDBACK.VS |
| `DATA/RANDOMMAP/PLACEOBJECTS.XML` | randommap-table |  | layer | 4 elements: 2 equal to the game's, 2 new (0 carried), 0 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 2 not carried (PlaceGameObjects:#a3af06d8e5 [new]; PlaceGameObjects:#14a8c9042e [new]) |
| `DATA/SCDEBUG.XML` | table |  | layer | 10 elements: 7 equal to the game's, 1 new (1 carried), 2 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 2 not carried (key:Mul [edit]; key:Tab [edit]) |
| `DATA/SKILLS.INI` | ini |  | layer | 108 keys: 107 equal to the game's, 0 new (0 carried), 1 edit of the game's (1 carried); the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/SOUND ENTITIES/HORSEWALK.XML` | sound-entity | 2 | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SOUND ENTITIES/HORSEWALK.XML (bytes differ: the build edited it) |
| `DATA/SOUND ENTITIES/SOUNDSEASPRING.XML` | sound-entity | 2 | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SOUND ENTITIES/SOUNDSEASPRING.XML (bytes differ: the build edited it) |
| `DATA/SOUND ENTITIES/VOICEIENCHANTRESS.XML` | sound-entity | 2 | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SOUND ENTITIES/VOICEIENCHANTRESS.XML (bytes differ: the build edited it) |
| `DATA/SOUND ENTITIES/VOICELARAX.XML` | sound-entity | 2 | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SOUND ENTITIES/VOICELARAX.XML (bytes differ: the build edited it) |
| `DATA/SUBAI/ACTIVATE_HERO_SKILL.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/ACTIVATE_HERO_SKILL.VS |
| `DATA/SUBAI/BOULDER_ITEM.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/BOULDER_ITEM.VS |
| `DATA/SUBAI/BUILD_CATAPULT.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/BUILD_CATAPULT.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/BUILD_CATAPULT_VERIFY.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/BUILD_CATAPULT_VERIFY.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/CATAPULT_TOWER_GUARD.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/CATAPULT_TOWER_GUARD.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/CREATE_BOAT_VERIFY.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/CREATE_BOAT_VERIFY.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/CROW_MOVE.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/CROW_MOVE.VS |
| `DATA/SUBAI/DEADTREE_ITEM.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/DEADTREE_ITEM.VS |
| `DATA/SUBAI/GATE_PATROL.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/GATE_PATROL.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/GDRUID_IDLE.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/GDRUID_IDLE.VS |
| `DATA/SUBAI/GDRUID_STAND_POSITION.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/GDRUID_STAND_POSITION.VS |
| `DATA/SUBAI/GOUTPOST_SELLGOLDFOOD.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/GOUTPOST_SELLGOLDFOOD.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/HEROGRAVE_BEHAVIOR.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/HEROGRAVE_BEHAVIOR.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/MIST_IDLE.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/MIST_IDLE.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/RUIN_BEHAVIOR.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/RUIN_BEHAVIOR.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/SETTLEMENT_BEHAVIOR_AMBIENT.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/SETTLEMENT_BEHAVIOR_AMBIENT.VS |
| `DATA/SUBAI/SHIP_BOARD.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/SHIP_BOARD.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/SHIP_BOARD_VERIFY.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/SHIP_BOARD_VERIFY.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/SHRINE_BEHAVIOR.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/SHRINE_BEHAVIOR.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STAMINA_COUNTER.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STAMINA_COUNTER.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_ABUNDANCIA_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_ABUNDANCIA_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_BLOODLUST_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_BLOODLUST_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_FATIGUE.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/STONEHENGE_FATIGUE.VS |
| `DATA/SUBAI/STONEHENGE_FATIGUE_DISPATCH.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/STONEHENGE_FATIGUE_DISPATCH.VS |
| `DATA/SUBAI/STONEHENGE_FATIGUE_VERIFY.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/STONEHENGE_FATIGUE_VERIFY.VS |
| `DATA/SUBAI/STONEHENGE_SACRIFICE.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_SACRIFICE.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_SACRIFICE_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_SACRIFICE_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_SOOTHE_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_SOOTHE_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_SOOTHING_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_SOOTHING_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_STARVATION_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_STARVATION_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/STONEHENGE_WISDOM_DISPATCH.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/STONEHENGE_WISDOM_DISPATCH.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/SUMMONING_BEHAVIOR.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/SUMMONING_BEHAVIOR.VS |
| `DATA/SUBAI/TELEPORT_FORCE_EXIT.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/TELEPORT_FORCE_EXIT.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/TOWNHALL_AUTOTRAIN.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/TOWNHALL_AUTOTRAIN.VS |
| `DATA/SUBAI/TOWNHALL_NEUTRALARMY.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/TOWNHALL_NEUTRALARMY.VS |
| `DATA/SUBAI/UNIT_ENTER_PARRY_MODE_VERIFY.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/UNIT_ENTER_PARRY_MODE_VERIFY.VS |
| `DATA/SUBAI/UNIT_GUARD.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/UNIT_GUARD.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/UNIT_LEAVE_PARRY_MODE_VERIFY.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/UNIT_LEAVE_PARRY_MODE_VERIFY.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/UNIT_REVEALS.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/UNIT_REVEALS.VS |
| `DATA/SUBAI/UNIT_REVEALS_VERIFY.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/UNIT_REVEALS_VERIFY.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/UNIT_TRAIN_VERIFY.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/UNIT_TRAIN_VERIFY.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/VERIFY_GATE.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/VERIFY_GATE.VS |
| `DATA/SUBAI/VERIFY_HERO_SKILL.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/VERIFY_HERO_SKILL.VS |
| `DATA/SUBAI/VILLAGE_REPOPULATE_VERIFY.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/VILLAGE_REPOPULATE_VERIFY.VS |
| `DATA/SUBAI/WAGON_MOVE.VS` | script-subai |  | layer | a patch of this file in the port: rulesets/community-mod/patches/DATA/SUBAI/WAGON_MOVE.VS (bytes differ: the build edited it) |
| `DATA/SUBAI/WALL_PATROL.VS` | script-subai |  | layer | same name under the build's tags in the port: rulesets/community-mod/DATA/SUBAI/WALL_PATROL.VS |
| `DATA/UNIT_SPECIALS.INI` | ini |  | layer | 216 keys: 208 equal to the game's, 0 new (0 carried), 8 edits of the game's (8 carried); the mod's edits of the game's file are carried in the ruleset layer |
| `DATA/VXNOTIFICATIONS.XML` | table |  | layer | 20 elements: 14 equal to the game's, 0 new (0 carried), 6 edits of the game's (0 carried); checked by name, the values of XML elements are not compared; 6 not carried (notification:hero level up [edit]; notification:train completed [edit]; notification:army starving [edit]; notification:gold lack [edit]; ...) |
| `Local/english/GAME.LOC.XML` | text-table | 2 | layer | the game's English table has no such file in originals/: the mod's 7 keys are a texts patch (raw/community-mod-civs-layer.txt); carried in the ruleset layer: rulesets/community-mod/loc/english.loc.xml |
| `Local/english/VOICES/BBOWMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBOWMAN/1.WAV |
| `Local/english/VOICES/BBOWMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBOWMAN/2.WAV |
| `Local/english/VOICES/BBOWMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBOWMAN/3.WAV |
| `Local/english/VOICES/BBOWMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBOWMAN/4.WAV |
| `Local/english/VOICES/BBOWMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBOWMAN/5.WAV |
| `Local/english/VOICES/BBRONZESPEARMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBRONZESPEARMAN/1.WAV |
| `Local/english/VOICES/BBRONZESPEARMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBRONZESPEARMAN/2.WAV |
| `Local/english/VOICES/BBRONZESPEARMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBRONZESPEARMAN/3.WAV |
| `Local/english/VOICES/BBRONZESPEARMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBRONZESPEARMAN/4.WAV |
| `Local/english/VOICES/BBRONZESPEARMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BBRONZESPEARMAN/5.WAV |
| `Local/english/VOICES/BDRUID/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BDRUID/1.WAV |
| `Local/english/VOICES/BDRUID/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BDRUID/2.WAV |
| `Local/english/VOICES/BDRUID/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BDRUID/3.WAV |
| `Local/english/VOICES/BDRUID/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BDRUID/4.WAV |
| `Local/english/VOICES/BDRUID/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BDRUID/5.WAV |
| `Local/english/VOICES/BFEMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BFEMALEVILLAGER/1.WAV |
| `Local/english/VOICES/BFEMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BFEMALEVILLAGER/2.WAV |
| `Local/english/VOICES/BFEMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BFEMALEVILLAGER/3.WAV |
| `Local/english/VOICES/BHERO/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHERO/1.WAV |
| `Local/english/VOICES/BHERO/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHERO/2.WAV |
| `Local/english/VOICES/BHERO/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHERO/3.WAV |
| `Local/english/VOICES/BHERO/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHERO/4.WAV |
| `Local/english/VOICES/BHERO/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHERO/5.WAV |
| `Local/english/VOICES/BHIGHLANDER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHIGHLANDER/1.WAV |
| `Local/english/VOICES/BHIGHLANDER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHIGHLANDER/2.WAV |
| `Local/english/VOICES/BHIGHLANDER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHIGHLANDER/3.WAV |
| `Local/english/VOICES/BHIGHLANDER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHIGHLANDER/4.WAV |
| `Local/english/VOICES/BHIGHLANDER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BHIGHLANDER/5.WAV |
| `Local/english/VOICES/BJAVELINEER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BJAVELINEER/1.WAV |
| `Local/english/VOICES/BJAVELINEER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BJAVELINEER/2.WAV |
| `Local/english/VOICES/BJAVELINEER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BJAVELINEER/3.WAV |
| `Local/english/VOICES/BJAVELINEER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BJAVELINEER/4.WAV |
| `Local/english/VOICES/BJAVELINEER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BJAVELINEER/5.WAV |
| `Local/english/VOICES/BSHIELDBEARER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSHIELDBEARER/1.WAV |
| `Local/english/VOICES/BSHIELDBEARER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSHIELDBEARER/2.WAV |
| `Local/english/VOICES/BSHIELDBEARER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSHIELDBEARER/3.WAV |
| `Local/english/VOICES/BSHIELDBEARER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSHIELDBEARER/4.WAV |
| `Local/english/VOICES/BSHIELDBEARER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSHIELDBEARER/5.WAV |
| `Local/english/VOICES/BSWORDSMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSWORDSMAN/1.WAV |
| `Local/english/VOICES/BSWORDSMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSWORDSMAN/2.WAV |
| `Local/english/VOICES/BSWORDSMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSWORDSMAN/3.WAV |
| `Local/english/VOICES/BSWORDSMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSWORDSMAN/4.WAV |
| `Local/english/VOICES/BSWORDSMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/BSWORDSMAN/5.WAV |
| `Local/english/VOICES/CFEMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/CFEMALEVILLAGER/1.WAV |
| `Local/english/VOICES/CFEMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/CFEMALEVILLAGER/2.WAV |
| `Local/english/VOICES/CFEMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/CFEMALEVILLAGER/3.WAV |
| `Local/english/VOICES/CMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/CMALEVILLAGER/1.WAV |
| `Local/english/VOICES/CMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/CMALEVILLAGER/2.WAV |
| `Local/english/VOICES/CMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/CMALEVILLAGER/3.WAV |
| `Local/english/VOICES/EANUBISWARRIOR/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EANUBISWARRIOR/1.WAV |
| `Local/english/VOICES/EANUBISWARRIOR/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EANUBISWARRIOR/2.WAV |
| `Local/english/VOICES/EANUBISWARRIOR/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EANUBISWARRIOR/3.WAV |
| `Local/english/VOICES/EANUBISWARRIOR/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EANUBISWARRIOR/4.WAV |
| `Local/english/VOICES/EANUBISWARRIOR/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EANUBISWARRIOR/5.WAV |
| `Local/english/VOICES/EARCHER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EARCHER/1.WAV |
| `Local/english/VOICES/EARCHER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EARCHER/2.WAV |
| `Local/english/VOICES/EARCHER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EARCHER/3.WAV |
| `Local/english/VOICES/EARCHER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EARCHER/4.WAV |
| `Local/english/VOICES/EARCHER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EARCHER/5.WAV |
| `Local/english/VOICES/EAXETROWER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EAXETROWER/1.WAV |
| `Local/english/VOICES/EAXETROWER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EAXETROWER/2.WAV |
| `Local/english/VOICES/EAXETROWER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EAXETROWER/3.WAV |
| `Local/english/VOICES/EAXETROWER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EAXETROWER/4.WAV |
| `Local/english/VOICES/EAXETROWER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EAXETROWER/5.WAV |
| `Local/english/VOICES/ECHARIOT/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ECHARIOT/1.WAV |
| `Local/english/VOICES/ECHARIOT/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ECHARIOT/2.WAV |
| `Local/english/VOICES/ECHARIOT/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ECHARIOT/3.WAV |
| `Local/english/VOICES/ECHARIOT/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ECHARIOT/4.WAV |
| `Local/english/VOICES/ECHARIOT/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ECHARIOT/5.WAV |
| `Local/english/VOICES/EFEMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EFEMALEVILLAGER/1.WAV |
| `Local/english/VOICES/EFEMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EFEMALEVILLAGER/2.WAV |
| `Local/english/VOICES/EFEMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EFEMALEVILLAGER/3.WAV |
| `Local/english/VOICES/EGUARDIAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EGUARDIAN/1.WAV |
| `Local/english/VOICES/EGUARDIAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EGUARDIAN/2.WAV |
| `Local/english/VOICES/EGUARDIAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EGUARDIAN/3.WAV |
| `Local/english/VOICES/EGUARDIAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EGUARDIAN/4.WAV |
| `Local/english/VOICES/EGUARDIAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EGUARDIAN/5.WAV |
| `Local/english/VOICES/EHERO/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHERO/1.WAV |
| `Local/english/VOICES/EHERO/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHERO/2.WAV |
| `Local/english/VOICES/EHERO/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHERO/3.WAV |
| `Local/english/VOICES/EHERO/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHERO/4.WAV |
| `Local/english/VOICES/EHERO/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHERO/5.WAV |
| `Local/english/VOICES/EHORUSWARRIOR/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHORUSWARRIOR/1.WAV |
| `Local/english/VOICES/EHORUSWARRIOR/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHORUSWARRIOR/2.WAV |
| `Local/english/VOICES/EHORUSWARRIOR/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHORUSWARRIOR/3.WAV |
| `Local/english/VOICES/EHORUSWARRIOR/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHORUSWARRIOR/4.WAV |
| `Local/english/VOICES/EHORUSWARRIOR/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHORUSWARRIOR/5.WAV |
| `Local/english/VOICES/EHORUSWARRIOR/6.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EHORUSWARRIOR/6.WAV |
| `Local/english/VOICES/EMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EMALEVILLAGER/1.WAV |
| `Local/english/VOICES/EMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EMALEVILLAGER/2.WAV |
| `Local/english/VOICES/EMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EMALEVILLAGER/3.WAV |
| `Local/english/VOICES/EPRIEST/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EPRIEST/1.WAV |
| `Local/english/VOICES/EPRIEST/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EPRIEST/2.WAV |
| `Local/english/VOICES/EPRIEST/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EPRIEST/3.WAV |
| `Local/english/VOICES/EPRIEST/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EPRIEST/4.WAV |
| `Local/english/VOICES/EPRIEST/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/EPRIEST/5.WAV |
| `Local/english/VOICES/ESWORDSMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ESWORDSMAN/1.WAV |
| `Local/english/VOICES/ESWORDSMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ESWORDSMAN/2.WAV |
| `Local/english/VOICES/ESWORDSMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ESWORDSMAN/3.WAV |
| `Local/english/VOICES/ESWORDSMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ESWORDSMAN/4.WAV |
| `Local/english/VOICES/ESWORDSMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/ESWORDSMAN/5.WAV |
| `Local/english/VOICES/GDRUID/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GDRUID/1.WAV |
| `Local/english/VOICES/GDRUID/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GDRUID/2.WAV |
| `Local/english/VOICES/GDRUID/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GDRUID/3.WAV |
| `Local/english/VOICES/GDRUID/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GDRUID/4.WAV |
| `Local/english/VOICES/GDRUID/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GDRUID/5.WAV |
| `Local/english/VOICES/GTRIDENTWARRIOR/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GTRIDENTWARRIOR/1.WAV |
| `Local/english/VOICES/GTRIDENTWARRIOR/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GTRIDENTWARRIOR/2.WAV |
| `Local/english/VOICES/GTRIDENTWARRIOR/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GTRIDENTWARRIOR/3.WAV |
| `Local/english/VOICES/GTRIDENTWARRIOR/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GTRIDENTWARRIOR/4.WAV |
| `Local/english/VOICES/GTRIDENTWARRIOR/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/GTRIDENTWARRIOR/5.WAV |
| `Local/english/VOICES/IENCHANTRESS/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IENCHANTRESS/1.WAV |
| `Local/english/VOICES/IENCHANTRESS/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IENCHANTRESS/2.WAV |
| `Local/english/VOICES/IENCHANTRESS/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IENCHANTRESS/3.WAV |
| `Local/english/VOICES/IENCHANTRESS/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IENCHANTRESS/4.WAV |
| `Local/english/VOICES/IENCHANTRESS/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IENCHANTRESS/5.WAV |
| `Local/english/VOICES/IENCHANTRESS/6.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IENCHANTRESS/6.WAV |
| `Local/english/VOICES/IFEMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IFEMALEVILLAGER/1.WAV |
| `Local/english/VOICES/IFEMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IFEMALEVILLAGER/2.WAV |
| `Local/english/VOICES/IFEMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IFEMALEVILLAGER/3.WAV |
| `Local/english/VOICES/IMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IMALEVILLAGER/1.WAV |
| `Local/english/VOICES/IMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IMALEVILLAGER/2.WAV |
| `Local/english/VOICES/IMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/IMALEVILLAGER/3.WAV |
| `Local/english/VOICES/RCHARIOT/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RCHARIOT/1.WAV |
| `Local/english/VOICES/RCHARIOT/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RCHARIOT/2.WAV |
| `Local/english/VOICES/RCHARIOT/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RCHARIOT/3.WAV |
| `Local/english/VOICES/RCHARIOT/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RCHARIOT/4.WAV |
| `Local/english/VOICES/RCHARIOT/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RCHARIOT/5.WAV |
| `Local/english/VOICES/RIMPERIALHERO/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RIMPERIALHERO/1.WAV |
| `Local/english/VOICES/RIMPERIALHERO/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RIMPERIALHERO/2.WAV |
| `Local/english/VOICES/RIMPERIALHERO/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RIMPERIALHERO/3.WAV |
| `Local/english/VOICES/RIMPERIALHERO/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RIMPERIALHERO/4.WAV |
| `Local/english/VOICES/RIMPERIALHERO/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RIMPERIALHERO/5.WAV |
| `Local/english/VOICES/RTRIBUNE/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RTRIBUNE/1.WAV |
| `Local/english/VOICES/RTRIBUNE/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RTRIBUNE/2.WAV |
| `Local/english/VOICES/RTRIBUNE/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RTRIBUNE/3.WAV |
| `Local/english/VOICES/RTRIBUNE/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RTRIBUNE/4.WAV |
| `Local/english/VOICES/RTRIBUNE/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RTRIBUNE/5.WAV |
| `Local/english/VOICES/RVELIT/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RVELIT/1.WAV |
| `Local/english/VOICES/RVELIT/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RVELIT/2.WAV |
| `Local/english/VOICES/RVELIT/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RVELIT/3.WAV |
| `Local/english/VOICES/RVELIT/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RVELIT/4.WAV |
| `Local/english/VOICES/RVELIT/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/RVELIT/5.WAV |
| `Local/english/VOICES/TARCHER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TARCHER/1.WAV |
| `Local/english/VOICES/TARCHER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TARCHER/2.WAV |
| `Local/english/VOICES/TARCHER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TARCHER/3.WAV |
| `Local/english/VOICES/TARCHER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TARCHER/4.WAV |
| `Local/english/VOICES/TARCHER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TARCHER/5.WAV |
| `Local/english/VOICES/TAXEMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TAXEMAN/1.WAV |
| `Local/english/VOICES/TAXEMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TAXEMAN/2.WAV |
| `Local/english/VOICES/TAXEMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TAXEMAN/3.WAV |
| `Local/english/VOICES/TAXEMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TAXEMAN/4.WAV |
| `Local/english/VOICES/TAXEMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TAXEMAN/5.WAV |
| `Local/english/VOICES/TENCHANTRESS/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TENCHANTRESS/1.WAV |
| `Local/english/VOICES/TENCHANTRESS/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TENCHANTRESS/2.WAV |
| `Local/english/VOICES/TENCHANTRESS/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TENCHANTRESS/3.WAV |
| `Local/english/VOICES/TENCHANTRESS/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TENCHANTRESS/4.WAV |
| `Local/english/VOICES/TENCHANTRESS/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TENCHANTRESS/5.WAV |
| `Local/english/VOICES/TFEMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TFEMALEVILLAGER/1.WAV |
| `Local/english/VOICES/TFEMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TFEMALEVILLAGER/2.WAV |
| `Local/english/VOICES/TFEMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TFEMALEVILLAGER/3.WAV |
| `Local/english/VOICES/THERO/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THERO/1.WAV |
| `Local/english/VOICES/THERO/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THERO/2.WAV |
| `Local/english/VOICES/THERO/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THERO/3.WAV |
| `Local/english/VOICES/THERO/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THERO/4.WAV |
| `Local/english/VOICES/THERO/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THERO/5.WAV |
| `Local/english/VOICES/THUNTRESS/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THUNTRESS/1.WAV |
| `Local/english/VOICES/THUNTRESS/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THUNTRESS/2.WAV |
| `Local/english/VOICES/THUNTRESS/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THUNTRESS/3.WAV |
| `Local/english/VOICES/THUNTRESS/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THUNTRESS/4.WAV |
| `Local/english/VOICES/THUNTRESS/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/THUNTRESS/5.WAV |
| `Local/english/VOICES/TMACEMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMACEMAN/1.WAV |
| `Local/english/VOICES/TMACEMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMACEMAN/2.WAV |
| `Local/english/VOICES/TMACEMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMACEMAN/3.WAV |
| `Local/english/VOICES/TMACEMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMACEMAN/4.WAV |
| `Local/english/VOICES/TMACEMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMACEMAN/5.WAV |
| `Local/english/VOICES/TMALEVILLAGER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMALEVILLAGER/1.WAV |
| `Local/english/VOICES/TMALEVILLAGER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMALEVILLAGER/2.WAV |
| `Local/english/VOICES/TMALEVILLAGER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TMALEVILLAGER/3.WAV |
| `Local/english/VOICES/TSWORDSMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TSWORDSMAN/1.WAV |
| `Local/english/VOICES/TSWORDSMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TSWORDSMAN/2.WAV |
| `Local/english/VOICES/TSWORDSMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TSWORDSMAN/3.WAV |
| `Local/english/VOICES/TSWORDSMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TSWORDSMAN/4.WAV |
| `Local/english/VOICES/TSWORDSMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TSWORDSMAN/5.WAV |
| `Local/english/VOICES/TVALKYRIE/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TVALKYRIE/1.WAV |
| `Local/english/VOICES/TVALKYRIE/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TVALKYRIE/2.WAV |
| `Local/english/VOICES/TVALKYRIE/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TVALKYRIE/3.WAV |
| `Local/english/VOICES/TVALKYRIE/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TVALKYRIE/4.WAV |
| `Local/english/VOICES/TVALKYRIE/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/english/VOICES/TVALKYRIE/5.WAV |
| `Local/italian/GAME.LOC.XML` | text-table | 2 | layer | 4131 texts: 3905 equal to the game's, 192 new (8 carried), 34 edits of the game's (24 carried); 194 not carried (Buy food@goutpost_sellgold [new]; Stop buying food@goutpost_no_sellgold [new]; Train automatically a Teuton Rider every 16 seconds@StartTTeutonRiderTrain [new]; Train automatically a Teuton Archer every 16 seconds@StartTTeutonArcherTrain [new]; ...) |
| `Local/italian/VOICES/CJAVELINTHROWER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CJAVELINTHROWER/1.WAV |
| `Local/italian/VOICES/CJAVELINTHROWER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CJAVELINTHROWER/2.WAV |
| `Local/italian/VOICES/CJAVELINTHROWER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CJAVELINTHROWER/3.WAV |
| `Local/italian/VOICES/CJAVELINTHROWER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CJAVELINTHROWER/4.WAV |
| `Local/italian/VOICES/CJAVELINTHROWER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CJAVELINTHROWER/5.WAV |
| `Local/italian/VOICES/CMACEMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CMACEMAN/1.WAV |
| `Local/italian/VOICES/CMACEMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CMACEMAN/2.WAV |
| `Local/italian/VOICES/CMACEMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CMACEMAN/3.WAV |
| `Local/italian/VOICES/CMACEMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CMACEMAN/4.WAV |
| `Local/italian/VOICES/CMACEMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/CMACEMAN/5.WAV |
| `Local/italian/VOICES/GDRUID/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/GDRUID/1.WAV |
| `Local/italian/VOICES/GDRUID/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/GDRUID/2.WAV |
| `Local/italian/VOICES/GDRUID/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/GDRUID/3.WAV |
| `Local/italian/VOICES/GDRUID/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/GDRUID/4.WAV |
| `Local/italian/VOICES/GDRUID/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/GDRUID/5.WAV |
| `Local/italian/VOICES/IENCHANTRESS/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/IENCHANTRESS/1.WAV |
| `Local/italian/VOICES/IENCHANTRESS/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/IENCHANTRESS/2.WAV |
| `Local/italian/VOICES/IENCHANTRESS/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/IENCHANTRESS/3.WAV |
| `Local/italian/VOICES/IENCHANTRESS/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/IENCHANTRESS/4.WAV |
| `Local/italian/VOICES/IENCHANTRESS/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/IENCHANTRESS/5.WAV |
| `Local/italian/VOICES/IENCHANTRESS/6.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/italian/VOICES/IENCHANTRESS/6.WAV |
| `Local/spanish/GAME.LOC.XML` | text-table | 2 | layer | 4039 texts: 3787 equal to the game's, 191 new (191 carried), 61 edits of the game's (61 carried); the mod's edits of the game's file are carried in the ruleset layer |
| `Local/spanish/VOICES/CJAVELINTHROWER/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CJAVELINTHROWER/1.WAV |
| `Local/spanish/VOICES/CJAVELINTHROWER/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CJAVELINTHROWER/2.WAV |
| `Local/spanish/VOICES/CJAVELINTHROWER/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CJAVELINTHROWER/3.WAV |
| `Local/spanish/VOICES/CJAVELINTHROWER/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CJAVELINTHROWER/4.WAV |
| `Local/spanish/VOICES/CJAVELINTHROWER/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CJAVELINTHROWER/5.WAV |
| `Local/spanish/VOICES/CMACEMAN/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CMACEMAN/1.WAV |
| `Local/spanish/VOICES/CMACEMAN/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CMACEMAN/2.WAV |
| `Local/spanish/VOICES/CMACEMAN/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CMACEMAN/3.WAV |
| `Local/spanish/VOICES/CMACEMAN/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CMACEMAN/4.WAV |
| `Local/spanish/VOICES/CMACEMAN/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/CMACEMAN/5.WAV |
| `Local/spanish/VOICES/GDRUID/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/GDRUID/1.WAV |
| `Local/spanish/VOICES/GDRUID/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/GDRUID/2.WAV |
| `Local/spanish/VOICES/GDRUID/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/GDRUID/3.WAV |
| `Local/spanish/VOICES/GDRUID/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/GDRUID/4.WAV |
| `Local/spanish/VOICES/GDRUID/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/GDRUID/5.WAV |
| `Local/spanish/VOICES/IENCHANTRESS/1.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/IENCHANTRESS/1.WAV |
| `Local/spanish/VOICES/IENCHANTRESS/2.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/IENCHANTRESS/2.WAV |
| `Local/spanish/VOICES/IENCHANTRESS/3.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/IENCHANTRESS/3.WAV |
| `Local/spanish/VOICES/IENCHANTRESS/4.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/IENCHANTRESS/4.WAV |
| `Local/spanish/VOICES/IENCHANTRESS/5.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/IENCHANTRESS/5.WAV |
| `Local/spanish/VOICES/IENCHANTRESS/6.WAV` | voice | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/Local/spanish/VOICES/IENCHANTRESS/6.WAV |
| `MAPOBJECTS/DECORS/CORNSMALL/PASS` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/CORNSMALL/PASS |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH01/BUSH01.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH01/BUSH01.PASS |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH01/BUSH01_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH01/BUSH01_S.ENT.XML |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH02/BUSH02_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH02/BUSH02_S.ENT.XML |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH03/BUSH03.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH03/BUSH03.PASS |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH03/BUSH03_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH03/BUSH03_S.ENT.XML |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH04/BUSH04.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH04/BUSH04.PASS |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH04/BUSH04_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/BUSHES/BUSH04/BUSH04_S.ENT.XML |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/DEADTREES/DEADTREE07/DEADTREE07.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/DEADTREES/DEADTREE07/DEADTREE07.PASS |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/DEADTREES/DEADTREE08/DEADTREE08.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/DEADTREES/DEADTREE08/DEADTREE08.PASS |
| `MAPOBJECTS/DECORS/GROUNDOBJECTS/DEADTREES/DEADTREE09/DEADTREE09.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/GROUNDOBJECTS/DEADTREES/DEADTREE09/DEADTREE09.PASS |
| `MAPOBJECTS/DECORS/IGLOLIST1/ELHA_S1.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/IGLOLIST1/ELHA_S1.ENT.XML |
| `MAPOBJECTS/DECORS/IGLOLIST1/PASS` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/IGLOLIST1/PASS |
| `MAPOBJECTS/DECORS/SHU1/PASS` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/SHU1/PASS |
| `MAPOBJECTS/DECORS/SUHHRAST1/SUHHRAST1.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/SUHHRAST1/SUHHRAST1.ENT.XML |
| `MAPOBJECTS/DECORS/SUHHRAST1/SUHHRAST1.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/SUHHRAST1/SUHHRAST1.PASS |
| `MAPOBJECTS/DECORS/SUHHRAST2/SUHHRAST2.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/SUHHRAST2/SUHHRAST2.ENT.XML |
| `MAPOBJECTS/DECORS/SUHHRAST2/SUHHRAST2.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/SUHHRAST2/SUHHRAST2.PASS |
| `MAPOBJECTS/DECORS/TR9/S/PASS` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/TR9/S/PASS |
| `MAPOBJECTS/DECORS/TR9/S/TR9_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/TR9/S/TR9_S.ENT.XML |
| `MAPOBJECTS/DECORS/TR91/S/PASS` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/TR91/S/PASS |
| `MAPOBJECTS/DECORS/TR91/S/TR91_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/TR91/S/TR91_S.ENT.XML |
| `MAPOBJECTS/DECORS/TR92/S/PASS` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/TR92/S/PASS |
| `MAPOBJECTS/DECORS/TR92/S/TR92_S.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/DECORS/TR92/S/TR92_S.ENT.XML |
| `MAPOBJECTS/EGYPT/PYRAMIDE2/PYRAMIDE2.PASS` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/EGYPT/PYRAMIDE2/PYRAMIDE2.PASS |
| `MAPOBJECTS/ITEMHOLDERS/DEAD_TREE.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/ITEMHOLDERS/DEAD_TREE.ENT.XML |
| `MAPOBJECTS/ITEMHOLDERS/FACE_PILLAR.ENT.XML` | mapobject-art |  | layer | same name under the build's tags in the port: rulesets/community-mod/MAPOBJECTS/ITEMHOLDERS/FACE_PILLAR.ENT.XML |
| `OUTLINES/ZOOM16/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM16/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP |
| `OUTLINES/ZOOM16/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM16/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP |
| `OUTLINES/ZOOM16/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM16/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP |
| `OUTLINES/ZOOM32/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM32/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP |
| `OUTLINES/ZOOM32/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM32/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP |
| `OUTLINES/ZOOM32/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM32/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP |
| `OUTLINES/ZOOM8/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM8/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP |
| `OUTLINES/ZOOM8/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM8/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP |
| `OUTLINES/ZOOM8/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP` | mapobject-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/OUTLINES/ZOOM8/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP |
| `Packs/RandomMapSettlements.bfhp` | map-pack |  | layer | same name under the build's tags in the port: rulesets/community-mod/Packs/RandomMapSettlements.bfhp |
| `Packs/randommap.BFHP` | map-pack |  | layer | same name under the build's tags in the port: rulesets/community-mod/Packs/randommap.BFHP |
| `RANDOMMAP/COASTAL/030.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/COASTAL/030.BMP |
| `RANDOMMAP/COASTAL/040.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/COASTAL/040.BMP |
| `RANDOMMAP/COASTAL/070.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/COASTAL/070.BMP |
| `RANDOMMAP/CONTINENT/030.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/CONTINENT/030.BMP |
| `RANDOMMAP/CONTINENT/040.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/CONTINENT/040.BMP |
| `RANDOMMAP/CONTINENT/070.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/CONTINENT/070.BMP |
| `RANDOMMAP/ISLAND/030.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/ISLAND/030.BMP |
| `RANDOMMAP/ISLAND/040.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/ISLAND/040.BMP |
| `RANDOMMAP/ISLAND/070.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/ISLAND/070.BMP |
| `RANDOMMAP/LARGE ISLANDS/030.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/LARGE ISLANDS/030.BMP |
| `RANDOMMAP/LARGE ISLANDS/040.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/LARGE ISLANDS/040.BMP |
| `RANDOMMAP/LARGE ISLANDS/070.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/LARGE ISLANDS/070.BMP |
| `RANDOMMAP/SMALL ISLANDS/030.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/SMALL ISLANDS/030.BMP |
| `RANDOMMAP/SMALL ISLANDS/040.BMP` | randommap-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/RANDOMMAP/SMALL ISLANDS/040.BMP |
| `UI/ICONS/GODESS.BMP` | ui-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/UI/ICONS/GODESS.BMP |
| `UI/ICONS/SENATOR3.BMP` | ui-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/UI/ICONS/SENATOR3.BMP |
| `UI/ICONS/SENATOR6.BMP` | ui-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/UI/ICONS/SENATOR6.BMP |
| `UI/INFOBAR/COMMON/POP ICO.BMP` | ui-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/UI/INFOBAR/COMMON/POP ICO.BMP |
| `UI/INFOBAR/UNIT SPECIALS/DETERMINATION GLOW.BMP` | ui-art | 2 | layer | same name under the build's tags in the port: rulesets/community-mod/UI/INFOBAR/UNIT SPECIALS/DETERMINATION GLOW.BMP |
| `currentlang/CONQUESTDEFAULT.BMP` | menu-skin-art | 3 | layer | same name under the build's tags in the port: rulesets/community-mod/currentlang/CONQUESTDEFAULT.BMP |
| `hidden.txt` | other |  | layer | same name under the build's tags in the port: rulesets/community-mod/hidden.txt (bytes differ: the build edited it) |
| `patches/data/const.ini` | ini-const |  | layer | the mod's own patch of CONST.INI (global values) is rewritten as the layer's CONST.INI patch (raw/community-mod-civs-layer.txt); carried in the ruleset layer: rulesets/community-mod/patches/DATA/CONST.INI |

## 5. DROPPED-ON-PURPOSE (every one, with its citation)

| path | citation | reason |
|---|---|---|
| `.fingerprint` | tools/port-140.js | the author's package metadata: ours is extras/<id>/mod.json |
| `DATA/CLASSES/GHERO7A.SC .XML` | extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' | the file name has a space before the extension, so HD's scan for *.sc.xml never opens it (class GHero7a); nothing names the class (extras/community-mod-civs/NOTES.md 'Not carried, for other reasons') |
| `DATA/CLASSES/RCATAPULT.SC.XML` | tools/port-140.js | same bytes as the 1.40 file: the mod did not change it and HD's (fixed) version stays; port-140.js: "same as 1.40: dropped" |
| `DATA/COMMANDS/HERO.XML.bak` | tools/port-140.js | junk: Thumbs.db / *.bak are dropped (tools/port-140.js) |
| `DATA/COMMANDS/UNIT.XML.bak` | tools/port-140.js | junk: Thumbs.db / *.bak are dropped (tools/port-140.js) |
| `DATA/INTERFACE/MENU/GSCHAT.INI` | AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose' | a menu INI that only moves buttons and chat boxes: ship only what the skin changes (AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose') |
| `DATA/INTERFACE/MENU/INGAMECHAT.INI` | AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose' | a menu INI that only moves buttons and chat boxes: ship only what the skin changes (AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose') |
| `DATA/INTERFACE/MENU/MAINMENU_SCROLLING.INI` | AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose' | a menu INI that only moves buttons and chat boxes: ship only what the skin changes (AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose') |
| `DATA/INTERFACE/MENU/SELECTMAP.INI` | AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose' | a menu INI that only moves buttons and chat boxes: ship only what the skin changes (AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose') |
| `DATA/INTERFACE/MENU/SETTINGS.INI` | AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose' | a menu INI that only moves buttons and chat boxes: ship only what the skin changes (AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose') |
| `DATA/INTERFACE/MENU/_GUIDE.INI` | AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose' | a menu INI that only moves buttons and chat boxes: ship only what the skin changes (AGENTS.md 'Menu skin'; extras/community-mod-civs/INVENTORY.md 'Dropped on purpose') |
| `DATA/SUBAI/CHARITY_OF_CERES_BEHAVIOR.VS` | extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' (19 scripts that nothing names) | scripts of the mod that no class, order or script names any more (extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' (19 scripts that nothing names)) |
| `DATA/SUBAI/COPY_BEHAVIOUR.VS` | extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' (19 scripts that nothing names) | scripts of the mod that no class, order or script names any more (extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' (19 scripts that nothing names)) |
| `DATA/SUBAI/CWARELEPHANT_TRAMPLE.VS` | extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' (19 scripts that nothing names) | scripts of the mod that no class, order or script names any more (extras/community-mod-civs/NOTES.md 'Not carried, for other reasons' (19 scripts that nothing names)) |
| `Local/italian/TIPS.XML` | AGENTS.md 'The skin's Tips panel and Help button' | never a TIPS.XML for a language where HD has its own (AGENTS.md 'The skin's Tips panel and Help button') |
| `Local/spanish/TIPS.XML` | AGENTS.md 'The skin's Tips panel and Help button' | never a TIPS.XML for a language where HD has its own (AGENTS.md 'The skin's Tips panel and Help button') |
| `mod.json` | tools/port-140.js | the author's package metadata: ours is extras/<id>/mod.json |

## 6. UNCLASSIFIED (the audit fails while this is not empty)

none

## 7. Placement: root against layer

| file | now in | why | class |
|---|---|---|---|
| `rulesets/community-mod/currentlang/CONQUESTDEFAULT.BMP` | rulesets/community-mod/ | class 3 in a ruleset layer, explained: the engine serves as menu skin only the menu INIs mainmenu/menuback and the menu background, logo and 16:9 / 4:3 pictures; a root copy of this picture is ignored (tools/check-compat.js 'lost rule files') (imperivm-resurrected src/mods/menuart.cpp IsMenuShellFile) | 3 |

## 8. Collisions: the same path in the root of another port

23 files of this port (root or layer) are also at the same path in another port's root. A layer against another root can collide; layer against layer cannot.

| file | in | other ports (same bytes?) |
|---|---|---|
| `UI/CMDBAR/ACTIONS/SUMMON WOLF CAST.BMP` | root | greek-civilization-mod (same), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same) |
| `UI/ICONS/ITEMS/BLACK HORN.BMP` | root | greek-civilization-mod (same), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same) |
| `UI/ICONS/ITEMS/BLUE DIAMOND.BMP` | root | greek-civilization-mod (same), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same) |
| `UI/ICONS/ITEMS/GEM OF THE EXECUTIONER.BMP` | root | greek-civilization-mod (same), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same) |
| `UI/ICONS/ITEMS/RUNES OF THE DRUIDS.BMP` | root | greek-civilization-mod (same), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same) |
| `rulesets/community-mod/DATA/ITEMSCRIPTS/BELT OF SNAKES CONDITION.VS` | rulesets/community-mod/ | greek-civilization-mod (same) |
| `rulesets/community-mod/DATA/ITEMSCRIPTS/BELT OF SNAKES.VS` | rulesets/community-mod/ | greek-civilization-mod (other bytes) |
| `rulesets/community-mod/DATA/ITEMSCRIPTS/FEATHER AMULET CONDITION.VS` | rulesets/community-mod/ | greek-civilization-mod (same) |
| `rulesets/community-mod/DATA/ITEMSCRIPTS/FEATHER AMULET.VS` | rulesets/community-mod/ | greek-civilization-mod (other bytes) |
| `rulesets/community-mod/DATA/SUBAI/STONEHENGE_FATIGUE.VS` | rulesets/community-mod/ | greek-civilization-mod (other bytes) |
| `rulesets/community-mod/DATA/SUBAI/STONEHENGE_FATIGUE_DISPATCH.VS` | rulesets/community-mod/ | greek-civilization-mod (other bytes) |
| `rulesets/community-mod/DATA/SUBAI/STONEHENGE_FATIGUE_VERIFY.VS` | rulesets/community-mod/ | greek-civilization-mod (same) |
| `rulesets/community-mod/OUTLINES/ZOOM16/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM16/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM16/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM32/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM32/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM32/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM8/BLACK_MAPOBJECTS-SHRINE-SHRINE.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM8/BLACK_MAPOBJECTS-STONEHENGE-STONEHENGE.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/OUTLINES/ZOOM8/BLACK_MAPOBJECTS-STONEHENGE2-STONEHENGE2.BMP` | rulesets/community-mod/ | caesar-mod-civs (other bytes), greek-civilization-mod (other bytes), greek-mod-2-3 (same), greek-mod-2-5-3 (same), greek-mod-2-6-1 (same), mediterranevm-alpha (same) |
| `rulesets/community-mod/currentlang/CONQUESTDEFAULT.BMP` | rulesets/community-mod/ | imperivm-legacy (same) |
| `rulesets/community-mod/hidden.txt` | rulesets/community-mod/ | mediterranevm-alpha (other bytes) |

Patched files shared with other ports (informational: patches merge by attribute, only the same key collides): 22.

- `patches/data/ai/ai.ini`: asvrmod-vii-civs, caesar-mod-civs, cgwar, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, secuter-fun-mod-grecia
- `patches/data/ai/geteconomyscript.vs`: asvrmod-vii-civs, caesar-mod-civs, cgwar, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, secuter-fun-mod-grecia
- `patches/data/ai/gettacticscript.vs`: asvrmod-vii-civs, caesar-mod-civs, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci
- `patches/data/commands/catapult.xml`: asvrmod-vii-civs, caesar-mod-civs, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, mediterranevm-3-6, nuclear-fazioni-equilibrate, secuter-fun-mod, secuter-fun-mod-grecia
- `patches/data/commands/outpost.xml`: asvrmod-vii-civs, caesar-mod-civs, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, mediterranevm-3-6, nuclear-fazioni-equilibrate, secuter-fun-mod, secuter-fun-mod-grecia
- `patches/data/commands/ship.xml`: asvrmod-vii-civs, caesar-mod-civs, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, mediterranevm-3-6, nuclear-fazioni-equilibrate, secuter-fun-mod, secuter-fun-mod-grecia
- `patches/data/commands/unit.xml`: asvrmod-vii-civs, caesar-mod-civs, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, mediterranevm-3-6, nuclear-fazioni-equilibrate, secuter-fun-mod, secuter-fun-mod-grecia
- `patches/data/commands/village.xml`: asvrmod-vii-civs, caesar-mod-civs, cgwar, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, mediterranevm-3-6, nuclear-fazioni-equilibrate, secuter-fun-mod, secuter-fun-mod-grecia
- `patches/data/interface/menu/template.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/data/items.xml`: celtic-kings-adventure, oggetti-in-tutte-le-strutture, oggetti-in-tutte-le-strutture-e-forti-bilanciati, secuter-fun-mod-rules, asvrmod-vii-civs, caesar-mod-civs, cgwar, greek-civilization-mod, greek-mod-1-8, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mci, mediterranevm-3-6, secuter-fun-mod-grecia
- `patches/data/subai/arena_behavior.vs`: secuter-fun-mod-rules, asvrmod-vii-civs, imperivm-legacy, mci
- `patches/data/subai/village_behavior_givefood.vs`: asvrmod-vii-civs, imperivm-legacy, mci
- `patches/menuini/conquestgame.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/conquestmenu.ini`: greek-civilization-mod, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/mainmenu.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/menuback.ini`: caesar-mod-civs, greek-civilization-mod
- `patches/menuini/mpchat.ini`: greek-civilization-mod, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/mpgamemenu.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/mpmenu.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/preadventuremenu.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/profile.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6
- `patches/menuini/template.ini`: caesar-mod-civs, greek-civilization-mod, greek-mod-2-3, greek-mod-2-5-3, greek-mod-2-6-1, imperivm-legacy, mediterranevm-3-6

## Appendix: tables by element

| file | elements | equal to game | new (carried) | edits of the game's (carried) | not carried |
|---|---|---|---|---|---|
| `DATA/COMMANDS/ARENA.XML` | 69 elements | 28 | 0 (0) | 40 (40) |  |
| `DATA/COMMANDS/BBARRACKS.XML` | 6 elements | 1 | 0 (0) | 5 (5) |  |
| `DATA/COMMANDS/BLACKSMITH.XML` | 46 elements | 17 | 2 (2) | 26 (26) |  |
| `DATA/COMMANDS/BTEMPLEOFTHOR.XML` | 6 elements | 1 | 0 (0) | 5 (5) |  |
| `DATA/COMMANDS/CATAPULT.XML` | 6 elements | 1 | 1 (1) | 4 (2) | cmd:autofire [edit]; cmd:stop [edit] |
| `DATA/COMMANDS/CBARRACKS.XML` | 10 elements | 2 | 2 (2) | 6 (6) |  |
| `DATA/COMMANDS/CTEMPLE.XML` | 7 elements | 5 | 1 (1) | 1 (1) |  |
| `DATA/COMMANDS/DRUID HOUSE.XML` | 6 elements | 2 | 0 (0) | 4 (4) |  |
| `DATA/COMMANDS/DRUID.XML` | 25 elements | 7 | 2 (2) | 16 (16) |  |
| `DATA/COMMANDS/EAGLE.XML` | 1 elements | 1 | 0 (0) | 0 (0) |  |
| `DATA/COMMANDS/EBARRACKS.XML` | 6 elements | 2 | 0 (0) | 4 (4) |  |
| `DATA/COMMANDS/ETEMPLEOFOSIRIS.XML` | 7 elements | 1 | 1 (1) | 4 (4) |  |
| `DATA/COMMANDS/GATE.XML` | 5 elements | 1 | 0 (0) | 4 (4) |  |
| `DATA/COMMANDS/GBARRACKS.XML` | 7 elements | 2 | 0 (0) | 5 (5) |  |
| `DATA/COMMANDS/HERO.XML` | 23 elements | 10 | 1 (1) | 12 (0) | cmd:stand_ground [edit]; cmd:form-line-menu [edit]; cmd:form-front-menu [edit]; cmd:form-block-menu [edit]; cmd:form-cavalry-menu [edit]; cmd:form-line [edit]; cmd:form-front [edit]; cmd:form-block [edit]; cmd:form-cavalry [edit]; cmd:leavearmy [edit]; cmd:divine_grace [edit]; cmd:skill_defensive_cry [edit] |
| `DATA/COMMANDS/IBARRACKS.XML` | 6 elements | 3 | 0 (0) | 3 (3) |  |
| `DATA/COMMANDS/MBARRACKS.XML` | 7 elements | 5 | 0 (0) | 2 (2) |  |
| `DATA/COMMANDS/OUTPOST_COMMERCIAL.XML` | 4 elements | 2 | 0 (0) | 2 (2) |  |
| `DATA/COMMANDS/RBARRACKS.XML` | 8 elements | 4 | 0 (0) | 4 (4) |  |
| `DATA/COMMANDS/SANCTUARY.XML` | 6 elements | 3 | 0 (0) | 3 (3) |  |
| `DATA/COMMANDS/SHIP.XML` | 2 elements | 0 | 0 (0) | 2 (0) | cmd:boardunit [edit]; cmd:unboardall [edit] |
| `DATA/COMMANDS/SHIPYARD.XML` | 7 elements | 0 | 0 (0) | 7 (0) | cmd:createfoodboat1 [edit]; cmd:createfoodboat2 [edit]; cmd:creategoldboat1 [edit]; cmd:creategoldboat2 [edit]; cmd:buildship [edit]; cmd:buildshipEgypt [edit]; cmd:buildshipRome [edit] |
| `DATA/COMMANDS/STONEHENGE.XML` | 6 elements | 4 | 1 (1) | 1 (0) | cmd:soothing [edit] |
| `DATA/COMMANDS/TAVERN.XML` | 47 elements | 8 | 3 (3) | 36 (35) | cmd:repayloan [edit] |
| `DATA/COMMANDS/TBARRACKS.XML` | 8 elements | 3 | 1 (1) | 4 (4) |  |
| `DATA/COMMANDS/TEMPLE.XML` | 6 elements | 2 | 0 (0) | 4 (4) |  |
| `DATA/COMMANDS/TOWNHALL.XML` | 13 elements | 12 | 0 (0) | 1 (1) |  |
| `DATA/COMMANDS/TTEMPLEOFNEPTUS.XML` | 6 elements | 1 | 0 (0) | 4 (4) |  |
| `DATA/COMMANDS/TTENT.XML` | 8 elements | 2 | 0 (0) | 6 (6) |  |
| `DATA/COMMANDS/UNIT.XML` | 27 elements | 14 | 2 (2) | 11 (3) | cmd:explore [edit]; cmd:attach [edit]; cmd:patrol [edit]; cmd:capture [edit]; cmd:stand_position [edit]; cmd:detach [edit]; cmd:reveal [edit]; cmd:leave_parry_mode [edit] |
| `DATA/COMMANDS/VILLAGE.XML` | 17 elements | 17 | 0 (0) | 0 (0) |  |
| `DATA/COMMANDS/WAGON.XML` | 7 elements | 3 | 0 (0) | 4 (0) | cmd:loadgold1 [edit]; cmd:loadgold2 [edit]; cmd:loadfood1 [edit]; cmd:loadfood2 [edit] |
| `DATA/FORMATIONS.XML` | 7 elements | 6 | 0 (0) | 1 (0) | FormationClass:Line [edit] |
| `DATA/ITEMS.XML` | 56 elements | 17 | 14 (14) | 25 (0) | item:Bear teeth amulet [edit]; item:Belt of might [edit]; item:Herb amulet of luck [edit]; item:Rye spikes [edit]; item:Snake skin [edit]; item:Belt of snakes [edit]; item:Eagle feather [edit]; item:--Feather amulet-- [edit]; item:Poison Mushroom [edit]; item:Healing herbs [edit]; item:Healing water [edit]; item:Horn of victory [edit]; item:Ash of druid heart [edit]; item:Finger of death [edit]; item:Spoils of War [edit]; item:Gold [edit]; item:Veteran Offence [edit]; item:Veteran Defence [edit]; item:Veteran Health [edit]; item:Noble Offence [edit]; item:Noble Defence [edit]; item:Damage charm [edit]; item:Armor charm [edit]; item:Health charm [edit]; item:Knowledge charm [edit] |
| `DATA/RANDOMMAP/PLACEOBJECTS.XML` | 4 elements | 2 | 2 (0) | 0 (0) | PlaceGameObjects:#a3af06d8e5 [new]; PlaceGameObjects:#14a8c9042e [new] |
| `DATA/SCDEBUG.XML` | 10 elements | 7 | 1 (1) | 2 (0) | key:Mul [edit]; key:Tab [edit] |
| `DATA/SKILLS.INI` | 108 keys | 107 | 0 (0) | 1 (1) |  |
| `DATA/UNIT_SPECIALS.INI` | 216 keys | 208 | 0 (0) | 8 (8) |  |
| `DATA/VXNOTIFICATIONS.XML` | 20 elements | 14 | 0 (0) | 6 (0) | notification:hero level up [edit]; notification:train completed [edit]; notification:army starving [edit]; notification:gold lack [edit]; notification:food lack [edit]; notification:pop lack [edit] |
| `Local/italian/GAME.LOC.XML` | 4131 texts | 3905 | 192 (8) | 34 (24) | Buy food@goutpost_sellgold [new]; Stop buying food@goutpost_no_sellgold [new]; Train automatically a Teuton Rider every 16 seconds@StartTTeutonRiderTrain [new]; Train automatically a Teuton Archer every 16 seconds@StartTTeutonArcherTrain [new]; Train automatically a Teuton Wolf every 16 seconds@StartTTeutonWolfTrain [new]; Adds 40 to health [new]; New heroes and swordsmen are level 4@Fights [new]; Clan council@Britain Fights [new]; Britain Fights [new]; 10 swordsmen join your army. All new warriors and heroes are level 4.@Britain Fights [new]; Allows Gladiators to be hired and all new heroes are level 4@RGladiator Shows [new]; Increases heroes’ experience by 1 every minute@Heroes' Wisdom [new]; Increases warriors' experience by 1 every 30 seconds until they reach level 24@Warriors' Wisdom [new]; Increases the number of elephants you can support by 1 and their starting level by 4 (though not over level 20)@Mahout School [new]; When a warrior dies he gives 1 level to a nearby ally (though not to a hero)@Warrior Tales [new]; Each new Viking Lord is 2 levels more experienced than the best Viking Lord you've had (though not over level 20)@Shrine of Thor [new]; All warriors with level 8 or higher receive a Noble Offense artifact (+4 damage) at their first kill@Noble Offence [new]; All warriors with level 8 or higher receive a Noble Defense artifact (+4 armor) at their first kill@Noble Defence [new]; All warriors gain 1 experience for every successful attack against a more experienced enemy at the cost of 1 energy point@Learning [new]; All new Axemen are level 8@Gaul Iron Axes [new]; All new Spearmen are level 8@Gaul Iron Spearheads [new]; All new Woman Warriors are level 8@Gaul Fine Armor [new]; Druids can hide non-britain units@Britain chamber [new]; Allows druids to sacrifice themselves and summon a wolf, which is under your control for about 3 minute and reveals hidden enemies@Wolf Summoning [new]; Allows druids to restore up to 1000 health among nearby allies when they die in battle or sacrifice themselves@Britain Mass Heal [new]; Allows shamans to transform to ghouls when they die in battle or sacrifice themselves, which drains 10 points of life per second for 10 seconds from all enemies nearby@Zombify [new]; Allows druids to sacrifice themselves and summon a Ghoul, which drains 10 points of life per second from all enemies nearby for 10 seconds@Ghoul Summoning [new]; Allows druids to restore the stamina of 5 nearby allies when they die in battle or sacrifice themselves@Restoration [new]; Allows druids to sacrifice themselves and summon an eagle, which is under your control for about 2 minutes and reveals hidden enemies@Eagle Summoning [new]; Creates a cloud of plague that deals 25 damage every 2 seconds to both enemies and allies for 10 seconds@cloud_of_plague [new]; Creates a cloud of plague that deals 25 damage every 2 seconds to both enemies and allies for 10 seconds@ecloud_of_plague [new]; Creates a cloud that reduces all combat damage allies receive by half for 20 seconds@cover_of_mercy [new]; Summons a ghoul which drains 10 points of life per second from all enemies nearby for 10 seconds@ghoul_summoning [new]; Summons a ghoul which drains 10 points of life per second from all enemies nearby for 10 seconds@b_ghoul_summoning [new]; Summons an eagle which is under your control for about 2 minutes and reveals hidden enemies@eagle_summoning [new]; Summons an eagle which is under your control for about 2 minutes and reveals hidden enemies@teagle_summoning [new]; Summons a wolf, which is under your control for about 3 minutes and reveals hidden enemies@wolf_summoning [new]; Summons a wolf, which is under your control for about 1 minute and reveals hidden enemies@twolf_summoning [new]; Sacrifice the druid to restore up to 1000 health among nearby allies@b_mass_heal [new]; Sacrifice the enchantress to restore up to 1000 health among nearby allies@mass_heal [new]; Sacrifice the enchantress to restore up to 1000 health among nearby allies@t_mass_heal [new]; Channels the Wrath of Jupiter hurting the target dealing 300 damage or 50 if it's a hero@wrath_of_jupiter [new]; Curses the target warrior for 15 seconds to miss his next attack@curse [new]; Transform into a ghoul which drains 10 points of life per second from all enemies nearby for 10 seconds@turn2zombie [new]; Transform into a ghoul which drains 10 points of life per second from all enemies nearby for 10 seconds@Eturn2zombie [new]; Allows priests to transform to ghouls when they die in battle or sacrifice themselves, which drains 10 points of life per second for 10 seconds from all enemies nearby@EZombify [new]; Equip Chariot of Osiris@Chariot of Osiris [new]; All existing enchantresses become level 8. Increases the teach speed by 4% per level of the enchantress.@Code of Valor [new]; Allows enchantresses to sacrifice themselves to protect allies halving damage for 20 seconds@Cover of Mercy [new]; Allows enchantresses to restore up to 1000 health among nearby allies when they die in battle or sacrifice themselves@Iberian Mass Heal [new]; Constantly decreases all food supplies. Lasts for 2 minutes@starvation [edit]; Attracts 20 population to the stronghold@Free Beer [new]; Increases the population of the stronghold to 100@Free Trade [new]; All new scouts are level 12@Import horses [new]; Collects a food tax from the stronghold’s population, generating up to 10 food every 2 seconds@Food Tax [new]; Gives 40 gold to a hero each time one of his attached warriors dies. Does not work on nobles.@Mercenary pact [new]; Slowly exchanges the food in the stronghold for gold, selling 10 food for 5 gold every 2 seconds@GrainTrade [new]; Continuously heals 30 health points to 5 warriors around the townhall every 2 seconds@ReligiousFeast [new]; Continuously heals 30 health points to 5 warriors around the townhall every 2 seconds@TReligiousFeast [new]; All new priests are level 8@Altar of Jupiter [new]; ... (+134) |
| `Local/spanish/GAME.LOC.XML` | 4039 texts | 3787 | 191 (191) | 61 (61) |  |
