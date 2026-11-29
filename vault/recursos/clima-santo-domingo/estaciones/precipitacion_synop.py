"""Qué traen los campos de precipitación (AA1–AA3) del ISD en los SYNOP de
Las Américas (78485) y Santo Domingo (78486). Solo describe; no es la fuente
de intensidad del proyecto.

Uso: python -I precipitacion_synop.py <carpeta_isd> <salida.csv>
"""
import csv
import glob
import os
import sys

import pandas as pd

ISD_DIR, SALIDA = sys.argv[1:3]
filas = []
for f in sorted(glob.glob(os.path.join(ISD_DIR, "*_7848[56]099999.csv"))):
    for r in csv.DictReader(open(f)):
        if r.get("REPORT_TYPE", "").strip() != "FM-12":
            continue
        for k in ("AA1", "AA2", "AA3"):
            v = r.get(k)
            if not v:
                continue
            periodo, prof, cond, calidad = v.split(",")[:4]
            if periodo == "99" or prof == "9999":
                continue
            filas.append(dict(estacion=r["STATION"][:5], utc=r["DATE"], campo=k,
                              horas=int(periodo), mm=int(prof) / 10, calidad=calidad))
P = pd.DataFrame(filas)
P["utc"] = pd.to_datetime(P["utc"])
P["mes"] = P["utc"].dt.month
P["epoca"] = P["mes"].map(lambda m: "seca" if m in (12, 1, 2, 3, 4) else "lluvias")
P.to_csv(SALIDA, index=False)

pd.set_option("display.width", 200)
print("valores por estación y período (horas):")
print(P.groupby(["estacion", "horas"]).size().unstack(0))
print("\nhoras UTC en que aparece cada período (78485):")
print(P[P.estacion == "78485"].groupby(["horas", P["utc"].dt.hour]).size().unstack(0).fillna(0).astype(int))
print("\nmm por período, cuando > 0:")
q = P[P.mm > 0].groupby(["estacion", "horas", "epoca"])["mm"].describe(percentiles=[.5, .9])
print(q.round(1))
print("\nporcentaje de valores = 0 (o traza):")
print((P.groupby(["estacion", "horas"])["mm"].apply(lambda x: (x == 0).mean() * 100)).round(0).unstack(0))
print("\ndías por año con algún total de 24 h (78485):")
d = P[(P.estacion == "78485") & (P.horas == 24)]
print(d.groupby(d["utc"].dt.year).size().to_string())
