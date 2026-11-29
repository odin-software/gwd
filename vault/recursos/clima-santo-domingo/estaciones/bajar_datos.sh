#!/usr/bin/env bash
# Vuelve a bajar los datos crudos y regenera todo (unos 115 MB crudos; no van al repo).
# Uso: bash bajar_datos.sh /ruta/de/trabajo
# Fuentes (consultadas el 2026-11-29):
#  - NOAA NCEI Global Hourly / ISD. La ruta https://www.ncei.noaa.gov/data/global-hourly/access/<año>/<id>.csv
#    redirige (301) al índice del bucket público de AWS; los archivos se bajan del bucket directo.
#  - Iowa Environmental Mesonet (IEM), archivo de METAR: https://mesonet.agron.iastate.edu/request/download.phtml
set -euo pipefail
W=${1:?carpeta de trabajo}
AQUI=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W/raw" "$W/iem"
curl -s -o "$W/raw/isd-history.csv" https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv
# 78485099999 = Las Américas (MDSD); 78486099999 = Santo Domingo, estación sinóptica de la ciudad
for st in 78485099999 78486099999; do
  for y in $(seq 2005 2025); do
    curl -s -f -o "$W/raw/${y}_$st.csv" "https://noaa-global-hourly-pds.s3.amazonaws.com/$y/$st.csv" \
      || { echo "falta $y $st"; rm -f "$W/raw/${y}_$st.csv"; }
  done
done
for y in $(seq 2005 2025); do
  curl -s -o "$W/iem/MDSD_$y.csv" "https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=MDSD&data=metar&year1=$y&month1=1&day1=1&year2=$((y+1))&month2=1&day2=1&tz=Etc/UTC&format=onlycomma&latlon=no&missing=M&trace=T&direct=no&report_type=3&report_type=4"
  sleep 3   # IEM pide no golpear el servicio
done
# Python con pandas, numpy y matplotlib (p. ej. un venv fuera del repo)
PY=${PY:-python3}
$PY -I "$AQUI/parsear_metar.py" "$W/raw" "$W/iem" "$AQUI/metar_mdsd.csv.gz"
$PY -I "$AQUI/analizar.py" "$AQUI/metar_mdsd.csv.gz" "$AQUI"
$PY -I "$AQUI/precipitacion_synop.py" "$W/raw" "$AQUI/precipitacion_synop.csv"
$PY -I "$AQUI/contraste_78486.py" "$W/raw" "$AQUI/metar_mdsd.csv.gz" "$AQUI/contraste_ciudad_vs_aeropuerto.csv"
