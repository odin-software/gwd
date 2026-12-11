#!/usr/bin/env bash
# El año entero de Tucson, simulación contra estación (encargo m-0021). Sin cambios de código: arma
# la herramienta dias (dias/main.go, que solo usa el motor y el armar del Demo 1) en una carpeta
# temporal, la corre en cinco tramos de 150 años (1900-2649), corre también cmd/medir del Demo 1, y
# escribe simulacion/comparacion.md con comparar.py. Los dias-*.csv (3.5 MB cada uno) se quedan en
# la carpeta temporal.
# Uso: PY=/ruta/a/python/con/pandas bash correr.sh [tucson.json]
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
RAIZ=$(cd "$AQUI/../../.." && pwd)
TUCSON=${1:-$RAIZ/demos/demo-02/sim/config/tucson.json}
PY=${PY:-python3}
TMP=$(mktemp -d)
mkdir -p "$TMP/mod/dias" "$TMP/salida"
cp "$AQUI/dias/main.go" "$TMP/mod/dias/main.go"
cat > "$TMP/mod/go.mod" <<MOD
module herr

go 1.24

require (
	gwd/demo-01/sim v0.0.0
	gwd/motor v0.0.0
)

replace gwd/motor => $RAIZ/motor

replace gwd/demo-01/sim => $RAIZ/demos/demo-01/sim
MOD
(cd "$TMP/mod" && go build -o "$TMP/dias" ./dias)
(cd "$RAIZ/demos/demo-01/sim" && go build -o "$TMP/medir" ./cmd/medir)
for d in 1900 2050 2200 2350 2500; do
  "$TMP/dias" -mundo "$TUCSON" -desde $d -hasta $((d + 149)) > "$TMP/salida/dias-$d.csv" &
  "$TMP/medir" -mundo "$TUCSON" -desde $d -hasta $((d + 149)) > "$AQUI/simulacion/medir-tucson-$d-$((d + 149)).md" &
done
wait
$PY -I "$AQUI/comparar.py" "$TMP/salida" "La configuración de m-0021" > "$AQUI/simulacion/comparacion.md"
rm -rf "$TMP"
