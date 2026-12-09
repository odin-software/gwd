#!/usr/bin/env bash
# La simulación con config/tucson.json, comparada con la estación (encargo m-0014).
# Corre cmd/medir en cinco tramos de 150 años (1900-2649) y la lluvia de cada año de 2000 a 2149,
# y deja las salidas en esta carpeta. Sin cambios de código: solo se le pasa otro -mundo.
# Uso, desde cualquier lado: bash correr.sh
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
SIM=$(cd "$AQUI/../../../../../demos/demo-01/sim" && pwd)
# tucson.json vive en el Demo 2 desde a-0001; cmd/medir del Demo 1 lo lee por -mundo.
TUCSON=$(cd "$AQUI/../../../../../demos/demo-02/sim/config" && pwd)/tucson.json
TMP=$(mktemp -d)
cd "$SIM"
go build -o "$TMP/medir" ./cmd/medir
for d in 1900 2050 2200 2350 2500; do
  "$TMP/medir" -mundo "$TUCSON" -desde $d -hasta $((d + 149)) > "$AQUI/medir-tucson-$d-$((d + 149)).md" &
done
wait
# La lluvia de abril a junio y de julio a septiembre de cada año, para ver cuánto cambia de un año a otro.
echo "anio,mm_abr_jun,mm_jul_sep" > "$AQUI/lluvia-por-anio-2000-2149.csv"
for y in $(seq 2000 2149); do
  "$TMP/medir" -mundo "$TUCSON" -desde $y -hasta $y -paso 5 | awk -v y=$y '
    /### Lluvia por mes/ {on=1} /### Hasta/ {on=0}
    on && /^\| (abr|may|jun) / {aj+=$4}
    on && /^\| (jul|ago|sep) / {js+=$4}
    END {print y "," aj "," js}'
done >> "$AQUI/lluvia-por-anio-2000-2149.csv"
rm -rf "$TMP"
