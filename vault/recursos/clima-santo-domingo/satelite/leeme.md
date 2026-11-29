---
tipo: recurso
encargo: m-0002
fecha: 2026-11-29
trajo: agente hijo `satelite` de chief-of-staff
---

# Lluvia por satélite, reanálisis y estación — Santo Domingo

Datos, scripts y gráficas del informe [[satelite|m-0002 / satélite]] (`vault/construccion/investigacion/m-0002/satelite.md`).

## Qué hay

| Archivo | Qué es | Tipo de dato |
|---|---|---|
| `datos/imerg_hh_santo_domingo_2020_2023.csv` | IMERG V07B Final, cada 30 min, 3×3 celdas de 0.1° | Satélite calibrado con pluviómetros (mes a mes) |
| `datos/imerg_dia_santo_domingo_2001_2024.csv` | IMERG V07B Final, total diario (día UTC), mismas celdas | Satélite calibrado |
| `datos/cmorph_santo_domingo_2020_2024.csv` | CMORPH v1.0 ajustado, cada 30 min, 3×3 celdas de 8 km | Satélite |
| `datos/era5_santo_domingo_horario_1991_2024.csv` | ERA5 por hora, punto 18.5 N 70.0 O (celda de 0.25°) | **Reanálisis: es un modelo, no una medición** |
| `datos/ghcn_santo_domingo_78486_diario.csv` | Estación 78486, lluvia diaria (GHCN-Daily) | Medido; **con huecos que sesgan** (ver informe) |
| `datos/ghcnm_santo_domingo_78486_mensual.csv` | Estación 78486, totales mensuales (GHCN-Monthly v4), 1909–2026 | Medido |
| `datos/p1_*.csv`, `p2_*.csv`, `p3_*.csv`, `p7_*.csv`, `entre_anios_resumen.csv`, `comparacion_mensual_fuentes.csv`, `resultados.json` | Resultados de los análisis | Derivado |
| `graficas/*.png` | Las cuatro gráficas del informe | — |
| `scripts/` | Todo lo necesario para repetirlo | — |

Columnas `cAB` de los archivos de satélite: A = fila de latitud (0 sur, 2 norte), B = columna de longitud (0 oeste, 2 este). Centros: IMERG lat 18.35/18.45/18.55, lon −69.95/−69.85/−69.75; CMORPH lat 18.411/18.484/18.557, lon −69.956/−69.883/−69.810. El análisis usa `c11` (la celda que contiene la estación). Horas en UTC; Santo Domingo = UTC − 4.

## Cómo repetirlo

```sh
python3 -m venv /tmp/gwd-satelite-venv
/tmp/gwd-satelite-venv/bin/pip install numpy pandas matplotlib h5py requests
CRUDOS=/algun/directorio; mkdir -p $CRUDOS/imerg $CRUDOS/cmorph
PY="/tmp/gwd-satelite-venv/bin/python -I"
# IMERG (requiere cuenta NASA Earthdata en ~/.netrc; ~40 min por año de medias horas con 6 hilos)
$PY scripts/bajar_imerg.py hh 2020 2023 $CRUDOS/imerg 6
$PY scripts/bajar_imerg.py dia 2001 2024 $CRUDOS/imerg 2
# CMORPH (sin cuenta; baja ~14 GB por año en tránsito, guarda solo el bloque; ~13 min por año)
$PY scripts/bajar_cmorph.py 2020 2024 $CRUDOS/cmorph
# ERA5 por Open-Meteo (sin cuenta)
sh scripts/bajar_era5.sh $CRUDOS
$PY scripts/unir.py . $CRUDOS          # une los años y convierte ERA5
# Estación
curl -O https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/DRM00078486.dly
curl -O https://www.ncei.noaa.gov/data/ghcnm/v4/precipitation/access/DRM00078486.csv
$PY scripts/ghcn_a_csv.py DRM00078486.dly datos/ghcn_santo_domingo_78486_diario.csv
$PY scripts/ghcnm_a_csv.py DRM00078486.csv datos/ghcnm_santo_domingo_78486_mensual.csv
# Análisis
$PY scripts/analisis.py . $CRUDOS
$PY scripts/entre_anios.py .
```

Los CSV crudos por año quedan en `$CRUDOS`; los de `datos/` son esos mismos unidos (`scripts/unir.py`).
