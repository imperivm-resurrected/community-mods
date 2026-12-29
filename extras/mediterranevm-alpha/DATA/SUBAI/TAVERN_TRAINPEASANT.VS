// void, Obj This

Building this;
Unit unit;
point pt;
int i, pop_group;
str strMaleVillager, strFemaleVillager;

pop_group = GetConst("PopGroup");
this = This.AsBuilding();
.Progress();

/// Gaul -> "GVillager" and "GWVillager", etc
strMaleVillager = .raceStrPref;
if (.race == ImperialRome)
	strMaleVillager = GetRaceStrPref(RepublicanRome);
strFemaleVillager = strMaleVillager + "W" + "Villager";
strMaleVillager = strMaleVillager + "Villager";

// The mod's Place(class, <name of the town hall>, player) has no equivalent here (Place takes a point: "No matching function with name Place", the script never compiled in the
// game): the villagers appear at the tavern's exit towards the settlement's town hall (see extras/mediterranevm-alpha/NOTES.md)
if (.settlement.GetCentralBuilding().IsValid())
	pt = .GetExitPoint(.settlement.GetCentralBuilding().pos, false);
else
	pt = .GetExitPoint(.pos, false);

Sleep( 100 );
for (i = 0; i < pop_group; i += 1)
{
	if (rand(2) == 1)
		unit = Place(strMaleVillager,  pt, .player).AsUnit();
	else
		unit = Place(strFemaleVillager,  pt, .player).AsUnit();
}