"""Cuenta satelites iluminados sobre un lugar, noche por noche, con TLE de CelesTrak y SGP4.
uso: python pases.py archivo_tle lat lon fecha_local(AAAA-MM-DD) huso_horas alt_min [filtro_nombre]
"""
import sys, math, numpy as np
from datetime import datetime, timedelta, timezone
from sgp4.api import Satrec, SatrecArray, jday

tle, lat, lon, fecha, huso, altmin = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], float(sys.argv[5]), float(sys.argv[6])
filtro = sys.argv[7] if len(sys.argv) > 7 else None
L = [l.rstrip() for l in open(tle) if l.strip()]
nombres, sats = [], []
for i in range(0, len(L) - 2, 3):
    n = L[i].strip()
    if filtro and filtro not in n: continue
    sat = Satrec.twoline2rv(L[i+1], L[i+2])
    if sat.no_kozai*1440/(2*math.pi) < 11.25: continue  # solo orbita baja (menos de ~1700 km)
    nombres.append(n); sats.append(sat)
arr = SatrecArray(sats)
print(f'# satelites de orbita baja en la lista: {len(sats)}')
RE = 6378.137
def sol_eci(jd):
    # Almanaque, baja precision (~0.01 grados)
    n = jd - 2451545.0
    Lm = math.radians((280.460 + 0.9856474*n) % 360); g = math.radians((357.528 + 0.9856003*n) % 360)
    lam = Lm + math.radians(1.915)*math.sin(g) + math.radians(0.020)*math.sin(2*g)
    eps = math.radians(23.439 - 0.0000004*n)
    R = (1.00014 - 0.01671*math.cos(g) - 0.00014*math.cos(2*g)) * 149597870.7
    return np.array([R*math.cos(lam), R*math.cos(eps)*math.sin(lam), R*math.sin(eps)*math.sin(lam)])
def gmst(jd):
    T = (jd - 2451545.0)/36525
    return math.radians((280.46061837 + 360.98564736629*(jd-2451545.0) + 0.000387933*T*T) % 360)
la, lo = math.radians(lat), math.radians(lon)
t0 = datetime.strptime(fecha, "%Y-%m-%d").replace(tzinfo=timezone.utc) + timedelta(hours=16 - huso)  # 16:00 local
paso = 30
pasos = int(16*3600/paso)
vis_prev = np.zeros(len(sats), bool)
inicio = {}
pases = []  # (hora_local_inicio, duracion_s, alt_max, nombre)
altmax = {}
por_hora = {}
for k in range(pasos + 1):
    t = t0 + timedelta(seconds=k*paso)
    jd, fr = jday(t.year, t.month, t.day, t.hour, t.minute, t.second)
    e, r, v = arr.sgp4(np.array([jd]), np.array([fr]))
    r = r[:, 0, :]; ok = e[:, 0] == 0
    th = gmst(jd + fr) + lo
    obs = RE*np.array([math.cos(la)*math.cos(th), math.cos(la)*math.sin(th), math.sin(la)])  # esfera, basta
    up = obs/np.linalg.norm(obs)
    d = r - obs
    alt = np.degrees(np.arcsin((d@up)/np.linalg.norm(d, axis=1)))
    s = sol_eci(jd + fr); su = s/np.linalg.norm(s)
    sol_alt = math.degrees(math.asin(up@su))
    # sombra cilindrica
    proy = r@su
    perp = np.linalg.norm(r - np.outer(proy, su), axis=1)
    iluminado = (proy > 0) | (perp > RE)
    oscuro_abajo = sol_alt < -6
    vis = ok & iluminado & (alt > altmin) & oscuro_abajo
    tl = t + timedelta(hours=huso)
    for i in np.where(vis & ~vis_prev)[0]:
        inicio[i] = tl; altmax[i] = alt[i]
    for i in np.where(vis)[0]:
        altmax[i] = max(altmax.get(i, -90), alt[i])
    for i in np.where(~vis & vis_prev)[0]:
        pases.append((inicio[i], (tl - inicio[i]).total_seconds(), altmax[i], nombres[i]))
    vis_prev = vis
    if k % 120 == 0:
        print(f"# {tl:%H:%M} sol {sol_alt:6.1f}  iluminados sobre {altmin:.0f}: {int(vis.sum())}  (en total sobre el horizonte e iluminados: {int((ok & iluminado & (alt>0)).sum())})")
from collections import Counter
c = Counter(p[0].hour for p in pases)
print("pases por hora local (empiezan en esa hora):", dict(sorted(c.items(), key=lambda x: (x[0]-12) % 24)))
durs = sorted(p[1] for p in pases)
if durs:
    print(f"pases: {len(pases)}  duracion visible mediana {durs[len(durs)//2]/60:.1f} min, p10 {durs[len(durs)//10]/60:.1f}, p90 {durs[9*len(durs)//10]/60:.1f}")
if len(pases) < 60:
    for p in sorted(pases):
        print(f"  {p[0]:%H:%M} {p[1]/60:4.1f} min  alt max {p[2]:4.0f}  {p[3]}")
