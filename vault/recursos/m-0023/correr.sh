#!/usr/bin/env bash
# El desvío del día por época en Tucson (encargo m-0023). Arma la herramienta dias de m-0021 con el
# motor del repositorio, la corre en cinco tramos de 150 años (1900-2649) y escribe, para la
# configuración dada, la comparación de m-0021 (comparar.py) y la de las heladas (heladas.py).
# Si se le da un desvío de invierno (-i 6.5), corre una copia de la configuración con ese número
# en la época de invierno; el repositorio no cambia.
# Uso: PY=/ruta/a/python/con/pandas bash correr.sh [-i desvío] [-n nombre] [tucson.json]
# RAIZ cambia el repositorio cuyo motor se usa (por defecto, el de este archivo).
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
RAIZ=${RAIZ:-$(cd "$AQUI/../../.." && pwd)}
PY=${PY:-python3}
INV="" NOMBRE=""
while getopts "i:n:" o; do
  case $o in
    i) INV=$OPTARG ;;
    n) NOMBRE=$OPTARG ;;
    *) exit 2 ;;
  esac
done
shift $((OPTIND - 1))
TUCSON=${1:-$RAIZ/demos/demo-02/sim/config/tucson.json}
NOMBRE=${NOMBRE:-${INV:+invierno-$INV}}
NOMBRE=${NOMBRE:-tucson}
M21=$RAIZ/vault/recursos/m-0021
TMP=$(mktemp -d)
mkdir -p "$TMP/mod/dias" "$TMP/salida"
cp "$M21/dias/main.go" "$TMP/mod/dias/main.go"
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
if [ -n "$INV" ]; then
  $PY -I -c "import json,sys; c=json.load(open(sys.argv[1])); t=c['clima']['temperatura']; d=t['desvio_del_dia']; d=d if isinstance(d,dict) else {e['nombre']:d for e in c['clima']['epocas']}; d['invierno']=float(sys.argv[3]); t['desvio_del_dia']=d; json.dump(c,open(sys.argv[2],'w'),ensure_ascii=False)" "$TUCSON" "$TMP/mundo.json" "$INV"
  TUCSON=$TMP/mundo.json
fi
for d in 1900 2050 2200 2350 2500; do
  "$TMP/dias" -mundo "$TUCSON" -desde $d -hasta $((d + 149)) > "$TMP/salida/dias-$d.csv" &
done
wait
mkdir -p "$AQUI/simulacion"
$PY -I "$M21/comparar.py" "$TMP/salida" "$NOMBRE" > "$AQUI/simulacion/comparacion-$NOMBRE.md"
$PY -I "$AQUI/heladas.py" "$TMP/salida" "$NOMBRE" > "$AQUI/simulacion/heladas-$NOMBRE.md"
rm -rf "$TMP"
