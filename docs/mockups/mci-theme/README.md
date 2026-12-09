# Mockups of the MCI Comunidad 9.0 theme: not the game

`*.jpg` here are **mockups, not screenshots**. The engine's screens are painted by its DLL (GDI and WIC) and cannot be run where they were made, so each picture puts the theme's own files (`extras/mci/themes/mci/`) and the engine's brand art on a rough copy of the layout of the main menu (`src/ui/mainmenuui_view.cpp`) and of a full screen (cards in the panel colour at 88 % over the backdrop). Every picture says so in its red bar. The game's own menu picture is replaced by a flat placeholder, the fonts are the brand's, the brand's logo is moved to the accent's hue with a rough hue rotation (the engine keeps lightness and texture), and the rows of the options screen are schematic.

| File | What it shows |
|---|---|
| `main-menu-default.jpg` | No theme: the brand art and the default palette. |
| `main-menu-mci.jpg` | Theme *MCI Comunidad*: no logo of its own (see `extras/mci/NOTES.md`), so the menu writes its name under the tagline; old-gold accent. |
| `options-default.jpg`, `options-mci.jpg` | A full screen with and without the theme. The cards hide most of the picture; the bust at the left edge goes behind the left card. |

`make-mockups.sh` draws them (`ENGINE=<checkout of imperivm-resurrected> ./make-mockups.sh`). Delete this folder before merging if the pictures are not wanted: nothing refers to it.
