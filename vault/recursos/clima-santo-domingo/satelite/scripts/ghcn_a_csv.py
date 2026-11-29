"""Convierte el archivo GHCN-Daily .dly de Santo Domingo (DRM00078486) a CSV diario de lluvia.
Bajar el original:
  curl -O https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/DRM00078486.dly
Uso: python -I ghcn_a_csv.py DRM00078486.dly salida.csv
Columnas: fecha, lluvia_mm (vacío = falta), qflag (marca de calidad de GHCN; vacío = pasó), sflag (fuente)
Se descartan los valores con qflag (no pasaron el control de calidad).
"""
import sys, calendar
filas = []
for ln in open(sys.argv[1]):
    if ln[17:21] != "PRCP":
        continue
    y, m = int(ln[11:15]), int(ln[15:17])
    for d in range(1, calendar.monthrange(y, m)[1] + 1):
        o = 21 + (d - 1) * 8
        v = int(ln[o:o+5]); q = ln[o+6].strip(); s = ln[o+7].strip()
        mm = "" if (v == -9999 or q) else f"{v/10:.1f}"
        filas.append((f"{y:04d}-{m:02d}-{d:02d}", mm, q, s))
with open(sys.argv[2], "w") as w:
    w.write("fecha,lluvia_mm,qflag,sflag\n")
    for f in filas:
        w.write(",".join(f) + "\n")
