"""El clima de Darwin (YPDN) contado con la forma de las reglas del clima. Encargo m-0032.

Repite, con los METAR de Darwin 2005-2025, los conteos de analizar.py de Tucson
(vault/recursos/sonora/clima/serie/analizar.py, m-0014), que a su vez repiten los de Santo Domingo.
Solo se cuenta lo que armar_darwin.py usa. Los nombres de las tablas son los de Tucson.

Uso: python -I analizar_darwin.py <metar_ypdn.csv.gz> <carpeta_salida>
Lee además la lluvia y las temperaturas diarias del mismo aeropuerto (GHCN-Daily ASN00014015) de
vault/construccion/investigacion/m-0026/datos/darwin-diario-ghcnd-1991-2025.csv.

Lo que cambia respecto de Tucson, y por qué:
- Hora local UTC+9:30 todo el año (el Territorio del Norte no cambia de hora).
- Épocas: lluvias (dic-mar), retirada (abr), seca (may-sep) y subida (oct-nov). Ver
  armar_darwin.py.
- La ventana de la tarde: de 12:00 a 19:00 (Tucson 13-21, Santo Domingo 11-19). En la subida
  la lluvia es de tarde, con el pico a las 15:00 (m-0026, resultado-horas-darwin.md).
- Los METAR de Australia no traen la lluvia de la hora ni los rayos: el agua de cada aguacero no
  se mide aquí (se ajusta con la lluvia diaria, como en Santo Domingo) y la tormenta se lee de TS
  (encima) y VCTS (en las cercanías), no de LTG.
- No hay rumbos de tormentas en los partes (no hay LTG con rumbo).
"""
import datetime as dt
import os
import sys

import numpy as np
import pandas as pd

ENTRADA, SAL = sys.argv[1:3]
AQUI = os.path.dirname(os.path.abspath(__file__))
GHCN = os.path.join(AQUI, "..", "..", "m-0026", "datos", "darwin-diario-ghcnd-1991-2025.csv")
os.makedirs(SAL, exist_ok=True)
TZ = pd.Timedelta(hours=9, minutes=30)
EPOCAS = ["lluvias", "retirada", "seca", "subida"]
ORDEN = ["Tranquilo", "Cargado", "De temporal"]
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
U = dict(
    man=(6, 11), luz=(7, 18),
    tarde=(12, 19),       # VC de tarde
    tarde_ts=(11, 20),    # truenos de tarde
    ini_tarde=(12, 19),   # un episodio "de tarde" empieza en estas horas
    gris_man=4 / 6, gris_luz=0.5, largo=6, aguacero_h=2,
)
MIN_HORAS, MIN_TARDE = 20, 7


def epoca(mes):
    mes = np.asarray(mes)
    return np.select([np.isin(mes, [12, 1, 2, 3]), mes == 4, np.isin(mes, [5, 6, 7, 8, 9])],
                     ["lluvias", "retirada", "seca"], "subida")


def guardar(df, nombre, **kw):
    df.to_csv(os.path.join(SAL, nombre), float_format="%.4f", **kw)


def entre(h, ab):
    return (h >= ab[0]) & (h <= ab[1])


pd.set_option("display.width", 250, "display.max_columns", 40, "display.max_rows", 300)

# ------------------------------------------------------------------ cargar
r = pd.read_csv(ENTRADA, low_memory=False)
r["utc"] = pd.to_datetime(r["utc"])
r["local"] = r["utc"] + TZ
r = r[r["local"].dt.year.between(2005, 2025)].sort_values("local").reset_index(drop=True)
for c in ["kt", "rafaga", "temp", "rocio", "nubes_bajas", "nubes_total", "vis_km"]:
    r[c] = pd.to_numeric(r[c], errors="coerce")
r["dir_num"] = pd.to_numeric(r["dir"], errors="coerce")
r["kmh"] = r["kt"] * 1.852
r["hora"] = r["local"].dt.floor("h")
r["iord"] = r["intensidad"].map({"ligera": 1, "moderada": 2, "fuerte": 3}).fillna(0)
r["vc"] = ((r["vc_ts"] == 1) | (r["vc_lluvia"] == 1)).astype(int)
r["vc_seco"] = ((r["vc"] == 1) & (r["lluvia"] == 0)).astype(int)

rut = r[r["speci"] == 0].copy()
rut["hr"] = rut["local"].dt.round("h")
rut["d"] = (rut["local"] - rut["hr"]).abs()
rut = rut.sort_values("d").drop_duplicates("hr").set_index("hr").sort_index()
ev = r.groupby("hora").agg(lluvia=("lluvia", "max"), iord=("iord", "max"), ts=("tormenta", "max"),
                           vc=("vc", "max"), vcs=("vc_seco", "max"), vcts=("vc_ts", "max"),
                           kt_max=("kt", "max"), raf=("rafaga", "max"), n=("lluvia", "size"))
H = rut[["nubes_bajas", "nubes_total", "temp", "rocio", "kmh", "dir_num", "dir"]].join(ev, how="outer")
H["fecha"] = H.index.normalize()
H["h"] = H.index.hour
H["mes"] = H.index.month
H["anio"] = H.index.year
H["epoca"] = epoca(H["mes"])
H["bkn"] = np.where(H["nubes_bajas"].isna(), np.nan, (H["nubes_bajas"] >= 0.75).astype(float))
H["lluvia"] = H["lluvia"].fillna(0)

# ------------------------------------------------------------- episodios por hora
idx = pd.date_range(H.index.min(), H.index.max(), freq="h")
ll = H["lluvia"].reindex(idx).fillna(0).to_numpy()
io = H["iord"].reindex(idx).fillna(0).to_numpy()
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
g = H.groupby("fecha")
tt = entre(H["h"], U["tarde"])
man = entre(H["h"], U["man"])
luz = entre(H["h"], U["luz"])
tts = entre(H["h"], U["tarde_ts"])
D = pd.DataFrame({
    "horas": g.size(),
    "horas_tarde": tt.groupby(H["fecha"]).sum(),
    "lluvia_h": g["lluvia"].sum(),
    "vc_tarde_h": (H["vcx"] * tt).groupby(H["fecha"]).sum(),
    "ts_tarde_h": (H["tsx"] * tts).groupby(H["fecha"]).sum(),
    "gris_man": H["bkn"].where(man).groupby(H["fecha"]).mean(),
    "gris_luz": H["bkn"].where(luz).groupby(H["fecha"]).mean(),
    "tmax": H["temp"].groupby(H["fecha"]).max(),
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
C["animo"] = clasificar(C, U)
C["por_gris"] = (C["gris_man"] >= U["gris_man"] - 1e-9) & (C["gris_luz"] >= U["gris_luz"] - 1e-9)
C["por_largo"] = C["ep_mas_largo_h"] >= U["largo"]
C["llueve"] = C["lluvia_h"] > 0

# ------------------------------------------------------------- regla 1
q1m = pd.crosstab(C["mes"], C["animo"]).reindex(columns=ORDEN).fillna(0)
q1m["dias"] = q1m.sum(axis=1)
for a in ORDEN:
    q1m[f"pct_{a}"] = 100 * q1m[a] / q1m["dias"]
q1m.index = MESES
guardar(q1m, "a_reparto_por_mes.csv")

prev = C["animo"].shift(1)
seguido = C.index.to_series().diff() == pd.Timedelta(days=1)
T = C[seguido].assign(ayer=prev[seguido])
peg = []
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

# ------------------------------------------------------------- episodios al minuto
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
guardar(Em.drop(columns=["ints"]), "e_episodios.csv", index=False)
LA["episodios_min"] = Em[Em["animo"].notna()].groupby(["epoca", "animo"]).size()
LA = LA.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN], names=["epoca", "animo"]))
guardar(LA, "a_lluvia_por_animo.csv")
hdi = pd.crosstab(Em["hora_inicio"], Em["epoca"]).reindex(index=range(24), columns=EPOCAS).fillna(0)
guardar(hdi, "e_hora_de_inicio.csv")
anios = 21
dur = Em.groupby("mes").agg(aguaceros=("dur_min", "size"), hasta_1h=("dur_min", lambda x: (x <= 60).mean()),
                            mas_3h=("dur_min", lambda x: (x > 180).mean()), mas_6h=("dur_min", lambda x: (x > 360).mean()),
                            llegan_fuerte=("int_max", lambda x: (x == 3).mean()))
dur["aguaceros"] /= anios
dur.index = [MESES[m - 1] for m in dur.index]
guardar(dur, "e_por_mes.csv")

# ------------------------------------------------------------- lluvia y temperatura diarias (GHCN)
G = pd.read_csv(GHCN, parse_dates=["fecha"]).rename(columns={"fecha": "DATE", "lluvia_mm": "PRCP", "max_c": "TMAX", "min_c": "TMIN"})
G20 = G[G["DATE"].dt.year.between(2005, 2025)]
gm = G20.groupby([G20["DATE"].dt.year, G20["DATE"].dt.month])
M = pd.DataFrame({"mm": gm["PRCP"].sum(), "dias_02": gm["PRCP"].apply(lambda x: (x >= 0.2).sum()),
                  "dias_1": gm["PRCP"].apply(lambda x: (x >= 1).sum()),
                  "tmax": gm["TMAX"].mean(), "tmin": gm["TMIN"].mean()})
Mm = M.groupby(level=1).mean()
Mm.index = MESES
guardar(Mm, "l_lluvia_y_temperatura_por_mes_ghcn.csv")
q1 = H.groupby(["epoca", "h"])["lluvia"].mean().unstack(0).reindex(columns=EPOCAS) * 100
guardar(q1, "l_lluvia_por_hora.csv")
# Cuánto más caliente es un día seco (sin lluvia ese día ni el anterior) que el día promedio de
# su mes (dia_seco.py de Tucson, m-0016), con GHCN 2005-2025.
Gd = G20.set_index("DATE").sort_index()
llovio = Gd["PRCP"] > 0
seco = ~llovio & ~llovio.shift(1, fill_value=True)
ds = pd.DataFrame({"dias": Gd.groupby(Gd.index.month).size(), "dias_secos": seco.groupby(Gd.index.month).sum(),
                   "maxima_todos": Gd["TMAX"].groupby(Gd.index.month).mean(),
                   "maxima_secos": Gd["TMAX"][seco].groupby(Gd.index.month[seco]).mean(),
                   "minima_todos": Gd["TMIN"].groupby(Gd.index.month).mean(),
                   "minima_secos": Gd["TMIN"][seco].groupby(Gd.index.month[seco]).mean()})
ds["maxima_seco_menos_todos"] = ds["maxima_secos"] - ds["maxima_todos"]
ds["minima_seco_menos_todos"] = ds["minima_secos"] - ds["minima_todos"]
ds.index.name = "mes"
guardar(ds, "t_dia_seco.csv")

# ------------------------------------------------------------- regla 3, nubes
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
                   "dev_total": gd["nubes_total_dev"].mean()})
DD = DD[(DD["horas"] >= 12) & (luzc.reindex(DD.index).fillna(0) >= 6)]
filas = []
for (e, a), s_ in DD.groupby(["epoca", "animo"]):
    fila = dict(epoca=e, animo=a, dias=len(s_))
    q = s_["dev_total"].quantile([.05, .25, .5, .75, .95])
    fila.update({"dev_total_p05": q[.05], "dev_total_p25": q[.25], "dev_total_p50": q[.5], "dev_total_p75": q[.75],
                 "dev_total_p95": q[.95], "dev_total_sd": s_["dev_total"].std()})
    fila["hora_sd_total"] = Y.loc[(Y["epoca"] == e) & (Y["animo"] == a), "nubes_total_dev"].std()
    filas.append(fila)
guardar(pd.DataFrame(filas), "n_desvio.csv", index=False)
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
Cs = C[~C["llueve"]].copy()
Cs["tmax_anom"] = Cs["tmax"] - Cs.groupby("mes")["tmax"].transform(lambda s_: s_[Cs.loc[s_.index, "animo"] == "Tranquilo"].mean())
TM = Cs.groupby(["epoca", "animo"])["tmax_anom"].agg(["mean", "count"])
TM2 = C.groupby(["epoca", "animo"])["tmax"].agg(["mean", "count"])
guardar(TM.join(TM2.add_suffix("_todos")), "t_animo_en_la_maxima.csv")
# Cuánto se corre un día: la máxima de los días tranquilos sin lluvia contra la media de su
# quincena (de siempre), y cuánto se parece a la de ayer (GHCN).
q = (Gd.index.month - 1) * 2 + (Gd.index.day > 15)
anomx_clim = Gd["TMAX"] - Gd["TMAX"].groupby(q).transform("mean")
anomn_clim = Gd["TMIN"] - Gd["TMIN"].groupby(q).transform("mean")
tq = C.index[(C["animo"] == "Tranquilo") & ~C["llueve"]]
ep_tq = epoca(tq.month)
dsv = pd.DataFrame({"sd_maxima": anomx_clim.reindex(tq).groupby(ep_tq).std(),
                    "sd_minima": anomn_clim.reindex(tq).groupby(ep_tq).std(),
                    "corr_con_ayer_todos": pd.Series({e: anomx_clim[epoca(Gd.index.month) == e].autocorr() for e in EPOCAS})})
guardar(dsv, "t_desvio_del_dia.csv")

# El corte del aguacero según la hora en que empieza (caida_por_hora.py de m-0018): aguaceros
# aislados (sin lluvia en las 12 h antes), base de día seco D-0028 (sin lluvia ese día ni el
# anterior), por hora de inicio, k horas después.
seco_d = (dia_lluvia == 0) & (dia_lluvia.shift(1) == 0)
H["d0028"] = H["fecha"].map(seco_d).fillna(False).astype(bool)
clim2 = H[H["d0028"]].groupby(["mes", "h"])["temp"].mean()
H["anom2"] = H["temp"] - clim2.reindex(pd.MultiIndex.from_arrays([H["mes"], H["h"]])).to_numpy()
lluv_h = H["lluvia"].reindex(idx).fillna(0)
filas = []
for e in Em.itertuples():
    if any(lluv_h.get(e.h0 - pd.Timedelta(hours=j), 0) for j in range(1, 13)):
        continue
    for k in [1, 2, 3, 4, 6]:
        t = e.h0 + pd.Timedelta(hours=k)
        if t in H.index and not np.isnan(H.at[t, "anom2"]):
            filas.append(dict(epoca=e.epoca, inicio="h%02d" % e.hora_inicio, k=k, anom=H.at[t, "anom2"]))
CA = pd.DataFrame(filas).groupby(["epoca", "inicio", "k"])["anom"].agg(["mean", "count"]).reset_index()
CA = CA.rename(columns={"mean": "anomalia", "count": "casos"})
CA.insert(0, "lugar", "darwin")
CA.insert(1, "base", "d0028")
CA.insert(3, "aguaceros", "aislados")
guardar(CA, "caida_darwin.csv", index=False)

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
climv = H[H["dia_seco"]].groupby(["epoca", "h"])["kmh"].mean()
filas = []
rs = r.set_index("local")
for e in Em[Em["hora_inicio"].between(11, 22)].itertuples():
    w = rs.loc[e.inicio - pd.Timedelta(minutes=60): e.inicio, ["kmh"]]
    base = climv.get((e.epoca, e.hora_inicio))
    if len(w) and base:
        filas.append(dict(epoca=e.epoca, antes=w["kmh"].max() / base))
BR = pd.DataFrame(filas)
guardar(BR.groupby("epoca")["antes"].describe(percentiles=[.5]), "v_brisa.csv")

# ------------------------------------------------------------- regla 2, puntos 5 y 6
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
c1n = c1n.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN], names=["epoca", "animo"]))
guardar(c1n, "c_no_llegan.csv")
hn = pd.crosstab(NL["h_ini"], NL["animo"]).reindex(index=range(24), columns=ORDEN).fillna(0)
guardar(hn, "c_no_llegan_hora.csv")
guardar(NL["horas"].describe(percentiles=[.5, .8, .9]), "c_no_llegan_duracion.csv")
vcs_t = r.loc[r["vc_seco"] == 1, "local"].to_numpy()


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
Ea["irse_vc_min"] = [despues(vcs_t, t, 3) for t in Ea["fin"]]
Ea["en_ventana"] = entre(Ea["hora_inicio"], U["ini_tarde"])
gv = Ea.groupby(["epoca", "animo", "en_ventana"])
VEN = pd.DataFrame({"aguaceros": gv.size(), "venir_vc": gv["venir_vc_min"].apply(lambda x: x.notna().mean()),
                    "irse_vc": gv["irse_vc_min"].apply(lambda x: x.notna().mean())})
guardar(VEN, "c_se_ven.csv")
gv2 = Ea.groupby(["epoca", "animo"])
VEN2 = pd.DataFrame({"aguaceros": gv2.size(), "venir_vc": gv2["venir_vc_min"].apply(lambda x: x.notna().mean()),
                     "irse_vc": gv2["irse_vc_min"].apply(lambda x: x.notna().mean())})
guardar(VEN2, "c_se_ven_por_animo.csv")
qq = [.25, .5, .6, .75, .9]
guardar(pd.DataFrame({"venir_vc_h": (Ea["venir_vc_min"] / 60).quantile(qq), "irse_vc_h": (Ea["irse_vc_min"] / 60).quantile(qq)}),
        "c_cuanto_antes_y_despues.csv")

# ------------------------------------------------------------- los rayos (TS y VCTS), por mes
# Una tarde es de 12:00 a 22:00, como en Tucson. "Con lluvia aquí": tarde con TS o VCTS en algún
# parte y lluvia aquí esa tarde.
H["ts_vista"] = ((H["ts"].fillna(0) == 1) | (H["vcts"].fillna(0) == 1)).astype(int)
tarde_r = entre(H["h"], (12, 21))
RY = pd.DataFrame({
    "rayos_tarde": (H["ts_vista"] * tarde_r).groupby(H["fecha"]).max(),
    "lluvia_tarde": (H["lluvia"] * tarde_r).groupby(H["fecha"]).max(),
    "rayos_dia": H.groupby("fecha")["ts_vista"].max(),
})
RY = RY[RY.index.isin(C.index)]
RY["mes"] = RY.index.month
dias_mes = pd.Series([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], index=range(1, 13))
rayos = pd.DataFrame({
    "tardes_con_rayos": RY.groupby("mes")["rayos_tarde"].mean(),
    "con_lluvia_aqui_esa_tarde": ((RY["rayos_tarde"] == 1) & (RY["lluvia_tarde"] == 1)).groupby(RY["mes"]).mean(),
    "dias_con_rayos": RY.groupby("mes")["rayos_dia"].mean(),
})
for c in list(rayos.columns):
    rayos[c + "_por_mes"] = rayos[c] * dias_mes
rayos.index = [MESES[m - 1] for m in rayos.index]
guardar(rayos, "r_rayos_por_mes.csv")

# ------------------------------------------------------------- resumen
print("Días en el archivo:", len(D), " completos:", len(C))
print("\n== Reparto por mes\n", q1m.round(1))
print("\n== Pegado\n", PEG.pivot_table(index=["epoca", "ayer"], columns="hoy", values="pegado").round(2))
print("\n== Rachas\n", rach.round(2))
print("\n== Lluvia por ánimo\n", LA.round(3))
print("\n== Por qué es temporal\n", C[C["animo"] == "De temporal"].groupby("epoca")[["por_gris", "por_largo"]].mean().round(2))
print("\n== Hora de inicio\n", hdi.T)
print("\n== Episodios por mes\n", dur.round(2))
print("\n== GHCN 2005-2025\n", Mm.round(1))
print("\n== Día seco\n", ds.round(2))
print("\n== Nubes (total)\n", c1["nubes_total"].unstack("h").round(2))
print(p3.round(3))
print("\n== Temperatura por hora\n", q6.round(1).T)
print(TA.round(2).unstack(0))
print(TM.join(TM2.add_suffix("_todos")).round(2))
print(dsv.round(2))
print("\n== Viento\n", q5.round(2).unstack(0).to_string())
print(BR.groupby("epoca")["antes"].median().round(2))
print("\n== Cercanías\n", c1n.round(3))
print(VEN2.round(2))
print(pd.read_csv(os.path.join(SAL, "c_cuanto_antes_y_despues.csv")).round(2))
print("\n== Rayos\n", rayos.round(2))
