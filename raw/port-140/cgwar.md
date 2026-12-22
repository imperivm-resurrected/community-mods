# cgwar: to check by hand

5 items. In each conflict the mod's side was used.

## 1. DATA/COMMANDS/ARENA.XML

```text
<<<<<<< HD
	param="SetsSet, levels/Hero, 4, NameSet, Gladiator Shows, default, NameSet, RGladiator, default">
||||||| 1.40
	param="NameSet, Gladiator Shows, default, NameSet, RGladiator, default">
=======
	param="ReqSet, Republican Administration, default, NameSet, Gladiator Shows, default, NameSet, RGladiator, default">
	<src obj="RArena"/>
</cmd>
<cmd name="Imperial_Administration" priority="5"
	button="research/IMPERIAL.BMP"
	key="i"
	queueicon="gameres/icons/upgrades/IMPERIAL.BMP"
	costgold = "0"
	costfood = "0"
	execdelay = "0"
	groupverifier="data/subai/verify_research.vs"
	description="allows the study of imperial technologies"
	rollover="Imperial Administration"
	method="research"
	researchcommand="yes"
	param="NameSet, Imperial Administration, default">
	<src obj="RArena"/>
</cmd>
<cmd name="Republican_Administration" priority="6"
	button="research/REPUBLICANO.BMP"
	key="r"
	queueicon="gameres/icons/upgrades/REPUBLICANO.BMP"
	costgold = "0"
	costfood = "0"
	execdelay = "0"
	groupverifier="data/subai/verify_research.vs"
	description="allows the study of republican technologies"
	rollover="Republican Administration"
	method="research"
	researchcommand="yes"
	param="NameSet, Republican Administration, default">
>>>>>>> mod
```

## 2. DATA/COMMANDS/UNIT.XML

```text
<<<<<<< HD

||||||| 1.40
<!-- this command is a hack -->
<cmd name="hero_set_final_party_orientation"
	method="hero_set_final_party_orientation">
</cmd>
=======
<cmd name="convert_to_melee" priority="13"
	button="actions/TRAIN ARESGUARD_C.bmp"
	key="c"
	voidgroupdispatch="1"
	groupverifier=""
	groupdispatch="data/subai/ARESGUARD_MUTATE.vs"
	rollover="Convert to melee">
	<src obj="KAresGuard_A"/>
</cmd>
<cmd name="conver_to_ranged" priority="13"
	button="actions/TRAIN ARESGUARD_A.bmp"
	key="c"
	voidgroupdispatch="1"
	groupverifier=""
	groupdispatch="data/subai/ARESGUARD_MUTATE.vs"
	rollover="Convert to ranged">
	<src obj="KAresGuard_C"/>
</cmd>
<!-- this command is a hack -->
<cmd name="hero_set_final_party_orientation"
	method="hero_set_final_party_orientation">
</cmd>
>>>>>>> mod
```

## 3. DATA/COMMANDS/VILLAGE.XML

```text
<<<<<<< HD
<!--
<cmd name="callIScout" priority="4"
	button="actions/train IScout.bmp"
	queueicon="gameres/icons/IScout.bmp"
	groupverifier="data/subai/verify_scout_train.vs"
	transpicon="1"
	traincommand="yes"
||||||| 1.40
<cmd name="goutpost_sellfood" priority="1"
	button="states/sell food.bmp"
	immediate="yes"
	traincommand="no"
	method="goutpost_sellfood"
	param="yes"
	groupverifier="data/subai/group_goutpost_sell_food_verifiy.vs"
	key="s"
	rollover="Sell food"
	description="Slowly exchanges stored food for gold">
	<src obj="GOutpost"/>
	<src obj="TOutpost"/>
</cmd>
<cmd name="goutpost_no_sellfood" priority="1"
	button="states/Stop Selling Food.bmp"
	immediate="yes"
	traincommand="no"
	method="goutpost_sellfood"
	param="no"
	groupverifier="data/subai/group_goutpost_no_sell_food_verifiy.vs"
=======
<cmd name="goutpost_sellfood" priority="1"
	button="states/sell food.bmp"
	immediate="yes"
	traincommand="no"
	method="goutpost_sellfood"
	param="yes"
	groupverifier="data/subai/group_goutpost_sell_food_verifiy.vs"
	key="s"
	rollover="Sell food"
	description="Slowly exchanges stored food for gold">
	<src obj="GOutpost"/>
	<src obj="TOutpost"/>
	<src obj="KOutpost"/>
</cmd>
<cmd name="goutpost_no_sellfood" priority="1"
	button="states/Stop Selling Food.bmp"
	immediate="yes"
	traincommand="no"
	method="goutpost_sellfood"
	param="no"
	groupverifier="data/subai/group_goutpost_no_sell_food_verifiy.vs"
>>>>>>> mod
```

## 4. DATA/COMMANDS/VILLAGE.XML

```text
<<<<<<< HD
	costgold = "0"
	costfood = "0"
	costpop = "5"
	execdelay = "1"
	method = "trainIScout"
	rollover="Call scout"
	description="Call 1 scout"
	sclass="IScout">
	<src obj="IVillage"/>
||||||| 1.40
	rollover="Stop selling food">
	<src obj="GOutpost"/>
	<src obj="TOutpost"/>
=======
	rollover="Stop selling food">
	<src obj="GOutpost"/>
	<src obj="TOutpost"/>
	<src obj="KOutpost"/>
>>>>>>> mod
```

- `DATA/CLASSES/WILDHORSE.SC.XML`: class "wildhorse" is also HD's, in WHORSE.SC.XML: two classes with one id (drop the mod's, or rename it)
