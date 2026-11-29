"""Las dos gráficas de literatura.md.

Uso:  /private/tmp/gwd-literatura-venv/bin/python graficas.py
(venv con matplotlib; lee perfil_montanas.csv de esta carpeta)
"""
import csv
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

AQUI = os.path.dirname(os.path.abspath(__file__))
TINTA, TINTA2, REJILLA = "#191919", "#666666", "#e6e6e6"
AZUL, NARANJA, AQUA, AMARILLO = "#257de0", "#f47230", "#00b894", "#f2a600"

plt.rcParams.update({"font.size": 11, "axes.edgecolor": TINTA2, "axes.labelcolor": TINTA,
                     "xtick.color": TINTA2, "ytick.color": TINTA2})


def girar(r):
    """Rumbo continuo de 250 a 470 para que el norte quede en medio."""
    return r if r >= 250 else r + 360


# --- 1. El horizonte visto desde una azotea -------------------------------
filas = [f for f in csv.DictReader(l for l in open(os.path.join(AQUI, "perfil_montanas.csv")))]
mejor = {}
for f in filas:
    r, d = int(f["rumbo"]), float(f["dist_km"])
    a = float(f["angulo_sobre_horizonte_grados"])
    if d < 10:
        continue
    if r not in mejor or a > mejor[r][0]:
        mejor[r] = (a, d, float(f["altura_m"]))
xs = sorted(mejor, key=girar)
X = [girar(r) for r in xs]
Y = [max(mejor[r][0], 0) for r in xs]

fig, ax = plt.subplots(figsize=(12, 4.2), dpi=150)
ax.fill_between(X, 0, Y, color="#8a9bb0", linewidth=0)
ax.plot(X, Y, color="#3d4b5c", linewidth=1.5)
ax.axhline(0, color=TINTA2, linewidth=1)
for r, texto in [(268, "montañas al oeste\n(sobre San Cristóbal)"), (298, "Cordillera Central\n(picos de 2 400 m)"),
                 (318, "estribaciones"), (8, "lomas bajas al norte\n(apenas asoman)")]:
    a, d, h = mejor[r]
    ax.annotate(f"{texto}\n{h:.0f} m a {d:.0f} km", (girar(r), max(a, 0)),
                xytext=(0, 18), textcoords="offset points", ha="center", fontsize=9, color=TINTA,
                arrowprops=dict(arrowstyle="-", color=TINTA2, lw=0.8))
ticks = [270, 292.5, 315, 337.5, 360, 382.5, 405, 427.5, 450]
ax.set_xticks(ticks, ["O", "ONO", "NO", "NNO", "N", "NNE", "NE", "ENE", "E"])
ax.set_xlim(250, 460)
ax.set_ylim(-0.1, 2.6)
ax.set_ylabel("grados sobre el horizonte")
ax.grid(axis="y", color=REJILLA, linewidth=0.8)
for s in ("top", "right"):
    ax.spines[s].set_visible(False)
ax.set_title("Lo que asoma sobre el horizonte desde una azotea de Santo Domingo (30 m)",
             loc="left", color=TINTA, fontsize=13)
ax.text(0, -0.2, "Relieve SRTM 90 m (opentopodata.org), curvatura y refracción normal; "
        "se ignora lo que está a menos de 10 km (lo tapan los edificios). "
        "Escala vertical exagerada: 1° es dos lunas llenas.",
        transform=ax.transAxes, fontsize=8.5, color=TINTA2)
fig.tight_layout()
fig.savefig(os.path.join(AQUI, "horizonte-desde-santo-domingo.png"))

# --- 2. Esquema del día según la literatura --------------------------------
# No son datos medidos: es lo que dicen los estudios citados en literatura.md.
fig, ax = plt.subplots(figsize=(12, 4.6), dpi=150)
filas = [
    ("Lluvia sobre el mar\n(cerca de la costa)", [(0, 9)], AZUL, "noche y madrugada"),
    ("Lluvia sobre la isla\n(llano y montañas)", [(12, 19)], NARANJA, "tarde: 14–18 h"),
    ("Brisa de mar (del S–SE)", [(10, 18)], AQUA, "con el sol"),
    ("Terral (del N–NE)", [(0, 8), (21, 24)], AMARILLO, "de noche"),
]
for i, (nombre, tramos, color, nota) in enumerate(filas):
    y = len(filas) - i
    for a, b in tramos:
        ax.barh(y, b - a, left=a, height=0.55, color=color, edgecolor="white", linewidth=2)
    a, b = tramos[-1] if len(tramos) == 1 else tramos[0]
    ax.text(tramos[0][1] + 0.3 if len(tramos) > 1 else b + 0.3, y, nota, va="center", fontsize=9, color=TINTA)
ax.set_yticks(range(len(filas), 0, -1), [f[0] for f in filas])
ax.axvline(6.5, color=TINTA2, linewidth=0.8, linestyle=":")
ax.axvline(18.8, color=TINTA2, linewidth=0.8, linestyle=":")
ax.text(6.6, 4.55, "sale el sol", fontsize=8.5, color=TINTA2)
ax.text(18.9, 4.55, "se pone", fontsize=8.5, color=TINTA2)
ax.annotate("mínima de temperatura", (6.5, 0.35), fontsize=9, color=TINTA, ha="center")
ax.annotate("máxima", (14, 0.35), fontsize=9, color=TINTA, ha="center")
ax.set_xlim(0, 24)
ax.set_ylim(0, 4.8)
ax.set_xticks(range(0, 25, 3), [f"{h}:00" for h in range(0, 25, 3)])
ax.set_xlabel("hora de Santo Domingo")
for s in ("top", "right", "left"):
    ax.spines[s].set_visible(False)
ax.tick_params(axis="y", length=0)
ax.grid(axis="x", color=REJILLA, linewidth=0.8)
ax.set_axisbelow(True)
ax.set_title("Un día típico de la época de lluvias, según los estudios (esquema, no datos)",
             loc="left", color=TINTA, fontsize=13)
ax.text(0, -0.3, "Horas aproximadas. Lluvia: Biasutti et al. 2012 (satélite TRMM), Jury et al. 2009 (Puerto Rico). "
        "\nBrisas: ONAMET 1971–2000 y literatura general. Hay que contrastarlo con las horas medidas en Las Américas.",
        transform=ax.transAxes, fontsize=8.5, color=TINTA2)
fig.tight_layout()
fig.savefig(os.path.join(AQUI, "esquema-del-dia-segun-estudios.png"))
print("listo")
