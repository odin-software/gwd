"""El clima de Tucson (KTUS) contado con la forma de las reglas del clima. Encargo m-0014.

Repite, con los METAR de Tucson 2005-2025, los conteos que dieron la configuración de Santo
Domingo: m-0002 (episodios, viento, temperatura), m-0003 (ánimos), m-0004 (nubes), m-0007
(lluvia en las cercanías) y m-0010/m-0011 (agua por mes). Agrega lo que pide m-0014: los
rayos y lo que no cabe en la forma.

Uso: python -I analizar.py <metar_ktus.csv.gz> <carpeta_salida>
Lee además ghcn_diario_USW00023160.csv (lluvia y temperatura diarias oficiales, en la misma
carpeta que este guion). Escribe CSV en la carpeta de salida y un resumen en pantalla.

Lo que cambia respecto de Santo Domingo, y por qué:
- Hora local UTC-7 todo el año (Arizona no cambia de hora; sin verificar contra una fuente).
- Épocas: primavera (abr-jun), monzón (jul-sep) e invierno (oct-mar). El demo usa las dos
  primeras; el invierno se cuenta igual para que la simulación corra el año entero.
- La ventana de la tarde va corrida al horario de Tucson: las tormentas de aquí empiezan de
  13:00 a 21:00, no de 11:00 a 19:00. Los criterios de los ánimos son los mismos (D1 de m-0003)
  con esas ventanas.
- No se sacan los días de viento de tormenta: en Santo Domingo eran tormentas tropicales; en
  Tucson las ráfagas de 45 nudos son del monzón de todos los años.
- Los METAR de EE. UU. traen la lluvia de cada hora (grupo P): el agua se mide, no se ajusta.
"""
import math
import os
import sys

import numpy as np
import pandas as pd

ENTRADA, SAL = sys.argv[1:3]
AQUI = os.path.dirname(os.path.abspath(__file__))
os.makedirs(SAL, exist_ok=True)
TZ = 7
EPOCAS = ["primavera", "monzon", "invierno"]
ORDEN = ["Tranquilo", "Cargado", "De temporal"]
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
DEMO = [4, 5, 6, 7, 8, 9]
U = dict(
    man=(6, 11), luz=(7, 18),
    tarde=(13, 21),       # VC de tarde (Santo Domingo: 12-19)
    tarde_ts=(12, 22),    # truenos de tarde (Santo Domingo: 11-20)
    ini_tarde=(13, 21),   # un episodio "de tarde" empieza en estas horas (Santo Domingo: 11-19)
    gris_man=4 / 6, gris_luz=0.5, largo=6, aguacero_h=2,
)
MIN_HORAS, MIN_TARDE = 20, 7
ANIO_RAYOS = 2007  # desde cuándo la estación reporta rayos parejo (ver abajo)
RUMBOS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


def epoca(mes):
    mes = np.asarray(mes)
    return np.select([np.isin(mes, [4, 5, 6]), np.isin(mes, [7, 8, 9])], ["primavera", "monzon"], "invierno")


def guardar(df, nombre, **kw):
    df.to_csv(os.path.join(SAL, nombre), float_format="%.4f", **kw)


def entre(h, ab):
    return (h >= ab[0]) & (h <= ab[1])


pd.set_option("display.width", 250, "display.max_columns", 40, "display.max_rows", 300)

# ------------------------------------------------------------------ cargar
r = pd.read_csv(ENTRADA, low_memory=False)
r["utc"] = pd.to_datetime(r["utc"])
r["local"] = r["utc"] - pd.Timedelta(hours=TZ)
r = r[r["local"].dt.year.between(2005, 2025)].sort_values("local").reset_index(drop=True)
for c in ["kt", "rafaga", "temp", "rocio", "nubes_bajas", "nubes_total", "vis_km", "p_in", "pk_kt"]:
    r[c] = pd.to_numeric(r[c], errors="coerce")
r["dir_num"] = pd.to_numeric(r["dir"], errors="coerce")
r["kmh"] = r["kt"] * 1.852
r["hora"] = r["local"].dt.floor("h")
r["iord"] = r["intensidad"].map({"ligera": 1, "moderada": 2, "fuerte": 3}).fillna(0)
r["vc"] = ((r["vc_ts"] == 1) | (r["vc_lluvia"] == 1)).astype(int)
r["vc_seco"] = ((r["vc"] == 1) & (r["lluvia"] == 0)).astype(int)
for c in ["oscuro", "ltg_rumbos", "mov", "tiempo"]:
    r[c] = r[c].fillna("")
r["polvo"] = r["oscuro"].str.contains(r"DU|DS|SS|SA").astype(int)
r["mm_hora"] = np.where(r["speci"] == 0, r["p_in"] * 25.4, np.nan)

# Estado (cielo, temperatura, viento): el rutinario más cercano a cada hora.
rut = r[r["speci"] == 0].copy()
rut["hr"] = rut["local"].dt.round("h")
rut["d"] = (rut["local"] - rut["hr"]).abs()
rut = rut.sort_values("d").drop_duplicates("hr").set_index("hr").sort_index()
ev = r.groupby("hora").agg(lluvia=("lluvia", "max"), iord=("iord", "max"), ts=("tormenta", "max"),
                           vc=("vc", "max"), vcs=("vc_seco", "max"), ltg=("ltg", "max"),
                           ltg_dsnt=("ltg_dsnt", "max"), kt_max=("kt", "max"), raf=("rafaga", "max"),
                           pk=("pk_kt", "max"), polvo=("polvo", "max"), virga=("virga", "max"),
                           granizo=("granizo", "max"), n=("lluvia", "size"))
# La lluvia de la hora (grupo P del rutinario de las :53, que cubre la hora que acaba).
mmh = r.loc[r["speci"] == 0].groupby("hora")["mm_hora"].sum(min_count=1)
H = rut[["nubes_bajas", "nubes_total", "temp", "rocio", "kmh", "dir_num", "dir"]].join(ev, how="outer")
H["mm"] = mmh.reindex(H.index)
H["fecha"] = H.index.normalize()
H["h"] = H.index.hour
H["mes"] = H.index.month
H["anio"] = H.index.year
H["epoca"] = epoca(H["mes"])
H["bkn"] = np.where(H["nubes_bajas"].isna(), np.nan, (H["nubes_bajas"] >= 0.75).astype(float))
H["lluvia"] = H["lluvia"].fillna(0)

# ------------------------------------------------------------- episodios por hora (m-0003)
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
Eh = pd.DataFrame({"a": [a for a, _ in eps], "b": [b for _, b in eps]})
Eh["inicio"] = idx[Eh["a"]]
Eh["horas"] = Eh["b"] - Eh["a"] + 1
Eh["int_max"] = [io[a:b + 1].max() for a, b in eps]
Eh["fecha"] = Eh["inicio"].dt.normalize()
Eh["h_ini"] = Eh["inicio"].dt.hour
en_ep = np.zeros(len(idx), bool)
for a, b in eps:
    en_ep[a:b + 1] = True

# ------------------------------------------------------------- un renglón por día
H["vcx"] = H["vc"].fillna(0)
H["tsx"] = H["ts"].fillna(0)
H["ltgx"] = H["ltg"].fillna(0)
g = H.groupby("fecha")
tt = entre(H["h"], U["tarde"])
man = entre(H["h"], U["man"])
luz = entre(H["h"], U["luz"])
tts = entre(H["h"], U["tarde_ts"])
D = pd.DataFrame({
    "horas": g.size(),
    "horas_tarde": tt.groupby(H["fecha"]).sum(),
    "lluvia_h": g["lluvia"].sum(),
    "lluvia_tarde_h": (H["lluvia"] * tt).groupby(H["fecha"]).sum(),
    "vc_tarde_h": (H["vcx"] * tt).groupby(H["fecha"]).sum(),
    "ts_tarde_h": (H["tsx"] * tts).groupby(H["fecha"]).sum(),
    "ltg_tarde_h": (H["ltgx"] * tts).groupby(H["fecha"]).sum(),
    "gris_man": H["bkn"].where(man).groupby(H["fecha"]).mean(),
    "gris_luz": H["bkn"].where(luz).groupby(H["fecha"]).mean(),
    "tmax": H["temp"].groupby(H["fecha"]).max(),
    "tmin": H["temp"].groupby(H["fecha"]).min(),
    "mm": g["mm"].sum(),
})
ep_tarde = Eh[entre(Eh["h_ini"], U["ini_tarde"])]
D = D.join(pd.DataFrame({
    "ep_mas_largo_h": Eh.groupby("fecha")["horas"].max(),
    "ep_tarde_h": ep_tarde.groupby("fecha")["horas"].max(),
    "ep_tarde_int": ep_tarde.groupby("fecha")["int_max"].max(),
})).fillna({"ep_mas_largo_h": 0, "ep_tarde_h": 0, "ep_tarde_int": 0})
D["mes"] = D.index.month
D["anio"] = D.index.year
D["epoca"] = epoca(D["mes"])
D["completo"] = (D["horas"] >= MIN_HORAS) & (D["horas_tarde"] >= MIN_TARDE)


def clasificar(d, u):
    gris = (d["gris_man"] >= u["gris_man"] - 1e-9) & (d["gris_luz"] >= u["gris_luz"] - 1e-9)
    largo = d["ep_mas_largo_h"] >= u["largo"]
    aguacero = (d["ep_tarde_h"] >= u["aguacero_h"]) | (d["ep_tarde_int"] >= 2)
    senal = (d["ts_tarde_h"] > 0) | (d["vc_tarde_h"] > 0) | aguacero
    return pd.Series(np.select([gris | largo, senal], ["De temporal", "Cargado"], "Tranquilo"), index=d.index)


C = D[D["completo"]].copy()
# En 2005 y 2006 el sensor de rayos de la estación casi no reporta (TSNO de noche; 70 y 81 partes
# con rayos al año, contra 400 a 800 desde 2007): un día con tormenta cerca saldría tranquilo.
# Todo lo que depende del ánimo o de los rayos se cuenta de 2007 a 2025, 19 años.
C = C[C["anio"] >= ANIO_RAYOS].copy()
C["animo"] = clasificar(C, U)
C["por_gris"] = (C["gris_man"] >= U["gris_man"] - 1e-9) & (C["gris_luz"] >= U["gris_luz"] - 1e-9)
C["por_largo"] = C["ep_mas_largo_h"] >= U["largo"]
C["llueve"] = C["lluvia_h"] > 0
# Sensibilidad: con las ventanas de Santo Domingo; y contando los rayos lejanos como señal.
C2 = C.copy()
C2["animo_ventanas_sd"] = C["animo"]
x = H[entre(H["h"], (12, 19))].groupby("fecha")["vcx"].sum()
y = H[entre(H["h"], (11, 20))].groupby("fecha")["tsx"].sum()
d2 = C.copy()
d2["vc_tarde_h"] = x.reindex(C.index).fillna(0)
d2["ts_tarde_h"] = y.reindex(C.index).fillna(0)
ept = Eh[entre(Eh["h_ini"], (11, 19))]
d2["ep_tarde_h"] = ept.groupby("fecha")["horas"].max().reindex(C.index).fillna(0)
d2["ep_tarde_int"] = ept.groupby("fecha")["int_max"].max().reindex(C.index).fillna(0)
C["animo_ventanas_sd"] = clasificar(d2, U)
d3 = C.copy()
d3["vc_tarde_h"] = C["vc_tarde_h"] + C["ltg_tarde_h"]
C["animo_con_rayos"] = clasificar(d3, U)
guardar(C, "a_dias_animo.csv")

# ------------------------------------------------------------- regla 1
q1m = pd.crosstab(C["mes"], C["animo"]).reindex(columns=ORDEN).fillna(0)
q1m["dias"] = q1m.sum(axis=1)
for a in ORDEN:
    q1m[f"pct_{a}"] = 100 * q1m[a] / q1m["dias"]
q1m.index = MESES
guardar(q1m, "a_reparto_por_mes.csv")
sens = pd.DataFrame({k: pd.crosstab(C["mes"], C[k], normalize="index").reindex(columns=ORDEN).fillna(0)["Cargado"] * 100
                     for k in ["animo", "animo_ventanas_sd", "animo_con_rayos"]})
sens["tranquilo_con_rayos_de_tarde"] = (C[C["animo"] == "Tranquilo"]["ltg_tarde_h"] > 0).groupby(C["mes"]).mean() * 100
sens.index = MESES
guardar(sens, "a_sensibilidad_cargado.csv")

prev = C["animo"].shift(1)
seguido = C.index.to_series().diff() == pd.Timedelta(days=1)
T = C[seguido].assign(ayer=prev[seguido])
filas, peg = [], []
for e in EPOCAS:
    te = T[T["epoca"] == e]
    t = pd.crosstab(te["ayer"], te["animo"]).reindex(index=ORDEN, columns=ORDEN).fillna(0)
    n = t.sum(axis=1)
    p = t.div(n.replace(0, np.nan), axis=0)
    base = C.loc[C["epoca"] == e, "animo"].value_counts(normalize=True).reindex(ORDEN).fillna(0)
    for a in ORDEN:
        for b in ORDEN:
            peg.append(dict(epoca=e, ayer=a, hoy=b, casos=int(t.loc[a, b]), dias_ayer=int(n[a]),
                            sigue=p.loc[a, b], parte_epoca=base[b],
                            pegado=(p.loc[a, b] / base[b]) if base[b] > 0 and n[a] > 0 else np.nan))
PEG = pd.DataFrame(peg)
guardar(PEG, "a_pegado.csv", index=False)
C["racha_id"] = ((C["animo"] != prev) | ~seguido).cumsum()
R = C.groupby("racha_id").agg(animo=("animo", "first"), epoca=("epoca", "first"), dias=("animo", "size"))
rach = R.groupby(["epoca", "animo"])["dias"].describe(percentiles=[.5, .9])[["count", "mean", "50%", "90%", "max"]]
guardar(rach, "a_rachas.csv")

# ------------------------------------------------------------- regla 2 (puntos 1 a 3), por ánimo
Ev = Eh[Eh["fecha"].isin(C.index)].copy()
Ev["animo"] = Ev["fecha"].map(C["animo"])
Ev["epoca"] = Ev["fecha"].map(C["epoca"])
Ev["de_tarde"] = entre(Ev["h_ini"], U["ini_tarde"])
gC = C.groupby(["epoca", "animo"])
gE = Ev.groupby(["epoca", "animo"])
LA = pd.DataFrame({"dias": gC.size(), "llueve": gC["llueve"].mean(),
                   "episodios_hora": gE.size(), "en_ventana": gE["de_tarde"].mean()})
for k, nom in [(1, "ligera"), (2, "moderada"), (3, "fuerte")]:
    LA[nom] = gE["int_max"].apply(lambda s: (s == k).sum())
s3 = LA[["ligera", "moderada", "fuerte"]].sum(axis=1)
for nom in ["ligera", "moderada", "fuerte"]:
    LA[nom] = LA[nom] / s3

# ------------------------------------------------------------- episodios al minuto (m-0002, q2)
ORD = {"": 0, "ligera": 1, "moderada": 2, "fuerte": 3}
s = r[["local", "lluvia", "intensidad", "tormenta", "speci"]].copy()
s["iord"] = s["intensidad"].fillna("").map(ORD)
epsm, actual, prev_t = [], None, None
for row in s.itertuples():
    if prev_t is not None and (row.local - prev_t) > pd.Timedelta(hours=2) and actual is not None:
        actual = None
    if row.lluvia == 1:
        if actual is not None and actual["fin"] is not None:
            if row.local - actual["fin"] < pd.Timedelta(minutes=60):
                actual["fin"] = None
            else:
                epsm.append(actual)
                actual = None
        if actual is None:
            actual = dict(inicio=row.local, fin=None, ints=[], ts=0, n=0)
        actual["ints"].append(row.iord)
        actual["ts"] |= row.tormenta
        actual["n"] += 1
    else:
        if actual is not None and actual["fin"] is None:
            actual["fin"] = row.local
        elif actual is not None and row.local - actual["fin"] >= pd.Timedelta(minutes=60):
            epsm.append(actual)
            actual = None
    prev_t = row.local
Em = pd.DataFrame([e for e in epsm if e["fin"] is not None])
Em["dur_min"] = (Em["fin"] - Em["inicio"]).dt.total_seconds() / 60
Em["int_max"] = Em["ints"].map(max)
Em["hora_inicio"] = Em["inicio"].dt.hour
Em["mes"] = Em["inicio"].dt.month
Em["epoca"] = epoca(Em["mes"])
Em["fecha"] = Em["inicio"].dt.normalize()
Em["animo"] = Em["fecha"].map(C["animo"])
# El agua de cada episodio: los rutinarios cuya hora (t-60 min, t] toca el episodio.
rr = r.loc[(r["speci"] == 0) & r["mm_hora"].notna(), ["local", "mm_hora"]].reset_index(drop=True)
tl = rr["local"].to_numpy()
cum = np.concatenate([[0], np.cumsum(rr["mm_hora"].to_numpy())])
mx = rr["mm_hora"].to_numpy()
i0 = np.searchsorted(tl, Em["inicio"].to_numpy(), side="right")
i1 = np.searchsorted(tl, (Em["fin"] + pd.Timedelta(minutes=60)).to_numpy(), side="left")
Em["mm"] = cum[i1] - cum[i0]
Em["mm_hora_max"] = [mx[a:b].max() if b > a else np.nan for a, b in zip(i0, i1)]
guardar(Em.drop(columns=["ints"]), "e_episodios.csv", index=False)
LA["episodios_min"] = Em[Em["animo"].notna()].groupby(["epoca", "animo"]).size()
LA = LA.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN], names=["epoca", "animo"]))
guardar(LA, "a_lluvia_por_animo.csv")
hdi = pd.crosstab(Em["hora_inicio"], Em["epoca"]).reindex(index=range(24), columns=EPOCAS).fillna(0)
guardar(hdi, "e_hora_de_inicio.csv")
anios = 21
dur = Em.groupby("mes").agg(aguaceros=("dur_min", "size"), hasta_1h=("dur_min", lambda x: (x <= 60).mean()),
                            mas_3h=("dur_min", lambda x: (x > 180).mean()), mas_6h=("dur_min", lambda x: (x > 360).mean()),
                            mm_por_aguacero=("mm", "mean"), llegan_fuerte=("int_max", lambda x: (x == 3).mean()),
                            mm_hora_max_p90=("mm_hora_max", lambda x: x.quantile(.9)))
dur["aguaceros"] /= anios
dur.index = [MESES[m - 1] for m in dur.index]
guardar(dur, "e_por_mes.csv")
dure = Em.groupby("epoca").agg(aguaceros=("dur_min", "size"), hasta_1h=("dur_min", lambda x: (x <= 60).mean()),
                               mas_3h=("dur_min", lambda x: (x > 180).mean()), mas_6h=("dur_min", lambda x: (x > 360).mean()))
dure["aguaceros"] /= anios
guardar(dure, "e_duracion_por_epoca.csv")
# El agua por clase: lo más que dejó una hora, según hasta dónde llegó el episodio.
pk = Em[Em["mm"] > 0].groupby("int_max")["mm_hora_max"].describe(percentiles=[.5, .75, .9, .95])
guardar(pk, "e_hora_mas_lluviosa_por_clase.csv")

# ------------------------------------------------------------- lluvia por mes, oficial (GHCN)
G = pd.read_csv(os.path.join(AQUI, "ghcn_diario_USW00023160.csv"), parse_dates=["DATE"])
G = G[G["DATE"].dt.year.between(2005, 2025)]
gm = G.groupby([G["DATE"].dt.year, G["DATE"].dt.month])
M = pd.DataFrame({"mm": gm["PRCP"].sum(), "dias_025": gm["PRCP"].apply(lambda x: (x >= 0.25).sum()),
                  "dias_1": gm["PRCP"].apply(lambda x: (x >= 1).sum()),
                  "tmax": gm["TMAX"].mean(), "tmin": gm["TMIN"].mean()})
Mm = M.groupby(level=1).mean()
Mm["mm_sd_entre_anios"] = M["mm"].groupby(level=1).std()
Mm.index = MESES
guardar(Mm, "l_lluvia_y_temperatura_por_mes_ghcn.csv")
Ma = M["mm"].unstack(1)
Ma.columns = MESES
guardar(Ma, "l_lluvia_por_anio_y_mes_ghcn.csv")
# A qué hora llueve: parte de las horas con lluvia, por época (para comparar con la simulación).
q1 = H.groupby(["epoca", "h"])["lluvia"].mean().unstack(0).reindex(columns=EPOCAS) * 100
guardar(q1, "l_lluvia_por_hora.csv")
q1mes = H.groupby(["mes"])["lluvia"].mean() * 100 * 24  # horas de lluvia por día, por mes
guardar(q1mes, "l_horas_de_lluvia_por_dia.csv")

# ------------------------------------------------------------- regla 3, nubes (m-0004)
pos = np.arange(len(idx))
ult = np.maximum.accumulate(np.where(en_ep, pos, -10**9))
sig = np.minimum.accumulate(np.where(en_ep, pos, 10**9)[::-1])[::-1]
X = pd.DataFrame({"desde": pos - ult, "hasta": sig - pos, "en_ep": en_ep}, index=idx)
X = X.join(H[["nubes_bajas", "nubes_total"]])
X["fecha"] = X.index.normalize()
X["h"] = X.index.hour
X = X.join(C[["animo", "epoca"]], on="fecha")
X = X[X["animo"].notna() & X["nubes_total"].notna()].copy()
X["lejos"] = (X["desde"] > 6) & (X["hasta"] > 3)
L = X[X["lejos"]]
c1 = L.groupby(["epoca", "animo", "h"])[["nubes_bajas", "nubes_total"]].mean()
c1["horas"] = L.groupby(["epoca", "animo", "h"]).size()
guardar(c1, "n_curva.csv")
Y = L.join(c1[["nubes_bajas", "nubes_total"]].add_suffix("_curva"), on=["epoca", "animo", "h"])
for m in ["nubes_bajas", "nubes_total"]:
    Y[m + "_dev"] = Y[m] - Y[m + "_curva"]
gd = Y.groupby("fecha")
luzc = Y[Y["h"].between(7, 18)].groupby("fecha").size()
DD = pd.DataFrame({"animo": gd["animo"].first(), "epoca": gd["epoca"].first(), "horas": gd.size(),
                   "dev_total": gd["nubes_total_dev"].mean(), "dev_bajas": gd["nubes_bajas_dev"].mean()})
DD = DD[(DD["horas"] >= 12) & (luzc.reindex(DD.index).fillna(0) >= 6)]
filas = []
for (e, a), s_ in DD.groupby(["epoca", "animo"]):
    fila = dict(epoca=e, animo=a, dias=len(s_))
    for col in ["dev_total", "dev_bajas"]:
        q = s_[col].quantile([.05, .25, .5, .75, .95])
        fila.update({f"{col}_p05": q[.05], f"{col}_p25": q[.25], f"{col}_p50": q[.5], f"{col}_p75": q[.75],
                     f"{col}_p95": q[.95], f"{col}_sd": s_[col].std()})
    fila["hora_sd_total"] = Y.loc[(Y["epoca"] == e) & (Y["animo"] == a), "nubes_total_dev"].std()
    fila["hora_sd_bajas"] = Y.loc[(Y["epoca"] == e) & (Y["animo"] == a), "nubes_bajas_dev"].std()
    filas.append(fila)
guardar(pd.DataFrame(filas), "n_desvio.csv", index=False)
# Lo que hace un aguacero con la nube (sobre la curva), episodios aislados (4 h antes y después).
Xi = X.reindex(idx)
cv = c1["nubes_total"].to_dict()
ep = Eh.copy()
ep["animo"] = ep["fecha"].map(C["animo"])
ep["epoca"] = ep["fecha"].map(C["epoca"])
ep = ep[ep["animo"].notna()].reset_index(drop=True)
pb = ep["a"].map(dict(zip(Eh["a"], Eh["b"].shift(1))))
na = ep["a"].map(dict(zip(Eh["a"], Eh["a"].shift(-1))))
ep["aislado"] = ((ep["a"] - pb) > 5) & ((na - ep["b"]) > 5)
filas = []
nt = Xi["nubes_total"].to_numpy()
for e in ep[ep["aislado"]].itertuples():
    mom = [(-j, e.a - j) for j in range(6, 0, -1)] + [(0, e.a)] + [("d", p) for p in range(e.a + 1, e.b + 1)] + \
          [(100 + j, e.b + j) for j in range(1, 9)]
    for k, p in mom:
        if p < 0 or p >= len(idx) or np.isnan(nt[p]):
            continue
        c = cv.get((e.epoca, e.animo, idx[p].hour))
        if c is None:
            continue
        filas.append(dict(momento=str(k), epoca=e.epoca, fuerte=e.int_max == 3, nube=nt[p], sobre=nt[p] - c))
A3 = pd.DataFrame(filas)
p3 = A3.groupby(["momento", "fuerte"]).agg(casos=("nube", "size"), nube=("nube", "mean"), sobre=("sobre", "mean"))
guardar(p3, "n_aguacero.csv")
p4 = pd.DataFrame({"despejado": X.groupby("epoca")["nubes_total"].apply(lambda s_: (s_ == 0).mean()),
                   "cubierto_lloviendo": X[X["en_ep"]].groupby("epoca")["nubes_total"].apply(lambda s_: (s_ >= 1).mean()),
                   "cubierto_sin_lluvia": X[~X["en_ep"]].groupby("epoca")["nubes_total"].apply(lambda s_: (s_ >= 1).mean())})
guardar(p4, "n_extremos.csv")

# ------------------------------------------------------------- regla 4, temperatura
q6 = H.groupby(["epoca", "h"])["temp"].mean().unstack(0).reindex(columns=EPOCAS)
guardar(q6, "t_curva.csv")
dia_lluvia = H.groupby("fecha")["lluvia"].max()
H["dia_seco"] = H["fecha"].map(dia_lluvia) == 0
clim = H[H["dia_seco"]].groupby(["mes", "h"])["temp"].mean()
H["temp_anom"] = H["temp"] - clim.reindex(pd.MultiIndex.from_arrays([H["mes"], H["h"]])).to_numpy()
Em["h0"] = Em["inicio"].dt.floor("h")
filas = []
for e in Em[Em["hora_inicio"].between(11, 20)].itertuples():
    for k in range(-3, 13):
        t = e.h0 + pd.Timedelta(hours=k)
        if t in H.index:
            filas.append(dict(epoca=e.epoca, k=k, anom=H.at[t, "temp_anom"]))
TA = pd.DataFrame(filas).groupby(["epoca", "k"])["anom"].agg(["mean", "count"])
guardar(TA, "t_aguacero.csv")
# El ánimo en la máxima, en días SIN lluvia aquí (así no se mezcla con el corte del aguacero).
Cs = C[~C["llueve"]].copy()
Cs["tmax_anom"] = Cs["tmax"] - Cs.groupby("mes")["tmax"].transform(lambda s_: s_[Cs.loc[s_.index, "animo"] == "Tranquilo"].mean())
TM = Cs.groupby(["epoca", "animo"])["tmax_anom"].agg(["mean", "count"])
TM2 = C.groupby(["epoca", "animo"])["tmax"].agg(["mean", "count"])
guardar(TM.join(TM2, rsuffix="_todos"), "t_animo_en_la_maxima.csv")
# Cuánto se corre un día: la máxima de los días tranquilos sin lluvia, contra la media de su
# mes y su quincena.
Gd = G.set_index("DATE")
q = (Gd.index.month - 1) * 2 + (Gd.index.day > 15)
anomx = Gd["TMAX"] - Gd["TMAX"].groupby([Gd.index.year, q]).transform("mean")
anomx_clim = Gd["TMAX"] - Gd["TMAX"].groupby(q).transform("mean")
tq = C.index[(C["animo"] == "Tranquilo") & ~C["llueve"]]
dsv = pd.DataFrame({"sd_contra_su_quincena_del_anio": anomx.reindex(tq).groupby(epoca(tq.month)).std(),
                    "sd_contra_la_quincena_de_siempre": anomx_clim.reindex(tq).groupby(epoca(tq.month)).std(),
                    "corr_con_ayer": pd.Series({e: anomx_clim.reindex(tq[epoca(tq.month) == e]).autocorr()
                                                for e in EPOCAS})})
guardar(dsv, "t_desvio_del_dia.csv")

# ------------------------------------------------------------- regla 5, viento
Hd = H.dropna(subset=["kmh"])
q5 = Hd.groupby(["epoca", "h"]).agg(media=("kmh", "mean"), calma=("kmh", lambda x: (x == 0).mean()),
                                     p90=("kmh", lambda x: x.quantile(.9)))
Hv = Hd.dropna(subset=["dir_num"])
Hv = Hv[Hv["kmh"] > 0]
u = np.sin(np.radians(Hv["dir_num"]))
v = np.cos(np.radians(Hv["dir_num"]))
vv = pd.DataFrame({"u": u, "v": v, "epoca": Hv["epoca"], "h": Hv["h"]}).groupby(["epoca", "h"])[["u", "v"]].mean()
q5["rumbo"] = (np.degrees(np.arctan2(vv["u"], vv["v"])) % 360).round()
q5["constancia"] = np.hypot(vv["u"], vv["v"])
guardar(q5, "v_viento.csv")
sect = pd.cut((Hv["dir_num"] + 22.5) % 360, np.arange(0, 361, 45), labels=RUMBOS, right=False)
guardar(pd.crosstab([Hv["epoca"], Hv["h"]], sect, normalize="index") * 100, "v_rumbo_por_hora.csv")
# La brisa del aguacero: el viento más fuerte de la hora antes de que empiece, contra el de
# costumbre a esa hora en días secos.
climv = H[H["dia_seco"]].groupby(["epoca", "h"])["kmh"].mean()
filas = []
rs = r.set_index("local")
for e in Em[Em["hora_inicio"].between(11, 22)].itertuples():
    w = rs.loc[e.inicio - pd.Timedelta(minutes=60): e.inicio, ["kmh", "rafaga"]]
    w2 = rs.loc[e.inicio: e.inicio + pd.Timedelta(minutes=30), ["kmh", "rafaga"]]
    base = climv.get((e.epoca, e.hora_inicio))
    if len(w) and base:
        filas.append(dict(epoca=e.epoca, antes=w["kmh"].max() / base, al_empezar=w2["kmh"].max() / base if len(w2) else np.nan,
                          rafaga_kmh=np.nanmax([w["rafaga"].max(), w2["rafaga"].max()]) * 1.852))
BR = pd.DataFrame(filas)
guardar(BR.groupby("epoca").describe(percentiles=[.5]).T, "v_brisa.csv")

# ------------------------------------------------------------- regla 2, puntos 5 y 6 (m-0007)
vh = H["vcs"].reindex(idx).fillna(0).to_numpy().astype(bool) & ~en_ep
hay = H["n"].reindex(idx).notna().to_numpy()
veps, ini, fin, hueco = [], None, None, 0
for i, v_ in enumerate(vh):
    if v_:
        ini = i if ini is None else ini
        fin, hueco = i, 0
    elif ini is not None:
        hueco += 1
        if hueco > 1 or en_ep[i]:
            veps.append((ini, fin))
            ini, hueco = None, 0
V = pd.DataFrame({"a": [a for a, _ in veps], "b": [b for _, b in veps]})
V["inicio"] = idx[V["a"]]
V["horas"] = V["b"] - V["a"] + 1
V["fecha"] = V["inicio"].dt.normalize()
V["h_ini"] = V["inicio"].dt.hour
ea, eb = Eh["a"].to_numpy(), Eh["b"].to_numpy()
p_ = np.searchsorted(ea, V["b"].to_numpy(), side="right")
V["h_a_siguiente"] = np.where(p_ < len(ea), ea[np.minimum(p_, len(ea) - 1)] - V["b"], 9999)
pb_ = np.searchsorted(eb, V["a"].to_numpy(), side="left") - 1
V["h_desde_anterior"] = np.where(pb_ >= 0, V["a"] - eb[np.maximum(pb_, 0)], 9999)
cumh = np.concatenate([[0], np.cumsum(hay)])
datos = np.array([cumh[min(b + 4, len(idx))] - cumh[b + 1] for b in V["b"]]) >= 2
sg, an = V["h_a_siguiente"] <= 3, V["h_desde_anterior"] <= 3
V["clase"] = np.select([sg & an, sg, an, ~datos], ["entre", "llega", "cola", "sin datos"], "no llega")
V = V[V["fecha"].isin(C.index)].copy()
V["animo"] = V["fecha"].map(C["animo"])
V["epoca"] = V["fecha"].map(C["epoca"])
NL = V[V["clase"] == "no llega"]
nlp = NL.groupby("fecha").size().reindex(C.index).fillna(0)
c1n = pd.DataFrame({"dias": C.groupby(["epoca", "animo"]).size(),
                    "no_llegan_por_dia_16km": nlp.groupby([C["epoca"], C["animo"]]).mean()})
c1n["no_llegan_por_dia_30km"] = c1n["no_llegan_por_dia_16km"] * 3.5
# Los mismos días, contados con rayos lejanos sin lluvia aquí (otra vara, para comparar).
lh = H["ltg_dsnt"].reindex(idx).fillna(0).to_numpy().astype(bool) & ~en_ep
c1n = c1n.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN], names=["epoca", "animo"]))
guardar(c1n, "c_no_llegan.csv")
hn = pd.crosstab(NL["h_ini"], NL["animo"]).reindex(index=range(24), columns=ORDEN).fillna(0)
guardar(hn, "c_no_llegan_hora.csv")
guardar(NL["horas"].describe(percentiles=[.5, .8, .9]), "c_no_llegan_duracion.csv")
# Se ven venir: algún VC sin lluvia aquí en las 3 h antes de que empiece. Se ven irse: en las 3 h
# después de que acaba. También con rayos lejanos, para comparar.
vcs_t = r.loc[r["vc_seco"] == 1, "local"].to_numpy()
ltg_t = r.loc[(r["ltg"] == 1) & (r["lluvia"] == 0), "local"].to_numpy()


def ultimo_antes(ts, t0, horas):
    i = np.searchsorted(ts, np.datetime64(t0), side="left")
    if i == 0:
        return np.nan
    dt = (np.datetime64(t0) - ts[i - 1]) / np.timedelta64(1, "m")
    return dt if dt <= 60 * horas else np.nan


def primero_antes(ts, t0, horas):
    lo = np.searchsorted(ts, np.datetime64(t0 - pd.Timedelta(hours=horas)), side="left")
    hi = np.searchsorted(ts, np.datetime64(t0), side="left")
    return (np.datetime64(t0) - ts[lo]) / np.timedelta64(1, "m") if hi > lo else np.nan


def despues(ts, t1, horas):
    lo = np.searchsorted(ts, np.datetime64(t1), side="right")
    hi = np.searchsorted(ts, np.datetime64(t1 + pd.Timedelta(hours=horas)), side="right")
    return (ts[hi - 1] - np.datetime64(t1)) / np.timedelta64(1, "m") if hi > lo else np.nan


Ea = Em[Em["animo"].notna()].copy()
Ea["venir_vc_min"] = [primero_antes(vcs_t, t, 3) for t in Ea["inicio"]]
Ea["venir_ltg_min"] = [primero_antes(ltg_t, t, 3) for t in Ea["inicio"]]
Ea["irse_vc_min"] = [despues(vcs_t, t, 3) for t in Ea["fin"]]
Ea["irse_ltg_min"] = [despues(ltg_t, t, 3) for t in Ea["fin"]]
Ea["en_ventana"] = entre(Ea["hora_inicio"], U["ini_tarde"])
gv = Ea.groupby(["epoca", "animo", "en_ventana"])
VEN = pd.DataFrame({"aguaceros": gv.size(), "venir_vc": gv["venir_vc_min"].apply(lambda x: x.notna().mean()),
                    "venir_ltg": gv["venir_ltg_min"].apply(lambda x: x.notna().mean()),
                    "irse_vc": gv["irse_vc_min"].apply(lambda x: x.notna().mean()),
                    "irse_ltg": gv["irse_ltg_min"].apply(lambda x: x.notna().mean())})
guardar(VEN, "c_se_ven.csv")
gv2 = Ea.groupby(["epoca", "animo"])
VEN2 = pd.DataFrame({"aguaceros": gv2.size(), "venir_vc": gv2["venir_vc_min"].apply(lambda x: x.notna().mean()),
                     "venir_ltg": gv2["venir_ltg_min"].apply(lambda x: x.notna().mean()),
                     "irse_vc": gv2["irse_vc_min"].apply(lambda x: x.notna().mean()),
                     "irse_ltg": gv2["irse_ltg_min"].apply(lambda x: x.notna().mean())})
guardar(VEN2, "c_se_ven_por_animo.csv")
qq = [.25, .5, .6, .75, .9]
guardar(pd.DataFrame({"venir_vc_h": (Ea["venir_vc_min"] / 60).quantile(qq), "irse_vc_h": (Ea["irse_vc_min"] / 60).quantile(qq),
                      "venir_ltg_h": (Ea["venir_ltg_min"] / 60).quantile(qq), "irse_ltg_h": (Ea["irse_ltg_min"] / 60).quantile(qq)}),
        "c_cuanto_antes_y_despues.csv")
# Hacia dónde: rumbos de los rayos lejanos, por franja. Y hacia dónde se mueven (MOV).
fr = []
for row in r[(r["ltg_rumbos"] != "")].itertuples():
    rs_ = [x for x in row.ltg_rumbos.split() if x in RUMBOS]
    for x in rs_:
        fr.append((row.local.hour, epoca([row.local.month])[0], x, 1 / len(rs_)))
F = pd.DataFrame(fr, columns=["h", "epoca", "rumbo", "peso"])
F["franja"] = np.where(F["h"].between(12, 21), "tarde (12-22)", "noche (22-12)")
RB = F.pivot_table(index=["epoca", "franja"], columns="rumbo", values="peso", aggfunc="sum").reindex(columns=RUMBOS)
RB = RB.div(RB.sum(axis=1), axis=0)
guardar(RB, "c_rumbos_rayos.csv")
mv = r.loc[r["mov"] != "", "mov"].str.split().explode().value_counts().reindex(RUMBOS).fillna(0)
guardar(mv, "c_hacia_donde_se_mueven.csv")

# ------------------------------------------------------------- 6. los rayos, contados
H["ltg_vista"] = ((H["ltg"].fillna(0) == 1) | (H["vc"].fillna(0) == 1) | (H["ts"].fillna(0) == 1)).astype(int)
H["ts_cerca"] = ((H["vc"].fillna(0) == 1) | (H["ts"].fillna(0) == 1)).astype(int)
tarde_r = entre(H["h"], (12, 21))
noche_r = ~tarde_r
gr = H.groupby("fecha")
RY = pd.DataFrame({
    "rayos_tarde": (H["ltg_vista"] * tarde_r).groupby(H["fecha"]).max(),
    "solo_lejos_tarde": ((H["ltg_vista"] * tarde_r).groupby(H["fecha"]).max() == 1) &
                        ((H["ts_cerca"] * tarde_r).groupby(H["fecha"]).max() == 0),
    "lluvia_tarde": (H["lluvia"] * tarde_r).groupby(H["fecha"]).max(),
    "lluvia_dia": gr["lluvia"].max(),
    "rayos_noche": (H["ltg_vista"] * noche_r).groupby(H["fecha"]).max(),
    "horas_con_rayos_tarde": (H["ltg_vista"] * tarde_r).groupby(H["fecha"]).sum(),
})
RY = RY[RY.index.isin(C.index)]
RY["mes"] = RY.index.month
RY["animo"] = C["animo"].reindex(RY.index)
rayos = RY.groupby("mes").agg(
    tardes_con_rayos=("rayos_tarde", "mean"),
    con_lluvia_aqui_esa_tarde=("lluvia_tarde", lambda s_: ((s_ == 1) & (RY.loc[s_.index, "rayos_tarde"] == 1)).mean()),
    sin_lluvia_aqui_en_todo_el_dia=("lluvia_dia", lambda s_: ((s_ == 0) & (RY.loc[s_.index, "rayos_tarde"] == 1)).mean()),
    solo_rayos_lejanos=("solo_lejos_tarde", "mean"),
    noches_con_rayos=("rayos_noche", "mean"),
    dias=("rayos_tarde", "size"))
for c in ["tardes_con_rayos", "con_lluvia_aqui_esa_tarde", "sin_lluvia_aqui_en_todo_el_dia", "solo_rayos_lejanos", "noches_con_rayos"]:
    rayos[c + "_por_mes"] = rayos[c] * pd.Series([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
                                                 index=range(1, 13)).reindex(rayos.index)
rayos.index = [MESES[m - 1] for m in rayos.index]
guardar(rayos, "r_rayos_por_mes.csv")
ra = pd.crosstab(RY["animo"], RY["rayos_tarde"], normalize="index")
guardar(ra, "r_rayos_por_animo.csv")
guardar(RY[RY["rayos_tarde"] == 1]["horas_con_rayos_tarde"].describe(), "r_horas_con_rayos.csv")

# ------------------------------------------------------------- 4. lo que no cabe
DM = C[C["mes"].isin(DEMO)].copy()
dias_m = DM.groupby("mes").size()
fd = pd.DataFrame(index=sorted(DM["mes"].unique()))
Hm = H[H["fecha"].isin(DM.index)]
raf = Hm.groupby("fecha")[["raf", "pk", "kt_max"]].max().max(axis=1) * 1.852
ll_d = Hm.groupby("fecha")["lluvia"].max()
fd["dias"] = dias_m
fd["rafaga_65kmh"] = (raf >= 65).groupby(raf.index.month).sum()
fd["rafaga_65kmh_sin_lluvia_aqui"] = ((raf >= 65) & (ll_d == 0)).groupby(raf.index.month).sum()
fd["rafaga_80kmh"] = (raf >= 80).groupby(raf.index.month).sum()
pol = Hm.groupby("fecha")["polvo"].max()
fd["polvo"] = (pol == 1).groupby(pol.index.month).sum()
vir = Hm.groupby("fecha")["virga"].max()
fd["virga"] = (vir == 1).groupby(vir.index.month).sum()
gra = Hm.groupby("fecha")["granizo"].max()
fd["granizo"] = (gra == 1).groupby(gra.index.month).sum()
tss = ((Hm["ts"].fillna(0) == 1)).groupby(Hm["fecha"]).max() & (ll_d == 0)
fd["trueno_encima_sin_lluvia"] = tss.groupby(tss.index.month).sum()
Edm = Em[Em["mes"].isin(DEMO) & (Em["inicio"].dt.year >= ANIO_RAYOS)]
mad = Edm[Edm["hora_inicio"].between(0, 6)]
fd["dias_con_lluvia_de_madrugada_0a7"] = mad.groupby("mes")["fecha"].nunique()
fd["agua_de_madrugada_pct"] = 100 * mad.groupby("mes")["mm"].sum() / Edm.groupby("mes")["mm"].sum()
hmax = Hm.groupby("fecha")["mm"].max()
fd["horas_de_25mm_o_mas"] = (Hm["mm"] >= 25).groupby(Hm.index.month).sum()
fd = fd.fillna(0)
for c in fd.columns:
    if c not in ("dias", "agua_de_madrugada_pct"):
        fd[c + "_por_anio"] = fd[c] / C["anio"].nunique()
fd.index = [MESES[m - 1] for m in fd.index]
guardar(fd, "f_fuera_de_forma.csv")
# El monzón por semanas: ¿un cargado se parece más a los de hace 2 a 7 días que lo que da una
# cadena de un día?
mz = C[C["epoca"] == "monzon"]["animo"].eq("Cargado").astype(float).asfreq("D")
p11 = PEG[(PEG["epoca"] == "monzon")].set_index(["ayer", "hoy"])["sigue"]
filas = []
for k in range(1, 15):
    a_, b_ = mz, mz.shift(k)
    ok = a_.notna() & b_.notna()
    pc = a_[ok & (b_ == 1)].mean()
    filas.append(dict(dias=k, cargado_si_hace_k_fue_cargado=pc, cargado_en_general=a_[ok].mean()))
guardar(pd.DataFrame(filas), "f_monzon_por_semanas.csv", index=False)
# Años distintos: lluvia de jul-sep y días cargados de cada año.
an = pd.DataFrame({"mm_jul_sep": Ma[["jul", "ago", "sep"]].sum(axis=1), "mm_abr_jun": Ma[["abr", "may", "jun"]].sum(axis=1),
                   "cargados_jul_sep": C[C["epoca"] == "monzon"].groupby("anio")["animo"].apply(lambda s_: (s_ == "Cargado").sum())})
guardar(an, "f_por_anio.csv")

# ------------------------------------------------------------- resumen
print("Días en el archivo:", len(D), " completos:", len(C))
print("\n== Reparto por mes\n", q1m.round(1))
print("\n== Sensibilidad del cargado\n", sens.round(1))
print("\n== Pegado\n", PEG.pivot_table(index=["epoca", "ayer"], columns="hoy", values="pegado").round(2))
print(PEG.pivot_table(index=["epoca", "ayer"], columns="hoy", values="sigue").round(2))
print("\n== Rachas\n", rach.round(2))
print("\n== Lluvia por ánimo\n", LA.round(3))
print("\n== Por qué es temporal\n", C[C["animo"] == "De temporal"].groupby("epoca")[["por_gris", "por_largo"]].mean().round(2))
print("\n== Hora de inicio\n", hdi.T)
print("\n== Episodios por mes\n", dur.round(2))
print(dure.round(3))
print("\n== Hora más lluviosa por clase\n", pk.round(1))
print("\n== GHCN\n", Mm.round(1))
print("\n== Lluvia por hora\n", q1.round(1).T)
print("\n== Nubes (total)\n", c1["nubes_total"].unstack("h").round(2))
print("\n== Nubes (bajas)\n", c1["nubes_bajas"].unstack("h").round(2))
print(pd.read_csv(os.path.join(SAL, "n_desvio.csv")).round(3).to_string())
print(p3.round(3))
print(p4.round(3))
print("\n== Temperatura por hora\n", q6.round(1).T)
print(TA.round(2).unstack(0))
print(TM.join(TM2, rsuffix="_todos").round(2))
print(dsv.round(2))
print("\n== Viento\n", q5.round(2).unstack(0).to_string())
print(BR.groupby("epoca").median().round(2), BR.groupby("epoca").size())
print("\n== Cercanías\n", c1n.round(3))
print(hn.T)
print(NL["horas"].describe(percentiles=[.5, .8, .9]))
print(VEN.round(2))
print(VEN2.round(2))
print(pd.read_csv(os.path.join(SAL, "c_cuanto_antes_y_despues.csv")).round(2))
print(RB.round(2))
print(mv)
print("\n== Rayos\n", rayos.round(2).T)
print(ra.round(2))
print("\n== Fuera de forma\n", fd.round(2).T)
print(pd.read_csv(os.path.join(SAL, "f_monzon_por_semanas.csv")).round(3))
print(an.describe().round(1))
print(an.corr().round(2))
