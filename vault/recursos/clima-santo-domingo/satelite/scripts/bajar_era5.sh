#!/bin/sh
# ERA5 (reanálisis de ECMWF, NO es medición) lluvia por hora en Santo Domingo, vía Open-Meteo.
# Uso: sh bajar_era5.sh DIRECTORIO_SALIDA
# Doc: https://open-meteo.com/en/docs/historical-weather-api
OUT=${1:-.}
# era5_land devuelve vacío en esta celda costera (probado 2026-11-29); solo era5:
for M in era5; do
curl -s -o "$OUT/era5_${M}_sd_1991_2024.json" "https://archive-api.open-meteo.com/v1/archive?latitude=18.47&longitude=-69.89&start_date=1991-01-01&end_date=2024-12-31&hourly=precipitation&models=${M}&timezone=GMT"
done
