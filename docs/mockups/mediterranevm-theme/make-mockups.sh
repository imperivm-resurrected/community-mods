#!/usr/bin/env bash
# Draws the mockups of the two Mediterranevm themes (docs/mockups/mediterranevm-theme/*.jpg) with ImageMagick. They are NOT the game: they put the files
# of each theme and the engine's own brand art on a rough copy of the layout of the engine's main menu (src/ui/mainmenuui_view.cpp, 1920x1080 units) and
# of a full screen (cards of the panel colour at 88 % over the backdrop). Nothing of the game is in them: the game's own menu picture is replaced by a flat placeholder.
#
#   ENGINE=<engine checkout> ./make-mockups.sh
#
# Needs the engine's mod/brand and mod/typefaces (ENGINE) and magick. Output next to this script.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
engine="${ENGINE:?set ENGINE to a checkout of imperivm-resurrected}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
display="$engine/mod/typefaces/LeagueGothic.ttf"
ui="$engine/mod/typefaces/Archivo-SemiBold.ttf"
body="$engine/mod/typefaces/Archivo-Regular.ttf"

# colours: the defaults (src/core/palette.h); each theme's come from its theme.json (read below)
D_bg='#121110'; D_panel='#181513'; D_field='#1f1b19'; D_hair='#2a2725'; D_text='#f1eee8'; D_dim='#bdbbb4'; D_cap='#9e9b94'; D_red='#c4161c'; D_redText='#e3474c'; D_onRed='#ffffff'
T_text='#f1eee8'; T_dim='#bdbbb4'; T_cap='#9e9b94'
json() { node -e 'const j=require(process.argv[1]);const k=process.argv[2];console.log(k==="accent"?j.accent:j.colors[k])' "$1" "$2"; }
# redText is the accent 30 % toward white (sdk/themes.md)
toward_white() { node -e 'console.log("#"+[1,3,5].map(i=>{const v=parseInt(process.argv[1].substr(i,2),16);return Math.round(v+(255-v)*.3).toString(16).padStart(2,"0")}).join(""))' "$1"; }
banner() { # text -> adds the label bar on top
	magick "$1" -fill '#b00020' -draw 'rectangle 0,0 1920,44' -font "$ui" -pointsize 24 -fill white -gravity NorthWest -annotate +16+8 "$2" "$1"
}

menu() { # out placeholder-bg text dim cap redText label tagline-name(optional)
	local out=$1 bg=$2 text=$3 dim=$4 cap=$5 redText=$6 label=$7 name=${8:-}
	local rows=("SINGLE PLAYER" "MULTIPLAYER" "ADDITIONAL CONTENT" "OPTIONS" "CREDITS" "EXIT")
	local cmd=(magick "$bg" -gravity NorthWest)
	# the brand art, in the boxes the menu gives it (isotype 212 wide at 80,64; logotype 620 wide at 324,76)
	magick "$engine/mod/brand/isotype.png" -resize 212x "$tmp/iso.png"
	magick "$engine/mod/brand/logotype-light.png" -resize 620x "$tmp/logo.png"
	cmd+=("$tmp/iso.png" -geometry +80+64 -composite "$tmp/logo.png" -geometry +324+76 -composite)
	cmd+=(-font "$ui" -pointsize 13 -kerning 4 -fill "$cap" -annotate +324+229 'HISTORY NEVER ENDS.')
	[ -n "$name" ] && cmd+=(-fill "$redText" -annotate +324+255 "$name")
	cmd+=(-kerning 0 -font "$display")
	local y=322 i=0
	for r in "${rows[@]}"; do
		local col=$dim
		[ $i -eq 0 ] && col=$text
		cmd+=(-pointsize 58 -fill "$col" -annotate +80+$((y + 4)) "$r")
		[ $i -eq 0 ] && cmd+=(-fill "$redText" -annotate +560+$((y + 4)) '>')
		y=$((y + 70)); i=$((i + 1))
	done
	cmd+=("$out")
	"${cmd[@]}"
	banner "$out" "$label"
}

fullscreen() { # out backdrop bg panel field hair text dim cap red redText onRed label
	local out=$1 back=$2 bg=$3 panel=$4 field=$5 hair=$6 text=$7 dim=$8 cap=$9 red=${10} redText=${11} onRed=${12} label=${13}
	magick "$back" -resize 1920x1080^ -gravity center -extent 1920x1080 "$tmp/back.png"
	local cmd=(magick "$tmp/back.png" -gravity NorthWest)
	# two glass cards: the panel colour at 88 %
	for card in "100,150 940,990" "980,150 1820,660"; do
		cmd+=(-fill "${panel}e0" -stroke "$hair" -strokewidth 1 -draw "rectangle ${card/ / }")
	done
	cmd+=(-stroke none -font "$display" -pointsize 72 -fill "$text" -annotate +100+50 'OPTIONS' -pointsize 34 -fill "$redText" -annotate +120+168 'INTERFACE')
	local labels=("Language" "Theme" "Health bars" "Ally and enemy colors" "Palette") y=230 i=0
	for l in "${labels[@]}"; do
		cmd+=(-font "$body" -pointsize 22 -fill "$dim" -annotate +128+$y "$l")
		if [ $i -eq 3 ]; then
			cmd+=(-fill "$red" -draw "roundrectangle 760,$((y - 4)) 830,$((y + 30)) 17,17" -fill "$onRed" -draw "circle 812,$((y + 13)) 822,$((y + 13))")
		else
			cmd+=(-fill "$field" -stroke "$hair" -draw "rectangle 600,$((y - 4)) 880,$((y + 30))" -stroke none -fill "$text" -pointsize 20 -annotate +616+$((y + 2)) "$([ $i -eq 1 ] && echo "$THEME_NAME" || echo 'Value')")
		fi
		y=$((y + 70)); i=$((i + 1))
	done
	cmd+=(-font "$display" -pointsize 34 -fill "$redText" -annotate +1010+168 'AUTOSAVE' -font "$body" -pointsize 22 -fill "$dim" -annotate +1028+230 'Every' -annotate +1028+300 'Copies' -annotate +1028+370 'Save when leaving')
	cmd+=(-fill "$red" -draw 'roundrectangle 1500,300 1570,334 17,17' -fill "$onRed" -draw 'circle 1552,317 1562,317')
	cmd+=(-fill "$red" -draw 'rectangle 1560,1000 1820,1050' -font "$ui" -pointsize 24 -fill "$onRed" -annotate +1625+1012 'OK' -fill "$text" -annotate +1480+1012 'Cancel')
	cmd+=("$out")
	"${cmd[@]}"
	banner "$out" "$label"
}


magick -size 1920x1080 xc:'#26211c' -fill '#2d2721' -draw 'rectangle 0,0 1920,1080' "$tmp/placeholder.png"
magick "$tmp/placeholder.png" -font "$ui" -pointsize 30 -fill '#6a6258' -gravity East -annotate +160+0 "(the game's own menu picture)" "$tmp/placeholder.png"

draw_default() {
	THEME_NAME=Default
	menu "$tmp/m1.png" "$tmp/placeholder.png" "$D_text" "$D_dim" "$D_cap" "$D_redText" 'MOCKUP - NOT THE GAME. Main menu, no theme: brand art and default palette on a flat placeholder (the game draws its own picture there).'
	fullscreen "$tmp/o1.png" "$engine/mod/brand/backdrop-map.jpg" "$D_bg" "$D_panel" "$D_field" "$D_hair" "$D_text" "$D_dim" "$D_cap" "$D_red" "$D_redText" "$D_onRed" 'MOCKUP - NOT THE GAME. Options > Game > Interface, no theme: the brand backdrop and the default palette. Schematic layout.'
	magick "$tmp/m1.png" -resize 1280x720 -quality 86 "$here/main-menu-default.jpg"
	magick "$tmp/o1.png" -resize 1280x720 -quality 86 "$here/options-default.jpg"
}

draw_theme() { # package theme-id file-prefix NAME (menu tagline, upper case) THEME_NAME
	local pkg=$1 id=$2 pre=$3 upper=$4
	THEME_NAME=$5
	local dir="$here/../../../extras/$pkg/themes/$id" j="$here/../../../extras/$pkg/themes/$id/theme.json"
	local acc bg panel field hair onRed redText
	acc=$(json "$j" accent); bg=$(json "$j" bg); panel=$(json "$j" panel); field=$(json "$j" field); hair=$(json "$j" hairline); onRed=$(json "$j" onRed); redText=$(toward_white "$acc")
	menu "$tmp/m2.png" "$tmp/placeholder.png" "$T_text" "$T_dim" "$T_cap" "$redText" "MOCKUP - NOT THE GAME. Main menu, theme $THEME_NAME: the mod has no logo of its own (see NOTES.md), so its name shows under the tagline; palette and accent from theme.json. Placeholder under it." "$upper"
	# variant: the backdrop dimmed toward the left (80 % of bg at the left edge, none from 60 % of the width)
	magick "$dir/backdrop.jpg" -resize 1920x1080^ -gravity center -extent 1920x1080 \( -size 1920x1080 gradient:"${bg}"-none -rotate -90 -crop 1152x1080+0+0 +repage -background none -gravity West -extent 1920x1080 -alpha set -channel A -evaluate multiply 0.8 +channel \) -composite "$tmp/backdrop-dim.png"
	menu "$tmp/m3.png" "$tmp/backdrop-dim.png" "$T_text" "$T_dim" "$T_cap" "$redText" "MOCKUP - NOT THE GAME. Main menu, theme $THEME_NAME, variant kThemeMenuBackdrop = true (not the default): the theme backdrop under the menu, dimmed toward the left." "$upper"
	fullscreen "$tmp/o2.png" "$dir/backdrop.jpg" "$bg" "$panel" "$field" "$hair" "$T_text" "$T_dim" "$T_cap" "$acc" "$redText" "$onRed" "MOCKUP - NOT THE GAME. Options > Game > Interface, theme $THEME_NAME: its backdrop and palette (theme.json). Schematic layout."
	magick "$tmp/m2.png" -resize 1280x720 -quality 86 "$here/main-menu-$pre.jpg"
	magick "$tmp/m3.png" -resize 1280x720 -quality 86 "$here/main-menu-$pre-backdrop.jpg"
	magick "$tmp/o2.png" -resize 1280x720 -quality 86 "$here/options-$pre.jpg"
}

draw_default
draw_theme mediterranevm-3-6 med36 med36 'MEDITERRANEVM 3.6' 'Mediterranevm 3.6'
draw_theme mediterranevm-alpha medalpha medalpha 'MEDITERRANEVM (ALPHA)' 'Mediterranevm (alpha)'
ls -la "$here"/*.jpg
