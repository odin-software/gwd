"""Une los CSV crudos por año en los archivos de datos/ y convierte el JSON de ERA5.
Uso: python -I unir.py DIR_RECURSOS DIR_CRUDOS
"""
import sys, os, glob, json, pandas as pd
R, C = sys.argv[1], sys.argv[2]
D = os.path.join(R, "datos")
def une(pat, sal):
    fs = sorted(glob.glob(os.path.join(C, pat)))
    d = pd.concat([pd.read_csv(f) for f in fs]); d.to_csv(os.path.join(D, sal), index=False)
    print(sal, len(d), "filas de", len(fs), "archivos")
une("imerg/imerg_hh_sd_*.csv", "imerg_hh_santo_domingo_2020_2023.csv")
une("imerg/imerg_dia_sd_*.csv", "imerg_dia_santo_domingo_2001_2024.csv")
une("cmorph/cmorph_sd_*.csv", "cmorph_santo_domingo_2020_2024.csv")
j = os.path.join(C, "era5_era5_sd_1991_2024.json")
if os.path.exists(j):
    a = json.load(open(j))["hourly"]
    pd.DataFrame({"hora_utc": a["time"], "era5_mm": a["precipitation"]}).to_csv(
        os.path.join(D, "era5_santo_domingo_horario_1991_2024.csv"), index=False)
    print("era5 listo")
