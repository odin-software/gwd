"""Viento por mes y hora (YPDN, 2016-2025, IEM) y rachas de días de lluvia (GHCN-Daily, 1991-2020).

Uso: python3 -I viento_y_rachas.py <carpeta con viento_AAAA.csv> darwin-diario-ghcnd-1991-2025.csv
"""
import csv, glob, os, sys, math
from collections import defaultdict
from datetime import datetime, timedelta, date

MESES = "ene feb mar abr may jun jul ago sep oct nov dic".split()
RUMBOS = "N NE E SE S SO O NO".split()


def viento(carpeta):
    print("## Viento por mes (YPDN, 2016-2025), a las 6:00 y a las 15:00 hora local\n")
    print("Rumbo más frecuente (de dónde viene) y velocidad media; calma = 0 nudos.\n")
    print("| Mes | 6:00 rumbo | 6:00 km/h | 15:00 rumbo | 15:00 km/h | Calma a las 6:00 |")
    print("|---|---|---|---|---|---|")
    c = defaultdict(lambda: defaultdict(int)); v = defaultdict(list); calma = defaultdict(lambda: [0, 0])
    for fn in glob.glob(os.path.join(carpeta, "viento_*.csv")):
        for r in csv.DictReader(open(fn)):
            t = datetime.strptime(r["valid"], "%Y-%m-%d %H:%M") + timedelta(hours=9, minutes=30)
            if t.hour not in (6, 15) or r["sknt"] in ("M", ""):
                continue
            k = (t.month, t.hour); s = float(r["sknt"])
            v[k].append(s * 1.852)
            if t.hour == 6:
                calma[t.month][1] += 1; calma[t.month][0] += s == 0
            if s > 0 and r["drct"] not in ("M", ""):
                c[k][RUMBOS[int(((float(r["drct"]) + 22.5) % 360) // 45)]] += 1
    for m in range(1, 13):
        a, b = (m, 6), (m, 15)
        ra = max(c[a], key=c[a].get); rb = max(c[b], key=c[b].get)
        print(f"| {MESES[m-1]} | {ra} | {sum(v[a])/len(v[a]):.0f} | {rb} | {sum(v[b])/len(v[b]):.0f} | {100*calma[m][0]/calma[m][1]:.0f} % |")
    print()


def rachas(fn):
    print("## Rachas de días seguidos con lluvia (≥1 mm), por temporada (sep-ago), 1991/92-2019/20\n")
    d = {}
    for r in csv.DictReader(open(fn)):
        d[date.fromisoformat(r["fecha"])] = float(r["lluvia_mm"] or 0)
    larga, largas5, mm_racha = [], [], []
    for a in range(1991, 2020):
        f = date(a, 9, 1); fin = date(a + 1, 8, 31); n = 0; mejor = 0; cuenta5 = 0; acc = 0; mejor_mm = 0
        while f <= fin:
            if d.get(f, 0) >= 1:
                n += 1; acc += d[f]
            else:
                if n >= 5: cuenta5 += 1
                if n > mejor: mejor, mejor_mm = n, acc
                n = 0; acc = 0
            f += timedelta(1)
        larga.append(mejor); largas5.append(cuenta5); mm_racha.append(mejor_mm)
    larga.sort(); largas5.sort()
    print(f"Racha más larga de cada temporada: mediana {larga[len(larga)//2]} días, de {larga[0]} a {larga[-1]}.")
    print(f"Rachas de 5 días o más por temporada: mediana {largas5[len(largas5)//2]}, de {largas5[0]} a {largas5[-1]}.")
    print(f"Agua de la racha más larga: mediana {sorted(mm_racha)[len(mm_racha)//2]:.0f} mm.\n")


if __name__ == "__main__":
    viento(sys.argv[1]); rachas(sys.argv[2])
