"""Saca del ISD (NOAA Global Hourly) de la estación de la ciudad, Santo Domingo (78486), el tiempo
presente (ww de la OMM, campo MW1) de cada SYNOP (FM-12), para comparar mes por mes con los METAR del
aeropuerto. Mismo criterio que estaciones/contraste_78486.py.

Los crudos se bajan como en estaciones/bajar_datos.sh:
  https://noaa-global-hourly-pds.s3.amazonaws.com/<año>/78486099999.csv  (2005-2025)
Uso: python -I extraer_ww_ciudad.py <carpeta_isd> <salida.csv.gz>
Salida: utc, ww (vacío = no reportado; en SYNOP manual suele querer decir "nada que reportar").
"""
import csv, glob, gzip, os, sys

ISD, OUT = sys.argv[1:3]
with gzip.open(OUT, "wt", newline="") as w:
    out = csv.writer(w)
    out.writerow(["utc", "ww"])
    for f in sorted(glob.glob(os.path.join(ISD, "*_78486099999.csv"))):
        for r in csv.DictReader(open(f)):
            if r.get("REPORT_TYPE", "").strip() != "FM-12":
                continue
            mw = r.get("MW1")
            out.writerow([r["DATE"], int(mw.split(",")[0]) if mw else ""])
