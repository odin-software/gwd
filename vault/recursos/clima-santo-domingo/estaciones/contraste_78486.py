"""Contraste: ¿la estación de la ciudad (Santo Domingo, 78486, SYNOP cada 3 h)
ve la lluvia a las mismas horas que Las Américas?

Usa el tiempo presente del SYNOP (campo MW1 del ISD, código ww de la OMM):
lluvia en la estación = ww 50–99 excepto los que no son precipitación en ese
momento (ww 91–94 se cuentan: lluvia ligera/moderada en la hora con tormenta
previa). Se compara con MDSD en las mismas horas sinópticas.

Uso: python -I contraste_78486.py <carpeta_isd> <metar_mdsd.csv.gz> <salida.csv>
"""
import csv
import glob
import os
import sys

import pandas as pd

ISD_DIR, METAR, SALIDA = sys.argv[1:4]
filas = []
for f in sorted(glob.glob(os.path.join(ISD_DIR, "*_78486099999.csv"))):
    for r in csv.DictReader(open(f)):
        if r.get("REPORT_TYPE", "").strip() != "FM-12":
            continue
        mw = r.get("MW1")
        if not mw:
            ww = None
        else:
            ww = int(mw.split(",")[0])
        filas.append(dict(utc=r["DATE"], ww=ww))
S = pd.DataFrame(filas)
S["utc"] = pd.to_datetime(S["utc"])
# ww ausente en un SYNOP manual suele querer decir "nada que reportar" (ix=2);
# se cuenta como sin lluvia, igual que ww 00–49.
S["lluvia"] = S["ww"].fillna(0).between(50, 99) & ~S["ww"].fillna(0).isin([98])
S = S[S["utc"].dt.hour % 3 == 0]
S["local"] = S["utc"] - pd.Timedelta(hours=4)
S["h"] = S["local"].dt.hour
S["epoca"] = S["local"].dt.month.map(lambda m: "seca" if m in (12, 1, 2, 3, 4) else "lluvias")
ciudad = S.groupby(["epoca", "h"])["lluvia"].mean().unstack(0) * 100

M = pd.read_csv(METAR, usecols=["utc", "speci", "lluvia"])
M = M[M["speci"] == 0]
M["utc"] = pd.to_datetime(M["utc"])
M = M[(M["utc"].dt.minute == 0) & (M["utc"].dt.hour % 3 == 0)]
M["local"] = M["utc"] - pd.Timedelta(hours=4)
M["h"] = M["local"].dt.hour
M["epoca"] = M["local"].dt.month.map(lambda m: "seca" if m in (12, 1, 2, 3, 4) else "lluvias")
aerop = M.groupby(["epoca", "h"])["lluvia"].mean().unstack(0) * 100

out = pd.concat({"ciudad_78486": ciudad, "las_americas": aerop}, axis=1)
out.to_csv(SALIDA, float_format="%.2f")
print("% de observaciones con lluvia en ese momento, horas sinópticas (hora local)")
print(out.round(1))
print("observaciones ciudad:", len(S), "años:", S["utc"].dt.year.min(), "-", S["utc"].dt.year.max())
