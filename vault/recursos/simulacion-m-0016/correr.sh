#!/usr/bin/env bash
# La simulación de Tucson y la de Santo Domingo después de m-0016 (arrastre, día seco y rayos).
# Corre cmd/medir en cinco tramos de 150 años (1900-2649) para cada mundo y deja las salidas en
# esta carpeta. Uso, desde cualquier lado: bash correr.sh
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
SIM=$(cd "$AQUI/../../../demos/demo-01/sim" && pwd)
# tucson.json vive en el Demo 2 desde a-0001; cmd/medir del Demo 1 lo lee por -mundo.
TUCSON=$(cd "$AQUI/../../../demos/demo-02/sim/config" && pwd)/tucson.json
TMP=$(mktemp -d)
cd "$SIM"
go build -o "$TMP/medir" ./cmd/medir
for d in 1900 2050 2200 2350 2500; do
  "$TMP/medir" -mundo "$TUCSON" -desde $d -hasta $((d + 149)) > "$AQUI/tucson-$d-$((d + 149)).md" &
  "$TMP/medir" -mundo config/santo-domingo.json -desde $d -hasta $((d + 149)) > "$AQUI/santo-domingo-$d-$((d + 149)).md" &
done
wait
rm -rf "$TMP"
