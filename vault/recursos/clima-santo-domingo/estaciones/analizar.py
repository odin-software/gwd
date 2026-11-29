"""Análisis horario de Las Américas (MDSD) para el encargo m-0002.

Uso: python -I analizar.py <metar_mdsd.csv.gz> <carpeta_salida>
Escribe CSV con los números de cada pregunta y las gráficas PNG.
"""
import os
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

ENTRADA, SAL = sys.argv[1:3]
os.makedirs(SAL, exist_ok=True)

SECA, LLUV = "#f47230", "#257de0"
TXT, TXT2, REJ = "#191919", "#666666", "#e6e6e6"
plt.rcParams.update({
    "font.size": 11, "axes.edgecolor": TXT2, "axes.labelcolor": TXT,
    "xtick.color": TXT2, "ytick.color": TXT2, "axes.grid": True,
    "grid.color": REJ, "grid.linewidth": 0.8, "axes.spines.top": False,
    "axes.spines.right": False, "lines.linewidth": 2, "figure.dpi": 110,
    "savefig.dpi": 150, "savefig.bbox": "tight", "axes.titleweight": "bold",
    "axes.titlesize": 12, "figure.facecolor": "white",
})
EPOCA = {"seca": "Seca (dic–abr)", "lluvias": "Lluvias (may–nov)"}
COLOR = {"seca": SECA, "lluvias": LLUV}


def epoca(mes):
    return np.where(mes.isin([12, 1, 2, 3, 4]), "seca", "lluvias")


def guardar(df, nombre):
    df.to_csv(os.path.join(SAL, nombre), float_format="%.3f")


def eje_horas(ax):
    ax.set_xticks(range(0, 24, 3))
    ax.set_xticklabels([f"{h}:00" for h in range(0, 24, 3)])
    ax.set_xlim(-0.3, 23.3)
    ax.set_xlabel("Hora local (UTC−4)")


# ------------------------------------------------------------------ cargar
r = pd.read_csv(ENTRADA, low_memory=False)
r["utc"] = pd.to_datetime(r["utc"])
r["local"] = r["utc"] - pd.Timedelta(hours=4)
for c in ["kt", "rafaga", "vis", "temp", "rocio", "nubes_total", "nubes_bajas"]:
    r[c] = pd.to_numeric(r[c], errors="coerce")
r["dir_num"] = pd.to_numeric(r["dir"], errors="coerce")
r["kmh"] = r["kt"] * 1.852
# humedad relativa (Magnus) con temperatura y rocío enteros del METAR
a, b = 17.625, 243.04
r["hr"] = 100 * np.exp(a * r["rocio"] / (b + r["rocio"]) - a * r["temp"] / (b + r["temp"]))
r["fecha"] = r["local"].dt.normalize()
r["mes"] = r["local"].dt.month
r["epoca"] = epoca(r["mes"])

# Tormentas grandes fuera: días con viento sostenido >= 30 kt o ráfaga >= 45 kt
dias_tormenta = set(r.loc[(r["kt"] >= 30) | (r["rafaga"] >= 45), "fecha"])
n_tormenta = len(dias_tormenta)
r = r[~r["fecha"].isin(dias_tormenta)].copy()

# ------------------------------------------------- tabla horaria (una fila por hora)
# Estado (viento, temp, nubes, visibilidad): el reporte rutinario más cercano a la hora.
rut = r[r["speci"] == 0].copy()
rut["hora_ref"] = rut["local"].dt.round("h")
rut["dist"] = (rut["local"] - rut["hora_ref"]).abs()
rut = rut.sort_values("dist").drop_duplicates("hora_ref").set_index("hora_ref").sort_index()
# Lluvia: cualquier reporte (rutinario o especial) dentro de la hora [h, h+1)
r["hora_piso"] = r["local"].dt.floor("h")
lluv_h = r.groupby("hora_piso").agg(lluvia=("lluvia", "max"), tormenta=("tormenta", "max"),
                                     n_rep=("lluvia", "size"))
H = rut[["kmh", "dir_num", "dir", "vis", "temp", "rocio", "hr", "nubes_total", "nubes_bajas",
         "cb", "tcu", "cb_rumbos", "tcu_rumbos", "oscuro", "vc_lluvia", "vc_ts"]].join(lluv_h, how="outer")
H.index.name = "hora"
H["lluvia"] = H["lluvia"].fillna(0)
H["fecha"] = H.index.normalize()
H["h"] = H.index.hour
H["mes"] = H.index.month
H["anio"] = H.index.year
H["epoca"] = epoca(H["mes"])
dia_lluvia = H.groupby("fecha")["lluvia"].max()
H["dia_seco"] = H["fecha"].map(dia_lluvia) == 0

# Cobertura: horas con al menos un reporte, por año
cob = H.groupby("anio").size().rename("horas_con_reporte").to_frame()
cob["por_ciento_del_anio"] = 100 * cob["horas_con_reporte"] / (365.25 * 24)
guardar(cob, "cobertura_por_anio.csv")
rep_hora = r.groupby(r["local"].dt.year).agg(reportes=("utc", "size"), especiales=("speci", "sum"))
guardar(rep_hora, "reportes_por_anio.csv")

res = {}  # números sueltos para el informe

# ============================================================ Q1 ¿a qué hora llueve?
q1 = H.groupby(["epoca", "h"])["lluvia"].mean().unstack(0) * 100
guardar(q1, "q1_lluvia_por_hora.csv")
q1m = H.groupby(["mes", "h"])["lluvia"].mean().unstack(1) * 100
guardar(q1m, "q1_lluvia_mes_hora.csv")
res["q1_media"] = H.groupby("epoca")["lluvia"].mean() * 100

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 4.6), gridspec_kw={"width_ratios": [1, 1.15]})
for e in ["seca", "lluvias"]:
    ax1.plot(q1.index, q1[e], color=COLOR[e], marker="o", ms=4, label=EPOCA[e])
eje_horas(ax1)
ax1.set_ylabel("% de horas con lluvia en la estación")
ax1.set_title("¿A qué hora llueve? Las Américas 2005–2025")
ax1.legend(frameon=False, loc="upper left")
ax1.set_ylim(0, None)
im = ax2.imshow(q1m.values, aspect="auto", cmap="Blues", origin="upper")
ax2.set_yticks(range(12))
ax2.set_yticklabels(["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"])
ax2.set_xticks(range(0, 24, 3))
ax2.set_xticklabels([f"{h}:00" for h in range(0, 24, 3)])
ax2.set_xlabel("Hora local (UTC−4)")
ax2.set_title("Lo mismo, mes por mes")
ax2.grid(False)
cb = fig.colorbar(im, ax=ax2, shrink=0.9)
cb.set_label("% de horas con lluvia")
fig.savefig(os.path.join(SAL, "q1-a-que-hora-llueve.png"))
plt.close(fig)

# ============================================================ Q2 episodios
ORD = {"": 0, "ligera": 1, "moderada": 2, "fuerte": 3}
s = r.sort_values("local")[["local", "lluvia", "intensidad", "tormenta", "epoca", "speci",
                            "vc_lluvia", "vc_ts", "cb", "tcu", "cb_rumbos", "tcu_rumbos",
                            "nubes_total", "nubes_bajas", "temp", "hr", "vis"]].reset_index(drop=True)
s["iord"] = s["intensidad"].fillna("").map(ORD)
eps = []
actual = None
prev_t = None
for row in s.itertuples():
    hueco = prev_t is not None and (row.local - prev_t) > pd.Timedelta(hours=2)
    if hueco and actual is not None:
        actual = None  # se perdió el hilo: el episodio no se cierra con dato
    if row.lluvia == 1:
        if actual is not None and actual["fin"] is not None:
            # llovió de nuevo: ¿se une al anterior? (menos de 60 min secos)
            if row.local - actual["fin"] < pd.Timedelta(minutes=60):
                actual["fin"] = None
            else:
                eps.append(actual)
                actual = None
        if actual is None:
            actual = dict(inicio=row.local, fin=None, epoca=row.epoca, ints=[], ts=0, n=0)
        actual["ints"].append(row.iord)
        actual["ts"] |= row.tormenta
        actual["n"] += 1
    else:
        if actual is not None and actual["fin"] is None:
            actual["fin"] = row.local
        elif actual is not None and row.local - actual["fin"] >= pd.Timedelta(minutes=60):
            eps.append(actual)
            actual = None
    prev_t = row.local
E = pd.DataFrame([e for e in eps if e["fin"] is not None])
E["dur_min"] = (E["fin"] - E["inicio"]).dt.total_seconds() / 60
E["int_inicio"] = E["ints"].map(lambda x: x[0])
E["int_max"] = E["ints"].map(max)
E["int_fin"] = E["ints"].map(lambda x: x[-1])
E["hora_inicio"] = E["inicio"].dt.hour
inv = {v: k for k, v in ORD.items()}
for c in ["int_inicio", "int_max", "int_fin"]:
    E[c + "_txt"] = E[c].map(inv)
E.drop(columns=["ints"]).to_csv(os.path.join(SAL, "q2_episodios.csv"), index=False)

q2 = E.groupby("epoca")["dur_min"].describe(percentiles=[.25, .5, .75, .9])
q2["episodios_por_anio"] = E.groupby("epoca").size() / H.loc[H["anio"] >= 2005, "anio"].nunique()
q2["pct_con_tormenta"] = E.groupby("epoca")["ts"].mean() * 100
q2["pct_max_fuerte"] = E.groupby("epoca")["int_max"].apply(lambda x: (x == 3).mean() * 100)
q2["pct_empieza_ligera"] = E.groupby("epoca")["int_inicio"].apply(lambda x: (x == 1).mean() * 100)
q2["pct_termina_ligera"] = E.groupby("epoca")["int_fin"].apply(lambda x: (x == 1).mean() * 100)
q2["pct_empieza_en_su_maximo"] = E.groupby("epoca").apply(
    lambda g: (g["int_inicio"] == g["int_max"]).mean() * 100, include_groups=False)
q2["pct_un_solo_reporte"] = E.groupby("epoca")["n"].apply(lambda x: (x == 1).mean() * 100)
guardar(q2, "q2_resumen_episodios.csv")
# perfil por intensidad máxima
q2b = E.groupby(["epoca", "int_max_txt"])["dur_min"].agg(["count", "median"])
guardar(q2b, "q2_duracion_por_intensidad.csv")

fig, ax = plt.subplots(figsize=(8, 4.4))
bins = [0, 60, 120, 180, 240, 360, 100000]
etq = ["hasta 1 h", "1–2 h", "2–3 h", "3–4 h", "4–6 h", "más de 6 h"]
w = 0.38
for i, e in enumerate(["seca", "lluvias"]):
    d = E[E["epoca"] == e]["dur_min"]
    p = pd.cut(d, bins, labels=etq, right=True).value_counts(normalize=True).reindex(etq) * 100
    ax.bar(np.arange(len(etq)) + (i - .5) * w, p.values, w * 0.92, color=COLOR[e], label=EPOCA[e])
ax.set_xticks(range(len(etq)))
ax.set_xticklabels(etq)
ax.set_ylabel("% de los episodios")
ax.set_xlabel("Duración del episodio de lluvia")
ax.set_title("¿Cuánto dura un aguacero? (de reporte a reporte; resolución ~1 h)")
ax.legend(frameon=False)
ax.grid(axis="x", visible=False)
fig.savefig(os.path.join(SAL, "q2-cuanto-dura-un-aguacero.png"))
plt.close(fig)

# ============================================================ Q4 nubes
q4 = H.groupby(["epoca", "dia_seco", "h"])[["nubes_total", "nubes_bajas"]].mean().unstack([0, 1])
guardar(q4, "q4_nubes_por_hora.csv")
q4cb = H.groupby(["epoca", "h"])[["cb", "tcu"]].mean().unstack(0) * 100
guardar(q4cb, "q4_cb_tcu_por_hora.csv")
# reparto de estados del cielo en días secos (nubes bajas+medias)
cats = pd.cut(H["nubes_bajas"], [-0.01, 0.0, 0.2, 0.45, 0.8, 1.0],
              labels=["despejado (0)", "pocas (FEW)", "dispersas (SCT)", "nublado (BKN)", "cubierto (OVC)"])
q4r = pd.crosstab([H["epoca"], H["dia_seco"]], cats, normalize="index") * 100
guardar(q4r, "q4_reparto_cielo.csv")

fig, axs = plt.subplots(1, 2, figsize=(13, 4.4), sharey=True)
for ax, col, tit in [(axs[0], "nubes_bajas", "Nubes bajas y medias (bajo 3 000 m)"),
                     (axs[1], "nubes_total", "Todas las nubes, con los cirros altos")]:
    for e in ["seca", "lluvias"]:
        ax.plot(range(24), q4[(col, e, False)], color=COLOR[e], label=f"{EPOCA[e]}, días con lluvia")
        ax.plot(range(24), q4[(col, e, True)], color=COLOR[e], ls="--", label=f"{EPOCA[e]}, días secos")
    eje_horas(ax)
    ax.set_title(tit)
    ax.set_ylim(0, 1)
axs[0].set_ylabel("Fracción del cielo cubierta (0–1)")
axs[0].legend(frameon=False, fontsize=9, loc="lower left")
fig.suptitle("¿Cómo es el cielo a cada hora? Las Américas 2005–2025 (capa más cubierta del METAR)",
             fontweight="bold")
fig.savefig(os.path.join(SAL, "q4-nubes-por-hora.png"))
plt.close(fig)

# ============================================================ Q5 viento
q5 = H.groupby(["epoca", "h"])["kmh"].agg(["mean", "median", lambda x: x.quantile(.9),
                                            lambda x: (x == 0).mean() * 100]).unstack(0)
q5.columns = [f"{a}_{b}" for a, b in q5.columns]
q5 = q5.rename(columns=lambda c: c.replace("<lambda_0>", "p90").replace("<lambda_1>", "pct_calma"))
guardar(q5, "q5_viento_fuerza_por_hora.csv")
SECT = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"]
Hd = H.dropna(subset=["dir_num"]).copy()
Hd = Hd[Hd["kmh"] > 0]
Hd["sector"] = pd.cut((Hd["dir_num"] + 22.5) % 360, np.arange(0, 361, 45), labels=SECT, right=False)
q5d = pd.crosstab([Hd["epoca"], Hd["h"]], Hd["sector"], normalize="index") * 100
guardar(q5d, "q5_viento_rumbo_por_hora.csv")
# media vectorial del rumbo por hora
Hd["u"] = np.sin(np.radians(Hd["dir_num"]))
Hd["v"] = np.cos(np.radians(Hd["dir_num"]))
q5v = Hd.groupby(["epoca", "h"])[["u", "v"]].mean()
q5v["rumbo_medio"] = (np.degrees(np.arctan2(q5v["u"], q5v["v"])) % 360).round()
q5v["constancia"] = np.hypot(q5v["u"], q5v["v"]).round(2)
guardar(q5v[["rumbo_medio", "constancia"]].unstack(0), "q5_viento_rumbo_medio.csv")
q5m = Hd.groupby("mes")["dir_num"].count()
res["q5_vrb"] = (H["dir"] == "VRB").mean() * 100

fig, axs = plt.subplots(1, 2, figsize=(13, 4.4))
for e in ["seca", "lluvias"]:
    axs[0].plot(range(24), q5[f"mean_{e}"], color=COLOR[e], label=EPOCA[e])
eje_horas(axs[0])
axs[0].set_ylabel("km/h (promedio)")
axs[0].set_ylim(0, None)
axs[0].set_title("Fuerza del viento")
axs[0].legend(frameon=False)
for e in ["seca", "lluvias"]:
    rm = q5v.loc[e, "rumbo_medio"]
    axs[1].plot(range(24), rm, color=COLOR[e], marker="o", ms=4, label=EPOCA[e])
eje_horas(axs[1])
axs[1].set_yticks([0, 45, 90, 135, 180])
axs[1].set_yticklabels(["N 0°", "NE 45°", "E 90°", "SE 135°", "S 180°"])
axs[1].set_ylim(-10, 190)
axs[1].set_title("De dónde viene (rumbo medio)")
fig.suptitle("¿Cómo sopla el viento? Las Américas 2005–2025", fontweight="bold")
fig.savefig(os.path.join(SAL, "q5-viento-por-hora.png"))
plt.close(fig)

# ============================================================ Q6 temperatura
q6 = H.groupby(["epoca", "h"])["temp"].agg(["mean", lambda x: x.quantile(.1),
                                             lambda x: x.quantile(.9)]).unstack(0)
q6.columns = [f"{ {'mean': 'media', '<lambda_0>': 'p10', '<lambda_1>': 'p90'}[a]}_{b}" for a, b in q6.columns]
guardar(q6, "q6_temperatura_por_hora.csv")
# hora de la mínima y de la máxima en días completos (24 horas con temperatura)
dias = H.dropna(subset=["temp"]).groupby("fecha")
completos = dias.size()
completos = completos[completos == 24].index
Hc = H[H["fecha"].isin(completos)].dropna(subset=["temp"])
# si hay empate, la primera hora con el extremo
hmin = Hc.loc[Hc.groupby("fecha")["temp"].idxmin(), ["fecha", "h", "epoca"]].rename(columns={"h": "h_min"})
hmax = Hc.loc[Hc.groupby("fecha")["temp"].idxmax(), ["fecha", "h"]].rename(columns={"h": "h_max"})
ext = hmin.merge(hmax, on="fecha")
q6x = pd.concat([ext.groupby("epoca")["h_min"].value_counts(normalize=True).unstack(0).add_prefix("min_"),
                 ext.groupby("epoca")["h_max"].value_counts(normalize=True).unstack(0).add_prefix("max_")],
                axis=1).fillna(0) * 100
guardar(q6x, "q6_hora_de_minima_y_maxima.csv")
res["q6_dias_completos"] = len(completos)

# qué le hace un aguacero: anomalía respecto de la misma hora en días secos del mismo mes
clim = H[H["dia_seco"]].groupby(["mes", "h"])[["temp", "hr", "nubes_bajas"]].mean()
Hs = H.copy()
for c in ["temp", "hr", "nubes_bajas"]:
    Hs[c + "_anom"] = Hs[c] - clim[c].reindex(pd.MultiIndex.from_arrays([Hs["mes"], Hs["h"]])).values
E["h0"] = E["inicio"].dt.floor("h")
filas = []
for e in E[(E["hora_inicio"] >= 9) & (E["hora_inicio"] <= 17)].itertuples():
    for k in range(-3, 7):
        t = e.h0 + pd.Timedelta(hours=k)
        if t in Hs.index:
            x = Hs.loc[t]
            filas.append(dict(epoca=e.epoca, k=k, temp_anom=x["temp_anom"], hr_anom=x["hr_anom"],
                              nub_anom=x["nubes_bajas_anom"], temp=x["temp"], hr=x["hr"]))
C = pd.DataFrame(filas)
q6r = C.groupby(["epoca", "k"])[["temp_anom", "hr_anom", "nub_anom", "temp", "hr"]].agg(["mean", "count"])
guardar(q6r, "q6_aguacero_de_dia_compuesto.csv")
# caída de temperatura de -1 a +1 por episodio
caida = C.pivot_table(index=C.groupby(["epoca", "k"]).cumcount(), columns=["epoca", "k"], values="temp")

fig, axs = plt.subplots(1, 2, figsize=(13, 4.4))
for e in ["seca", "lluvias"]:
    axs[0].fill_between(range(24), q6[f"p10_{e}"], q6[f"p90_{e}"], color=COLOR[e], alpha=0.12, lw=0)
    axs[0].plot(range(24), q6[f"media_{e}"], color=COLOR[e], label=EPOCA[e])
eje_horas(axs[0])
axs[0].set_ylabel("°C")
axs[0].set_title("Temperatura por hora (línea: media; banda: 10–90 %)")
axs[0].legend(frameon=False, loc="upper left")
for e in ["seca", "lluvias"]:
    d = q6r.loc[e][("temp_anom", "mean")]
    axs[1].plot(d.index, d.values, color=COLOR[e], marker="o", ms=4, label=EPOCA[e])
axs[1].axvline(0, color=TXT2, lw=1, ls=":")
axs[1].axhline(0, color=TXT2, lw=1)
axs[1].set_xlabel("Horas desde que empieza a llover (0 = la hora en que empieza)")
axs[1].set_ylabel("°C respecto de un día seco a esa hora")
axs[1].set_title("Qué le hace un aguacero de día (empieza 9:00–17:00)")
axs[1].legend(frameon=False)
fig.suptitle("¿Cómo sube y baja la temperatura? Las Américas 2005–2025", fontweight="bold")
fig.savefig(os.path.join(SAL, "q6-temperatura.png"))
plt.close(fig)

# ============================================================ Q8 se ve llegar
# Para cada episodio, se miran los reportes de las 3 h anteriores al inicio
s_idx = s.set_index("local")
avisos = []
for e in E.itertuples():
    prev = s_idx.loc[e.inicio - pd.Timedelta(hours=3): e.inicio - pd.Timedelta(minutes=1)]
    def primero(mask):
        m = prev[mask]
        return (e.inicio - m.index[0]).total_seconds() / 60 if len(m) else np.nan
    cbtcu = prev[(prev["cb"] == 1) | (prev["tcu"] == 1)]
    ult = cbtcu.iloc[-1] if len(cbtcu) else None
    rumbos = ""
    if ult is not None:
        rumbos = " ".join(sorted(set(str(ult["cb_rumbos"]).replace("nan", "").split()) |
                                 set(str(ult["tcu_rumbos"]).replace("nan", "").split())))
    avisos.append(dict(
        epoca=e.epoca, hora_inicio=e.hora_inicio, n_prev=len(prev),
        min_vc=primero((prev["vc_lluvia"] == 1) | (prev["vc_ts"] == 1)),
        min_cbtcu=primero((prev["cb"] == 1) | (prev["tcu"] == 1)),
        min_algo=primero((prev["vc_lluvia"] == 1) | (prev["vc_ts"] == 1) | (prev["cb"] == 1) | (prev["tcu"] == 1)),
        rumbos_ultimo=rumbos))
A = pd.DataFrame(avisos)
A = A[A["n_prev"] >= 2]  # solo episodios con al menos dos reportes previos
A.to_csv(os.path.join(SAL, "q8_avisos_antes_de_llover.csv"), index=False)
q8 = A.groupby("epoca").agg(
    episodios=("epoca", "size"),
    pct_con_aviso_vc=("min_vc", lambda x: x.notna().mean() * 100),
    pct_con_aviso_cb_tcu=("min_cbtcu", lambda x: x.notna().mean() * 100),
    pct_con_algun_aviso=("min_algo", lambda x: x.notna().mean() * 100),
    mediana_min_aviso=("min_algo", "median"),
)
# tasa base: en cualquier hora sin lluvia, ¿había VC o CB/TCU en las 3 h anteriores?
Hreg = H.asfreq("h")
for c in ["vc_lluvia", "vc_ts", "cb", "tcu"]:
    Hreg[c] = pd.to_numeric(Hreg[c], errors="coerce")
vc3 = ((Hreg["vc_lluvia"] == 1) | (Hreg["vc_ts"] == 1)).astype(float).rolling(3, min_periods=1).max().shift(1)
cb3 = ((Hreg["cb"] == 1) | (Hreg["tcu"] == 1)).astype(float).rolling(3, min_periods=1).max().shift(1)
base = pd.DataFrame({"vc": vc3, "cb": cb3, "lluvia": Hreg["lluvia"], "epoca": epoca(Hreg.index.to_series().dt.month)})
base = base[base["lluvia"] == 0]
q8["tasa_base_vc_en_3h_sin_lluvia"] = base.groupby("epoca")["vc"].mean() * 100
q8["tasa_base_cb_tcu_en_3h_sin_lluvia"] = base.groupby("epoca")["cb"].mean() * 100
q8["mediana_min_aviso_vc"] = A.groupby("epoca")["min_vc"].median()
vc_seq = A.dropna(subset=["min_vc"])
q8["pct_vc_menos_de_1h_antes"] = A.groupby("epoca")["min_vc"].apply(lambda x: (x <= 60).mean() * 100)
guardar(q8, "q8_resumen_avisos.csv")
# rumbos de los CB/TCU en todos los reportes, por época y hora
RUMBO_ES = {"N": "N", "NE": "NE", "E": "E", "SE": "SE", "S": "S", "SW": "SO", "W": "O", "NW": "NO"}
fr = []
for row in r[(r["cb_rumbos"].notna()) | (r["tcu_rumbos"].notna())].itertuples():
    rs = set(str(row.cb_rumbos).split()) | set(str(row.tcu_rumbos).split())
    rs -= {"nan"}
    if "ALL" in rs:
        rs = set(RUMBO_ES)
    for x in rs:
        if x in RUMBO_ES:
            fr.append((row.epoca, row.local.hour, RUMBO_ES[x]))
F = pd.DataFrame(fr, columns=["epoca", "h", "rumbo"])
F["franja"] = pd.cut(F["h"], [-1, 9, 13, 17, 23], labels=["noche y madrugada (0–9)", "mañana (10–13)",
                                                          "tarde (14–17)", "atardecer y noche (18–23)"])
q8r = pd.crosstab([F["epoca"], F["franja"]], F["rumbo"]).reindex(columns=SECT)
guardar(q8r, "q8_rumbos_cb_tcu.csv")
# rumbos del último CB/TCU antes de un aguacero
fr2 = []
for row in A[A["rumbos_ultimo"] != ""].itertuples():
    for x in row.rumbos_ultimo.split():
        if x == "ALL":
            fr2 += [(row.epoca, RUMBO_ES[k]) for k in RUMBO_ES]
        elif x in RUMBO_ES:
            fr2.append((row.epoca, RUMBO_ES[x]))
q8u = pd.crosstab(pd.DataFrame(fr2)[0], pd.DataFrame(fr2)[1]).reindex(columns=SECT)
guardar(q8u, "q8_rumbo_ultimo_cb_antes_de_llover.csv")

fig, axs = plt.subplots(1, 2, figsize=(11, 5.6), subplot_kw={"projection": "polar"})
ang = np.radians(np.arange(0, 360, 45))
angc = np.append(ang, ang[0])
for ax, e in zip(axs, ["seca", "lluvias"]):
    for franja, ls, lw in [("noche y madrugada (0–9)", ":", 2), ("mañana (10–13)", "--", 2),
                           ("tarde (14–17)", "-", 2.6)]:
        v = q8r.loc[(e, franja)].values.astype(float)
        v = 100 * v / v.sum()
        ax.plot(angc, np.append(v, v[0]), color=COLOR[e], ls=ls, lw=lw, label=franja)
    ax.set_theta_zero_location("N")
    ax.set_theta_direction(-1)
    ax.set_xticks(ang)
    ax.set_xticklabels(["N\n(tierra adentro)", "NE", "E", "SE", "S\n(el mar)", "SO", "O\n(la ciudad)", "NO"])
    ax.set_rlabel_position(250)
    ax.set_yticks([5, 10, 15, 20])
    ax.set_yticklabels(["5 %", "10 %", "15 %", "20 %"], fontsize=8, color=TXT2)
    ax.set_title(EPOCA[e], pad=26)
    ax.legend(frameon=False, loc="lower left", bbox_to_anchor=(-0.18, -0.22), fontsize=9)
fig.suptitle("¿Dónde se ven los nubarrones (CB y TCU)? Reparto por rumbo, visto desde Las Américas",
             fontweight="bold", y=1.04)
fig.savefig(os.path.join(SAL, "q8-donde-se-forman-los-nubarrones.png"))
plt.close(fig)

# ============================================================ Q9 secado (humedad tras la lluvia)
filas = []
for e in E.itertuples():
    h_fin = e.fin.ceil("h")
    for k in range(0, 7):
        t = h_fin + pd.Timedelta(hours=k)
        if t in Hs.index and Hs.loc[t, "lluvia"] == 0:
            filas.append(dict(epoca=e.epoca, k=k, hr=Hs.loc[t, "hr"], hr_anom=Hs.loc[t, "hr_anom"],
                              de_dia=6 <= e.fin.hour <= 16))
        else:
            break
D = pd.DataFrame(filas)
q9 = D.groupby(["epoca", "de_dia", "k"])[["hr", "hr_anom"]].agg(["mean", "count"])
guardar(q9, "q9_humedad_despues_de_llover.csv")

# ============================================================ Q10 claridad del aire
H["vis_menor_10km"] = (H["vis"] < 9999).astype(float).where(H["vis"].notna())
for cod in ["HZ", "BR", "DU"]:
    H[cod] = H["oscuro"].fillna("").str.contains(cod).astype(int)
q10h = H.groupby(["epoca", "h"])[["vis_menor_10km", "HZ", "BR", "DU"]].mean().unstack(0) * 100
q10hs = H[H["lluvia"] == 0].groupby(["epoca", "h"])["vis_menor_10km"].mean().unstack(0) * 100
for e in ["seca", "lluvias"]:
    q10h[("vis_menor_10km_sin_lluvia", e)] = q10hs[e]
guardar(q10h, "q10_visibilidad_por_hora.csv")
q10m = H.groupby("mes")[["vis_menor_10km", "HZ", "BR", "DU"]].mean() * 100
q10m["vis_menor_10km_sin_lluvia"] = H[H["lluvia"] == 0].groupby("mes")["vis_menor_10km"].mean() * 100
guardar(q10m, "q10_visibilidad_por_mes.csv")
q10hr = pd.DataFrame({cod: H[H[cod] == 1][["hr", "kmh", "vis"]].median() for cod in ["HZ", "BR", "DU"]})
q10hr["sin_bruma_ni_lluvia"] = H[(H["oscuro"].isna()) & (H["lluvia"] == 0)][["hr", "kmh", "vis"]].median()
guardar(q10hr.T, "q10_condiciones_de_cada_bruma.csv")
# visibilidad reducida sin lluvia en función de la humedad
Hn = H[(H["lluvia"] == 0) & H["hr"].notna() & H["vis"].notna()]
q10b = Hn.groupby(pd.cut(Hn["hr"], [0, 60, 70, 80, 90, 101]), observed=True)["vis_menor_10km"].agg(["mean", "count"])
q10b["mean"] *= 100
guardar(q10b, "q10_visibilidad_segun_humedad.csv")
q10a = H.groupby("anio")[["DU", "HZ"]].mean() * 100
guardar(q10a, "q10_bruma_por_anio.csv")

MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
fig, axs = plt.subplots(1, 2, figsize=(13, 4.4))
x = np.arange(12)
w = 0.27
for i, (cod, nombre, col) in enumerate([("DU", "Polvo (DU)", "#f2a600"), ("HZ", "Calima (HZ)", "#6a4ce2"),
                                         ("BR", "Neblina (BR)", "#00b894")]):
    axs[0].bar(x + (i - 1) * w, q10m[cod], w * 0.92, color=col, label=nombre)
axs[0].set_xticks(x)
axs[0].set_xticklabels(MESES)
axs[0].set_ylabel("% de las horas")
axs[0].set_title("Qué enturbia el aire, mes por mes (códigos poco fiables)")
axs[0].annotate("calima: casi toda\nde ene–mar 2010", xy=(1.1, 3.45), xytext=(1.3, 3.15), fontsize=9,
                color=TXT2)
axs[0].annotate("polvo: sobre todo\n2007–2010 y jun 2020", xy=(5.8, 3.3), xytext=(7.0, 3.15), fontsize=9,
                color=TXT2)
axs[0].legend(frameon=False, loc="center right", bbox_to_anchor=(1.02, 0.38))
axs[0].grid(axis="x", visible=False)
for e in ["seca", "lluvias"]:
    axs[1].plot(range(24), q10h[("vis_menor_10km", e)], color=COLOR[e], ls="--", lw=1.5,
                label=f"{EPOCA[e]}, todas las horas")
    axs[1].plot(range(24), q10h[("vis_menor_10km_sin_lluvia", e)], color=COLOR[e],
                label=f"{EPOCA[e]}, horas sin lluvia")
eje_horas(axs[1])
axs[1].set_ylim(0, None)
axs[1].set_ylabel("% de horas con visibilidad < 10 km")
axs[1].set_title("A qué hora se ve menos lejos")
axs[1].legend(frameon=False, fontsize=9)
fig.suptitle("¿Qué tan claro está el aire? Las Américas 2005–2025 (el METAR no pasa de «10 km o más»)",
             fontweight="bold")
fig.savefig(os.path.join(SAL, "q10-claridad-del-aire.png"))
plt.close(fig)

# ------------------------------------------------------------------ resumen en pantalla
pd.set_option("display.width", 200, "display.max_columns", 40, "display.max_rows", 200)
print("dias excluidos por viento de tormenta:", n_tormenta, sorted(d.date() for d in dias_tormenta))
print("cobertura\n", cob.round(1))
print("Q1 media\n", res["q1_media"].round(2))
print(q1.round(1))
print("Q2\n", q2.round(1).T)
print(q2b)
print("Q4\n", q4.round(2))
print(q4r.round(1))
print(q4cb.round(1))
print("Q5\n", q5.round(1))
print(q5v[["rumbo_medio", "constancia"]].unstack(0))
print(q5d.round(0))
print("VRB %", round(res["q5_vrb"], 1))
print("Q6\n", q6.round(1))
print(q6x.round(1))
print("dias completos", res["q6_dias_completos"])
print(q6r.round(2))
print("Q8\n", q8.round(1))
print(q8r)
print(q8u)
print(A.groupby("epoca")["min_algo"].describe())
print("Q9\n", q9.round(1))
print("Q10\n", q10h.round(1))
print(q10m.round(1))
print(q10hr.round(1))
print(q10b.round(1))
print(q10a.round(1))
