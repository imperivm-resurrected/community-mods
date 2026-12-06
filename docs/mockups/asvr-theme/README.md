# Mockups of the AsvrMod VII theme: not the game

`*.jpg` here are **mockups, not screenshots**. The engine's screens are painted by its DLL (GDI and WIC) and cannot be run where they were made, so each picture puts the theme's own files (`extras/asvrmod-vii-civs/themes/asvr/`) and the engine's brand art on a rough copy of the layout of the main menu (`src/ui/mainmenuui_view.cpp`) and of a full screen (cards in the panel colour at 88 % over the backdrop). Every picture says so in its red bar. The game's own menu picture is replaced by a flat placeholder, the fonts are the brand's, the rows of the options screen are schematic, and **the brand logo stays red here** (the game moves it to the accent's hue at load time).

| File | What it shows |
|---|---|
| `main-menu-default.jpg` | No theme: the brand art and the default palette. |
| `main-menu-asvr.jpg` | Theme *AsvrMod VII*: the mod has no logo of its own that fits (see `NOTES.md`), so the menu writes its name under the tagline; the accent is the gold. This is what the engine does by default. |
| `main-menu-asvr-backdrop.jpg` | The same with `kThemeMenuBackdrop = true` in the engine (off by default): the backdrop under the menu, dimmed toward the left. |
| `options-default.jpg`, `options-asvr.jpg` | A full screen with and without the theme. Note that the picture in the middle of the backdrop (the first general, in the gold frame) is partly behind the cards. |

`make-mockups.sh` draws them (`ENGINE=<checkout of imperivm-resurrected> ./make-mockups.sh`). Delete this folder before merging if the pictures are not wanted in the repository: nothing refers to it.
