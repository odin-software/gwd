"""Junta las horas de inicio de caida_<lugar>.csv en grupos y da la anomalía media (m-0018).

Uso: python3 -I resumir.py <caida.csv> <base> <epoca> <aguaceros> <desde-hasta,...> [k,...] [fraccion]
Con "fraccion" al final, en vez de grados da la parte de la altura sobre la mínima que se pierde:
anomalía media entre altura media (la altura es lo que la curva del día seco va sobre su mínima).
Un grupo "22-2" da la vuelta a la medianoche (22, 23, 0, 1, 2). Pesa cada hora por sus casos,
como si se contaran juntos.
"""
import csv
import sys

arch, base, ep, cual, grupos = sys.argv[1:6]
ks = [int(x) for x in sys.argv[6].split(",")] if len(sys.argv) > 6 else list(range(-3, 13))
frac = len(sys.argv) > 7 and sys.argv[7] == "fraccion"
d = {}
for r in csv.DictReader(open(arch)):
    if r["base"] == base and r["epoca"] == ep and r["aguaceros"] == cual and r["inicio"].startswith("h"):
        d[(int(r["inicio"][1:]), int(r["k"]))] = (float(r["anomalia"]), int(r["casos"]), float(r["altura"]))
print("inicio".ljust(8), "n".rjust(5), " ".join(("%+d" % k).rjust(5) for k in ks))
for g in grupos.split(","):
    a, b = (int(x) for x in g.split("-"))
    hs = list(range(a, b + 1)) if a <= b else list(range(a, 24)) + list(range(0, b + 1))
    fila = []
    n1 = sum(d.get((h, 1), (0, 0))[1] for h in hs)
    for k in ks:
        s = sum(d[(h, k)][0] * d[(h, k)][1] for h in hs if (h, k) in d)
        n = sum(d[(h, k)][1] for h in hs if (h, k) in d)
        al = sum(d[(h, k)][2] * d[(h, k)][1] for h in hs if (h, k) in d)
        if not n:
            fila.append("    -")
        elif frac:
            fila.append("%5.2f" % (-s / al) if al > 0.3 * n else "    -")
        else:
            fila.append("%5.1f" % (s / n))
    print(g.ljust(8), str(n1).rjust(5), " ".join(fila))
