#!/usr/bin/env bash
# Baja los METAR del aeropuerto de Darwin (YPDN), 2005-2025, del archivo del Iowa Environmental
# Mesonet, y rehace las tablas de esta carpeta (encargo m-0032). Mismo método que Tucson
# (vault/recursos/sonora/clima/serie/bajar_datos.sh, m-0014).
# Los crudos (unos 25 MB) no van al repositorio: van a una carpeta de trabajo nueva y vacía.
# Uso: bash bajar_darwin.sh /ruta/de/trabajo
# Bajado el 2026-12-12. La lluvia y las temperaturas diarias (GHCN-Daily ASN00014015) ya están en
# vault/construccion/investigacion/m-0026/datos/darwin-diario-ghcnd-1991-2025.csv.
set -euo pipefail
W=${1:?carpeta de trabajo}
AQUI=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W/iem"
for y in $(seq 2005 2025); do
  [ -s "$W/iem/YPDN_$y.csv" ] && continue
  curl -s -f -o "$W/iem/YPDN_$y.csv" "https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=YPDN&data=metar&year1=$y&month1=1&day1=1&year2=$((y+1))&month2=1&day2=1&tz=Etc/UTC&format=onlycomma&latlon=no&missing=M&trace=T&direct=no&report_type=3&report_type=4" \
    || echo "falta IEM $y"
  sleep 5   # el IEM corta si se le pide rápido
done
[ "${SOLO_BAJAR:-0}" = 1 ] && exit 0
# Python con pandas y numpy (p. ej. un venv fuera del repo)
PY=${PY:-python3}
$PY -I "$AQUI/parsear_metar_darwin.py" "$W/iem" "$W/metar_ypdn.csv.gz"
$PY -I "$AQUI/analizar_darwin.py" "$W/metar_ypdn.csv.gz" "$AQUI/tablas"
