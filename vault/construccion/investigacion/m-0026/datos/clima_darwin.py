"""Clima de Darwin (aeropuerto, ASN00014015) desde los datos diarios de GHCN-Daily.

Uso: python3 -I clima_darwin.py darwin-diario-ghcnd-1991-2025.csv

Saca, para 1991-2020:
- por mes: mínima y máxima medias, lluvia media, días con >= 0.2 mm y >= 1 mm,
  el mes más seco y el más lluvioso de la serie;
- por temporada (1 sep a 31 ago): cuándo empiezan las lluvias (50 mm juntados
  desde el 1 de septiembre, la regla de la Oficina de Meteorología de Australia)
  y cuándo terminan (la misma regla contada hacia atrás desde el 31 de agosto);
- rachas de días secos dentro de la época de lluvias, y días de lluvia fuerte.
"""
import csv
import sys
from collections import defaultdict
from datetime import date, timedelta
from statistics import mean, median

MESES = "ene feb mar abr may jun jul ago sep oct nov dic".split()


def leer(fn):
    d = {}
    for r in csv.DictReader(open(fn)):
        f = date.fromisoformat(r["fecha"])
        v = lambda k: None if r[k] == "" else float(r[k])
        d[f] = (v("lluvia_mm"), v("max_c"), v("min_c"))
    return d


def mensual(d, a0=1991, a1=2020):
    print(f"## Por mes, {a0}-{a1}\n")
    print("| Mes | Mínima °C | Máxima °C | Lluvia mm | Días ≥0.2 mm | Días ≥1 mm | Días ≥25 mm | Mes más seco mm | Mes más lluvioso mm |")
    print("|---|---|---|---|---|---|---|---|---|")
    tot = [0, 0, 0]
    for m in range(1, 13):
        mins, maxs, por_ano = [], [], defaultdict(lambda: [0.0, 0, 0, 0, 0])
        for f, (p, tx, tn) in d.items():
            if f.month != m or not (a0 <= f.year <= a1):
                continue
            if tn is not None:
                mins.append(tn)
            if tx is not None:
                maxs.append(tx)
            if p is not None:
                a = por_ano[f.year]
                a[0] += p
                a[1] += p >= 0.2
                a[2] += p >= 1.0
                a[3] += p >= 25.0
        ll = [a[0] for a in por_ano.values()]
        fila = [mean(mins), mean(maxs), mean(ll),
                mean(a[1] for a in por_ano.values()),
                mean(a[2] for a in por_ano.values()),
                mean(a[3] for a in por_ano.values()), min(ll), max(ll)]
        tot[0] += fila[2]; tot[1] += fila[3]; tot[2] += fila[4]
        print(f"| {MESES[m-1]} | {fila[0]:.1f} | {fila[1]:.1f} | {fila[2]:.0f} | {fila[3]:.1f} | {fila[4]:.1f} | {fila[5]:.1f} | {fila[6]:.0f} | {fila[7]:.0f} |")
    print(f"| **año** | | | **{tot[0]:.0f}** | **{tot[1]:.0f}** | **{tot[2]:.0f}** | | | |\n")


def temporadas(d, a0=1991, a1=2020):
    """Temporada = del 1 de septiembre del año A al 31 de agosto de A+1."""
    print(f"## Empieza y termina la época de lluvias (temporadas {a0}/{a0+1} a {a1-1}/{a1})\n")
    print("Empieza: el día en que se juntan 50 mm desde el 1 de septiembre. Termina: el último día "
          "antes del cual faltan 50 mm por caer hasta el 31 de agosto.\n")
    print("| Temporada | Empieza | Termina | Días de lluvias | Lluvia de la temporada mm | Racha seca más larga dentro, días |")
    print("|---|---|---|---|---|---|")
    ini, fin, dur, tot = [], [], [], []
    for a in range(a0, a1):
        dias = [date(a, 9, 1) + timedelta(n) for n in range((date(a + 1, 8, 31) - date(a, 9, 1)).days + 1)]
        ll = [(f, d.get(f, (None,))[0] or 0.0) for f in dias]
        total = sum(p for _, p in ll)
        acc, e = 0.0, None
        for f, p in ll:
            acc += p
            if acc >= 50:
                e = f
                break
        acc, t = 0.0, None
        for f, p in reversed(ll):
            acc += p
            if acc >= 50:
                t = f
                break
        racha = mejor = 0
        for f, p in ll:
            if e <= f <= t:
                racha = racha + 1 if p < 1.0 else 0
                mejor = max(mejor, racha)
        ini.append((e - date(a, 9, 1)).days)
        fin.append((t - date(a, 9, 1)).days)
        dur.append((t - e).days)
        tot.append(total)
        print(f"| {a}/{a+1} | {e:%d %b} | {t:%d %b} | {(t-e).days} | {total:.0f} | {mejor} |")
    base = date(2001, 9, 1)
    fd = lambda n: (base + timedelta(n)).strftime("%d %b")
    print(f"\nMediana: empieza {fd(median(ini))} (entre {fd(min(ini))} y {fd(max(ini))}); "
          f"termina {fd(median(fin))} (entre {fd(min(fin))} y {fd(max(fin))}); "
          f"dura {median(dur):.0f} días (entre {min(dur)} y {max(dur)}). "
          f"Lluvia por temporada: mediana {median(tot):.0f} mm, de {min(tot):.0f} a {max(tot):.0f}.\n")


def secas(d, a0=1991, a1=2020):
    print(f"## La época seca, {a0}-{a1}\n")
    print("Lluvia sumada de mayo a septiembre de cada año, y días con >= 1 mm en esos meses.\n")
    print("| Año | Lluvia may-sep mm | Días ≥1 mm | Máxima de un día mm |")
    print("|---|---|---|---|")
    for a in range(a0, a1 + 1):
        ps = [d[f][0] or 0.0 for f in d if f.year == a and 5 <= f.month <= 9]
        print(f"| {a} | {sum(ps):.0f} | {sum(p >= 1 for p in ps)} | {max(ps):.0f} |")
    print()


if __name__ == "__main__":
    d = leer(sys.argv[1])
    mensual(d)
    temporadas(d)
    secas(d)
