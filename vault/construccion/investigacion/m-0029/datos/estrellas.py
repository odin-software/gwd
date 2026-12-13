"""Cuenta estrellas del Bright Star Catalogue (Hoffleit y Warren 1991) por magnitud:
en todo el cielo, y en promedio sobre una altura minima vista desde una latitud."""
import sys, math, numpy as np
V, ra, de = [], [], []
for l in open(sys.argv[1]):
    p = l.split('|')
    if len(p) < 4 or not p[0].strip().isdigit() or not p[1].strip(): continue
    V.append(float(p[1])); ra.append(float(p[2])); de.append(float(p[3]))
V, de = np.array(V), np.radians(np.array(de))
print(f"estrellas con magnitud: {len(V)}")
lat = math.radians(float(sys.argv[2]))
H = np.radians(np.arange(0, 360, 1.0))  # angulo horario: promedio sobre el giro del cielo
def frac_sobre(altmin):
    s = math.sin(math.radians(altmin))
    sa = np.sin(lat)*np.sin(de)[:, None] + np.cos(lat)*np.cos(de)[:, None]*np.cos(H)[None, :]
    return (sa > s).mean(axis=1)
f0, f20, f30 = frac_sobre(0), frac_sobre(20), frac_sobre(30)
print("m    todo_cielo  sobre_horizonte  sobre_20  sobre_30   (promedio a lo largo del giro)")
for m in [0, 1, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5]:
    k = V <= m
    print(f"{m:<4} {k.sum():>10} {f0[k].sum():>16.0f} {f20[k].sum():>9.0f} {f30[k].sum():>9.0f}")
