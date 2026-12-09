#!/usr/bin/env bash
# Baja los METAR crudos del aeropuerto de Tucson (KTUS), 2005-2025, con el mismo método que
# Santo Domingo (vault/recursos/clima-santo-domingo/estaciones/bajar_datos.sh, encargo m-0002),
# y regenera todo lo de esta carpeta (encargo m-0014).
# Los crudos (unos 150 MB) no van al repositorio; van a una carpeta de trabajo nueva y vacía.
# Uso: bash bajar_datos.sh /ruta/de/trabajo
# Fuentes (consultadas el 2026-12-08):
#  - NOAA NCEI Global Hourly / ISD, bucket público de AWS. 72274023160 = Tucson International Airport.
#  - Iowa Environmental Mesonet (IEM), archivo de METAR, estación TUS.
#  - NOAA NCEI, GHCN diario (lluvia y temperaturas oficiales del día), USW00023160. Este sí se guarda
#    aquí: ghcn_diario_USW00023160.csv.
set -euo pipefail
W=${1:?carpeta de trabajo}
AQUI=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W/raw" "$W/iem"
for y in $(seq 2005 2025); do
  curl -s -f -o "$W/raw/${y}_72274023160.csv" "https://noaa-global-hourly-pds.s3.amazonaws.com/$y/72274023160.csv" \
    || { echo "falta ISD $y"; rm -f "$W/raw/${y}_72274023160.csv"; }
done
for y in $(seq 2005 2025); do
  curl -s -f -o "$W/iem/TUS_$y.csv" "https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=TUS&data=metar&year1=$y&month1=1&day1=1&year2=$((y+1))&month2=1&day2=1&tz=Etc/UTC&format=onlycomma&latlon=no&missing=M&trace=T&direct=no&report_type=3&report_type=4" \
    || echo "falta IEM $y"
  sleep 3   # IEM pide no golpear el servicio
done
curl -s -f -o "$AQUI/ghcn_diario_USW00023160.csv" "https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=USW00023160&startDate=2005-01-01&endDate=2025-12-31&dataTypes=PRCP,TMAX,TMIN&format=csv&units=metric"
[ "${SOLO_BAJAR:-0}" = 1 ] && exit 0
# Python con pandas y numpy (p. ej. un venv fuera del repo)
PY=${PY:-python3}
$PY -I "$AQUI/parsear_metar.py" "$W/raw" "$W/iem" "$AQUI/metar_ktus.csv.gz"
$PY -I "$AQUI/analizar.py" "$AQUI/metar_ktus.csv.gz" "$AQUI/tablas"
# Después de armar config/tucson.json (demos/demo-02/sim/config/armar_tucson.py):
$PY -I "$AQUI/rachas_de_la_forma.py" "$AQUI/../../../../../demos/demo-02/sim/config/tucson.json" \
  "$AQUI/tablas/a_dias_animo.csv" "$AQUI/tablas/f_rachas_estacion_contra_regla_1.csv"
