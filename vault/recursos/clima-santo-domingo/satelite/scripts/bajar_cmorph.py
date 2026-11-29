"""Baja la lluvia CMORPH v1.0 ajustada (estimación por satélite de NOAA CPC, archivada en NCEI),
cada 30 min, malla de 8 km, para un bloque de 3x3 celdas sobre Santo Domingo.
Baja cada archivo global por hora (~1.6 MB, trae dos medias horas) a memoria, saca el bloque y lo
descarta: no guarda los archivos globales (pesarían ~14 GB por año).

Uso: python -I bajar_cmorph.py AÑO_INICIO AÑO_FIN DIRECTORIO_SALIDA
Salida: un CSV por año, cmorph_sd_AAAA.csv: hora_utc (inicio de la media hora), c00..c22 en mm/h.
  Celda cAB: A = fila (0 = lat 18.411, 1 = 18.484, 2 = 18.557), B = columna (0 = lon -69.956, 1 = -69.883, 2 = -69.810)
Fuente: https://www.ncei.noaa.gov/data/cmorph-high-resolution-global-precipitation-estimates/access/30min/8km/
"""
import sys, os, io, datetime as dt, concurrent.futures as cf
import requests, h5py, numpy as np

BASE = "https://www.ncei.noaa.gov/data/cmorph-high-resolution-global-precipitation-estimates/access/30min/8km"
I0, I1, J0, J1 = 1077, 1080, 3986, 3989   # verificados contra lat/lon del archivo 2020010100
ses = requests.Session()
ses.mount("https://", requests.adapters.HTTPAdapter(pool_maxsize=32))

def baja(t):
    url = f"{BASE}/{t:%Y/%m/%d}/CMORPH_V1.0_ADJ_8km-30min_{t:%Y%m%d%H}.nc"
    for intento in range(5):
        try:
            r = ses.get(url, timeout=60)
            if r.status_code == 404:
                print("FALTA", url, file=sys.stderr); return t, None
            r.raise_for_status()
            return t, r.content
        except Exception as e:
            err = e
    print("FALLA", url, err, file=sys.stderr)
    return t, None

def extrae(b):
    f = h5py.File(io.BytesIO(b))
    d = f['cmorph'][:, I0:I1, J0:J1].astype(float)
    d[d < 0] = np.nan
    d *= 0.01
    return [(dt.datetime.fromtimestamp(int(s), dt.UTC), d[k].ravel()) for k, s in enumerate(f['time'][:])]

def main():
    a0, a1, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    for y in range(a0, a1 + 1):
        fn = os.path.join(out, f"cmorph_sd_{y}.csv")
        if os.path.exists(fn):
            continue
        horas, t = [], dt.datetime(y, 1, 1)
        while t.year == y:
            horas.append(t); t += dt.timedelta(hours=1)
        filas = []
        with cf.ThreadPoolExecutor(28) as ex:
            for t, b in ex.map(baja, horas):
                if b is not None:
                    filas += extrae(b)
        filas.sort(key=lambda x: x[0])
        with open(fn + ".tmp", "w") as w:
            w.write("hora_utc," + ",".join(f"c{a}{b}" for a in range(3) for b in range(3)) + "\n")
            for t, v in filas:
                w.write(t.strftime("%Y-%m-%dT%H:%M") + "," + ",".join("" if np.isnan(x) else f"{x:.2f}" for x in v) + "\n")
        os.rename(fn + ".tmp", fn)
        print(y, len(filas), "medias horas", flush=True)

if __name__ == "__main__":
    main()
