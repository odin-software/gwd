#!/usr/bin/env bash
# Ojo (2026-12-09): corre sobre el commit 55fa5f4 o anterior. Desde a-0001 (merge f763087) el código está en motor/ y este guion ya no aplica.
# Repite las corridas de m-0019 sin tocar el repositorio: copia demos/demo-01/sim a una carpeta
# temporal, le aplica variantes-clima.diff (GWD_MODO escoge cómo corta el aguacero: vacío = como en
# el repositorio; "formula" = la propuesta de m-0018, el corte por lo alto que va el día, a la hora
# de inicio o a la de ahora, la más alta; "mayor" = la curva por hora, a la hora de inicio o a la de
# ahora, la más alta), agrega cmd/porhora de m-0018 y corre cmd/medir en cinco tramos de 150 años
# (1900-2649) y porhora en 2000-2089, para los dos mundos. Al final vuelve a escribir las dos tablas
# de esta carpeta. Uso: bash correr.sh
#
# Corridas:
#   actual  = la configuración de antes de m-0019: sin aguacero_por_hora, y en Santo Domingo el
#             temporal de lluvias en la máxima a -1.8 (m-0019 lo pasó a -1.9)
#   formula = esa misma configuración, con la fórmula de m-0018
#   final   = la configuración del repositorio (la curva por hora de inicio)
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
M18="$AQUI/../m-0018/simulacion"
SIM=$(cd "$AQUI/../../../demos/demo-01/sim" && pwd)
TMP=$(mktemp -d)
cp -R "$SIM" "$TMP/sim"
(cd "$TMP" && patch -s -p0 sim/clima/clima.go < "$AQUI/variantes-clima.diff")
mkdir -p "$TMP/sim/cmd/porhora" && cp "$M18/porhora.go" "$TMP/sim/cmd/porhora/main.go"
(cd "$TMP/sim" && go build -o "$TMP/medir" ./cmd/medir && go build -o "$TMP/porhora" ./cmd/porhora)
cd "$TMP"
mkdir -p medidas ph
for w in santo-domingo tucson; do
  cp sim/config/$w.json sim/config/$w-final.json
  python3 -I -c "import json,sys; c=json.load(open(sys.argv[1])); t=c['clima']['temperatura']; t.pop('aguacero_por_hora',None); a=t['animo_en_la_maxima']; ('lluvias' in a) and a['lluvias'].update(temporal=-1.8); json.dump(c,open(sys.argv[2],'w'),ensure_ascii=False)" sim/config/$w.json sim/config/$w-sin.json
done
correr() { # etiqueta, configuración, modo
  for w in santo-domingo tucson; do
    GWD_MODO=$3 ./porhora -mundo sim/config/$w-$2.json -desde 2000 -hasta 2089 > ph/ph-$1-$w.txt &
    for d in 1900 2050 2200 2350 2500; do
      GWD_MODO=$3 ./medir -mundo sim/config/$w-$2.json -desde $d -hasta $((d + 149)) > medidas/$1-$w-$d.md &
    done
  done
  wait
}
correr actual sin ""
correr formula sin formula
correr final final ""
python3 -I "$M18/resumen_medir.py" actual,formula,final > "$AQUI/minimas-y-maximas.txt"
sed -e "s#os.path.join(AQUI, '..') + '/'#'$AQUI/../m-0018/'#" \
    -e "s#os.path.join(AQUI, 'ph-%s-%s.txt'%(v,lugar))#os.path.join('ph', 'ph-%s-%s.txt'%(v,lugar))#" \
    -e "s#\['actual','piso','curva','mayor','inicio'\]#['actual','formula','final']#" \
    -e "s#actual              piso                curva               mayor               inicio#actual              formula             final#" \
    "$M18/comparar.py" > comparar.py
python3 -I comparar.py > "$AQUI/por-hora-simulacion-contra-estacion.txt"
rm -rf "$TMP"
