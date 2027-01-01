#!/usr/bin/env bash
# Baut die Pakete für das Steam Deck: eine ganze ZIP und dieselbe Lieferung in Teilen, die auch bei kleiner Download-Grenze gehen.
#   bash tools/steamdeck/packen.sh <spiel.html> <Zielordner>
set -euo pipefail
HTML="$(realpath "$1")"; ZIEL="$(realpath "$2")"; HIER="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GRENZE=$((195 * 100 * 1000)); N="turokkrieger-steamdeck"; D="$(mktemp -d)"; trap 'rm -rf "$D"' EXIT
mkdir -p "$D/ganz/$N"; cp "$HTML" "$D/ganz/$N/turokkrieger.html"; cp "$HIER/einrichten.sh" "$D/ganz/$N/"
(cd "$D/ganz" && zip -qr "$D/$N.zip" "$N")
for ANZAHL in 2 3 4 5 6 7 8 9; do
  rm -rf "$D/t" "$D"/$N-teil*.zip; mkdir -p "$D/t/$N"
  split -n "$ANZAHL" --numeric-suffixes=1 -a 1 "$HTML" "$D/t/$N/turokkrieger.teil"
  (cd "$D/t/$N" && sha256sum turokkrieger.teil* | sed 's/  / /' > teile.txt; echo "$(sha256sum < "$HTML" | cut -d' ' -f1) turokkrieger.html" >> teile.txt)
  cp "$HIER/einrichten.sh" "$D/t/$N/"
  for i in $(seq "$ANZAHL"); do EXTRA=(); [ "$i" = 1 ] && EXTRA=("$N/teile.txt" "$N/einrichten.sh"); (cd "$D/t" && zip -q "$D/$N-teil$i.zip" "$N/turokkrieger.teil$i" "${EXTRA[@]}"); done
  GROSS=0; for f in "$D"/$N-teil*.zip; do [ "$(stat -c %s "$f")" -le "$GRENZE" ] || GROSS=1; done
  [ "$GROSS" = 0 ] && break
done
[ "$GROSS" = 0 ] || { echo "Teile bleiben zu groß"; exit 1; }
rm -f "$ZIEL"/$N-teil*.zip; cp "$D"/$N*.zip "$ZIEL/"; ls -l "$ZIEL"/$N*.zip
