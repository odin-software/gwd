"""Mínima y máxima por mes sacadas de los partes por hora (IEM) de Brasília (SBBR) y Nairobi (HKJK), 1996-2025.

Uso: python3 -I otras_estaciones.py <carpeta con SBBR_AAAA.csv y HKJK_AAAA.csv>
La mínima y la máxima de cada día salen de los partes de ese día (hora local); un día cuenta
solo si tiene 18 o más horas con parte. Como los partes son horarios, la máxima sale algo más baja
y la mínima algo más alta que las del termómetro de máxima y mínima.
"""
import csv, glob, os, sys
from collections import defaultdict
from datetime import datetime, timedelta

MESES = "ene feb mar abr may jun jul ago sep oct nov dic".split()
HUSO = {"SBBR": -3, "HKJK": 3}

for st in ("SBBR", "HKJK"):
    dias = defaultdict(dict)
    for fn in sorted(glob.glob(os.path.join(sys.argv[1], f"{st}_*.csv"))):
        for r in csv.DictReader(open(fn)):
            if r["tmpf"] in ("M", ""):
                continue
            t = datetime.strptime(r["valid"], "%Y-%m-%d %H:%M") + timedelta(hours=HUSO[st])
            if 1996 <= t.year <= 2025:
                dias[t.date()][t.hour] = (float(r["tmpf"]) - 32) * 5 / 9
    print(f"## {st}\n")
    print("| Mes | Mínima °C | Máxima °C | Días que cuentan |")
    print("|---|---|---|---|")
    for m in range(1, 13):
        mn, mx = [], []
        for d, h in dias.items():
            if d.month == m and len(h) >= 18:
                mn.append(min(h.values())); mx.append(max(h.values()))
        print(f"| {MESES[m-1]} | {sum(mn)/len(mn):.1f} | {sum(mx)/len(mx):.1f} | {len(mn)} |")
    completos = sum(1 for h in dias.values() if len(h) >= 18)
    print(f"\nDías con 18 o más horas de parte: {completos} de {len(dias)}.\n")
