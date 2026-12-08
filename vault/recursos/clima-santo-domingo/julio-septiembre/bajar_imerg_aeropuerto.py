"""Baja IMERG V07B Final diario (GPM_3IMERGDF.07) para la celda de 0.1° que contiene el aeropuerto
Las Américas (MDSD, 18.43 N, 69.67 O): centro 18.45 N, 69.65 O (índices lon 1103, lat 1084), y de paso
un bloque de 3 filas (lat 18.35, 18.45, 18.55; índices 1083:1085) por 5 columnas (lon 69.95 a 69.55 O;
índices 1100:1104), para ver el gradiente de la ciudad al aeropuerto. Las columnas 0 a 2 son las mismas
celdas de satelite/datos/imerg_dia_santo_domingo_2001_2024.csv.
Misma vía que satelite/scripts/bajar_imerg.py (OPeNDAP de NASA Earthdata, ~/.netrc).

Uso: python -I bajar_imerg_aeropuerto.py AÑO_INICIO AÑO_FIN SALIDA.csv [HILOS]
Salida: fecha, cAB = mm del día UTC; A = fila de lat (0 = 18.35 ... 2 = 18.55), B = columna de lon
(0 = −69.95, 1 = −69.85 [ciudad, 78486], 2 = −69.75, 3 = −69.65 [aeropuerto, MDSD], 4 = −69.55).
"""
import sys, datetime as dt, concurrent.futures as cf, threading, time
import requests

CC = "C2723754864-GES_DISC"
loc = threading.local()

def url(t):
    g = f"GPM_3IMERGDF.07%3A3B-DAY.MS.MRG.3IMERG.{t:%Y%m%d}-S000000-E235959.V07B.nc4"
    return (f"https://opendap.earthdata.nasa.gov/collections/{CC}/granules/{g}.dap.csv"
            f"?dap4.ce=/precipitation%5B0%5D%5B1100:1:1104%5D%5B1083:1:1085%5D")

def baja(t):
    if not hasattr(loc, "s"):
        loc.s = requests.Session()
    err = None
    for intento in range(6):
        try:
            r = loc.s.get(url(t), timeout=120)
            r.raise_for_status()
            vals = {}
            for ln in r.text.splitlines():
                if "precipitation[" in ln:
                    p = ln.split(",")
                    i = int(p[0].split("[")[2].rstrip("]"))
                    vals[i] = [float(x) for x in p[1:4]]   # lat 18.35, 18.45, 18.55
            if len(vals) != 5:
                raise ValueError(r.text[:200])
            return t, [vals[b][a] for a in range(3) for b in range(5)], None
        except Exception as e:
            err = e
            time.sleep(5 * (intento + 1))
    return t, None, str(err)[:200]

a0, a1, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
hilos = int(sys.argv[4]) if len(sys.argv) > 4 else 4
ts, t = [], dt.date(a0, 1, 1)
while t.year <= a1:
    ts.append(t); t += dt.timedelta(days=1)
fallas = 0
with cf.ThreadPoolExecutor(hilos) as ex, open(out, "w") as w:
    w.write("fecha," + ",".join(f"c{a}{b}" for a in range(3) for b in range(5)) + "\n")
    for t, v, e in ex.map(baja, ts):
        if v is None:
            fallas += 1; print("falla", t, e, file=sys.stderr); w.write(f"{t}," + "," * 14 + "\n")
        else:
            w.write(f"{t}," + ",".join(f"{x:.2f}" for x in v) + "\n")
print("días", len(ts), "fallas", fallas)
