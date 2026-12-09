#!/usr/bin/env bash
# Ojo (2026-12-09): corre sobre el commit 55fa5f4 o anterior. Desde a-0001 (merge f763087) el código está en motor/ y este guion ya no aplica.
# Repite las corridas de m-0018 sin tocar el repositorio: copia demos/demo-01/sim a una carpeta
# temporal, le aplica variantes-clima.diff (la variable GWD_CORTE escoge cómo corta el aguacero:
# vacía = como hoy; piso, curva, mayor, inicio = las variantes de la nota), agrega cmd/porhora y corre
# cmd/medir en cinco tramos de 150 años (1900-2649) y porhora en 2000-2089, para los dos mundos.
# Al final escribe las dos tablas resumen en esta carpeta. Uso: bash correr.sh
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
SIM=$(cd "$AQUI/../../../../demos/demo-01/sim" && pwd)
TMP=$(mktemp -d)
cp -R "$SIM" "$TMP/sim"
(cd "$TMP" && patch -s -p0 sim/clima/clima.go < "$AQUI/variantes-clima.diff")
mkdir -p "$TMP/sim/cmd/porhora" && cp "$AQUI/porhora.go" "$TMP/sim/cmd/porhora/main.go"
(cd "$TMP/sim" && go build -o "$TMP/medir" ./cmd/medir && go build -o "$TMP/porhora" ./cmd/porhora)
mkdir -p "$TMP/medidas"
cd "$TMP"
# El corte medido contra el día seco de D-0028 (sin lluvia ese día ni el anterior), con perfil.py.
for w in santo-domingo tucson; do
  python3 -I "$AQUI/../perfil.py" "$AQUI/../caida_${w//-/_}.csv" $w d0028 > p.json
  python3 -I -c "import json,sys; c=json.load(open(sys.argv[1])); c['clima']['temperatura']['aguacero']=json.load(open('p.json')); json.dump(c,open(sys.argv[2],'w'),ensure_ascii=False)" sim/config/$w.json sim/config/$w-d0028.json
done
for v in actual mayor; do
  for w in santo-domingo tucson; do
    for d in 1900 2050 2200 2350 2500; do
      GWD_CORTE=$v ./medir -mundo sim/config/$w-d0028.json -desde $d -hasta $((d + 149)) > medidas/$v+d0028-$w-$d.md &
    done
  done
  wait
done
for v in actual piso curva mayor inicio; do
  for w in santo-domingo tucson; do
    GWD_CORTE=$v ./porhora -mundo sim/config/$w.json -desde 2000 -hasta 2089 > "$AQUI/ph-$v-$w.txt" &
    for d in 1900 2050 2200 2350 2500; do
      GWD_CORTE=$v ./medir -mundo sim/config/$w.json -desde $d -hasta $((d + 149)) > medidas/$v-$w-$d.md &
    done
  done
  wait
done
python3 -I "$AQUI/comparar.py" > "$AQUI/por-hora-simulacion-contra-estacion.txt"
python3 -I "$AQUI/resumen_medir.py" actual,piso,curva,mayor,inicio,actual+d0028,mayor+d0028 > "$AQUI/minimas-y-maximas.txt"
rm -rf "$TMP"
