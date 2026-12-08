"""Nubes por ánimo y hora en Las Américas (MDSD), encargo m-0004.

Cuánta nube hay a cada hora local (UTC-4) según el ánimo del día (m-0003),
lejos de la lluvia; cuánto se aparta un día de su curva; qué hace un aguacero
con la nube; y los extremos (despejado y cubierto del todo).

Uso, desde la raíz del repositorio (Python con pandas y numpy):
    python -I vault/recursos/clima-santo-domingo/nubes/nubes.py
Escribe los CSV en la misma carpeta del script.

La carga, la hora local, la hora de cada reporte y los episodios de lluvia son
los de ../animos/animos.py, copiados tal cual para que los dos estudios cuadren.
"""
import os
import sys

import numpy as np
import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(AQUI, "..", "estaciones", "metar_mdsd.csv.gz")
DIAS = os.path.join(AQUI, "..", "animos", "dias_animo.csv")
SAL = AQUI

MARGEN_ANTES = 3    # horas antes de un episodio que no cuentan como "lejos de la lluvia"
MARGEN_DESPUES = 6  # horas después de que acaba (la nube tarda más en irse que en llegar)
VENTANA = 4         # horas antes y después del aguacero para la pregunta 3
MIN_CASOS = 30      # menos episodios que esto: no se da el número
OKTAS = {"FEW": 1.5, "SCT": 3.5, "BKN": 6.0, "OVC": 8.0}
ORDEN = ["Tranquilo", "Cargado", "De temporal"]
EPOCAS = ["seca", "lluvias"]


def guardar(df, nombre, **kw):
    df.to_csv(os.path.join(SAL, nombre), float_format="%.3f", **kw)


# ------------------------------------------------------------------ cargar (como animos.py)
r = pd.read_csv(ENTRADA, low_memory=False)
r["local"] = pd.to_datetime(r["utc"]) - pd.Timedelta(hours=4)
r["hora"] = r["local"].dt.floor("h")
r["iord"] = r["intensidad"].map({"ligera": 1, "moderada": 2, "fuerte": 3}).fillna(0)
for c in ["nubes_total", "nubes_bajas"]:
    r[c] = pd.to_numeric(r[c], errors="coerce")


# Segunda forma de juntar capas, para ver cuánto cambia: capas independientes,
# 1 - prod(1 - f). Da un máximo razonable; la capa más cubierta da un mínimo.
def combinada(capas, solo_bajas):
    if not isinstance(capas, str):
        return np.nan
    libre, hay = 1.0, False
    for c in capas.split():
        k = c[:3]
        if k in OKTAS:
            alt = int("".join(ch for ch in c[3:] if ch.isdigit()) or 0)
            if solo_bajas and alt >= 10000:
                continue
            libre *= 1 - OKTAS[k] / 8
            hay = True
        elif k in ("NSC", "SKC", "NCD", "CLR", "CAV"):
            hay = True
    return 1 - libre if hay else 0.0


r["total_comb"] = r["capas"].apply(combinada, solo_bajas=False)
r["bajas_comb"] = r["capas"].apply(combinada, solo_bajas=True)
r.loc[r["nubes_total"].isna(), ["total_comb", "bajas_comb"]] = np.nan

# Cielo: el reporte rutinario más cercano a cada hora (como animos.py).
rut = r[r["speci"] == 0].copy()
rut["hr"] = rut["local"].dt.round("h")
rut["d"] = (rut["local"] - rut["hr"]).abs()
rut = rut.sort_values("d").drop_duplicates("hr").set_index("hr").sort_index()
ev = r.groupby("hora").agg(lluvia=("lluvia", "max"), iord=("iord", "max"))
H = rut[["nubes_total", "nubes_bajas", "total_comb", "bajas_comb"]].join(ev, how="outer")

# ------------------------------------------------------------- episodios (como animos.py)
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
E = pd.DataFrame({"a": [a for a, _ in eps], "b": [b for _, b in eps]})
E["inicio"] = idx[E["a"]]
E["horas"] = E["b"] - E["a"] + 1
E["int_max"] = [io[a:b + 1].max() for a, b in eps]
E["fecha"] = E["inicio"].dt.normalize()

# Distancia de cada hora al episodio más cercano (0 = dentro).
n = len(idx)
en_ep = np.zeros(n, bool)
for a, b in eps:
    en_ep[a:b + 1] = True
pos = np.arange(n)
ult = np.where(en_ep, pos, -10**9)
ult = np.maximum.accumulate(ult)                       # última hora con episodio (atrás)
sig = np.where(en_ep, pos, 10**9)
sig = np.minimum.accumulate(sig[::-1])[::-1]           # próxima hora con episodio (adelante)
desde = pos - ult   # horas desde que acabó (0 si llueve)
hasta = sig - pos   # horas hasta que empieza
X = pd.DataFrame({"desde": desde, "hasta": hasta, "en_ep": en_ep}, index=idx)
X = X.join(H[["nubes_total", "nubes_bajas", "total_comb", "bajas_comb", "lluvia"]])
X["fecha"] = X.index.normalize()
X["h"] = X.index.hour
X["mes"] = X.index.month

# ------------------------------------------------------------- ánimo de cada día
D = pd.read_csv(DIAS, parse_dates=["fecha"]).set_index("fecha")
X = X.join(D[["animo", "epoca", "dudoso"]], on="fecha")
X = X[X["animo"].notna() & X["nubes_total"].notna()].copy()
X["dudoso"] = X["dudoso"].astype(bool)
X["lejos"] = (X["desde"] > MARGEN_DESPUES) & (X["hasta"] > MARGEN_ANTES)
MED = ["nubes_bajas", "nubes_total", "bajas_comb", "total_comb"]

# ------------------------------------------------------------- P1 curva sin lluvia
L = X[X["lejos"]]
g = L.groupby(["epoca", "animo", "h"])
c1 = g[MED].mean()
c1["horas"] = g.size()
c1["dias"] = g["fecha"].nunique()
for m in ["nubes_bajas", "nubes_total"]:
    c1[f"{m}_p10"] = g[m].quantile(.1)
    c1[f"{m}_p90"] = g[m].quantile(.9)
c1 = c1.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN, range(24)], names=["epoca", "animo", "h"]))
guardar(c1, "p1_curva_por_animo_y_hora.csv")
# Lo mismo sin los días dudosos, para ver si mueve algo.
c1nd = L[~L["dudoso"]].groupby(["epoca", "animo", "h"])[["nubes_bajas", "nubes_total"]].mean()
guardar(c1nd, "p1_curva_sin_dudosos.csv")
# Cuántas horas de cada grupo quedan lejos de la lluvia.
cob = X.groupby(["epoca", "animo"])["lejos"].agg(["size", "mean"]).rename(
    columns={"size": "horas_con_cielo", "mean": "parte_lejos_de_lluvia"})
guardar(cob.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN])), "p1_horas_lejos_de_lluvia.csv")

# ¿Cargado amanece como Tranquilo? Por día: media de 6-9 h, 12-14 h y 15-18 h lejos de lluvia.
TRAMOS = {"madrugada 3-5": (3, 5), "amanecer 6-9": (6, 9), "mediodia 12-14": (12, 14),
          "tarde 15-18": (15, 18), "noche 20-23": (20, 23)}
filas = []
for e in EPOCAS:
    for nom, (a, b) in TRAMOS.items():
        for m in ["nubes_bajas", "nubes_total"]:
            s = L[(L["epoca"] == e) & L["h"].between(a, b)]
            pd_ = s.groupby(["animo", "fecha"])[m].mean()
            t, c = pd_.loc["Tranquilo"], pd_.loc["Cargado"]
            dif = c.mean() - t.mean()
            se = np.sqrt(c.var() / len(c) + t.var() / len(t))
            # probabilidad de que un día Cargado tenga más nube que uno Tranquilo (empates a medias)
            rk = pd.Series(np.concatenate([t.to_numpy(), c.to_numpy()])).rank().to_numpy()
            auc = (rk[len(t):].sum() - len(c) * (len(c) + 1) / 2) / (len(t) * len(c))
            filas.append(dict(epoca=e, tramo=nom, medida=m, tranquilo=t.mean(), cargado=c.mean(),
                              de_temporal=pd_.loc["De temporal"].mean(), dif_cargado_menos_tranquilo=dif,
                              dif_ic95_bajo=dif - 1.96 * se, dif_ic95_alto=dif + 1.96 * se,
                              separacion=auc, dias_tranquilo=len(t), dias_cargado=len(c)))
guardar(pd.DataFrame(filas), "p1_cargado_contra_tranquilo.csv", index=False)

# Sensibilidad al margen: la curva en tres tramos con otros márgenes (antes, después).
filas = []
for ma, md in [(0, 0), (2, 2), (3, 3), (3, 6), (6, 6), (6, 12)]:
    s_ = X[(X["desde"] > md) & (X["hasta"] > ma)]
    for (e, a), t in s_.groupby(["epoca", "animo"]):
        fila = dict(margen_antes=ma, margen_despues=md, epoca=e, animo=a, horas=len(t))
        for nom, (h0, h1) in [("amanecer 6-9", (6, 9)), ("mediodia 12-14", (12, 14)), ("tarde 15-18", (15, 18))]:
            fila[nom] = t.loc[t["h"].between(h0, h1), "nubes_bajas"].mean()
        filas.append(fila)
guardar(pd.DataFrame(filas), "p1_sensibilidad_al_margen.csv", index=False)

# ------------------------------------------------------------- P2 cuánto se aparta un día
curva = c1[["nubes_bajas", "nubes_total"]]
Y = L.join(curva.add_suffix("_curva"), on=["epoca", "animo", "h"])
for m in ["nubes_bajas", "nubes_total"]:
    Y[f"{m}_dev"] = Y[m] - Y[f"{m}_curva"]
# Un día cuenta si tiene al menos 12 horas lejos de la lluvia, 6 de ellas de luz (7-18).
gd = Y.groupby("fecha")
cuenta = gd.size()
luz = Y[Y["h"].between(7, 18)].groupby("fecha").size().reindex(cuenta.index).fillna(0)
DD = pd.DataFrame({"animo": gd["animo"].first(), "epoca": gd["epoca"].first(), "horas": cuenta,
                   "dev_bajas": gd["nubes_bajas_dev"].mean(), "dev_total": gd["nubes_total_dev"].mean(),
                   "dev_bajas_luz": Y[Y["h"].between(7, 18)].groupby("fecha")["nubes_bajas_dev"].mean()})
DD = DD[(DD["horas"] >= 12) & (luz >= 6)]
# Cuánto se parece el apartamiento de la mañana al de la tarde del mismo día.
man = Y[Y["h"].between(6, 10)].groupby("fecha")["nubes_bajas_dev"].mean()
tar = Y[Y["h"].between(14, 18)].groupby("fecha")["nubes_bajas_dev"].mean()
DD["dev_man"], DD["dev_tarde"] = man, tar
# Y de un día al siguiente.
DD["dev_ayer"] = DD["dev_bajas"].shift(1).where(DD.index.to_series().diff() == pd.Timedelta(days=1))
filas = []
for (e, a), s in DD.groupby(["epoca", "animo"]):
    fila = dict(epoca=e, animo=a, dias=len(s))
    for col, nom in [("dev_bajas", "bajas"), ("dev_total", "total"), ("dev_bajas_luz", "bajas_luz")]:
        q = s[col].quantile([.05, .25, .5, .75, .95])
        fila.update({f"{nom}_p05": q[.05], f"{nom}_p25": q[.25], f"{nom}_p50": q[.5],
                     f"{nom}_p75": q[.75], f"{nom}_p95": q[.95], f"{nom}_sd": s[col].std()})
    fila["corr_manana_tarde"] = s[["dev_man", "dev_tarde"]].corr().iloc[0, 1]
    fila["corr_con_ayer"] = s[["dev_bajas", "dev_ayer"]].corr().iloc[0, 1]
    filas.append(fila)
p2 = pd.DataFrame(filas).set_index(["epoca", "animo"]).reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN]))
guardar(p2, "p2_cuanto_se_aparta_un_dia.csv")
guardar(DD, "p2_apartamiento_por_dia.csv")
# Variación dentro de la hora (todas las horas lejos de lluvia), por ánimo: desviación estándar.
p2h = Y.groupby(["epoca", "animo"])[["nubes_bajas_dev", "nubes_total_dev"]].std()
guardar(p2h.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN])), "p2_variacion_de_una_hora.csv")

# ------------------------------------------------------------- P3 lo que hace un aguacero
curva_d = curva.to_dict("index")
Xi = X.reindex(idx)
ep = E.copy()
ep["animo"] = ep["fecha"].map(D["animo"])
ep["epoca"] = ep["fecha"].map(D["epoca"])
ep = ep[ep["animo"].notna()].reset_index(drop=True)
# Aislado: ningún otro episodio en las 4 h antes de empezar ni en las 4 h después de acabar.
prev_b = ep["a"].map(dict(zip(E["a"], E["b"].shift(1))))
next_a = ep["a"].map(dict(zip(E["a"], E["a"].shift(-1))))
ep["aislado"] = ((ep["a"] - prev_b) > VENTANA + 1) & ((next_a - ep["b"]) > VENTANA + 1)
ep["clase"] = ep["int_max"].map({1: "ligera", 2: "moderada", 3: "fuerte"}).fillna("sin intensidad")
filas = []
for k, e in ep.iterrows():
    momentos = [(f"antes {VENTANA - j}h", e["a"] - VENTANA + j) for j in range(VENTANA)]
    momentos += [("primera hora", e["a"])]
    momentos += [("durante (resto)", p) for p in range(e["a"] + 1, e["b"] + 1)]
    momentos += [(f"despues {j}h", e["b"] + j) for j in range(1, VENTANA + 1)]
    for nom, p in momentos:
        if p < 0 or p >= n:
            continue
        t = idx[p]
        fila = Xi.iloc[p]
        if pd.isna(fila["nubes_bajas"]):
            continue
        # la curva es la del ánimo del día en que empieza el aguacero
        cv = curva_d.get((e["epoca"], e["animo"], t.hour))
        if cv is None:
            continue
        filas.append(dict(ep=k, momento=nom, epoca=e["epoca"], animo=e["animo"], clase=e["clase"],
                          aislado=e["aislado"], horas=e["horas"],
                          bajas=fila["nubes_bajas"], total=fila["nubes_total"],
                          dev_bajas=fila["nubes_bajas"] - cv["nubes_bajas"],
                          dev_total=fila["nubes_total"] - cv["nubes_total"]))
A = pd.DataFrame(filas)
MOM = [f"antes {VENTANA - j}h" for j in range(VENTANA)] + ["primera hora", "durante (resto)"] + \
      [f"despues {j}h" for j in range(1, VENTANA + 1)]


def resumen(df, por):
    g = df.groupby(por + ["momento"])
    out = pd.DataFrame({"episodios": g["ep"].nunique(), "nube_bajas": g["bajas"].mean(),
                        "nube_total": g["total"].mean(), "sobre_curva_bajas": g["dev_bajas"].mean(),
                        "sobre_curva_total": g["dev_total"].mean()})
    out = out.reset_index()
    out["momento"] = pd.Categorical(out["momento"], MOM, ordered=True)
    out = out.sort_values(por + ["momento"])
    # Grupos con pocos episodios: se dejan los conteos pero no los números.
    poca = out["episodios"] < MIN_CASOS
    out.loc[poca, ["nube_bajas", "nube_total", "sobre_curva_bajas", "sobre_curva_total"]] = np.nan
    return out.set_index(por + ["momento"])


Ai = A[A["aislado"]]
guardar(resumen(Ai, ["clase"]), "p3_aguacero_por_fuerza.csv")
guardar(resumen(Ai, ["epoca", "clase"]), "p3_aguacero_por_epoca_y_fuerza.csv")
guardar(resumen(Ai, ["epoca", "animo"]), "p3_aguacero_por_animo.csv")
guardar(resumen(A, ["clase"]), "p3_aguacero_por_fuerza_todos.csv")
p3n = ep.groupby(["epoca", "animo", "clase"]).agg(episodios=("a", "size"), aislados=("aislado", "sum"))
guardar(p3n, "p3_conteo_de_episodios.csv")
# Cuánto tarda en volver a la curva: anomalía media por horas desde que acabó, más allá de 4 h.
filas = []
for k, e in ep[ep["aislado"]].iterrows():
    for j in list(range(-8, 0)) + list(range(1, 9)):
        p = e["a"] + j if j < 0 else e["b"] + j
        if p < 0 or p >= n:
            continue
        # sin otra lluvia de por medio
        if en_ep[p]:
            continue
        f = Xi.iloc[p]
        cv = curva_d.get((e["epoca"], e["animo"], idx[p].hour))
        if pd.isna(f["nubes_bajas"]) or cv is None:
            continue
        filas.append(dict(lado="antes" if j < 0 else "despues", horas=abs(j),
                          dev_bajas=f["nubes_bajas"] - cv["nubes_bajas"],
                          dev_total=f["nubes_total"] - cv["nubes_total"]))
M = pd.DataFrame(filas).groupby(["lado", "horas"]).agg(n=("dev_bajas", "size"), sobre_curva_bajas=("dev_bajas", "mean"),
                                                       sobre_curva_total=("dev_total", "mean"))
guardar(M, "p3_margen_hasta_8h.csv")

# ------------------------------------------------------------- P4 extremos
X["despejado"] = X["nubes_total"] == 0
X["despejado_bajas"] = X["nubes_bajas"] == 0
X["a_lo_sumo_pocas"] = X["nubes_total"] <= 0.19
X["cubierto"] = X["nubes_total"] >= 1
X["cubierto_bajas"] = X["nubes_bajas"] >= 1
X["nublado_o_mas_bajas"] = X["nubes_bajas"] >= 0.75
X["llueve"] = X["en_ep"]
EXT = ["despejado", "despejado_bajas", "a_lo_sumo_pocas", "cubierto", "cubierto_bajas", "nublado_o_mas_bajas"]
p4 = X.groupby(["epoca", "animo"])[EXT].mean() * 100
p4["horas"] = X.groupby(["epoca", "animo"]).size()
guardar(p4.reindex(pd.MultiIndex.from_product([EPOCAS, ORDEN])), "p4_extremos_por_animo.csv")
p4l = X.groupby(["llueve"])[EXT].mean() * 100
p4l["horas"] = X.groupby("llueve").size()
guardar(p4l, "p4_extremos_con_y_sin_lluvia.csv")
guardar(X.groupby(["epoca", "h"])[EXT].mean() * 100, "p4_extremos_por_hora.csv")
guardar(X.groupby("mes")[EXT].mean() * 100, "p4_extremos_por_mes.csv")
guardar(X.groupby(X.index.year)[EXT].mean() * 100, "p4_extremos_por_anio.csv")
# Las horas cubiertas del todo: cuántas son de lluvia, cerca de lluvia o lejos.
cub = X[X["cubierto"]]
lado = np.select([cub["en_ep"], ~cub["lejos"]], ["llueve", "cerca de lluvia (margen)"], "lejos de la lluvia")
guardar(pd.crosstab([cub["epoca"], cub["animo"]], lado), "p4_cubierto_segun_lluvia.csv")

# ------------------------------------------------------------- resumen en pantalla
pd.set_option("display.width", 220)
pd.set_option("display.max_columns", 40)
pd.set_option("display.max_rows", 400)
print("horas con cielo y día clasificado:", len(X), " lejos de lluvia:", int(X["lejos"].sum()))
print("\n== P1 bajas\n", c1["nubes_bajas"].unstack("h").round(2))
print("\n== P1 total\n", c1["nubes_total"].unstack("h").round(2))
print("\n== P1 bajas, capas combinadas\n", c1["bajas_comb"].unstack("h").round(2))
print("\n== P1 sin dudosos (bajas)\n", c1nd["nubes_bajas"].unstack("h").round(2))
print("\n== horas lejos\n", cob.round(2))
print("\n== Cargado contra Tranquilo\n", pd.read_csv(os.path.join(SAL, "p1_cargado_contra_tranquilo.csv")).round(3))
print("\n== margen\n", pd.read_csv(os.path.join(SAL, "p1_sensibilidad_al_margen.csv")).round(3).to_string())
print("\n== P2\n", p2.round(3).T)
print("\n== P2 hora\n", p2h.round(3))
print("\n== P3 conteo\n", p3n)
for f in ["p3_aguacero_por_fuerza.csv", "p3_aguacero_por_epoca_y_fuerza.csv", "p3_aguacero_por_animo.csv",
          "p3_aguacero_por_fuerza_todos.csv", "p3_margen_hasta_8h.csv"]:
    print(f"\n== {f}\n", pd.read_csv(os.path.join(SAL, f)).round(3).to_string())
print("\n== P4\n", p4.round(2))
print("\n== P4 lluvia\n", p4l.round(2))
print("\n== P4 hora\n", (X.groupby(["epoca", "h"])[EXT].mean() * 100).round(2))
print("\n== P4 mes\n", (X.groupby("mes")[EXT].mean() * 100).round(2))
print("\n== P4 anio\n", (X.groupby(X.index.year)[EXT].mean() * 100).round(2))
print("\n== P4 cubierto segun lluvia\n", pd.crosstab([cub["epoca"], cub["animo"]], lado))
