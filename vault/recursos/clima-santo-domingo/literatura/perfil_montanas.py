"""Perfil del terreno visto desde Santo Domingo hacia el norte.

Para cada rumbo entre 250 (oeste-suroeste) y 110 (este-sureste), cada 2 grados, pasando por el norte, pide la
altura del terreno (SRTM 90 m, servicio público opentopodata.org) cada 2.5 km
hasta 140 km, y anota el punto que más se levanta sobre el horizonte visto
desde una azotea de 30 m en la Zona Colonial / Gazcue (18.47 N, 69.93 W).

Cuenta la curvatura de la Tierra con refracción normal (k = 0.13).

Uso (solo biblioteca estándar):
    python3 perfil_montanas.py  > perfil_montanas.csv
"""
import json
import math
import sys
import time
import urllib.request

LAT0, LON0 = 18.47, -69.93      # centro aproximado de Santo Domingo
H_OJO = 30.0                     # m sobre el mar: una azotea
R = 6371000.0
K = 0.13                         # refracción atmosférica estándar
RUMBOS = list(range(250, 360, 2)) + list(range(0, 112, 2))
DIST_KM = [2.5 * i for i in range(1, 57)]  # 2.5 .. 140 km


def destino(lat, lon, rumbo, d):
    p1, l1, b, a = map(math.radians, (lat, lon, rumbo, 0))
    a = d / R
    p2 = math.asin(math.sin(p1) * math.cos(a) + math.cos(p1) * math.sin(a) * math.cos(b))
    l2 = l1 + math.atan2(math.sin(b) * math.sin(a) * math.cos(p1),
                         math.cos(a) - math.sin(p1) * math.sin(p2))
    return math.degrees(p2), math.degrees(l2)


puntos = [(r, d, *destino(LAT0, LON0, r, d * 1000)) for r in RUMBOS for d in DIST_KM]
alturas = []
for i in range(0, len(puntos), 100):
    lote = puntos[i:i + 100]
    locs = "|".join(f"{la:.5f},{lo:.5f}" for _, _, la, lo in lote)
    url = "https://api.opentopodata.org/v1/srtm90m?locations=" + locs
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "gwd-research"}), timeout=60) as f:
        res = json.load(f)["results"]
    alturas += [(x["elevation"] or 0.0) for x in res]
    time.sleep(1.2)

print("rumbo,dist_km,lat,lon,altura_m,angulo_sobre_horizonte_grados")
mejor = {}
for (r, d, la, lo), h in zip(puntos, alturas):
    dm = d * 1000
    caida = dm * dm * (1 - K) / (2 * R)          # lo que baja por la curvatura
    ang = math.degrees(math.atan((h - caida - H_OJO) / dm))
    print(f"{r},{d},{la:.4f},{lo:.4f},{h:.0f},{ang:.3f}")
    if d >= 10 and (r not in mejor or ang > mejor[r][0]):  # lo cercano lo tapan los edificios
        mejor[r] = (ang, d, h)
print("# Por rumbo: el punto que más se levanta (lo que se ve como silueta)", file=sys.stderr)
for r in RUMBOS:
    a, d, h = mejor[r]
    print(f"# rumbo {r:3d}: {h:5.0f} m a {d:5.1f} km, {a:+.2f} grados", file=sys.stderr)
