#!/usr/bin/env bash
# Dowód wizualny do opisu PR-a: zrzuty przed/po i ok. 15 s wideo z checkoutu, nagrane agent-browserem.
# Wymaga: npm i -g agent-browser && agent-browser install, ffmpeg w PATH, strona uruchomiona przez `npm run ui`.
# Użycie: bash ui/record-proof.sh [katalog-wyników]
set -euo pipefail
OUT="${1:-proof}"
URL="${URL:-http://localhost:5182/}"
mkdir -p "$OUT"
ab() { agent-browser "$@" >/dev/null; }

ab open "$URL"
ab set viewport 1280 683
ab wait 800
ab screenshot "$OUT/przed.png"

ab record start "$OUT/checkout.mp4" --cursor
ab wait 2500
ab click "#code"
for ch in W I N T E R 1 0; do ab type "#code" "$ch"; ab wait 180; done
ab wait 900
ab click "#apply"
ab wait 3500
ab screenshot "$OUT/po.png"
ab wait 1000
ab click "#pay"
ab wait 4000
ab record stop
ab close

echo "Gotowe: $OUT/przed.png, $OUT/po.png, $OUT/checkout.mp4"
