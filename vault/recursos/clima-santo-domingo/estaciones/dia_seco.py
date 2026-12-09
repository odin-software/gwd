"""Cuánto más caliente es un día seco que el día promedio, por mes, en Las Américas (encargo m-0016).

La regla 4 dice que la mínima y la máxima que trae la configuración son las de un día seco
(D-0028). Las normales de la ciudad (1991-2020) traen dentro los días de lluvia. Aquí se mide, con
los partes del aeropuerto (metar_mdsd.csv.gz, 2005-2025), cuánto se aparta un día seco del día
promedio; armar_santo_domingo.py se lo suma a las normales.

Un día seco es uno sin lluvia en ningún parte, ni ese día ni el anterior (un aguacero de tarde
enfría la noche siguiente). La máxima y la mínima de un día son la más alta y la más baja de sus
partes, en hora local (UTC-4), en días con 20 partes o más. Los partes dan grados enteros: la
máxima de los partes queda algo por debajo de la de un termómetro, pero aquí solo cuenta la
diferencia entre días secos y todos los días, que no depende de eso.

Sin bibliotecas aparte. Uso: python3 -I dia_seco.py   (escribe q11_temperatura_dia_seco.csv)
"""
import csv
import datetime as dt
import gzip
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
dias = {}  # fecha local -> [máxima, mínima, partes, llovió]
with gzip.open(os.path.join(AQUI, "metar_mdsd.csv.gz"), "rt") as f:
    for fila in csv.DictReader(f):
        local = dt.datetime.fromisoformat(fila["utc"]) - dt.timedelta(hours=4)
        d = dias.setdefault(local.date(), [-99.0, 99.0, 0, False])
        if fila["temp"] != "":
            t = float(fila["temp"])
            d[0], d[1], d[2] = max(d[0], t), min(d[1], t), d[2] + 1
        if fila["lluvia"] == "1":
            d[3] = True

suma = {m: {"todos": [0.0, 0.0, 0], "secos": [0.0, 0.0, 0]} for m in range(1, 13)}
for fecha, (mx, mn, n, llovio) in dias.items():
    if n < 20:
        continue
    ayer = dias.get(fecha - dt.timedelta(days=1))
    seco = not llovio and ayer is not None and not ayer[3]
    for grupo in ["todos"] + (["secos"] if seco else []):
        s = suma[fecha.month][grupo]
        s[0], s[1], s[2] = s[0] + mx, s[1] + mn, s[2] + 1

salida = os.path.join(AQUI, "q11_temperatura_dia_seco.csv")
with open(salida, "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["mes", "dias", "dias_secos", "maxima_todos", "maxima_secos", "minima_todos", "minima_secos",
                "maxima_seco_menos_todos", "minima_seco_menos_todos"])
    for m in range(1, 13):
        t, s = suma[m]["todos"], suma[m]["secos"]
        mt, ms, nt, ns = t[0] / t[2], s[0] / s[2], t[1] / t[2], s[1] / s[2]
        w.writerow([m, t[2], s[2], f"{mt:.2f}", f"{ms:.2f}", f"{nt:.2f}", f"{ns:.2f}", f"{ms - mt:.2f}", f"{ns - nt:.2f}"])
print("escrito", salida)
