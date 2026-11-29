"""GHCN-Monthly v4 lluvia, estación Santo Domingo (DRM00078486) a CSV limpio.
Bajar: curl -O https://www.ncei.noaa.gov/data/ghcnm/v4/precipitation/access/DRM00078486.csv
Formato: https://www.ncei.noaa.gov/data/ghcnm/v4/precipitation/doc/ghcn-m_v4_prcp_readme.txt
Uso: python -I ghcnm_a_csv.py DRM00078486.csv salida.csv
Descarta valores con marca de calidad (qflag) y meses a los que les faltan días (mflag A-E).
"""
import sys, csv
w = csv.writer(open(sys.argv[2], "w", newline=""))
w.writerow(["anio", "mes", "lluvia_mm", "mflag", "qflag", "sflag", "usado"])
for p in csv.reader(open(sys.argv[1])):
    p = [x.strip() for x in p]
    ym, v, mf, qf, sf = p[5], int(p[6]), p[7], p[8], p[9]
    mm = 0.0 if v == -1 else v / 10
    usado = int(v >= -1 and not qf and not mf)
    w.writerow([ym[:4], int(ym[4:]), f"{mm:.1f}", mf, qf, sf, usado])
