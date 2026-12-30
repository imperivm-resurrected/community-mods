#!/bin/sh
# Builds probe.exe (a Windows program, run with wine) with the ENGINE's own clash code, from a read-only checkout of imperivm-resurrected (origin/dev-villoh):
#   ENGINE=<checkout> OUT=/tmp/engine-probe sh tools/engine-probe/build.sh      needs x86_64-w64-mingw32-g++
# Then:  node tools/engine-probe/gen.js english && wine $OUT/probe.exe $OUT | tr -d '\r' > $OUT/out.txt
#        node tools/check-compat.js --profile themes --lang english --json > $OUT/tool.json && node tools/engine-probe/compare.js $OUT/out.txt $OUT/tool.json
HERE=$(cd "$(dirname "$0")" && pwd); OUT=${OUT:-/tmp/engine-probe}; mkdir -p "$OUT"
cd "${ENGINE:?ENGINE=<imperivm-resurrected checkout>}" || exit 1
x86_64-w64-mingw32-g++ -std=c++17 -O1 -w -static -Isrc -Itests -Ithird_party/miniz -o "$OUT/probe.exe" "$HERE/probe.cpp" src/mods/modclash.cpp src/mods/modrules.cpp src/mods/patchxml.cpp src/mods/rootrules.cpp src/mods/volumes.cpp src/mods/menuart.cpp src/mods/modorder.cpp src/i18n/tr.cpp src/i18n/tr_data.cpp src/core/legacy.cpp src/core/sha256.cpp tests/log_stub.cpp -lbcrypt -ladvapi32 -luser32 2>&1 | head -30
