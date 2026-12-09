"""Cuánto más caliente es un día seco que el día promedio, por mes, en el aeropuerto de Tucson (m-0016).

La regla 4 dice que la mínima y la máxima que trae la configuración son las de un día seco
(D-0028). Las normales 1991-2020 traen dentro los días de lluvia. Aquí se mide, con la lluvia y las
temperaturas diarias oficiales del mismo aeropuerto (GHCN, ghcn_diario_USW00023160.csv,
2005-2025), cuánto se aparta un día seco del día promedio; armar_tucson.py se lo suma a las
normales. Es la misma cuenta que dia_seco.py de Santo Domingo.

Un día seco es uno sin lluvia (PRCP 0), ni ese día ni el anterior: un aguacero de tarde enfría
la noche siguiente.

Sin bibliotecas aparte. Uso: python3 -I dia_seco.py   (escribe tablas/t_dia_seco.csv)
"""
import csv
import datetime as dt
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
dias = {}
with open(os.path.join(AQUI, "ghcn_diario_USW00023160.csv")) as f:
    for fila in csv.DictReader(f):
        d = dt.date.fromisoformat(fila["DATE"])
        if 2005 <= d.year <= 2025 and fila["TMAX"] and fila["TMIN"] and fila["PRCP"]:
            dias[d] = (float(fila["TMAX"]), float(fila["TMIN"]), float(fila["PRCP"]) > 0)

suma = {m: {"todos": [0.0, 0.0, 0], "secos": [0.0, 0.0, 0]} for m in range(1, 13)}
for fecha, (mx, mn, llovio) in dias.items():
    ayer = dias.get(fecha - dt.timedelta(days=1))
    seco = not llovio and ayer is not None and not ayer[2]
    for grupo in ["todos"] + (["secos"] if seco else []):
        s = suma[fecha.month][grupo]
        s[0], s[1], s[2] = s[0] + mx, s[1] + mn, s[2] + 1

salida = os.path.join(AQUI, "tablas", "t_dia_seco.csv")
with open(salida, "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["mes", "dias", "dias_secos", "maxima_todos", "maxima_secos", "minima_todos", "minima_secos",
                "maxima_seco_menos_todos", "minima_seco_menos_todos"])
    for m in range(1, 13):
        t, s = suma[m]["todos"], suma[m]["secos"]
        mt, ms, nt, ns = t[0] / t[2], s[0] / s[2], t[1] / t[2], s[1] / s[2]
        w.writerow([m, t[2], s[2], f"{mt:.2f}", f"{ms:.2f}", f"{nt:.2f}", f"{ns:.2f}", f"{ms - mt:.2f}", f"{ns - nt:.2f}"])
print("escrito", salida)
