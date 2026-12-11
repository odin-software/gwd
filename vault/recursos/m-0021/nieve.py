"""Nieve, aguanieve, lluvia que se congela y niebla que se congela en los partes de KTUS 2005-2025 (m-0021).

Uso: python -I nieve.py vault/recursos/sonora/clima/serie/metar_ktus.csv.gz

- Se descartan los partes sin temperatura: el único con nieve así es el de 2005-06-16 12:55
  ("-SN" en junio, sin temperatura ni nada más), que es un parte malo. Con él salen 17 días; sin
  él, 16, todos de diciembre a marzo.
- "Lluvia que se congela" es FZRA o FZDZ. La niebla que se congela (FZFG) se cuenta aparte: no es
  lluvia (el 2007-01-22 solo tuvo FZFG).
"""
import sys

import pandas as pd

r = pd.read_csv(sys.argv[1], low_memory=False, usecols=["utc", "tiempo", "temp"])
r = r[r["temp"].notna()]  # fuera los partes sin temperatura (ver arriba)
r["t"] = pd.to_datetime(r["utc"]) - pd.Timedelta(hours=7)  # hora de Arizona
r["fecha"] = r["t"].dt.date
w = r["tiempo"].fillna("")
for nombre, pat in [("nieve (SN)", r"(?:^|[ +-])SN|SHSN|RASN|SNRA"),
                    ("granizo pequeño o aguanieve (GS/PL)", r"GS|PL"),
                    ("lluvia que se congela (FZRA/FZDZ)", r"FZRA|FZDZ"),
                    ("niebla que se congela (FZFG)", r"FZFG")]:
    m = w.str.contains(pat, regex=True)
    dias = r.loc[m, "fecha"].unique()
    print(nombre, ":", len(dias), "días en 21 años ->", sorted(str(d) for d in dias))
