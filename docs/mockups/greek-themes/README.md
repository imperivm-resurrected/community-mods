# Mockups of the Greek Mod line's themes: not the game

`*.jpg` here are **mockups, not screenshots**. The engine's screens are painted by its DLL (GDI and WIC) and cannot be run where they were made, so each picture puts a theme's own files (`extras/<package>/themes/<id>/`) and the engine's brand art on a rough copy of the layout of the main menu (`src/ui/mainmenuui_view.cpp`) and of a full screen (cards in the panel colour at 88 % over the backdrop). Every picture says so in its red bar. The main menu has the backdrop under the engine's scrim (`src/ui/scrim.h`: 86 % of the page colour, solid over the menu's column, fading out to the right). The brand's red art is moved toward the accent's hue with `-modulate`, a rough version of what `ui/brandtint.h` does. Fonts are the brand's and the rows of the options screen are schematic.

| File | What it shows |
|---|---|
| `main-menu-default.jpg` | No theme: the brand art and the default palette on a flat placeholder (the game draws its own picture). |
| `main-menu-greek-42.jpg`, `options-greek-42.jpg` | Greek Mod 4.2: the helmets backdrop, the mod's own logo (it takes the place of the brand's logotype), gold and stone palette. The title baked into the picture shows at the bottom left of the full screens. |
| `main-menu-greek-18.jpg`, `options-greek-18.jpg` | Greek Mod 1.8: the grey map, graphite surfaces, the gold of the mod's logo as accent. No logo of its own, so the menu writes the theme's name. |
| `main-menu-greek-2x.jpg`, `options-greek-2x.jpg` | Greek Mod 2.3, 2.5.3 and 2.6.1 (one identity, the same files in each package): the olive map, olive-brown surfaces. |

`make-mockups.sh` draws them (`ENGINE=<checkout of imperivm-resurrected, dev-villoh> ./make-mockups.sh`). Delete this folder before merging if the pictures are not wanted in the repository: nothing refers to it.
