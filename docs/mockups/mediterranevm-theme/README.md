# Mockups of the two Mediterranevm themes: not the game

`*.jpg` here are **mockups, not screenshots**. The engine's screens are painted by its DLL (GDI and WIC) and cannot be run where they were made, so each picture puts a theme's own files (`extras/mediterranevm-3-6/themes/med36/`, `extras/mediterranevm-alpha/themes/medalpha/`) and the engine's brand art on a rough copy of the layout of the main menu (`src/ui/mainmenuui_view.cpp`) and of a full screen (cards in the panel colour at 88 % over the backdrop). Every picture says so in its red bar. The game's own menu picture is replaced by a flat placeholder, the fonts are the brand's, and the rows of the options screen are schematic.

| File | What it shows |
|---|---|
| `main-menu-default.jpg`, `options-default.jpg` | No theme: the brand art and the default palette. |
| `main-menu-med36.jpg`, `main-menu-medalpha.jpg` | The themes: the mods have no logo of their own (see each `NOTES.md`), so the menu writes the theme's name under the tagline; the accent is the theme's. This is what the engine does by default. |
| `main-menu-*-backdrop.jpg` | The same with `kThemeMenuBackdrop = true` in the engine (off by default): the backdrop under the menu, dimmed toward the left. |
| `options-med36.jpg`, `options-medalpha.jpg` | A full screen with the theme. Note how the cards hide most of the picture; in the alpha the baked-in title and game logo show between the cards. |

`make-mockups.sh` draws them (`ENGINE=<checkout of imperivm-resurrected> ./make-mockups.sh`). Delete this folder before merging if the pictures are not wanted: nothing refers to it.
