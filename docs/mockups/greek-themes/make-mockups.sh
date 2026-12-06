#!/usr/bin/env bash
# Draws the mockups of the Greek Mod line's themes (docs/mockups/greek-themes/*.jpg) with ImageMagick. They are NOT the game: they put the files of each theme
# and the engine's own brand art on a rough copy of the layout of the engine's main menu (src/ui/mainmenuui_view.cpp, 1920x1080 units) and of a full screen
# (cards in the panel colour at 88 % over the backdrop). The game's own menu picture is replaced by a flat placeholder in the "default" one.
#
#   ENGINE=<engine checkout, branch dev-villoh> ./make-mockups.sh
#
# Needs the engine's mod/brand and mod/typefaces (ENGINE) and magick. Output next to this script.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
engine="${ENGINE:?set ENGINE to a checkout of imperivm-resurrected}"
extras="$here/../../../extras"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
display="$engine/mod/typefaces/LeagueGothic.ttf"
ui="$engine/mod/typefaces/Archivo-SemiBold.ttf"
body="$engine/mod/typefaces/Archivo-Regular.ttf"

# the defaults (src/core/palette.h)
D_bg='#121110'; D_panel='#181513'; D_field='#1f1b19'; D_hair='#2a2725'; D_text='#f1eee8'; D_dim='#bdbbb4'; D_cap='#9e9b94'; D_red='#c4161c'; D_redText='#e3474c'; D_onRed='#ffffff'

# a theme: id, package folder, name in the menu, then theme.json's values (the accent's family: redText is the accent 30 % toward white) and the hue turn
# of the brand's red logo toward the accent (ui/brandtint.h keeps lightness and texture; this is the same idea with -modulate, a rough one)
declare -A T
theme() { # key pkg label accent onRed bg panel field hair hue
	T[$1.pkg]=$2; T[$1.label]=$3; T[$1.red]=$4; T[$1.onRed]=$5; T[$1.bg]=$6; T[$1.panel]=$7; T[$1.field]=$8; T[$1.hair]=$9; T[$1.hue]=${10}
	T[$1.redText]="$(magick xc:"$4" -colorspace sRGB -fill white -colorize 30% -format '%[hex:u.p{0,0}]' info:)"
	T[$1.redText]="#${T[$1.redText]}"
}
theme greek-42 greek-civilization-mod 'Greek Mod 4.2' '#d1a65a' '#1a140c' '#16120e' '#1d1914' '#211c16' '#32291f' 122
theme greek-18 greek-mod-1-8 'Greek Mod 1.8' '#c3ab64' '#15130c' '#141414' '#1b1b1b' '#1e1e1e' '#2e2e2e' 126
theme greek-2x greek-mod-2-3 'Greek Mod 2.3 / 2.5.3 / 2.6.1' '#b9a74f' '#15120a' '#14110a' '#1b170e' '#1f1a10' '#302a1a' 129

banner() { # image text -> adds the label bar on top
	magick "$1" -fill '#b00020' -draw 'rectangle 0,0 1920,44' -font "$ui" -pointsize 24 -fill white -gravity NorthWest -annotate +16+8 "$2" "$1"
}

# menu out bg text dim cap redText label iso logo(optional: the theme's own, fitted in the 620 box) name(optional)
menu() {
	local out=$1 bg=$2 text=$3 dim=$4 cap=$5 redText=$6 label=$7 iso=$8 logo=$9 name=${10:-}
	local rows=("SINGLE PLAYER" "MULTIPLAYER" "ADDITIONAL CONTENT" "OPTIONS" "CREDITS" "EXIT")
	local cmd=(magick "$bg" -gravity NorthWest)
	magick "$iso" -resize 212x "$tmp/iso.png"
	if [ -n "$logo" ] && [ "$logo" != "-" ]; then magick "$logo" -resize 620x "$tmp/logo.png"; else magick "$engine/mod/brand/logotype-light.png" -resize 620x "$tmp/logo.png"; fi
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

# the engine's scrim (src/ui/scrim.h): 86 % of the page colour, solid up to regionW (968 with the brand's logotype box), fading out over 160 px
scrim() { # backdrop bg out
	magick "$1" -resize 1920x1080^ -gravity center -extent 1920x1080 "$tmp/b.png"
	magick -size 968x1080 xc:'gray(219)' \( -size 1080x160 gradient:'gray(219)-black' -rotate -90 \) +append -background black -gravity West -extent 1920x1080 "$tmp/mask.png"
	magick "$tmp/b.png" \( -size 1920x1080 xc:"$2" "$tmp/mask.png" -alpha off -compose copy-opacity -composite \) -compose over -composite "$3"
}

fullscreen() { # out backdrop bg panel field hair text dim cap red redText onRed label themename
	local out=$1 back=$2 bg=$3 panel=$4 field=$5 hair=$6 text=$7 dim=$8 cap=$9 red=${10} redText=${11} onRed=${12} label=${13} tname=${14}
	magick "$back" -resize 1920x1080^ -gravity center -extent 1920x1080 "$tmp/back.png"
	local cmd=(magick "$tmp/back.png" -gravity NorthWest)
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
			cmd+=(-fill "$field" -stroke "$hair" -draw "rectangle 600,$((y - 4)) 880,$((y + 30))" -stroke none -fill "$text" -pointsize 20 -annotate +616+$((y + 2)) "$([ $i -eq 1 ] && echo "$tname" || echo 'Value')")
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

magick -size 1920x1080 xc:'#2d2721' "$tmp/placeholder.png"
magick "$tmp/placeholder.png" -font "$ui" -pointsize 30 -fill '#6a6258' -gravity East -annotate +160+0 "(the game's own menu picture)" "$tmp/placeholder.png"
menu "$tmp/default.png" "$tmp/placeholder.png" "$D_text" "$D_dim" "$D_cap" "$D_redText" 'MOCKUP - NOT THE GAME. Main menu, no theme: the brand art and the default palette on a flat placeholder (the game draws its own picture there).' "$engine/mod/brand/isotype.png" -
magick "$tmp/default.png" -resize 1280x720 -quality 86 "$here/main-menu-default.jpg"

for k in greek-42 greek-18 greek-2x; do
	pkg=${T[$k.pkg]}; back="$extras/$pkg/themes/$k/backdrop.jpg"; [ "$k" = greek-2x ] && back="$extras/greek-mod-2-3/themes/greek-2x/backdrop.jpg"
	red=${T[$k.red]}; redText=${T[$k.redText]}; label=${T[$k.label]}
	# the brand's red art moved toward the accent's hue
	magick "$engine/mod/brand/isotype.png" -modulate 100,100,${T[$k.hue]} "$tmp/iso-t.png"
	magick "$engine/mod/brand/logotype-light.png" -modulate 100,100,${T[$k.hue]} "$tmp/logo-t.png"
	own=-; name="${label^^}"
	if [ -f "$extras/$pkg/themes/$k/logo.png" ]; then own="$extras/$pkg/themes/$k/logo.png"; name=''; else cp "$tmp/logo-t.png" "$tmp/logo-use.png"; own="$tmp/logo-use.png"; fi
	scrim "$back" "${T[$k.bg]}" "$tmp/bd.png"
	menu "$tmp/m-$k.png" "$tmp/bd.png" "$D_text" "$D_dim" "$D_cap" "$redText" "MOCKUP - NOT THE GAME. Main menu, theme $label: its backdrop under the engine's scrim, accent $red." "$tmp/iso-t.png" "$own" "$name"
	fullscreen "$tmp/o-$k.png" "$back" "${T[$k.bg]}" "${T[$k.panel]}" "${T[$k.field]}" "${T[$k.hair]}" "$D_text" "$D_dim" "$D_cap" "$red" "$redText" "${T[$k.onRed]}" "MOCKUP - NOT THE GAME. Options > Game > Interface, theme $label: its backdrop and palette (theme.json). Schematic layout." "$label"
	magick "$tmp/m-$k.png" -resize 1280x720 -quality 86 "$here/main-menu-$k.jpg"
	magick "$tmp/o-$k.png" -resize 1280x720 -quality 86 "$here/options-$k.jpg"
done
ls -la "$here"/*.jpg | awk '{print $5, $9}'
