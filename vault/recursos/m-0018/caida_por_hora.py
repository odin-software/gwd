"""Cuánto baja la temperatura con un aguacero, según la hora en que empieza (encargo m-0018).

Repite, sin bibliotecas aparte, la cuenta con la que se midió el corte del aguacero (regla 4,
punto 5):
- Santo Domingo: analizar.py de clima-santo-domingo/estaciones (q6_aguacero_de_dia_compuesto),
  partes de Las Américas 2005-2025, hora local UTC-4, sin los días de tormenta tropical
  (viento >= 30 kt o ráfaga >= 45 kt).
- Tucson: analizar.py de sonora/clima/serie (t_aguacero), partes de KTUS 2005-2025, UTC-7.

Lo mismo en los dos: la temperatura de cada hora es la del parte rutinario más cercano a la hora;
un episodio de lluvia empieza con el primer parte con lluvia y se une al siguiente si hay menos de
60 minutos secos; se cuenta desde la hora en que empieza (redondeada hacia abajo), k horas antes y
después; la anomalía es la temperatura menos la media de la misma hora y el mismo mes en días secos.

Lo nuevo: se cuentan los aguaceros que empiezan a cualquier hora, en grupos de 3 horas, y con dos
días secos de base:
- "mismo_dia": sin lluvia ese día (la base con que se midió el corte que usa la simulación);
- "d0028": sin lluvia ese día ni el anterior (la definición de día seco de D-0028).
Y dos grupos de aguaceros: todos, y los "aislados" (sin lluvia en las 12 horas antes de empezar),
para separar lo que enfría el aguacero de lo que ya había enfriado uno anterior.
La columna "altura" es cuánto está la hora sobre la hora más fresca del día seco de ese mes (la
media de los casos): lo que la curva va sobre la mínima.

Uso: python3 -I caida_por_hora.py <santo-domingo|tucson> <metar.csv.gz> <salida.csv>
"""
import csv
import datetime as dt
import gzip
import math
import sys

LUGAR, ENTRADA, SALIDA = sys.argv[1:4]
TZ = 4 if LUGAR == "santo-domingo" else 7
KS = range(-3, 19)
AISLADO_H = 12


def epoca(mes):
    if LUGAR == "santo-domingo":
        return "seca" if mes in (12, 1, 2, 3, 4) else "lluvias"
    return "primavera" if mes in (4, 5, 6) else "monzon" if mes in (7, 8, 9) else "invierno"


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


filas = []
with gzip.open(ENTRADA, "rt") as f:
    for r in csv.DictReader(f):
        loc = dt.datetime.fromisoformat(r["utc"]) - dt.timedelta(hours=TZ)
        if LUGAR == "tucson" and not 2005 <= loc.year <= 2025:
            continue
        filas.append((loc, int(r["speci"]), int(r["lluvia"] or 0), num(r["temp"]), num(r["kt"]), num(r["rafaga"])))
filas.sort(key=lambda x: x[0])

if LUGAR == "santo-domingo":
    tormenta = {x[0].date() for x in filas if (x[4] is not None and x[4] >= 30) or (x[5] is not None and x[5] >= 45)}
    filas = [x for x in filas if x[0].date() not in tormenta]

# Temperatura de cada hora: el rutinario más cercano a la hora.
temp, dist = {}, {}
for loc, speci, _, t, _, _ in filas:
    if speci:
        continue
    piso = loc.replace(minute=0, second=0, microsecond=0)
    ref = piso + dt.timedelta(hours=1) if loc - piso >= dt.timedelta(minutes=30) else piso
    d = abs(loc - ref)
    if ref not in dist or d < dist[ref]:
        dist[ref], temp[ref] = d, t
# Lluvia de cada hora: cualquier parte en [h, h+1).
lluvia_h = {}
for loc, _, ll, _, _, _ in filas:
    h = loc.replace(minute=0, second=0, microsecond=0)
    lluvia_h[h] = max(lluvia_h.get(h, 0), ll)
horas = set(temp) | set(lluvia_h)
llovio = {}
for h in horas:
    llovio[h.date()] = max(llovio.get(h.date(), 0), lluvia_h.get(h, 0))

# Media por mes y hora en días secos, con las dos bases.
def climatologia(es_seco):
    s = {}
    for h, t in temp.items():
        if t is None or not es_seco(h.date()):
            continue
        a = s.setdefault((h.month, h.hour), [0.0, 0])
        a[0] += t
        a[1] += 1
    return {k: v[0] / v[1] for k, v in s.items()}

BASES = {
    "mismo_dia": climatologia(lambda d: llovio.get(d) == 0),
    "d0028": climatologia(lambda d: llovio.get(d) == 0 and llovio.get(d - dt.timedelta(days=1)) == 0),
}

# Episodios al minuto (igual que analizar.py).
eps, actual, prev = [], None, None
for loc, _, ll, _, _, _ in filas:
    if prev is not None and loc - prev > dt.timedelta(hours=2) and actual is not None:
        actual = None
    if ll == 1:
        if actual is not None and actual["fin"] is not None:
            if loc - actual["fin"] < dt.timedelta(minutes=60):
                actual["fin"] = None
            else:
                eps.append(actual)
                actual = None
        if actual is None:
            actual = dict(inicio=loc, fin=None)
    else:
        if actual is not None and actual["fin"] is None:
            actual["fin"] = loc
        elif actual is not None and loc - actual["fin"] >= dt.timedelta(minutes=60):
            eps.append(actual)
            actual = None
    prev = loc
eps = [e for e in eps if e["fin"] is not None]

suma = {}
for e in eps:
    h0 = e["inicio"].replace(minute=0, second=0, microsecond=0)
    ep = epoca(e["inicio"].month)
    grupo = e["inicio"].hour // 3 * 3
    aislado = all(lluvia_h.get(h0 - dt.timedelta(hours=j), 0) == 0 for j in range(1, AISLADO_H + 1))
    dur = (e["fin"] - e["inicio"]).total_seconds() / 60
    for base, clim in BASES.items():
        for k in KS:
            t = h0 + dt.timedelta(hours=k)
            if t not in horas or temp.get(t) is None:
                continue
            c = clim.get((t.month, t.hour))
            if c is None:
                continue
            an = temp[t] - c
            alt = c - min(clim.get((t.month, hh), 99) for hh in range(24))
            claves = [("todos", grupo), ("todos", "h%02d" % e["inicio"].hour)]
            if aislado:
                claves += [("aislados", grupo), ("aislados", "h%02d" % e["inicio"].hour)]
            for cual, g in claves:
                a = suma.setdefault((base, ep, cual, g, k), [0.0, 0, 0.0])
                a[0] += an
                a[1] += 1
                a[2] += alt

with open(SALIDA, "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["lugar", "base", "epoca", "aguaceros", "inicio", "k", "anomalia", "casos", "altura"])
    for (base, ep, cual, g, k), (s, n, al) in sorted(suma.items(), key=lambda x: tuple(str(y) if not isinstance(y, int) else "%03d" % (y + 100) for y in x[0])):
        ini = g if isinstance(g, str) else "%02d-%02d" % (g, g + 2)
        w.writerow([LUGAR, base, ep, cual, ini, k, "%.3f" % (s / n), n, "%.3f" % (al / n)])
print("episodios", len(eps), "escrito", SALIDA)
