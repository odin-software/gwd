"""Un día típico en Santo Domingo, por época: lluvia, nubes, temperatura y viento hora por hora.

Solo junta resultados ya calculados por los informes de m-0002 (no baja nada):
  ../estaciones/q1_lluvia_por_hora.csv, q4_nubes_por_hora.csv, q6_temperatura_por_hora.csv,
  q5_viento_fuerza_por_hora.csv, q5_viento_rumbo_medio.csv  (METAR de Las Américas, 2005-2025)
  ../satelite/datos/p1_ciclo_diario.csv                       (IMERG V07B, 2020-2023)
Uso: python -I dia_tipico.py   (desde esta carpeta; necesita pandas y matplotlib)
"""
import os
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

AQUI = os.path.dirname(os.path.abspath(__file__))
EST = os.path.join(AQUI, "..", "estaciones")
SAT = os.path.join(AQUI, "..", "satelite", "datos")
AZUL, NARANJA, GRIS, TINTA, TINTA2 = "#257de0", "#f47230", "#bbbbbb", "#191919", "#666666"

ll = pd.read_csv(os.path.join(EST, "q1_lluvia_por_hora.csv")).set_index("h")
sat = pd.read_csv(os.path.join(SAT, "p1_ciclo_diario.csv")).set_index("hora_local")
nub = pd.read_csv(os.path.join(EST, "q4_nubes_por_hora.csv"), header=[0, 1, 2], index_col=0)
nub = nub.iloc[1:] if not str(nub.index[0]).isdigit() else nub
nub.index = nub.index.astype(int)
tem = pd.read_csv(os.path.join(EST, "q6_temperatura_por_hora.csv")).set_index("h")
vf = pd.read_csv(os.path.join(EST, "q5_viento_fuerza_por_hora.csv")).set_index("h")
vr = pd.read_csv(os.path.join(EST, "q5_viento_rumbo_medio.csv"), header=[0, 1], index_col=0)
vr = vr[[str(i).isdigit() for i in vr.index]]
vr.index = vr.index.astype(int)

ROSA = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"]
def rosa(g):
    return ROSA[int((g % 360) / 22.5 + 0.5) % 16]

plt.rcParams.update({"font.size": 10, "axes.edgecolor": GRIS, "axes.labelcolor": TINTA2,
                     "xtick.color": TINTA2, "ytick.color": TINTA2, "axes.spines.top": False,
                     "axes.spines.right": False})
fig, ax = plt.subplots(4, 2, figsize=(12, 13), sharex=True, sharey="row")
H = list(range(24))
EPOCAS = [("seca", "Época seca (diciembre a abril)"), ("lluvias", "Época de lluvias (mayo a noviembre)")]

for c, (ep, titulo) in enumerate(EPOCAS):
    a = ax[0, c]
    a.plot(H, ll[ep], color=AZUL, lw=2, label="Estación Las Américas: horas con lluvia")
    a.plot(H, sat[f"IMERG_{ep}_pct_horas_con_lluvia"], color=NARANJA, lw=2, ls="--",
           label="Satélite IMERG (cuadro de 10 km): horas con lluvia")
    a.set_ylim(0, 20)
    a.set_title(titulo, fontsize=13, color=TINTA, loc="left", pad=10)
    if c == 0:
        a.set_ylabel("Probabilidad de que\nesté lloviendo (%)")

    a = ax[1, c]
    a.plot(H, nub[("nubes_total", ep, "True")], color=AZUL, lw=2, label="Día sin lluvia")
    a.plot(H, nub[("nubes_total", ep, "False")], color=NARANJA, lw=2, label="Día con lluvia")
    a.set_ylim(0, 1)
    if c == 0:
        a.set_ylabel("Nubes\n(0 despejado, 1 cubierto)")

    a = ax[2, c]
    a.fill_between(H, tem[f"p10_{ep}"], tem[f"p90_{ep}"], color=AZUL, alpha=0.15, lw=0,
                   label="8 de cada 10 horas caen en esta franja")
    a.plot(H, tem[f"media_{ep}"], color=AZUL, lw=2, label="Media")
    if c == 0:
        a.set_ylabel("Temperatura (°C)")

    a = ax[3, c]
    a.plot(H, vf[f"mean_{ep}"], color=AZUL, lw=2, label="Fuerza media")
    a.set_ylim(0, 22)
    for h in range(0, 24, 3):
        a.annotate(rosa(vr.loc[h, ("rumbo_medio", ep)]), (h, vf.loc[h, f"mean_{ep}"]),
                   textcoords="offset points", xytext=(0, 9), ha="center", fontsize=9, color=TINTA)
    if c == 0:
        a.set_ylabel("Viento (km/h)\nletras: de dónde viene")
    a.set_xlabel("Hora local")
    a.set_xticks(range(0, 25, 3))
    a.set_xlim(0, 23)

for r in range(4):
    for c in range(2):
        ax[r, c].grid(axis="y", color="#eeeeee", lw=0.8)
    ax[r, 1].legend(loc="upper left", frameon=False, fontsize=9)

fig.suptitle("Un día típico en Santo Domingo, hora por hora", fontsize=16, color=TINTA, x=0.06, ha="left")
fig.text(0.06, 0.945, "Medido en la estación Las Américas (METAR, 2005–2025), salvo la línea naranja de la lluvia, que es satélite (IMERG, 2020–2023).\n"
         "Las nubes son todas las capas, tomando la más cubierta: un mínimo. El viento es de un aeropuerto junto al mar; en la ciudad sopla más flojo.",
         fontsize=9.5, color=TINTA2, ha="left", va="top")
fig.tight_layout(rect=(0.02, 0, 1, 0.925))
fig.savefig(os.path.join(AQUI, "dia-tipico-por-epoca.png"), dpi=130, facecolor="white")
print("ok")
