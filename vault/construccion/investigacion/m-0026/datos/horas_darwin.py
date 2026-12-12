"""Los partes por hora (METAR) del aeropuerto de Darwin (YPDN), del archivo del IEM.

Uso: python3 -I horas_darwin.py <carpeta con YPDN_AAAA.csv>

Cada archivo es la salida de
https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=YPDN&data=tmpf&data=dwpf
&data=sknt&data=gust&data=skyc1&data=wxcodes&year1=AAAA&month1=1&day1=1&year2=AAAA+1
&month2=1&day2=1&tz=Etc/UTC&format=onlycomma&missing=M&report_type=3&report_type=4

Saca, con la hora local de Darwin (UTC+9:30, sin horario de verano):
- cuántos partes y cuántas horas distintas tiene cada año;
- por mes: a qué hora cae lo más fresco y lo más caliente, el punto de rocío medio;
- qué parte de las horas tiene lluvia en el parte, por hora del día, en tres épocas;
- días con tormenta (TS), con humo (FU) o calima (HZ), y con ráfagas de 60 km/h o más.
"""
import csv
import glob
import os
import sys
from collections import defaultdict
from datetime import datetime, timedelta

LOCAL = timedelta(hours=9, minutes=30)
MESES = "ene feb mar abr may jun jul ago sep oct nov dic".split()
EPOCAS = {"lluvias (dic-mar)": (12, 1, 2, 3), "comienzo (oct-nov)": (10, 11), "seca (may-sep)": (5, 6, 7, 8, 9)}


def f2c(x):
    return (float(x) - 32) * 5 / 9


def leer(carpeta, a0=1996, a1=2025):
    filas = []
    for fn in sorted(glob.glob(os.path.join(carpeta, "YPDN_*.csv"))):
        for r in csv.DictReader(open(fn)):
            t = datetime.strptime(r["valid"], "%Y-%m-%d %H:%M") + LOCAL
            if a0 <= t.year <= a1:
                filas.append((t, r))
    return filas


def cobertura(filas):
    print("## Cuántos partes hay por año\n")
    print("| Año | Partes | Horas distintas con parte (de 8 760) |")
    print("|---|---|---|")
    n, h = defaultdict(int), defaultdict(set)
    for t, _ in filas:
        n[t.year] += 1
        h[t.year].add((t.month, t.day, t.hour))
    for a in sorted(n):
        print(f"| {a} | {n[a]} | {len(h[a])} |")
    print()


def ciclo(filas):
    print("## El día de cada mes (temperatura media por hora local, rocío)\n")
    print("| Mes | Hora más fresca | °C | Hora más caliente | °C | Rocío medio °C |")
    print("|---|---|---|---|---|---|")
    s = defaultdict(list)
    rocio = defaultdict(list)
    for t, r in filas:
        if r["tmpf"] not in ("M", ""):
            s[(t.month, t.hour)].append(f2c(r["tmpf"]))
        if r["dwpf"] not in ("M", ""):
            rocio[t.month].append(f2c(r["dwpf"]))
    for m in range(1, 13):
        medias = {h: sum(s[(m, h)]) / len(s[(m, h)]) for h in range(24) if s[(m, h)]}
        hmin = min(medias, key=medias.get)
        hmax = max(medias, key=medias.get)
        print(f"| {MESES[m-1]} | {hmin}:00 | {medias[hmin]:.1f} | {hmax}:00 | {medias[hmax]:.1f} | {sum(rocio[m])/len(rocio[m]):.1f} |")
    print()


def es_lluvia(wx):
    return any(c in wx for c in ("RA", "DZ", "SH", "TS")) and "VC" not in wx.split()[0:1]


def lluvia_por_hora(filas):
    print("## Qué parte de las horas tiene lluvia en el parte, por hora local\n")
    print("Una hora cuenta como lluviosa si algún parte de esa hora dice lluvia, llovizna, chubasco o tormenta encima (no `VC`).\n")
    horas = defaultdict(lambda: defaultdict(set))
    con = defaultdict(lambda: defaultdict(set))
    for t, r in filas:
        clave = (t.date(), t.hour)
        for nombre, meses in EPOCAS.items():
            if t.month in meses:
                horas[nombre][t.hour].add(clave)
                wx = r["wxcodes"] if r["wxcodes"] not in ("M",) else ""
                if wx and any(tok for tok in wx.split() if not tok.startswith("VC") and any(c in tok for c in ("RA", "DZ", "SH", "TS"))):
                    con[nombre][t.hour].add(clave)
    print("| Hora | " + " | ".join(EPOCAS) + " |")
    print("|---|" + "---|" * len(EPOCAS))
    for h in range(24):
        celdas = []
        for nombre in EPOCAS:
            tot = len(horas[nombre][h])
            celdas.append(f"{100*len(con[nombre][h])/tot:.1f} %" if tot else "")
        print(f"| {h}:00 | " + " | ".join(celdas) + " |")
    print()


def dias(filas):
    print("## Días por mes con tormenta, humo o calima, y ráfagas fuertes (media de los años)\n")
    print("Tormenta: `TS` en algún parte (encima o en las cercanías, `VCTS`). Humo: `FU`. Calima: `HZ`. Ráfaga: 60 km/h (32 nudos) o más.\n")
    ts, vc, fu, hz, rf = (defaultdict(set) for _ in range(5))
    anos = set()
    for t, r in filas:
        anos.add(t.year)
        wx = r["wxcodes"] if r["wxcodes"] != "M" else ""
        d = t.date()
        if "TS" in wx:
            (vc if all(tok.startswith("VC") for tok in wx.split() if "TS" in tok) else ts)[t.month].add(d)
        if "FU" in wx:
            fu[t.month].add(d)
        if "HZ" in wx:
            hz[t.month].add(d)
        if r["gust"] not in ("M", "") and float(r["gust"]) >= 32:
            rf[t.month].add(d)
    n = len(anos)
    print("| Mes | Tormenta encima | Solo en las cercanías | Humo | Calima | Ráfaga ≥60 km/h |")
    print("|---|---|---|---|---|---|")
    tot = [0] * 5
    for m in range(1, 13):
        solo_vc = vc[m] - ts[m]
        v = [len(ts[m]) / n, len(solo_vc) / n] + [len(x[m]) / n for x in (fu, hz, rf)]
        tot = [a + b for a, b in zip(tot, v)]
        print(f"| {MESES[m-1]} | " + " | ".join(f"{x:.1f}" for x in v) + " |")
    print("| **año** | " + " | ".join(f"**{x:.0f}**" for x in tot) + " |\n")


if __name__ == "__main__":
    filas = leer(sys.argv[1])
    cobertura(filas)
    ciclo(filas)
    lluvia_por_hora(filas)
    dias(filas)
