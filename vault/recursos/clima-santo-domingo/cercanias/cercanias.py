"""La lluvia en las cercanías de Las Américas (MDSD), encargo m-0007.

Cuenta, en los METAR 2005-2025, los chubascos y tormentas "en las cercanías"
(VCSH, VCTS, VCRA: de 8 a 16 km de la estación) sin lluvia en la estación, y cómo
se relacionan con los aguaceros que sí caen en la estación.

La carga, la hora local (UTC-4), la hora de cada reporte y los episodios de lluvia
son los de ../animos/animos.py, copiados tal cual para que los estudios cuadren.
Los ánimos se leen de ../animos/dias_animo.csv (solo días completos).

Uso, desde la raíz del repositorio (Python con pandas y numpy):
    python -I vault/recursos/clima-santo-domingo/cercanias/cercanias.py [carpeta_iem]

El rumbo de la lluvia cercana no queda en metar_mdsd.csv.gz (el parser lo descarta).
Si se da la carpeta con los METAR crudos de IEM (MDSD_<año>.csv, los que baja
../estaciones/bajar_datos.sh), se sacan de ahí y se guardan en vc_con_rumbo.csv;
sin carpeta, se lee ese CSV ya guardado.
"""
import glob
import os
import re
import sys

import numpy as np
import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(AQUI, "..", "estaciones", "metar_mdsd.csv.gz")
DIAS = os.path.join(AQUI, "..", "animos", "dias_animo.csv")
RUMBOS_CSV = os.path.join(AQUI, "vc_con_rumbo.csv")
IEM = sys.argv[1] if len(sys.argv) > 1 else None

MARGEN = 3        # horas: un episodio cercano a menos de esto de un aguacero de aquí le pertenece
MARGENES = [1, 2, 3, 4, 6]
VENTANA_AVISO = 3  # horas antes del aguacero en que se busca el aviso (como m-0002)
CORTE_COLA = 60   # minutos sin VC que cortan la cola de un aguacero
ORDEN = ["Tranquilo", "Cargado", "De temporal"]
EPOCAS = ["seca", "lluvias"]
SECT = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"]
RUMBO_ES = {"N": "N", "NE": "NE", "E": "E", "SE": "SE", "S": "S", "SW": "SO", "W": "O", "NW": "NO"}


def guardar(df, nombre, **kw):
    df.to_csv(os.path.join(AQUI, nombre), float_format="%.3f", **kw)


def franja(h):
    return pd.cut(h, [-1, 9, 13, 17, 23], labels=["noche y madrugada (0-9)", "mañana (10-13)",
                                                  "tarde (14-17)", "atardecer y noche (18-23)"])


# ------------------------------------------------------------------ cargar (como animos.py)
r = pd.read_csv(ENTRADA, low_memory=False)
r["local"] = pd.to_datetime(r["utc"]) - pd.Timedelta(hours=4)
r["hora"] = r["local"].dt.floor("h")
r["iord"] = r["intensidad"].map({"ligera": 1, "moderada": 2, "fuerte": 3}).fillna(0)
r["vc"] = ((r["vc_lluvia"] == 1) | (r["vc_ts"] == 1)).astype(int)
r["vc_seco"] = ((r["vc"] == 1) & (r["lluvia"] == 0)).astype(int)   # lluvia cerca, nada aquí
r["cbtcu"] = ((r["cb"] == 1) | (r["tcu"] == 1)).astype(int)
r = r.sort_values("local").reset_index(drop=True)

D = pd.read_csv(DIAS, parse_dates=["fecha"]).set_index("fecha")
D["cargado_por_otra"] = (D["animo"] == "Cargado") & (D["por_truenos"] | D["por_aguacero_tarde"])
D["grupo"] = D["animo"]
D.loc[(D["animo"] == "Cargado") & D["cargado_por_otra"], "grupo2"] = "Cargado por truenos o aguacero"
D.loc[(D["animo"] == "Cargado") & ~D["cargado_por_otra"], "grupo2"] = "Cargado solo por VC"

ev = r.groupby("hora").agg(lluvia=("lluvia", "max"), iord=("iord", "max"), vcs=("vc_seco", "max"),
                           n=("lluvia", "size"))
idx = pd.date_range(ev.index.min(), ev.index.max(), freq="h")
ll = ev["lluvia"].reindex(idx).fillna(0).to_numpy()
hay = ev["n"].reindex(idx).notna().to_numpy()        # hora con algún reporte

# ------------------------------------------------------------- episodios de lluvia (como animos.py)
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
E = pd.DataFrame({"a": [a for a, _ in eps], "b": [b for _, b in eps]})
E["inicio"] = idx[E["a"]]
E["fin"] = idx[E["b"]]
E["horas"] = E["b"] - E["a"] + 1
E["fecha"] = E["inicio"].dt.normalize()
en_ep = np.zeros(len(idx), bool)
for a, b in eps:
    en_ep[a:b + 1] = True

# ------------------------------------------------------------- episodios de lluvia cercana
# Horas con VC sin lluvia en ese reporte, fuera de cualquier episodio de lluvia de aquí.
# Se juntan igual que la lluvia: un hueco de una hora no corta (si no es hora de lluvia aquí).
vh = ev["vcs"].reindex(idx).fillna(0).to_numpy().astype(bool) & ~en_ep
veps, ini, fin, hueco = [], None, None, 0
for i, v in enumerate(vh):
    if v:
        ini = i if ini is None else ini
        fin, hueco = i, 0
    elif ini is not None:
        hueco += 1
        if hueco > 1 or en_ep[i]:
            veps.append((ini, fin))
            ini, hueco = None, 0
if ini is not None:
    veps.append((ini, fin))
V = pd.DataFrame({"a": [a for a, _ in veps], "b": [b for _, b in veps]})
V["inicio"] = idx[V["a"]]
V["fin"] = idx[V["b"]]
V["horas"] = V["b"] - V["a"] + 1
V["fecha"] = V["inicio"].dt.normalize()
V["h_ini"] = V["inicio"].dt.hour
# Distancia (en horas) al aguacero de aquí más cercano, antes y después.
ea, eb = E["a"].to_numpy(), E["b"].to_numpy()
pos = np.searchsorted(ea, V["b"].to_numpy(), side="right")       # siguiente episodio
V["h_a_siguiente"] = np.where(pos < len(ea), ea[np.minimum(pos, len(ea) - 1)] - V["b"], 9999)
posb = np.searchsorted(eb, V["a"].to_numpy(), side="left") - 1    # anterior episodio
V["h_desde_anterior"] = np.where(posb >= 0, V["a"] - eb[np.maximum(posb, 0)], 9999)
# Para decir "no llega" hacen falta reportes en las horas siguientes.
cum = np.concatenate([[0], np.cumsum(hay)])


def horas_con_dato(b, m):
    lo, hi = b + 1, min(b + 1 + m, len(idx))
    return cum[hi] - cum[lo]


def clasificar(m):
    sig = V["h_a_siguiente"] <= m
    ant = V["h_desde_anterior"] <= m
    datos = np.array([horas_con_dato(b, m) for b in V["b"]]) >= m - (1 if m > 1 else 0)
    return pd.Series(np.select([sig & ant, sig, ant, ~datos],
                               ["entre dos aguaceros", "se vio venir (llega)", "cola de un aguacero",
                                "sin datos después"], "no llega"), index=V.index)


V["clase"] = clasificar(MARGEN)
V = V[V["fecha"].isin(D.index)].copy()
for c in ["epoca", "animo", "grupo2", "dudoso"]:
    V[c] = V["fecha"].map(D[c])

# Duración en minutos, con los reportes: del primer VC al primer reporte sin VC después del último.
rs = r.set_index("local")
t_all = r["local"].to_numpy()
vcs_all = r["vc_seco"].to_numpy()


def minutos(row):
    lo, hi = row.inicio, row.fin + pd.Timedelta(hours=1)
    i0, i1 = np.searchsorted(t_all, np.datetime64(lo)), np.searchsorted(t_all, np.datetime64(hi))
    k = np.nonzero(vcs_all[i0:i1])[0]
    if not len(k):
        return np.nan
    primero, ultimo = i0 + k[0], i0 + k[-1]
    nxt = ultimo + 1
    if nxt >= len(t_all) or (t_all[nxt] - t_all[ultimo]) > np.timedelta64(90, "m"):
        return np.nan
    return (t_all[nxt] - t_all[primero]) / np.timedelta64(1, "m")


V["minutos"] = [minutos(x) for x in V.itertuples()]
guardar(V.drop(columns=["a", "b"]), "episodios_cercanos.csv", index=False)

C = D.copy()
NL = V[V["clase"] == "no llega"]

# ------------------------------------------------------------- 1. cuántos no llegan, por día


def por_dia(nl, dias, grupo):
    n = nl.groupby("fecha").size().reindex(dias.index).fillna(0)
    g = dias[grupo]
    out = pd.DataFrame({"dias": g.groupby([dias["epoca"], g]).size(),
                        "episodios": n.groupby([dias["epoca"], g]).sum()})
    out["por dia"] = out["episodios"] / out["dias"]
    out["% dias con alguno"] = (n > 0).groupby([dias["epoca"], g]).mean() * 100
    out["% dias con 2 o mas"] = (n >= 2).groupby([dias["epoca"], g]).mean() * 100
    out["por dia, si hay alguno"] = n[n > 0].groupby([dias["epoca"], g]).mean()
    return out


q1 = por_dia(NL, C, "animo").reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))
q1b = por_dia(NL, C[C["animo"] == "Cargado"], "grupo2")
q1 = pd.concat([q1, q1b]).sort_index(level=0, sort_remaining=False)
guardar(q1, "c1_no_llegan_por_dia.csv")
q1m = por_dia(NL, C.assign(mes=C.index.month), "animo")
# por mes (todos los ánimos)
nm = NL.groupby("fecha").size().reindex(C.index).fillna(0)
q1mes = pd.DataFrame({"dias": C.groupby(C.index.month).size(), "por dia": nm.groupby(C.index.month).mean(),
                      "% dias con alguno": (nm > 0).groupby(C.index.month).mean() * 100})
guardar(q1mes, "c1_no_llegan_por_mes.csv")
# de cada clase, cuántos (para ver qué parte del VC es de un aguacero de aquí)
cl = pd.crosstab([V["epoca"], V["animo"]], V["clase"]).reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))
guardar(cl, "c1_clases_de_episodios_cercanos.csv")
# sensibilidad al margen
filas = []
for m in MARGENES:
    k = clasificar(m).reindex(V.index)
    nl = V[k == "no llega"]
    x = por_dia(nl, C, "animo")["por dia"]
    for (e, a), v in x.items():
        filas.append(dict(margen_h=m, epoca=e, animo=a, por_dia=v))
sens = pd.DataFrame(filas).pivot_table(index=["epoca", "animo"], columns="margen_h", values="por_dia")
guardar(sens.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN])), "c1_sensibilidad_al_margen.csv")
# por año (el observador cambia)
pa = pd.DataFrame({"dias": C.groupby(C.index.year).size(), "por dia": nm.groupby(C.index.year).mean()})
guardar(pa, "c1_no_llegan_por_anio.csv")

# ------------------------------------------------------------- 2. horas y duración
hh = pd.crosstab(NL["h_ini"], NL["epoca"]).reindex(index=range(24), columns=EPOCAS).fillna(0)
dias_ep = C.groupby("epoca").size()
for e in EPOCAS:
    hh[f"% de los episodios, {e}"] = 100 * hh[e] / hh[e].sum()
    hh[f"por cada 100 dias, {e}"] = 100 * hh[e] / dias_ep[e]
guardar(hh, "c2_hora_de_inicio.csv")
hha = pd.crosstab([NL["epoca"], NL["animo"]], franja(NL["h_ini"]), normalize="index") * 100
guardar(hha, "c2_franja_por_animo.csv")


def dur(g):
    return pd.Series({"episodios": len(g), "horas mediana": g["horas"].median(),
                      "% de 1 hora": (g["horas"] == 1).mean() * 100,
                      "% de 3 horas o mas": (g["horas"] >= 3).mean() * 100,
                      "horas p90": g["horas"].quantile(.9),
                      "minutos mediana": g["minutos"].median(),
                      "minutos p25": g["minutos"].quantile(.25), "minutos p75": g["minutos"].quantile(.75)})


q2d = NL.groupby(["epoca", "animo"]).apply(dur, include_groups=False)
q2d = q2d.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))
q2t = NL.groupby("epoca").apply(dur, include_groups=False)
q2t.index = pd.MultiIndex.from_product([q2t.index, ["todos"]])
guardar(pd.concat([q2d, q2t]).sort_index(level=0, sort_remaining=False), "c2_duracion.csv")

# ------------------------------------------------------------- 3. los que llegan: ¿se vieron venir?
lluvia_all = r["lluvia"].to_numpy()
cb_all = r["cbtcu"].to_numpy()
cbr = (r["cb_rumbos"].fillna("") + " " + r["tcu_rumbos"].fillna("")).to_numpy()
Ed = E[E["fecha"].isin(D.index)].copy()
Ed["epoca"] = Ed["fecha"].map(D["epoca"])
Ed["animo"] = Ed["fecha"].map(D["animo"])
prev_fin = E["fin"].shift(1)
Ed["h_desde_anterior"] = ((Ed["inicio"] - prev_fin.reindex(Ed.index)).dt.total_seconds() / 3600 - 1)
filas = []
for e in Ed.itertuples():
    i0 = np.searchsorted(t_all, np.datetime64(e.inicio))
    i1 = np.searchsorted(t_all, np.datetime64(e.inicio + pd.Timedelta(hours=1)))
    k = np.nonzero(lluvia_all[i0:i1])[0]
    if not len(k):
        continue
    ts = t_all[i0 + k[0]]                                         # primer reporte con lluvia
    j0 = np.searchsorted(t_all, ts - np.timedelta64(VENTANA_AVISO * 60, "m"))
    j1 = i0 + k[0]
    win = slice(j0, j1)
    n_prev = j1 - j0
    kv = np.nonzero(vcs_all[win])[0]
    kc = np.nonzero(cb_all[win])[0]
    rumbo = ""
    if len(kc):
        rumbo = cbr[j0 + kc[-1]].strip()
    filas.append(dict(inicio=e.inicio, epoca=e.epoca, animo=e.animo, h_ini=e.inicio.hour, horas=e.horas,
                      h_desde_anterior=e.h_desde_anterior, n_prev=n_prev,
                      min_vc=(ts - t_all[j0 + kv[0]]) / np.timedelta64(1, "m") if len(kv) else np.nan,
                      min_cb=(ts - t_all[j0 + kc[0]]) / np.timedelta64(1, "m") if len(kc) else np.nan,
                      rumbo_cb=rumbo))
A = pd.DataFrame(filas)
A = A[A["n_prev"] >= 2]
A["limpio"] = A["h_desde_anterior"] > VENTANA_AVISO          # sin otro aguacero de aquí en las 3 h previas
# Anticipación ampliada: si el episodio cercano que avisa empezó antes de la ventana.
pre = V[V["clase"].isin(["se vio venir (llega)", "entre dos aguaceros"])][["fin", "inicio", "h_a_siguiente"]].copy()
pre["llega"] = pre["fin"] + pd.to_timedelta(pre["h_a_siguiente"], unit="h")
pre = pre.sort_values("inicio").drop_duplicates("llega")
A = A.merge(pre[["llega", "inicio"]].rename(columns={"inicio": "vc_inicio", "llega": "inicio"}),
            on="inicio", how="left")
A["h_desde_inicio_cercano"] = (A["inicio"] - A["vc_inicio"]).dt.total_seconds() / 3600
guardar(A, "c3_aguaceros_y_avisos.csv", index=False)


def avisos(g):
    v = g["min_vc"]
    return pd.Series({"aguaceros": len(g), "% visto venir (VC en 3 h)": v.notna().mean() * 100,
                      "anticipacion mediana (min)": v.median(),
                      "% del aviso con menos de 1 h": (v <= 60).sum() / max(v.notna().sum(), 1) * 100,
                      "% con 2 h o mas": (v >= 120).sum() / max(v.notna().sum(), 1) * 100,
                      "% con CB o TCU en 3 h": g["min_cb"].notna().mean() * 100,
                      "anticipacion mediana CB/TCU (min)": g["min_cb"].median()})


q3 = pd.concat({"todos": A.groupby(["epoca", "animo"]).apply(avisos, include_groups=False),
                "limpios": A[A["limpio"]].groupby(["epoca", "animo"]).apply(avisos, include_groups=False)})
q3 = q3.reindex(pd.MultiIndex.from_product([["todos", "limpios"], EPOCAS, ORDEN]))
tot = pd.concat({"todos": A.groupby("epoca").apply(avisos, include_groups=False),
                 "limpios": A[A["limpio"]].groupby("epoca").apply(avisos, include_groups=False)})
guardar(q3, "c3_se_vio_venir.csv")
guardar(tot, "c3_se_vio_venir_por_epoca.csv")
# por franja de la hora de inicio
q3f = A[A["limpio"]].groupby(["epoca", franja(A.loc[A["limpio"], "h_ini"])], observed=True).apply(
    avisos, include_groups=False)
guardar(q3f, "c3_se_vio_venir_por_franja.csv")
# desde dónde: rumbo del último CB/TCU en las 3 h previas, por franja
fr = []
for x in A[(A["rumbo_cb"] != "") & A["limpio"]].itertuples():
    rs_ = set(x.rumbo_cb.split())
    if "ALL" in rs_:
        continue
    for k in rs_:
        if k in RUMBO_ES:
            fr.append((x.epoca, x.h_ini, RUMBO_ES[k]))
F3 = pd.DataFrame(fr, columns=["epoca", "h", "rumbo"])
q3r = pd.crosstab([F3["epoca"], franja(F3["h"])], F3["rumbo"], normalize="index").reindex(columns=SECT) * 100
q3r["menciones"] = pd.crosstab([F3["epoca"], franja(F3["h"])], F3["rumbo"]).sum(axis=1)
guardar(q3r, "c3_desde_donde_cb_antes_de_llover.csv")

# ------------------------------------------------------------- 4. hacia qué rumbo
RUMBO_TOK = r"(?:ALL|NE|NW|SE|SW|N|E|S|W)(?![A-Z])"
PAT = re.compile(r"\bVC(?:SH|RA|TS)[A-Z]*((?:/" + RUMBO_TOK + r")+|(?: " + RUMBO_TOK + r"(?:/" + RUMBO_TOK + r")*)(?=\s|$))")
if IEM:
    out = []
    for f in sorted(glob.glob(os.path.join(IEM, "MDSD_*.csv"))):
        for x in pd.read_csv(f, dtype=str).itertuples():
            if not isinstance(x.metar, str):
                continue
            principal = x.metar.split(" RMK ")[0]
            principal = re.split(r"\s(?:TEMPO|BECMG|NOSIG)\b", principal)[0]
            m = PAT.search(principal)
            if m:
                rs_ = sorted(set(re.split(r"[/ ]", m.group(1).strip())) - {""})
                out.append(dict(utc=x.valid.replace(" ", "T"), rumbos=" ".join(rs_)))
    pd.DataFrame(out).to_csv(RUMBOS_CSV, index=False)
RB = pd.read_csv(RUMBOS_CSV)
RB = RB.merge(r[["utc", "local", "vc_seco", "lluvia"]], on="utc", how="inner")
RB = RB[RB["vc_seco"] == 1]
RB["epoca"] = np.where(RB["local"].dt.month.isin([12, 1, 2, 3, 4]), "seca", "lluvias")
RB["anio"] = RB["local"].dt.year
fr = []
for x in RB.itertuples():
    rs_ = set(x.rumbos.split())
    if "ALL" in rs_:
        continue
    for k in rs_:
        fr.append((x.epoca, x.local.hour, RUMBO_ES[k]))
F4 = pd.DataFrame(fr, columns=["epoca", "h", "rumbo"])
q4 = pd.crosstab(franja(F4["h"]), F4["rumbo"], normalize="index").reindex(columns=SECT) * 100
q4["menciones"] = pd.crosstab(franja(F4["h"]), F4["rumbo"]).sum(axis=1)
q4["reportes"] = RB.groupby(franja(RB["local"].dt.hour), observed=False).size()
guardar(q4, "c4_rumbo_lluvia_cercana_por_franja.csv")
q4h = pd.crosstab(F4["h"], F4["rumbo"]).reindex(index=range(24), columns=SECT).fillna(0).astype(int)
guardar(q4h, "c4_rumbo_lluvia_cercana_por_hora.csv")
cob = pd.DataFrame({"reportes con VC sin lluvia": r[r["vc_seco"] == 1].groupby(r["local"].dt.year).size(),
                    "con rumbo": RB.groupby("anio").size()}).fillna(0).astype(int)
guardar(cob, "c4_cuantos_traen_rumbo_por_anio.csv")
# Lo que dicen las nubes de tormenta con rumbo mientras hay lluvia cercana que no llega (todos los años).
nl_h = set()
for x in NL.itertuples():
    for h in pd.date_range(x.inicio, x.fin, freq="h"):
        nl_h.add(h)
rr = r[r["hora"].isin(nl_h) & (r["vc_seco"] == 1)]
fr = []
for x in rr.itertuples():
    rs_ = set(f"{x.cb_rumbos} {x.tcu_rumbos}".replace("nan", "").split())
    if not rs_ or "ALL" in rs_:
        continue
    for k in rs_:
        if k in RUMBO_ES:
            fr.append((x.local.hour, RUMBO_ES[k], x.local.month in (12, 1, 2, 3, 4)))
F4b = pd.DataFrame(fr, columns=["h", "rumbo", "seca"])
q4b = pd.crosstab(franja(F4b["h"]), F4b["rumbo"], normalize="index").reindex(columns=SECT) * 100
q4b["menciones"] = pd.crosstab(franja(F4b["h"]), F4b["rumbo"]).sum(axis=1)
guardar(q4b, "c4_rumbo_cb_durante_no_llega.csv")
# Las mismas horas, por ánimo (todas las franjas juntas)
fr = []
for x in rr.itertuples():
    rs_ = set(f"{x.cb_rumbos} {x.tcu_rumbos}".replace("nan", "").split())
    if not rs_ or "ALL" in rs_:
        continue
    a = D["animo"].get(x.local.normalize())
    for k in rs_:
        if k in RUMBO_ES and isinstance(a, str):
            fr.append((a, x.local.hour, RUMBO_ES[k]))
F4c = pd.DataFrame(fr, columns=["animo", "h", "rumbo"])
q4c = pd.crosstab([F4c["animo"], franja(F4c["h"])], F4c["rumbo"], normalize="index").reindex(columns=SECT) * 100
q4c["menciones"] = pd.crosstab([F4c["animo"], franja(F4c["h"])], F4c["rumbo"]).sum(axis=1)
guardar(q4c, "c4_rumbo_cb_durante_no_llega_por_animo.csv")

# ------------------------------------------------------------- 5. la cola: el aguacero que se aleja
filas = []
for e in Ed.itertuples():
    i0 = np.searchsorted(t_all, np.datetime64(e.fin))
    i1 = np.searchsorted(t_all, np.datetime64(e.fin + pd.Timedelta(hours=1)))
    k = np.nonzero(lluvia_all[i0:i1])[0]
    if not len(k):
        continue
    j = i0 + k[-1]
    tf = t_all[j]                                                     # último reporte con lluvia
    ult, n_desp, vuelve = None, 0, False
    for q in range(j + 1, len(t_all)):
        dt = (t_all[q] - tf) / np.timedelta64(1, "m")
        ref = ult if ult is not None else tf
        if (t_all[q] - ref) / np.timedelta64(1, "m") > CORTE_COLA or dt > 12 * 60:
            break
        n_desp += 1
        if lluvia_all[q]:
            vuelve = True
            break
        if vcs_all[q]:
            ult = t_all[q]
    j3 = np.searchsorted(t_all, tf + np.timedelta64(3 * 60, "m"), side="right")
    n3 = j3 - (j + 1)
    vc3 = bool(vcs_all[j + 1:j3].any())
    filas.append(dict(fin=e.fin, epoca=e.epoca, animo=e.animo, h_fin=pd.Timestamp(tf).hour, n_desp=n_desp,
                      n_3h=n3, cola=ult is not None,
                      cola_min=(ult - tf) / np.timedelta64(1, "m") if ult is not None else np.nan,
                      vuelve_a_llover=vuelve, vc_en_3h=vc3))
Q5 = pd.DataFrame(filas)
Q5 = Q5[Q5["n_3h"] >= 2]
guardar(Q5, "c5_colas.csv", index=False)


def colas(g):
    c = g["cola_min"]
    return pd.Series({"aguaceros": len(g), "% con cola (VC al acabar)": g["cola"].mean() * 100,
                      "cola mediana (min)": c.median(), "cola p75 (min)": c.quantile(.75),
                      "cola p90 (min)": c.quantile(.9),
                      "% con VC en las 3 h siguientes": g["vc_en_3h"].mean() * 100})


q5 = Q5.groupby(["epoca", "animo"]).apply(colas, include_groups=False).reindex(
    pd.MultiIndex.from_product([EPOCAS, ORDEN]))
q5t = Q5.groupby("epoca").apply(colas, include_groups=False)
q5t.index = pd.MultiIndex.from_product([q5t.index, ["todos"]])
guardar(pd.concat([q5, q5t]).sort_index(level=0, sort_remaining=False), "c5_cola_despues_del_aguacero.csv")

# ------------------------------------------------------------- resumen en pantalla
pd.set_option("display.width", 220)
pd.set_option("display.max_columns", 30)
print("Episodios cercanos (días completos):", len(V), "| no llegan:", len(NL))
for nombre, df in [("C1 clases", cl), ("C1 no llegan por día", q1), ("C1 sensibilidad", sens),
                   ("C1 por mes", q1mes), ("C1 por año", pa),
                   ("C2 hora", hh), ("C2 franja", hha), ("C2 duración", q2d), ("C2 duración todos", q2t),
                   ("C3", q3), ("C3 por época", tot), ("C3 franja", q3f), ("C3 desde dónde", q3r),
                   ("C4 rumbo VC", q4), ("C4 cobertura", cob), ("C4 CB en no llega", q4b), ("C4 por ánimo", q4c),
                   ("C5", q5), ("C5 todos", q5t)]:
    print(f"\n== {nombre}\n{df.round(2)}")
