"""Cuánto se parece la máxima de un día a la de ayer en el aeropuerto de Tucson (encargo m-0016).

Lee la lluvia y las temperaturas diarias oficiales (GHCN, ghcn_diario_USW00023160.csv), 2005-2025.
La máxima de cada día se cuenta como desvío de la media de su quincena (la misma quincena de todos
los años), como en analizar.py. Se toman pares de días seguidos de calendario, los dos de abril a
septiembre, y se saca la correlación del desvío de hoy con el de ayer.

La misma cuenta, con las máximas de la simulación, la hace `cmd/medir` (tabla "La máxima con la de
ayer"), para que las dos se comparen igual.

Sin bibliotecas aparte. Uso: python3 -I maxima_con_ayer.py
"""
import csv
import datetime as dt
import math
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
dias = {}
with open(os.path.join(AQUI, "ghcn_diario_USW00023160.csv")) as f:
    for fila in csv.DictReader(f):
        d = dt.date.fromisoformat(fila["DATE"])
        if 2005 <= d.year <= 2025 and fila["TMAX"]:
            prcp = float(fila["PRCP"]) if fila["PRCP"] else None
            dias[d] = (float(fila["TMAX"]), prcp)


def quincena(d):
    return (d.month - 1) * 2 + (d.day > 15)


suma, n = {}, {}
for d, (t, _) in dias.items():
    q = quincena(d)
    suma[q] = suma.get(q, 0) + t
    n[q] = n.get(q, 0) + 1
desvio = {d: t - suma[quincena(d)] / n[quincena(d)] for d, (t, _) in dias.items()}
seco = {d: p == 0 for d, (_, p) in dias.items()}


def corr(x, y):
    mx, my = sum(x) / len(x), sum(y) / len(y)
    sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
    sxx = sum((a - mx) ** 2 for a in x)
    syy = sum((b - my) ** 2 for b in y)
    return sxy / math.sqrt(sxx * syy)


def sd(x):
    m = sum(x) / len(x)
    return math.sqrt(sum((a - m) ** 2 for a in x) / (len(x) - 1))


pares = []
for d in sorted(desvio):
    ay = d - dt.timedelta(days=1)
    if ay in desvio and 4 <= d.month <= 9 and 4 <= ay.month <= 9:
        pares.append((d, ay))

print("| Días | Correlación con ayer | Pares | Salto medio de un día al siguiente, °C | Desvío de un día, °C |")
print("|---|---|---|---|---|")
for nombre, filtro in [
    ("abr-sep, todos", lambda d, a: True),
    ("abr-sep, los dos secos", lambda d, a: seco[d] and seco[a]),
    ("abr-jun, todos", lambda d, a: d.month <= 6),
    ("jul-sep, todos", lambda d, a: d.month >= 7),
    ("abr-jun, los dos secos", lambda d, a: d.month <= 6 and seco[d] and seco[a]),
    ("jul-sep, los dos secos", lambda d, a: d.month >= 7 and seco[d] and seco[a]),
]:
    p = [(d, a) for d, a in pares if filtro(d, a)]
    x = [desvio[d] for d, _ in p]
    y = [desvio[a] for _, a in p]
    salto = sum(abs(a - b) for a, b in zip(x, y)) / len(p)
    print(f"| {nombre} | {corr(x, y):.2f} | {len(p)} | {salto:.2f} | {sd(x):.2f} |")
