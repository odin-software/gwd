"""Ánimos del día en Las Américas (MDSD), encargo m-0003.

Clasifica cada día (hora local, UTC-4) de los METAR 2005-2025 en Tranquilo,
Cargado o De temporal, y cuenta. Lee el archivo ya descifrado de m-0002.

Uso, desde la raíz del repositorio (Python con pandas y numpy):
    python -I vault/recursos/clima-santo-domingo/animos/animos.py
Escribe los CSV en la misma carpeta del script.
"""
import os
import sys

import numpy as np
import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(AQUI, "..", "estaciones", "metar_mdsd.csv.gz")
SAL = AQUI
if len(sys.argv) > 1:
    ENTRADA = sys.argv[1]
if len(sys.argv) > 2:
    SAL = sys.argv[2]

# ------------------------------------------------------------- umbrales (D1)
U = dict(
    man=(6, 11),        # mañana, para "gris desde temprano"
    luz=(7, 18),        # horas de luz
    tarde=(12, 19),     # ventana de la tarde para VCSH/VCTS
    tarde_ts=(11, 20),  # ventana de la tarde para truenos (TS)
    ini_tarde=(11, 19), # un episodio "de tarde" empieza en estas horas
    gris_man=4 / 6,     # horas de la mañana con nube baja BKN/OVC
    gris_luz=0.5,       # horas de luz con nube baja BKN/OVC
    largo=6,            # horas de un episodio para "lluvia larga"
    aguacero_h=2,       # un aguacero de tarde dura al menos esto, o llega a moderada
)
MIN_HORAS, MIN_TARDE = 20, 7  # cobertura mínima de un día


def epoca(mes):
    return np.where(np.isin(mes, [12, 1, 2, 3, 4]), "seca", "lluvias")


def guardar(df, nombre, **kw):
    df.to_csv(os.path.join(SAL, nombre), float_format="%.3f", **kw)


# ------------------------------------------------------------------ cargar
r = pd.read_csv(ENTRADA, low_memory=False)
r["local"] = pd.to_datetime(r["utc"]) - pd.Timedelta(hours=4)
r["hora"] = r["local"].dt.floor("h")
r["iord"] = r["intensidad"].map({"ligera": 1, "moderada": 2, "fuerte": 3}).fillna(0)
for c in ["kt", "rafaga", "temp", "nubes_bajas"]:
    r[c] = pd.to_numeric(r[c], errors="coerce")
TIERRA = {"N", "NE", "NW"}
r["cb_tierra"] = r["cb_rumbos"].fillna("").str.split().apply(
    lambda l: bool(set(l) & TIERRA) and "ALL" not in l)

# Estado del cielo y temperatura: el reporte rutinario más cercano a cada hora.
rut = r[r["speci"] == 0].copy()
rut["hr"] = rut["local"].dt.round("h")
rut["d"] = (rut["local"] - rut["hr"]).abs()
rut = rut.sort_values("d").drop_duplicates("hr").set_index("hr").sort_index()
# Fenómenos: cualquier reporte (rutinario o especial) dentro de la hora.
ev = r.groupby("hora").agg(lluvia=("lluvia", "max"), iord=("iord", "max"), ts=("tormenta", "max"),
                           vc=("vc_lluvia", "max"), vcts=("vc_ts", "max"), cb=("cb", "max"),
                           tcu=("tcu", "max"), cb_tierra=("cb_tierra", "max"),
                           kt=("kt", "max"), raf=("rafaga", "max"))
H = rut[["nubes_bajas", "temp"]].join(ev, how="outer")
H["cbx"] = ((H["cb"] == 1) | (H["tcu"] == 1)).astype(float)
H["vcx"] = ((H["vc"] == 1) | (H["vcts"] == 1)).astype(float)
H["bkn"] = np.where(H["nubes_bajas"].isna(), np.nan, (H["nubes_bajas"] >= 0.75).astype(float))
H["fecha"] = H.index.normalize()
H["h"] = H.index.hour

# ------------------------------------------------------------- episodios
# Horas con lluvia seguidas; un hueco de una sola hora (seca o sin reporte) no corta.
idx = pd.date_range(H.index.min(), H.index.max(), freq="h")
ll = H["lluvia"].reindex(idx).fillna(0).to_numpy()
io = H["iord"].reindex(idx).fillna(0).to_numpy()
tsh = H["ts"].reindex(idx).fillna(0).to_numpy()
eps, ini, fin, hueco = [], None, None, 0
for i, v in enumerate(ll):
    if v == 1:
        ini = i if ini is None else ini
        fin, hueco = i, 0
    elif ini is not None:
        hueco += 1
        if hueco > 1:
            eps.append((ini, fin))
            ini, hueco = None, 0
if ini is not None:
    eps.append((ini, fin))
E = pd.DataFrame({"inicio": [idx[a] for a, _ in eps], "fin": [idx[b] for _, b in eps],
                  "horas": [b - a + 1 for a, b in eps],
                  "int_max": [io[a:b + 1].max() for a, b in eps],
                  "truenos": [tsh[a:b + 1].max() for a, b in eps]})
E["fecha"] = E["inicio"].dt.normalize()
E["h_ini"] = E["inicio"].dt.hour


def entre(h, ab):
    return (h >= ab[0]) & (h <= ab[1])


# ------------------------------------------------------------- un renglón por día
def rasgos(x):
    h = x["h"]
    tt, man, luz = entre(h, U["tarde"]), entre(h, U["man"]), entre(h, U["luz"])
    return pd.Series(dict(
        horas=len(x), horas_tarde=int(tt.sum()), horas_man=int(man.sum()),
        lluvia_h=x["lluvia"].sum(), lluvia_tarde_h=x["lluvia"][tt].sum(),
        lluvia_noche_h=x["lluvia"][entre(h, (0, 5)) | entre(h, (20, 23))].sum(),
        cb_tarde_h=x["cbx"][tt].sum(), cb_man_h=x["cbx"][man].sum(),
        cb_tierra_tarde_h=x["cb_tierra"][tt].sum(),
        vc_tarde_h=x["vcx"][tt].sum(), ts_tarde_h=x["ts"][entre(h, U["tarde_ts"])].sum(),
        gris_man=x["bkn"][man].mean(), gris_luz=x["bkn"][luz].mean(),
        nube_baja_tarde=x["nubes_bajas"][entre(h, (14, 17))].mean(),
        tmax=x["temp"][luz].max(),
        viento_tormenta=bool(((x["kt"] >= 30) | (x["raf"] >= 45)).any())))


D = H.groupby("fecha").apply(rasgos, include_groups=False)
ep_tarde = E[entre(E["h_ini"], U["ini_tarde"])]
D = D.join(pd.DataFrame({
    "ep_mas_largo_h": E.groupby("fecha")["horas"].max(),
    "ep_tarde_h": ep_tarde.groupby("fecha")["horas"].max(),
    "ep_tarde_int": ep_tarde.groupby("fecha")["int_max"].max(),
    "ep_fuera_h": E[~entre(E["h_ini"], U["ini_tarde"])].groupby("fecha")["horas"].max(),
})).fillna({"ep_mas_largo_h": 0, "ep_tarde_h": 0, "ep_tarde_int": 0, "ep_fuera_h": 0})
D["mes"] = D.index.month
D["anio"] = D.index.year
D["epoca"] = epoca(D["mes"])
D["completo"] = (D["horas"] >= MIN_HORAS) & (D["horas_tarde"] >= MIN_TARDE)


# ------------------------------------------------------------- clasificación
def clasificar(d, u):
    gris = (d["gris_man"] >= u["gris_man"] - 1e-9) & (d["gris_luz"] >= u["gris_luz"] - 1e-9)
    largo = d["ep_mas_largo_h"] >= u["largo"]
    aguacero = (d["ep_tarde_h"] >= u["aguacero_h"]) | (d["ep_tarde_int"] >= 2)
    senal = (d["ts_tarde_h"] > 0) | (d["vc_tarde_h"] > 0) | aguacero
    return pd.Series(np.select([gris | largo, senal], ["De temporal", "Cargado"], "Tranquilo"),
                     index=d.index), gris, largo, aguacero


C = D[D["completo"]].copy()
C["animo"], gris, largo, aguacero = clasificar(C, U)
C["anio"] = C.index.year
C["por_gris"], C["por_lluvia_larga"], C["por_aguacero_tarde"] = gris, largo, aguacero
C["por_truenos"] = C["ts_tarde_h"] > 0
C["por_vc"] = C["vc_tarde_h"] > 0

# Dudosos (1): el día cambia de ánimo si un umbral se mueve un paso.
pasos = [("gris_man", 3 / 6), ("gris_man", 5 / 6), ("gris_luz", 5 / 12), ("gris_luz", 7 / 12),
         ("largo", 5), ("largo", 7), ("aguacero_h", 3), ("tarde", (13, 18)), ("tarde", (11, 20)),
         ("tarde_ts", (12, 19)), ("tarde_ts", (10, 21))]
cambia = pd.DataFrame(index=C.index)
for k, v in pasos:
    u2 = dict(U)
    u2[k] = v
    if k in ("tarde", "tarde_ts"):
        # recalcular las horas de VC o TS con la ventana nueva
        col, src = ("vc_tarde_h", "vcx") if k == "tarde" else ("ts_tarde_h", "ts")
        x = H[entre(H["h"], v)].groupby("fecha")[src].sum()
        d2 = C.copy()
        d2[col] = x.reindex(C.index).fillna(0)
    else:
        d2 = C
    cambia[f"{k}={v if not isinstance(v, float) else round(v, 2)}"] = clasificar(d2, u2)[0] != C["animo"]
C["dudoso_umbral"] = cambia.any(axis=1)
# Dudosos (2): casos de borde que el umbral no ve.
C["dudoso_senal_debil"] = (C["animo"] == "Cargado") & ~C["por_aguacero_tarde"] & \
    ((C["vc_tarde_h"] + C["ts_tarde_h"]) <= 1)                 # una sola hora de VC o TS
C["dudoso_torres_lejos"] = (C["animo"] == "Tranquilo") & (C["cb_tierra_tarde_h"] >= 3) & \
    (C["cb_man_h"] <= 1)                                       # CB que crecen de tarde tierra adentro
C["dudoso_lluvia_noche"] = (C["animo"] != "De temporal") & (C["ep_fuera_h"] >= 3)  # lluvia de 3-5 h fuera de la tarde
C["dudoso"] = C[["dudoso_umbral", "dudoso_senal_debil", "dudoso_torres_lejos",
                 "dudoso_lluvia_noche"]].any(axis=1)
C["llueve"] = C["lluvia_h"] > 0
C["llueve_tarde"] = C["lluvia_tarde_h"] > 0

ORDEN = ["Tranquilo", "Cargado", "De temporal"]
EPOCAS = ["seca", "lluvias"]
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

cols_dia = ["epoca", "animo", "dudoso", "dudoso_umbral", "dudoso_senal_debil", "dudoso_torres_lejos",
            "dudoso_lluvia_noche", "por_gris", "por_lluvia_larga", "por_aguacero_tarde", "por_truenos",
            "por_vc", "horas", "lluvia_h", "lluvia_tarde_h", "lluvia_noche_h", "ep_mas_largo_h",
            "cb_tarde_h", "cb_man_h", "cb_tierra_tarde_h", "vc_tarde_h", "ts_tarde_h", "gris_man",
            "gris_luz", "nube_baja_tarde", "tmax", "viento_tormenta"]
guardar(C[cols_dia], "dias_animo.csv")

# ------------------------------------------------------------- cobertura
cob = pd.DataFrame({"dias_en_el_archivo": D.groupby("anio").size(),
                    "dias_completos": D[D["completo"]].groupby("anio").size()})
cob = cob.fillna(0).astype(int)
cob["dias_fuera"] = cob["dias_en_el_archivo"] - cob["dias_completos"]
guardar(cob, "cobertura_dias.csv")

# ------------------------------------------------------------- Q1 cuántos días
q1m = pd.crosstab(C["mes"], C["animo"])[ORDEN]
q1m["dias"] = q1m.sum(axis=1)
for a in ORDEN:
    q1m[f"% {a}"] = 100 * q1m[a] / q1m["dias"]
q1m.index = MESES
guardar(q1m, "q1_dias_por_mes.csv")
q1e = pd.crosstab(C["epoca"], C["animo"])[ORDEN].reindex(EPOCAS)
q1e["dias"] = q1e.sum(axis=1)
for a in ORDEN:
    q1e[f"% {a}"] = 100 * q1e[a] / q1e["dias"]
guardar(q1e, "q1_dias_por_epoca.csv")

# ------------------------------------------------------------- Q2 transiciones
prev = C["animo"].shift(1)
seguido = (C.index.to_series().diff() == pd.Timedelta(days=1))
T = C[seguido].assign(ayer=prev[seguido])
filas = []
for e in EPOCAS:
    t = pd.crosstab(T.loc[T["epoca"] == e, "ayer"], T.loc[T["epoca"] == e, "animo"],
                    normalize="index").reindex(index=ORDEN, columns=ORDEN) * 100
    t.index = pd.MultiIndex.from_product([[e], t.index], names=["epoca", "ayer"])
    filas.append(t)
guardar(pd.concat(filas), "q2_transiciones.csv")
# por mes: probabilidad de repetir el ánimo de ayer
rep = T.assign(repite=T["animo"] == T["ayer"]).groupby(["mes", "ayer"])["repite"].mean().unstack()[ORDEN] * 100
rep.index = MESES
guardar(rep, "q2_repite_por_mes.csv")
# rachas
C["racha_id"] = ((C["animo"] != prev) | ~seguido).cumsum()
R = C.groupby("racha_id").agg(animo=("animo", "first"), epoca=("epoca", "first"), dias=("animo", "size"))
q2r = R.groupby(["epoca", "animo"])["dias"].describe(percentiles=[.5, .9])[["count", "mean", "50%", "90%", "max"]]
guardar(q2r, "q2_rachas.csv")

# ------------------------------------------------------------- Q3 qué cae
Ev = E[E["fecha"].isin(C.index)].copy()
Ev["animo"] = Ev["fecha"].map(C["animo"])
Ev["epoca"] = Ev["fecha"].map(C["epoca"])
Ev["clase"] = Ev["int_max"].map({1: "ligera", 2: "moderada", 3: "fuerte"}).fillna("sin intensidad")
Ev["de_tarde"] = entre(Ev["h_ini"], U["ini_tarde"])
g = C.groupby(["epoca", "animo"])
q3 = pd.DataFrame({
    "dias": g.size(),
    "% dias con lluvia": g["llueve"].mean() * 100,
    "% dias sin lluvia": (1 - g["llueve"].mean()) * 100,
    "% dias con lluvia de tarde (12-19)": g["llueve_tarde"].mean() * 100,
    "horas de lluvia por dia (media)": g["lluvia_h"].mean(),
    "% de todas las horas de lluvia": 100 * g["lluvia_h"].sum() / C.groupby("epoca")["lluvia_h"].sum(),
})
ge = Ev.groupby(["epoca", "animo"])
q3["episodios por dia"] = ge.size() / q3["dias"]
q3["% episodios que empiezan de tarde (11-19)"] = ge["de_tarde"].mean() * 100
q3["duracion mediana del episodio (h)"] = ge["horas"].median()
q3["% episodios de 3 h o mas"] = ge["horas"].apply(lambda s: (s >= 3).mean() * 100)
q3["% episodios con truenos"] = ge["truenos"].mean() * 100
q3 = q3.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))
guardar(q3, "q3_que_cae.csv")
q3i = (pd.crosstab([Ev["epoca"], Ev["animo"]], Ev["clase"], normalize="index") * 100)
q3i = q3i.reindex(columns=["ligera", "moderada", "fuerte"]).reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))
q3i["episodios"] = Ev.groupby(["epoca", "animo"]).size()
guardar(q3i, "q3_episodios_por_intensidad.csv")
# Cargados sin lluvia aquí, por mes y por qué señal entraron
cg = C[C["animo"] == "Cargado"]
q3c = pd.DataFrame({"cargados": cg.groupby("mes").size(),
                    "% sin lluvia en todo el dia": (1 - cg.groupby("mes")["llueve"].mean()) * 100,
                    "% sin lluvia de tarde": (1 - cg.groupby("mes")["llueve_tarde"].mean()) * 100})
q3c.index = MESES
guardar(q3c, "q3_cargados_sin_lluvia_por_mes.csv")

# ------------------------------------------------------------- Q4 firmeza
# (a) Variables que NO entran en la definición, por ánimo.
q4 = C.groupby(["epoca", "animo"]).agg(
    nube_baja_tarde=("nube_baja_tarde", "mean"), tmax=("tmax", "mean"),
    cb_tarde_h=("cb_tarde_h", "mean"), cb_man_h=("cb_man_h", "mean"),
    pct_con_cb_tarde=("cb_tarde_h", lambda s: (s > 0).mean() * 100)
).reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))


def auc(a, b):
    """P(un día de b tenga más que uno de a), con empates a medias."""
    a, b = a.dropna().to_numpy(), b.dropna().to_numpy()
    rk = pd.Series(np.concatenate([a, b])).rank().to_numpy()
    return (rk[len(a):].sum() - len(b) * (len(b) + 1) / 2) / (len(a) * len(b))


filas = []
for e in EPOCAS:
    x = C[C["epoca"] == e]
    for var in ["nube_baja_tarde", "tmax", "cb_tarde_h"]:
        for a, b in [("Tranquilo", "Cargado"), ("Cargado", "De temporal"), ("Tranquilo", "De temporal")]:
            filas.append(dict(epoca=e, variable=var, de=a, contra=b,
                              auc=auc(x.loc[x["animo"] == a, var], x.loc[x["animo"] == b, var])))
guardar(pd.DataFrame(filas), "q4_separacion_auc.csv", index=False)
guardar(q4, "q4_rasgos_por_animo.csv")
# (b) Días dudosos.
dd = C.groupby(["epoca", "animo"])[["dudoso", "dudoso_umbral", "dudoso_senal_debil",
                                    "dudoso_torres_lejos", "dudoso_lluvia_noche"]].mean() * 100
dd["dias"] = C.groupby(["epoca", "animo"]).size()
guardar(dd.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN])), "q4_dudosos.csv")
guardar((cambia.groupby(C["epoca"]).mean() * 100).T, "q4_cambio_por_umbral.csv")
# (c) Días "solo CB": CB de tarde sin truenos, VC ni aguacero, contra los Tranquilo sin CB.
tq = C[C["animo"] == "Tranquilo"]
grupo = np.select([tq["cb_tarde_h"] == 0, (tq["cb_tierra_tarde_h"] >= 3) & (tq["cb_man_h"] <= 1)],
                  ["sin CB", "CB que crecen de tarde tierra adentro"], "otros CB")
q4c = tq.groupby(["epoca", grupo]).agg(dias=("llueve", "size"), pct_llueve=("llueve", "mean"),
                                       pct_llueve_tarde=("llueve_tarde", "mean"),
                                       nube_baja_tarde=("nube_baja_tarde", "mean"), tmax=("tmax", "mean"))
q4c[["pct_llueve", "pct_llueve_tarde"]] *= 100
guardar(q4c, "q4_tranquilos_con_y_sin_cb.csv")
# (d) La definición de partida del encargo (V0), para compararla.
v0_t = (C["ep_fuera_h"] >= 3) | (C["gris_luz"] > 0.5)
v0_c = (C["cb_tarde_h"] > 0) | (C["vc_tarde_h"] > 0) | (C["lluvia_tarde_h"] > 0)
C["animo_v0"] = np.select([v0_t, v0_c], ["De temporal", "Cargado"], "Tranquilo")
v0 = pd.crosstab(C["epoca"], C["animo_v0"], normalize="index")[ORDEN].reindex(EPOCAS) * 100
guardar(v0, "q4_definicion_de_partida_v0.csv")
v0b = pd.crosstab(C["animo_v0"], C["animo"]).reindex(index=ORDEN, columns=ORDEN)
guardar(v0b, "q4_v0_contra_d1.csv")
# (e) ¿Cambia la mezcla de un año a otro? (el observador también cambia)
pa = pd.crosstab([C["epoca"], C["anio"]], C["animo"], normalize="index")[ORDEN] * 100
pa["dias"] = C.groupby(["epoca", "anio"]).size()
guardar(pa, "q4_por_anio.csv")

# ------------------------------------------------------------- resumen en pantalla
print(f"Días en el archivo: {len(D)}; completos: {len(C)}; fuera por cobertura: {len(D) - len(C)}")
print(f"Días con viento de tormenta (>=30 kt o ráfaga >=45 kt) entre los completos: "
      f"{int(C['viento_tormenta'].sum())}; de ellos De temporal: "
      f"{int((C['viento_tormenta'] & (C['animo'] == 'De temporal')).sum())}")
pd.set_option("display.width", 200)
pd.set_option("display.max_columns", 30)
for nombre, df in [("Q1 por época", q1e), ("Q1 por mes", q1m), ("Q3", q3), ("Q3 intensidad", q3i), ("Q3 cargados sin lluvia", q3c), ("Q4 rasgos", q4),
                   ("Q4 dudosos", dd), ("Q4 umbrales", (cambia.groupby(C['epoca']).mean() * 100).T),
                   ("Q4 tranquilos con y sin CB", q4c), ("V0", v0), ("V0 contra D1", v0b)]:
    if df is not None:
        print(f"\n== {nombre}\n{df.round(2)}")
print("\n== Q2 transiciones\n", pd.read_csv(os.path.join(SAL, "q2_transiciones.csv")).round(1))
print("\n== Q2 rachas\n", q2r.round(2))
print("\n== Q2 repite por mes\n", rep.round(1))
print("\n== AUC\n", pd.read_csv(os.path.join(SAL, "q4_separacion_auc.csv")).round(2))
