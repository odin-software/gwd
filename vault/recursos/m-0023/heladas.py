"""Las heladas y la noche más fría de Tucson, simulación contra estación (encargo m-0023).

Uso: python -I heladas.py <carpeta con dias-AAAA.csv> [etiqueta]

Los dias-AAAA.csv los escribe la herramienta dias de m-0021 (un tramo de 150 años cada uno).
Estación: GHCN diario de KTUS 2005-2025 (vault/recursos/sonora/clima/serie/).
"Helada" es una mínima de 0 °C o menos, como en m-0021.
"""
import glob
import os
import sys

import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
SERIE = os.path.join(AQUI, "..", "sonora", "clima", "serie")
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
FRIOS = [10, 11, 12, 1, 2, 3]
# Noches al año con 32 °F o menos, normales 1991-2020 (normales-USW00023160.csv): 11.7.
NORMAL_ANIO = 11.7


def rango(xs, fmt="{:.1f}"):
    a, b = fmt.format(min(xs)), fmt.format(max(xs))
    return a if a == b else f"{a} a {b}"


def medir(d):
    """d: columnas anio, mes, tmin, tmax, fecha. Devuelve lo que se compara."""
    anios = d["anio"].nunique()
    r = {"anio": (d["tmin"] <= 0).sum() / anios}
    for m in FRIOS:
        r[m] = (d.loc[d["mes"] == m, "tmin"] <= 0).sum() / anios
    # La noche más fría de cada 20 años: el mínimo de cada bloque de 20, en promedio.
    a0 = d["anio"].min()
    bloque = (d["anio"] - a0) // 20
    llenos = bloque[bloque.map(bloque.value_counts()) >= 365 * 20]
    r["fria20"] = d.loc[llenos.index].groupby(bloque)["tmin"].min().mean()
    r["fria20_todas"] = list(d.loc[llenos.index].groupby(bloque)["tmin"].min())
    return r


def salto(d, mes, dia):
    """Cuánto cambia la máxima de un día al siguiente el día que empieza una época, contra los
    siete días de antes y de después (media del valor absoluto)."""
    d = d.sort_values("fecha").reset_index(drop=True)
    d["dmax"] = d["tmax"].diff().abs()
    es = (d["mes"] == mes) & (d["fecha"].dt.day == dia)
    i = d.index[es]
    vecinos = pd.concat([d["dmax"].reindex(i + k) for k in range(-7, 8) if k != 0])
    return d.loc[i, "dmax"].mean(), vecinos.mean()


def main():
    carpeta = sys.argv[1]
    etiqueta = sys.argv[2] if len(sys.argv) > 2 else carpeta
    sims = []
    for f in sorted(glob.glob(os.path.join(carpeta, "dias-*.csv"))):
        d = pd.read_csv(f, parse_dates=["fecha"])
        r = medir(d)
        r["salto_abr"], r["vecinos_abr"] = salto(d, 4, 1)
        r["salto_oct"], r["vecinos_oct"] = salto(d, 10, 1)
        r["tramo"] = f"{d['anio'].min()}-{d['anio'].max()}"
        sims.append(r)
    g = pd.read_csv(os.path.join(SERIE, "ghcn_diario_USW00023160.csv"), parse_dates=["DATE"])
    g = g.rename(columns={"DATE": "fecha", "TMAX": "tmax", "TMIN": "tmin"}).dropna(subset=["tmin"])
    g["anio"], g["mes"] = g["fecha"].dt.year, g["fecha"].dt.month
    est = medir(g)

    print(f"# Heladas: {etiqueta} ({len(sims)} tramos de 150 años)\n")
    print("Simulación (lo más bajo y lo más alto de los tramos) / estación 2005-2025.\n")
    print("| | Simulación | Estación |")
    print("|---|---|---|")
    print(f"| Noches con helada al año | {rango([s['anio'] for s in sims])} | {est['anio']:.1f} (normal {NORMAL_ANIO}) |")
    for m in FRIOS:
        print(f"| ... en {MESES[m-1]} | {rango([s[m] for s in sims])} | {est[m]:.1f} |")
    print(f"| La noche más fría de cada 20 años (media de los bloques) | {rango([s['fria20'] for s in sims])} °C | "
          f"{est['fria20']:.1f} °C (2005-2024) |")
    print()
    print("Por tramo: noches con helada al año, y la noche más fría de cada bloque de 20 años (°C).\n")
    for s in sims:
        fr = ", ".join(f"{x:.1f}" for x in s["fria20_todas"])
        print(f"- {s['tramo']}: {s['anio']:.2f} al año; {fr}")
    print()
    print("El cambio de época: cuánto cambia la máxima de un día al siguiente (media del valor "
          "absoluto, °C), el día que empieza la época contra los 14 días de alrededor.\n")
    print("| Día | Ese día | Alrededor |")
    print("|---|---|---|")
    print(f"| 1 de abril (de invierno a primavera) | {rango([s['salto_abr'] for s in sims], '{:.2f}')} | "
          f"{rango([s['vecinos_abr'] for s in sims], '{:.2f}')} |")
    print(f"| 1 de octubre (de monzón a invierno) | {rango([s['salto_oct'] for s in sims], '{:.2f}')} | "
          f"{rango([s['vecinos_oct'] for s in sims], '{:.2f}')} |")


if __name__ == "__main__":
    main()
