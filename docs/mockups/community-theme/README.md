# Mockups of the Community Mod 12 theme: not the game

`*.jpg` here are **mockups, not screenshots**. The engine's screens are painted by its DLL (GDI and WIC) and cannot be run where they were made, so each picture puts the theme's colours (`extras/community-mod-civs/themes/community/theme.json`) and the engine's brand art on a rough copy of the layout of the main menu (`src/ui/mainmenuui_view.cpp`) and of a full screen (cards in the panel colour at 88 % over the backdrop). Every picture says so in its red bar. The game's own menu picture is replaced by a flat placeholder, the fonts are the brand's, and the rows of the options screen are schematic. The brand logo is moved to the accent's hue with a rough `-modulate`; the engine does it by keeping lightness and texture.

| File | What it shows |
|---|---|
| `main-menu-default.jpg` | No theme: the brand art and the default palette. |
| `main-menu-community.jpg` | Theme *Community Mod 12*: the mod has no logo of its own, so the menu writes its name under the tagline; the amber accent tints the brand logo. |
| `options-default.jpg`, `options-community.jpg` | A full screen with and without the theme. The theme ships no backdrop, so both sit over the engine's own. |

`make-mockups.sh` draws them (`ENGINE=<checkout of imperivm-resurrected> ./make-mockups.sh`). Delete this folder before merging if the pictures are not wanted in the repository: nothing refers to it.
