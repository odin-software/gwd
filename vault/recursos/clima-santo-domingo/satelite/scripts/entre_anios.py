"""Pregunta 7: cuánto cambia la lluvia de un mismo mes entre años.
Estación Santo Domingo 78486, GHCN-Monthly v4 (totales mensuales medidos en la estación).
Periodo principal 1951-1990: el último tramo largo casi sin huecos.
Uso: python -I entre_anios.py DIR_RECURSOS
Salidas: datos/entre_anios_resumen.csv, graficas/entre-anios-lluvia-por-mes.png
"""
import sys, os, numpy as np, pandas as pd, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt
R = sys.argv[1]
d = pd.read_csv(os.path.join(R, "datos/ghcnm_santo_domingo_78486_mensual.csv"))
u = d[d.usado == 1]
p = u[u.anio.between(1951, 1990)]
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
filas = []
for m in range(1, 13):
    v = p[p.mes == m].lluvia_mm
    rec = u[(u.mes == m) & (u.anio >= 1991)].lluvia_mm
    filas.append(dict(mes=m, n=len(v), media=v.mean(), mediana=v.median(), p10=v.quantile(.1),
                      p90=v.quantile(.9), minimo=v.min(), maximo=v.max(), cv=v.std() / v.mean(),
                      frac_menos_mitad=(v < 0.5 * v.median()).mean(),
                      frac_mas_doble=(v > 2 * v.median()).mean(),
                      n_1991_2026=len(rec), mediana_1991_2026=rec.median()))
s = pd.DataFrame(filas)
s.round(3).to_csv(os.path.join(R, "datos/entre_anios_resumen.csv"), index=False)
print(s.round(2).to_string())
# Totales por época (dic del año anterior a abr; may-nov), solo años completos
pv = p.pivot(index="anio", columns="mes", values="lluvia_mm")
seca = pv[[1, 2, 3, 4]].sum(axis=1, min_count=4) + pv[12].shift(1)
llu = pv[[5, 6, 7, 8, 9, 10, 11]].sum(axis=1, min_count=7)
for n, x in (("seca dic-abr", seca), ("lluvias may-nov", llu)):
    x = x.dropna(); print(n, "n", len(x), "mediana", round(x.median()), "p10", round(x.quantile(.1)),
                          "p90", round(x.quantile(.9)), "min", round(x.min()), "max", round(x.max()), "cv", round(x.std()/x.mean(), 2))
# ¿Un mes lluvioso anuncia otro? correlación de anomalías (rango) entre meses seguidos
an = pv.rank(pct=True)
cs = [an[m].corr(an[m % 12 + 1] if m < 12 else an[1].shift(-1)) for m in range(1, 13)]
print("correlación mes con el siguiente:", [round(c, 2) for c in cs])
# Gráfica
fig, ax = plt.subplots(figsize=(10, 5.2), dpi=150)
rng = np.random.default_rng(1)
for m in range(1, 13):
    v = p[p.mes == m].lluvia_mm.values
    col = "#f47230" if m in (12, 1, 2, 3, 4) else "#257de0"
    ax.scatter(m + rng.uniform(-.18, .18, len(v)), v, s=14, color=col, alpha=.55, linewidths=0)
    r = s.iloc[m - 1]
    ax.plot([m - .3, m + .3], [r.mediana] * 2, color="#222", lw=2)
ax.set_xticks(range(1, 13), MESES)
ax.set_ylabel("lluvia del mes (mm)")
ax.set_ylim(0, None)
ax.grid(axis="y", color="#e7e7e7", lw=.8); ax.set_axisbelow(True)
for sp in ("top", "right"): ax.spines[sp].set_visible(False)
ax.set_title("Santo Domingo: cada punto es un año (1951–1990); la raya es la mediana", loc="left", fontsize=11)
ax.text(2.5, ax.get_ylim()[1] * .93, "época seca", color="#c4521c", ha="center", fontsize=10)
ax.text(8, ax.get_ylim()[1] * .93, "época de lluvias", color="#1b64be", ha="center", fontsize=10)
fig.text(.01, .01, "Fuente: NOAA GHCN-Monthly v4, estación 78486 (medido en la estación). Meses con marca de calidad o días faltantes, fuera.", fontsize=7.5, color="#555")
fig.tight_layout(rect=(0, .03, 1, 1))
fig.savefig(os.path.join(R, "graficas/entre-anios-lluvia-por-mes.png"))
