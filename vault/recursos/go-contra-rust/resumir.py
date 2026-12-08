"""Resume las líneas crudas de resultados/ en medianas y dispersión (mín–máx).

Uso, desde esta carpeta: python3 -I resumir.py
Solo biblioteca estándar.
"""
import collections
import pathlib
import re
import statistics

AQUI = pathlib.Path(__file__).parent / "resultados"


def leer(nombre):
    filas = []
    p = AQUI / nombre
    if not p.exists():
        return filas
    for linea in p.read_text().splitlines():
        d = dict(re.findall(r"(\w+)=(\S+)", linea))
        if d:
            filas.append(d)
    return filas


def agrupar(filas, claves, valor="ms_paso"):
    g = collections.defaultdict(list)
    for f in filas:
        g[tuple(f.get(k) for k in claves)].append(float(f[valor]))
    return g


def linea(clave, vals):
    med = statistics.median(vals)
    return f"{' '.join(map(str, clave)):40s} mediana={med:9.4f}  min={min(vals):9.4f}  max={max(vals):9.4f}  dispersion={(max(vals)-min(vals))/med*100:5.1f}%  k={len(vals)}"


def sumas(filas):
    s = collections.defaultdict(set)
    for f in filas:
        s[f["n"]].add(f["suma"])
    return {n: v for n, v in s.items()}


def main():
    vel = leer("velocidad.txt")
    print("== velocidad (ms por paso) ==")
    g = agrupar(vel, ["lang", "hilos", "n"])
    for k in sorted(g, key=lambda k: (k[0], int(k[1]), int(k[2]))):
        print(linea(k, g[k]))
    print("sumas de control por n (debe haber una sola):", {n: len(v) for n, v in sumas(vel).items()})

    print("\n== red (un núcleo) ==")
    red = leer("red.txt")
    g = agrupar(red, ["lang", "red", "n"])
    for k in sorted(g):
        print(linea(k, g[k]))
    porvar = collections.defaultdict(set)
    for f in red:
        porvar[(f["lang"], f["red"], f["n"])].add(f["suma"])
    print("sumas:", {k: sorted(v) for k, v in porvar.items()})

    print("\n== fases (ms por paso, un núcleo) ==")
    fa = leer("fases.txt")
    for fase in ("rejilla", "sentir", "pensar", "mover"):
        g = agrupar(fa, ["lang", "red", "n"], fase)
        for k in sorted(g):
            print(fase.ljust(8), linea(k, g[k]))
    print("sumas:", {n: len(v) for n, v in sumas(fa).items()})

    print("\n== topes (ms por paso; 30 Hz = 33.3 ms, 60 Hz = 16.7 ms) ==")
    to = leer("tope.txt")
    g = agrupar(to, ["lang", "hilos", "n"])
    for k in sorted(g, key=lambda k: (k[0], int(k[1]), int(k[2]))):
        print(linea(k, g[k]))

    print("\n== memoria ==")
    for f in leer("memoria.txt"):
        print(f"{f['bin']:35s} n={f['n']:>8s} hilos={f['hilos']:>3s} pico={int(f['rss_bytes'])/2**20:8.1f} MiB")

    print("\n== compilar (s) ==")
    p = AQUI / "compilar.txt"
    if p.exists():
        g = collections.defaultdict(list)
        for l in p.read_text().split("\n"):
            if l.strip():
                a, b = l.split()
                g[a].append(float(b))
        for k, v in g.items():
            print(linea((k,), v))

    for lang in ("go", "rust"):
        d = leer(f"docker-{lang}.txt")
        if d:
            print(f"\n== docker {lang} (1 cpu, 1 GB) ==")
            g = agrupar([f for f in d if "ms_paso" in f], ["lang", "hilos", "n"])
            for k in sorted(g, key=lambda k: int(k[2])):
                print(linea(k, g[k]))
            print("sumas:", {n: sorted(v) for n, v in sumas([f for f in d if "suma" in f]).items()})


main()
