"""La simulación de Tucson contra la estación (KTUS), los doce meses (encargo m-0021).

Uso: python -I comparar.py <carpeta con dias-AAAA.csv de la simulación> [etiqueta]

Estación: GHCN diario 2005-2025 (lluvia, máxima, mínima), los aguaceros de m-0014
(e_episodios.csv, 2005-2025) y los ánimos de m-0014 (a_dias_animo.csv, 2007-2025).
Simulación: los dias-AAAA.csv de la herramienta dias (un tramo de 150 años cada uno).
De la simulación se da lo más bajo y lo más alto de los tramos.
"""
import glob
import os
import sys

import numpy as np
import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
SERIE = os.path.join(AQUI, "..", "sonora", "clima", "serie")
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
INV = [10, 11, 12, 1, 2, 3]
NORMAL_MAX = [19.2, 20.7, 24.3, 28.3, 33.2, 38.4, 37.9, 37.0, 35.1, 30.2, 23.9, 18.6]
NORMAL_MIN = [4.9, 6.2, 8.9, 11.8, 16.6, 21.7, 24.6, 24.0, 21.3, 15.0, 8.8, 4.7]
# Días al mes con mínima de 32 °F o menos, normales 1991-2020 (normales-USW00023160.csv).
NORMAL_HELADAS = [3.8, 1.7, 0.3, 0, 0, 0, 0, 0, 0, 0.1, 1.0, 4.8]


def temporada(f):
    """El invierno al que pertenece un día: de octubre de un año a marzo del siguiente."""
    return np.where(f["mes"] >= 10, f["anio"], f["anio"] - 1)


def medidas(dias, eps=None):
    """Lo de cada mes, de una tabla de días (anio, mes, mm, tmax, tmin, animo)."""
    n_anios = dias["anio"].nunique()
    g = dias.groupby("mes")
    out = pd.DataFrame(index=range(1, 13))
    por_anio = dias.groupby(["anio", "mes"])["mm"].sum().unstack()
    out["mm"] = por_anio.mean()
    out["mm_sd"] = por_anio.std()
    out["dias_1mm"] = g["mm"].apply(lambda s: (s >= 1).sum()) / n_anios
    out["tmax"] = g["tmax"].mean()
    out["tmin"] = g["tmin"].mean()
    out["heladas"] = g["tmin"].apply(lambda s: (s <= 0).sum()) / n_anios
    out["max_bajo_15"] = g["tmax"].apply(lambda s: (s < 15).sum()) / n_anios
    out["tmin_p05"] = g["tmin"].quantile(0.05)
    if eps is not None:
        e = eps.groupby("mes")
        out["aguaceros"] = e["n"].sum() / n_anios
        out["hasta_1h"] = e["le1"].sum() / e["n"].sum()
        out["mas_3h"] = e["gt3"].sum() / e["n"].sum()
        out["mas_6h"] = e["gt6"].sum() / e["n"].sum()
        out["mm_por_aguacero"] = out["mm"] / out["aguaceros"]
    return out


def extras(dias):
    """Lo del invierno que no es de un mes: cuánto varía de un año a otro, la memoria de la
    temperatura, las rachas de días con lluvia, el frío después de un día de temporal."""
    d = dias.copy()
    d["temp"] = temporada(d)
    inv = d[d["mes"].isin(INV)]
    tot = inv.groupby("temp")["mm"].sum()
    tot = tot[(tot.index > tot.index.min()) & (tot.index < tot.index.max())]  # inviernos completos
    r = {"inv_mm": tot.mean(), "inv_mm_sd": tot.std(), "inv_mm_min": tot.min(), "inv_mm_max": tot.max()}
    dj = d[d["mes"].isin([12, 1, 2])].copy()
    r["inv_mm_dic_feb_sd_sobre_media"] = dj.groupby("temp")["mm"].sum().std() / dj.groupby("temp")["mm"].sum().mean()
    # memoria: correlación de la máxima de hoy con la de ayer, en anomalía contra su mes
    d["amax"] = d["tmax"] - d.groupby(["mes"])["tmax"].transform("mean")
    d["amin"] = d["tmin"] - d.groupby(["mes"])["tmin"].transform("mean")
    d["amax_ayer"] = d["amax"].shift(1)
    x = d[d["mes"].isin([12, 1, 2])].dropna(subset=["amax_ayer"])
    r["corr_max_ayer_dic_feb"] = np.corrcoef(x["amax"], x["amax_ayer"])[0, 1]
    r["sd_max_dic_feb"] = x["amax"].std()
    # rachas de días seguidos con 1 mm o más, de diciembre a marzo
    m = d["mes"].isin([12, 1, 2, 3]).values
    moj = (d["mm"] >= 1).values
    rachas, k = [], 0
    for i in range(len(d)):
        if m[i] and moj[i]:
            k += 1
        elif k:
            rachas.append(k)
            k = 0
    rachas = np.array(rachas)
    r["racha_lluvia_media"] = rachas.mean()
    r["racha_lluvia_3_o_mas"] = (rachas >= 3).mean()
    if "animo" in d:
        a = d["animo"].values
        for j in (1, 2):
            sig = np.roll(np.arange(len(d)), -j)
            sel = m & (a == "temporal")
            sel[-j:] = False
            r[f"amin_dia+{j}_tras_temporal"] = d["amin"].values[sig[sel]].mean()
            r[f"amax_dia+{j}_tras_temporal"] = d["amax"].values[sig[sel]].mean()
        sel = m & (a == "temporal")
        r["amax_dia_temporal"] = d["amax"].values[sel].mean()
        r["amin_dia_temporal"] = d["amin"].values[sel].mean()
        # qué parte del agua de diciembre a marzo cae en cada ánimo
        w = d[m]
        for an in ("tranquilo", "cargado", "temporal"):
            r[f"agua_en_{an}"] = w.loc[w["animo"] == an, "mm"].sum() / w["mm"].sum()
    return r


def estacion():
    g = pd.read_csv(os.path.join(SERIE, "ghcn_diario_USW00023160.csv"), parse_dates=["DATE"])
    g = g.rename(columns={"PRCP": "mm", "TMAX": "tmax", "TMIN": "tmin"})
    g["anio"], g["mes"] = g["DATE"].dt.year, g["DATE"].dt.month
    g["mm"] = g["mm"].fillna(0)
    e = pd.read_csv(os.path.join(SERIE, "tablas", "e_episodios.csv"))
    e["n"], e["le1"] = 1, (e["dur_min"] <= 60).astype(int)
    e["gt3"], e["gt6"] = (e["dur_min"] > 180).astype(int), (e["dur_min"] > 360).astype(int)
    a = pd.read_csv(os.path.join(SERIE, "tablas", "a_dias_animo.csv"), parse_dates=["fecha"])
    a = a[a["completo"]]
    a["animo"] = a["animo"].map({"Tranquilo": "tranquilo", "Cargado": "cargado", "De temporal": "temporal"})
    gg = g.merge(a[["fecha", "animo"]], left_on="DATE", right_on="fecha", how="left")
    gx = gg[gg["anio"] >= 2007]
    return medidas(g, e), extras(gx)


def simulacion(carpeta):
    filas, ex = [], []
    for f in sorted(glob.glob(os.path.join(carpeta, "dias-*.csv"))):
        d = pd.read_csv(f)
        e = d.rename(columns={"aguaceros": "n", "ag_hasta_1h": "le1", "ag_mas_3h": "gt3", "ag_mas_6h": "gt6"})
        filas.append(medidas(d, e))
        ex.append(extras(d))
    return filas, ex


def rango(xs, fmt):
    lo, hi = min(xs), max(xs)
    a, b = fmt.format(lo), fmt.format(hi)
    return a if a == b else f"{a}–{b}"


def main():
    carpeta = sys.argv[1]
    est, est_x = estacion()
    sims, sims_x = simulacion(carpeta)
    print(f"# {sys.argv[2] if len(sys.argv) > 2 else carpeta}: {len(sims)} tramos de 150 años\n")
    print("## Lluvia por mes (simulación, lo más bajo y lo más alto de los tramos / estación 2005-2025)\n")
    print("| Mes | mm | Días con 1 mm o más | Aguaceros | mm por aguacero | Hasta 1 h | Más de 3 h | Más de 6 h | Desviación entre años, mm |")
    print("|---|---|---|---|---|---|---|---|---|")
    for m in range(1, 13):
        def c(col, fmt, pct=False):
            k = 100 if pct else 1
            return f"{rango([s.loc[m, col] * k for s in sims], fmt)} / {fmt.format(est.loc[m, col] * k)}"
        print(f"| {MESES[m-1]} | {c('mm', '{:.1f}')} | {c('dias_1mm', '{:.1f}')} | {c('aguaceros', '{:.1f}')} | "
              f"{c('mm_por_aguacero', '{:.1f}')} | {c('hasta_1h', '{:.0f}', True)} | {c('mas_3h', '{:.0f}', True)} | "
              f"{c('mas_6h', '{:.1f}', True)} | {c('mm_sd', '{:.0f}')} |")
    print("\n## Temperatura por mes (simulación / normal 1991-2020 / estación 2005-2025)\n")
    print("| Mes | Máxima media | Mínima media | Días con helada (mínima ≤ 0 °C) | Mínima, la del 5 % más frío | Días con máxima bajo 15 °C |")
    print("|---|---|---|---|---|---|")
    for m in range(1, 13):
        def t(col, normal=None, fmt="{:.1f}"):
            s = rango([x.loc[m, col] for x in sims], fmt)
            n = f" / {fmt.format(normal)}" if normal is not None else ""
            return f"{s}{n} / {fmt.format(est.loc[m, col])}"
        print(f"| {MESES[m-1]} | {t('tmax', NORMAL_MAX[m-1])} | {t('tmin', NORMAL_MIN[m-1])} | "
              f"{t('heladas', NORMAL_HELADAS[m-1])} | {t('tmin_p05')} | {t('max_bajo_15')} |")
    print("\n## El invierno entero (simulación / estación; estación con ánimos: 2007-2025)\n")
    print("| Qué | Simulación | Estación |")
    print("|---|---|---|")
    for k in est_x:
        print(f"| {k} | {rango([x[k] for x in sims_x], '{:.2f}')} | {est_x[k]:.2f} |")


if __name__ == "__main__":
    main()
