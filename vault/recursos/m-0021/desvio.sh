#!/usr/bin/env bash
# El experimento del desvío del día (m-0021, sección 5 de la nota): copia tucson.json con
# desvio_del_dia en 4 (el de la configuración), 5 y 6 para todo el año, corre la herramienta dias
# en tres tramos de 150 años (1900, 2200 y 2500) y escribe la temperatura por mes y el invierno
# entero de comparar.py en simulacion/desvio-del-dia.md. No cambia nada del repositorio: es para
# medir cuánto haría un desvío más grande en invierno.
# Uso: PY=/ruta/a/python/con/pandas bash desvio.sh [tucson.json]
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
RAIZ=$(cd "$AQUI/../../.." && pwd)
TUCSON=${1:-$RAIZ/demos/demo-02/sim/config/tucson.json}
PY=${PY:-python3}
TMP=$(mktemp -d)
mkdir -p "$TMP/mod/dias"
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
SAL="$AQUI/simulacion/desvio-del-dia.md"
echo "# El desvío del día en 4, 5 y 6 °C para todo el año (desvio.sh, m-0021)" > "$SAL"
for D in 4 5 6; do
  mkdir -p "$TMP/d$D"
  $PY -I -c "import json,sys; c=json.load(open(sys.argv[1])); c['clima']['temperatura']['desvio_del_dia']=float(sys.argv[3]); json.dump(c,open(sys.argv[2],'w'),ensure_ascii=False)" "$TUCSON" "$TMP/d$D.json" $D
  for d in 1900 2200 2500; do
    "$TMP/dias" -mundo "$TMP/d$D.json" -desde $d -hasta $((d + 149)) > "$TMP/d$D/dias-$d.csv" &
  done
  wait
  { echo; echo "## desvio_del_dia = $D"; echo; $PY -I "$AQUI/comparar.py" "$TMP/d$D" "desvío $D" | sed -n '/^## Temperatura/,$p'; } >> "$SAL"
done
rm -rf "$TMP"
