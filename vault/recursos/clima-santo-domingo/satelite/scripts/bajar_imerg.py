"""Baja IMERG V07B Final Run (NASA GPM, estimación de lluvia por satélite calibrada con pluviómetros
mes a mes) para un bloque de 3x3 celdas de 0.1° sobre Santo Domingo, por la OPeNDAP en la nube de
NASA Earthdata (solo el bloque, no el archivo global).

Productos:
  hh  = GPM_3IMERGHH.07 (cada 30 min, mm/h)       https://disc.gsfc.nasa.gov/datasets/GPM_3IMERGHH_07/summary
  dia = GPM_3IMERGDF.07 (total del día UTC, mm)     https://disc.gsfc.nasa.gov/datasets/GPM_3IMERGDF_07/summary

Requiere cuenta de NASA Earthdata en ~/.netrc (machine urs.earthdata.nasa.gov login ... password ...)
con la app "NASA GESDISC DATA ARCHIVE" autorizada. El script no lee ni guarda la clave: requests usa
~/.netrc por su cuenta al ser redirigido al login.

Uso: python -I bajar_imerg.py hh|dia AÑO_INICIO AÑO_FIN DIRECTORIO_SALIDA [HILOS]
Salida: imerg_hh_sd_AAAA.csv o imerg_dia_sd_AAAA.csv: tiempo (UTC; inicio de la media hora o fecha),
  cAB = valor de la celda; A = fila lat (0=18.35, 1=18.45, 2=18.55), B = columna lon (0=-69.95,
  1=-69.85, 2=-69.75). Centros de celda; cada celda cubre ±0.05°. Vacío = falta.
Nota (2026-11-29): gpm1.gesdisc.eosdis.nasa.gov/opendap cortó la conexión tras 16 pedidos en
paralelo; por eso se usa opendap.earthdata.nasa.gov y pocos hilos (6 o menos).
"""
import sys, os, datetime as dt, concurrent.futures as cf, threading
import requests

OD = "https://opendap.earthdata.nasa.gov/collections"
PROD = {
    "hh":  dict(cc="C2723754847-GES_DISC", var="/Grid/precipitation", paso=dt.timedelta(minutes=30)),
    "dia": dict(cc="C2723754864-GES_DISC", var="/precipitation", paso=dt.timedelta(days=1)),
}
loc = threading.local()

def ses():
    if not hasattr(loc, "s"):
        loc.s = requests.Session()
    return loc.s

def url(prod, t):
    p = PROD[prod]
    if prod == "hh":
        e = t + dt.timedelta(minutes=29, seconds=59)
        g = (f"GPM_3IMERGHH.07%3A3B-HHR.MS.MRG.3IMERG.{t:%Y%m%d}-S{t:%H%M%S}-E{e:%H%M%S}."
             f"{t.hour*60+t.minute:04d}.V07B.HDF5")
    else:
        g = f"GPM_3IMERGDF.07%3A3B-DAY.MS.MRG.3IMERG.{t:%Y%m%d}-S000000-E235959.V07B.nc4"
    v = p["var"]
    return f"{OD}/{p['cc']}/granules/{g}.dap.csv?dap4.ce={v}%5B0%5D%5B1100:1:1102%5D%5B1083:1:1085%5D"

def baja(args):
    prod, t = args
    err = None
    for intento in range(6):
        try:
            r = ses().get(url(prod, t), timeout=120)
            if r.status_code == 404:
                return t, None, "404"
            r.raise_for_status()
            vals = {}
            for ln in r.text.splitlines():
                if "precipitation[" in ln:
                    p = ln.split(",")
                    i = int(p[0].split("[")[2].rstrip("]"))   # índice de lon
                    vals[i] = [float(x) for x in p[1:4]]      # 3 lat
            if len(vals) != 3:
                raise ValueError("respuesta rara: " + r.text[:200])
            return t, [vals[b][a] for a in range(3) for b in range(3)], None
        except Exception as e:
            err = e
            import time; time.sleep(5 * (intento + 1))
    return t, None, str(err)[:200]

def main():
    prod, a0, a1, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    hilos = int(sys.argv[5]) if len(sys.argv) > 5 else 4
    for y in range(a0, a1 + 1):
        fn = os.path.join(out, f"imerg_{prod}_sd_{y}.csv")
        if os.path.exists(fn):
            continue
        ts, t = [], dt.datetime(y, 1, 1)
        while t.year == y:
            ts.append((prod, t)); t += PROD[prod]["paso"]
        with cf.ThreadPoolExecutor(hilos) as ex, open(fn + ".tmp", "w") as w:
            w.write("tiempo_utc," + ",".join(f"c{a}{b}" for a in range(3) for b in range(3)) + "\n")
            for k, (t, v, err) in enumerate(ex.map(baja, ts)):
                fmt = "%Y-%m-%dT%H:%M" if prod == "hh" else "%Y-%m-%d"
                if v is None:
                    print("FALLA", t, err, file=sys.stderr, flush=True)
                    w.write(t.strftime(fmt) + "," * 9 + "\n")
                else:
                    w.write(t.strftime(fmt) + "," + ",".join("" if x < 0 else f"{x:.2f}" for x in v) + "\n")
                if k % 1000 == 0:
                    w.flush(); print(prod, t, flush=True)
        os.rename(fn + ".tmp", fn)
        print(prod, y, "listo", flush=True)

if __name__ == "__main__":
    main()
