"""Encargo m-0010: ¿por qué julio a septiembre salen secos en la simulación?

Compara, mes por mes, lo que deja la lluvia en el aeropuerto Las Américas (MDSD, 78485) con la
estación de la ciudad (Santo Domingo, 78486, la de las normales 1991-2020), para separar dos
explicaciones: (1) en julio a septiembre cada aguacero deja más agua, o hay más, que en los otros
meses de lluvia; (2) es la diferencia entre las dos estaciones.

Lee (todo ya en el repo):
  estaciones/metar_mdsd.csv.gz            METAR del aeropuerto 2005-2025 (presencia e intensidad)
  estaciones/q2_episodios.csv             episodios de lluvia del aeropuerto (hora local)
  animos/dias_animo.csv                   ánimo de cada día (hora local)
  estaciones/precipitacion_synop.csv      cantidades medidas de los SYNOP (AA1/AA2 del ISD)
  julio-septiembre/ww_ciudad_78486.csv.gz tiempo presente de los SYNOP de la ciudad (extraer_ww_ciudad.py)
  satelite/datos/imerg_dia_santo_domingo_2001_2024.csv (+ opcional el CSV de bajar_imerg_aeropuerto.py)
Uso, desde la raíz del repo:
  python -I vault/recursos/clima-santo-domingo/julio-septiembre/julio_septiembre.py [imerg_aeropuerto.csv]
Escribe los CSV t*.csv junto a este script.
"""
import os
import sys

import numpy as np
import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(AQUI)
IMERG_AEROP = sys.argv[1] if len(sys.argv) > 1 else None
pd.set_option("display.width", 220)
pd.set_option("display.max_columns", 40)

MESES = range(1, 13)
DIAS_MES = pd.Series({1: 31, 2: 28.25, 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 30, 12: 31})
NORMAL = pd.Series({1: 68, 2: 59, 3: 54, 4: 86, 5: 151, 6: 119, 7: 157, 8: 195, 9: 192, 10: 177, 11: 148, 12: 77})
# simulación con los picos escogidos (cuatro-ajustes.md, sección 2; 200 años)
SIM = pd.Series({1: 65, 2: 66, 3: 58, 4: 75, 5: 159, 6: 109, 7: 122, 8: 142, 9: 143, 10: 175, 11: 151, 12: 82})
CALIB = [5, 6, 10, 11]       # meses de lluvia que sí cuadran
JAS = [7, 8, 9]
GRUPO = {**{m: "seca (dic-abr)" for m in (12, 1, 2, 3, 4)}, 5: "may-jun", 6: "may-jun",
         7: "jul-sep", 8: "jul-sep", 9: "jul-sep", 10: "oct-nov", 11: "oct-nov"}
ORDEN_G = ["seca (dic-abr)", "may-jun", "jul-sep", "oct-nov"]
ANIMOS = ["Tranquilo", "Cargado", "De temporal"]
rng = np.random.default_rng(20261208)


def guardar(df, nombre, fmt="%.3f"):
    df.to_csv(os.path.join(AQUI, nombre), float_format=fmt)
    print(f"\n== {nombre}\n{df.round(3).to_string()}")


def boot_ratio(df, num, den, n=2000):
    """Intervalo 90 % por remuestreo de filas (días) de sum(num)/sum(den)."""
    a, b = df[num].to_numpy(), df[den].to_numpy()
    k = len(a)
    if k == 0:
        return np.nan, np.nan
    idx = rng.integers(0, k, size=(n, k))
    r = a[idx].sum(1) / b[idx].sum(1)
    return tuple(np.percentile(r, [5, 95]))


# ---------------------------------------------------------------- datos del aeropuerto
D = pd.read_csv(os.path.join(R, "animos/dias_animo.csv"), parse_dates=["fecha"]).set_index("fecha")
D["m"] = D.index.month
E = pd.read_csv(os.path.join(R, "estaciones/q2_episodios.csv"), parse_dates=["inicio", "fin"])
E["fecha"] = E["inicio"].dt.normalize()
E = E[E["fecha"].isin(D.index)].copy()
E["animo"] = E["fecha"].map(D["animo"])
E["m"] = E["fecha"].dt.month
E["horas"] = E["dur_min"] / 60
n_anios_metar = D.index.year.nunique()

# ---------------------------------------------------------------- T1: aguaceros por mes (aeropuerto)
dm = D.groupby("m").agg(dias=("animo", "size"), horas_lluvia_dia=("lluvia_h", "mean"),
                        pct_temporal=("animo", lambda s: (s == "De temporal").mean() * 100),
                        pct_cargado=("animo", lambda s: (s == "Cargado").mean() * 100),
                        pct_dias_con_lluvia=("lluvia_h", lambda s: (s > 0).mean() * 100))
em = E.groupby("m").agg(episodios=("n", "size"), dur_media_h=("horas", "mean"), dur_mediana_h=("horas", "median"),
                        pct_ligera=("int_max", lambda s: (s == 1).mean() * 100),
                        pct_moderada=("int_max", lambda s: (s == 2).mean() * 100),
                        pct_fuerte=("int_max", lambda s: (s == 3).mean() * 100))
t1 = dm.join(em)
t1["aguaceros_por_dia"] = t1["episodios"] / t1["dias"]
t1["horas_lluvia_mes"] = t1["horas_lluvia_dia"] * DIAS_MES
t1 = t1[["dias", "pct_temporal", "pct_cargado", "pct_dias_con_lluvia", "aguaceros_por_dia", "dur_media_h",
         "dur_mediana_h", "pct_ligera", "pct_moderada", "pct_fuerte", "horas_lluvia_dia", "horas_lluvia_mes"]]
guardar(t1, "t1_aguaceros_por_mes.csv")

# ---------------------------------------------------------------- T2: por ánimo y mes
da = D.groupby(["animo", "m"]).agg(dias=("lluvia_h", "size"), horas_lluvia_dia=("lluvia_h", "mean"),
                                   pct_dias_con_lluvia=("lluvia_h", lambda s: (s > 0).mean() * 100))
ea = E.groupby(["animo", "m"]).agg(episodios=("n", "size"), dur_media_h=("horas", "mean"),
                                   pct_moderada=("int_max", lambda s: (s == 2).mean() * 100),
                                   pct_fuerte=("int_max", lambda s: (s == 3).mean() * 100))
t2 = da.join(ea).fillna({"episodios": 0})
t2["aguaceros_por_dia"] = t2["episodios"] / t2["dias"]
t2 = t2[["dias", "pct_dias_con_lluvia", "aguaceros_por_dia", "dur_media_h", "pct_moderada", "pct_fuerte",
         "horas_lluvia_dia"]].reindex(pd.MultiIndex.from_product([ANIMOS, MESES], names=["animo", "m"]))
guardar(t2, "t2_aguaceros_por_animo_y_mes.csv")
D["g"] = D["m"].map(GRUPO)
E["g"] = E["m"].map(GRUPO)
dg = D.groupby(["animo", "g"]).agg(dias=("lluvia_h", "size"), horas_lluvia_dia=("lluvia_h", "mean"))
eg = E.groupby(["animo", "g"]).agg(episodios=("n", "size"), dur_media_h=("horas", "mean"),
                                   pct_fuerte=("int_max", lambda s: (s == 3).mean() * 100))
t2b = dg.join(eg)
t2b["aguaceros_por_dia"] = t2b["episodios"] / t2b["dias"]
t2b = t2b[["dias", "aguaceros_por_dia", "dur_media_h", "pct_fuerte", "horas_lluvia_dia"]].reindex(
    pd.MultiIndex.from_product([ANIMOS, ORDEN_G], names=["animo", "grupo"]))
guardar(t2b, "t2b_aguaceros_por_animo_y_grupo.csv")

# ---------------------------------------------------------------- ventanas de 24 h de los SYNOP
P = pd.read_csv(os.path.join(R, "estaciones/precipitacion_synop.csv"), parse_dates=["utc"], dtype={"estacion": str})
# 24 h que terminan a las 12 UTC (08:00 local). Solo calidad 1: los de calidad 2 son códigos mal
# leídos (999.x = trazas o décimas de RRR 990-999; 848.8 repetido).
S24 = P[(P["horas"] == 24) & (P["utc"].dt.hour == 12) & (P["calidad"] == 1)].drop_duplicates(["estacion", "utc"])
A24 = S24[S24["estacion"] == "78485"].set_index("utc")["mm"].rename("mm_aerop")
C24 = S24[S24["estacion"] == "78486"].set_index("utc")["mm"].rename("mm_ciudad")

M = pd.read_csv(os.path.join(R, "estaciones/metar_mdsd.csv.gz"), usecols=["utc", "speci", "lluvia", "intensidad"],
                parse_dates=["utc"])
M = M[M["speci"] == 0].drop_duplicates("utc")
# un reporte a la hora t entra en la ventana que termina a las 12 UTC siguientes (t en (D-1 12:00, D 12:00])
M["fin"] = (M["utc"] - pd.Timedelta(hours=12, seconds=1)).dt.floor("D") + pd.Timedelta(days=1, hours=12)
M["fuerte"] = (M["lluvia"] == 1) & (M["intensidad"] == "fuerte")
W = M.groupby("fin").agg(reportes=("lluvia", "size"), horas_lluvia=("lluvia", "sum"), horas_fuerte=("fuerte", "sum"))
# episodios que empiezan en la ventana (hora local 08:00 D-1 a 08:00 D)
E["fin_v"] = (E["inicio"] + pd.Timedelta(hours=4) - pd.Timedelta(hours=12, seconds=1)).dt.floor("D") \
    + pd.Timedelta(days=1, hours=12)
W = W.join(E.groupby("fin_v").size().rename("aguaceros")).fillna({"aguaceros": 0})
# ánimo del día local que cubre 16 de las 24 h de la ventana (de 08:00 a medianoche, con la tarde)
W["dia_local"] = (W.index - pd.Timedelta(days=1)).normalize()
W["animo"] = W["dia_local"].map(D["animo"])
W["m"] = W["dia_local"].dt.month
W = W[W["reportes"] >= 20]   # ventanas con los METAR casi completos
W = W.join(A24, how="left")
W["reporta"] = W["mm_aerop"].notna()
W["llueve"] = W["horas_lluvia"] > 0
W_ = W[W.index.year >= 2013]   # desde 2013 el aeropuerto da el total de 24 h casi a diario

# ---------------------------------------------------------------- T3: cobertura de los totales del aeropuerto
t3 = W_.groupby("m").apply(lambda x: pd.Series({
    "ventanas_metar": len(x),
    "con_total_24h": x["reporta"].sum(),
    "pct_ventanas_con_total": x["reporta"].mean() * 100,
    "pct_secas_con_total": x.loc[~x["llueve"], "reporta"].mean() * 100,
    "pct_lluviosas_con_total": x.loc[x["llueve"], "reporta"].mean() * 100,
    "horas_lluvia_lluviosas_con_total": x.loc[x["llueve"] & x["reporta"], "horas_lluvia"].mean(),
    "horas_lluvia_lluviosas_sin_total": x.loc[x["llueve"] & ~x["reporta"], "horas_lluvia"].mean(),
}), include_groups=False)
guardar(t3, "t3_cobertura_totales_aeropuerto.csv", "%.2f")

# ---------------------------------------------------------------- T4: cuánta agua deja la lluvia en el aeropuerto
Wr = W_[W_["reporta"]].copy()
Wr["g"] = Wr["m"].map(GRUPO)


def rinde(x):
    ll = x[x["llueve"]]
    lo, hi = boot_ratio(ll, "mm_aerop", "horas_lluvia")
    lo2, hi2 = boot_ratio(ll[ll["aguaceros"] > 0], "mm_aerop", "aguaceros")
    return pd.Series({
        "ventanas": len(x), "con_lluvia_metar": len(ll),
        "mm_por_hora_lluvia": ll["mm_aerop"].sum() / ll["horas_lluvia"].sum(), "ic90_lo": lo, "ic90_hi": hi,
        "mm_por_aguacero": ll.loc[ll["aguaceros"] > 0, "mm_aerop"].sum() / ll["aguaceros"].sum(),
        "ic90_lo_ag": lo2, "ic90_hi_ag": hi2,
        "mm_dia_con_lluvia_mediana": ll["mm_aerop"].median(),
        "mm_medio_ventana_seca": x.loc[~x["llueve"], "mm_aerop"].mean(),
        "pct_agua_en_ventanas_secas": 100 * x.loc[~x["llueve"], "mm_aerop"].sum() / x["mm_aerop"].sum(),
    })


t4m = Wr.groupby("m").apply(rinde, include_groups=False)
t4g = Wr.groupby("g").apply(rinde, include_groups=False).reindex(ORDEN_G)
guardar(t4m, "t4_agua_por_aguacero_por_mes.csv", "%.2f")
guardar(t4g, "t4b_agua_por_aguacero_por_grupo.csv", "%.2f")
t4a = Wr[Wr["g"] != "seca (dic-abr)"].groupby(["animo", "g"]).apply(rinde, include_groups=False)[
    ["ventanas", "con_lluvia_metar", "mm_por_hora_lluvia", "ic90_lo", "ic90_hi", "mm_por_aguacero"]]
guardar(t4a, "t4c_agua_por_aguacero_por_animo.csv", "%.2f")

# ---------------------------------------------------------------- T5: total mensual estimado del aeropuerto
# horas de lluvia al mes (METAR, años 2013-2025, ventanas completas) x mm por hora de lluvia del mes
# + lo que cae en ventanas sin lluvia en los METAR (aguaceros entre reportes)
Wy = W_.copy()
hm = Wy.groupby("m").agg(ventanas=("horas_lluvia", "size"), horas=("horas_lluvia", "sum"),
                         secas=("llueve", lambda s: (~s).sum()))
hm["horas_lluvia_mes"] = hm["horas"] / hm["ventanas"] * DIAS_MES
hm["ventanas_secas_mes"] = hm["secas"] / hm["ventanas"] * DIAS_MES
t5 = pd.DataFrame({
    "horas_lluvia_mes": hm["horas_lluvia_mes"],
    "mm_por_hora_lluvia": t4m["mm_por_hora_lluvia"],
})
t5["aeropuerto_estimado_mm"] = t5["horas_lluvia_mes"] * t5["mm_por_hora_lluvia"] \
    + hm["ventanas_secas_mes"] * t4m["mm_medio_ventana_seca"]
t5["normal_ciudad_mm"] = NORMAL
t5["aerop_entre_normal"] = t5["aeropuerto_estimado_mm"] / NORMAL
t5["sim_mm"] = SIM
t5["sim_entre_normal"] = SIM / NORMAL
guardar(t5, "t5_total_mensual_aeropuerto_estimado.csv", "%.2f")

# ---------------------------------------------------------------- T6: aeropuerto contra ciudad
# (a) días con total de 24 h en las dos estaciones
J = pd.concat([A24, C24], axis=1, sort=True).dropna()
J["m"] = (J.index - pd.Timedelta(days=1)).month
J["g"] = J["m"].map(GRUPO)
pa = J.groupby("m").agg(dias_pareados=("mm_aerop", "size"), mm_aerop=("mm_aerop", "sum"), mm_ciudad=("mm_ciudad", "sum"))
pa["aerop_entre_ciudad_mm"] = pa["mm_aerop"] / pa["mm_ciudad"]
# (b) presencia de lluvia a la misma hora sinóptica: tiempo presente de la ciudad contra METAR
Sw = pd.read_csv(os.path.join(AQUI, "ww_ciudad_78486.csv.gz"), parse_dates=["utc"])
Sw = Sw[(Sw["utc"].dt.minute == 0) & (Sw["utc"].dt.hour % 3 == 0)].drop_duplicates("utc")
ww = Sw["ww"].fillna(0)
Sw["ll_ciudad"] = ww.between(50, 99) & (ww != 98)
Mh = M[(M["utc"].dt.minute == 0) & (M["utc"].dt.hour % 3 == 0)]
Jw = Sw.set_index("utc")[["ll_ciudad"]].join(Mh.set_index("utc")[["lluvia"]], how="inner")
Jw["m"] = (Jw.index - pd.Timedelta(hours=4)).month
pw = Jw.groupby("m").agg(obs_pareadas=("ll_ciudad", "size"), pct_lluvia_ciudad=("ll_ciudad", "mean"),
                         pct_lluvia_aerop=("lluvia", "mean"))
pw[["pct_lluvia_ciudad", "pct_lluvia_aerop"]] *= 100
pw["aerop_entre_ciudad_presencia"] = pw["pct_lluvia_aerop"] / pw["pct_lluvia_ciudad"]
# (c) satélite IMERG: celda de la ciudad contra la de más al este del bloque original, y, si está,
# la celda del aeropuerto
I = pd.read_csv(os.path.join(R, "satelite/datos/imerg_dia_santo_domingo_2001_2024.csv"), parse_dates=["tiempo_utc"])
ny = I["tiempo_utc"].dt.year.nunique()
im = I.groupby(I["tiempo_utc"].dt.month)[["c11", "c12"]].sum() / ny
t6 = pa.join(pw)
t6["imerg_ciudad_mm"] = im["c11"]
t6["imerg_10km_este_entre_ciudad"] = im["c12"] / im["c11"]
if IMERG_AEROP:
    IA = pd.read_csv(IMERG_AEROP, parse_dates=["fecha"]).dropna()
    na = IA["fecha"].dt.year.nunique()
    ia = IA.groupby(IA["fecha"].dt.month)[["c11", "c13"]].sum() / na
    t6["imerg_aerop_entre_ciudad"] = ia["c13"] / ia["c11"]
    t6["imerg_anios_aerop"] = f"{IA['fecha'].dt.year.min()}-{IA['fecha'].dt.year.max()}"
guardar(t6, "t6_aeropuerto_contra_ciudad.csv", "%.3f")
# por grupo, con intervalos
rows = []
for g, x in J.groupby("g"):
    lo, hi = boot_ratio(x, "mm_aerop", "mm_ciudad")
    rows.append(dict(grupo=g, dias_pareados=len(x), aerop_entre_ciudad_mm=x["mm_aerop"].sum() / x["mm_ciudad"].sum(),
                     ic90_lo=lo, ic90_hi=hi))
Jw["g"] = Jw["m"].map(GRUPO)
pg = Jw.groupby("g")[["lluvia", "ll_ciudad"]].mean()
t6g = pd.DataFrame(rows).set_index("grupo").reindex(ORDEN_G)
t6g["aerop_entre_ciudad_presencia"] = pg["lluvia"] / pg["ll_ciudad"]
guardar(t6g, "t6b_aeropuerto_contra_ciudad_por_grupo.csv", "%.3f")

# ---------------------------------------------------------------- T7: cuánto del hueco explica cada cosa
# Todo relativo a los meses que cuadran (mayo, junio, octubre, noviembre): la simulación se ajustó
# para que esos den su normal, así que lo que importa es en cuánto se apartan julio a septiembre.
def rel(s):
    return s / s.loc[CALIB].mean()


t7 = pd.DataFrame({"sim_entre_normal": SIM / NORMAL})
t7["sim_rel"] = rel(t7["sim_entre_normal"])
# lo que pide la normal de la ciudad por hora de lluvia del aeropuerto
t7["normal_por_hora_aerop"] = NORMAL / t5["horas_lluvia_mes"]
t7["normal_por_hora_rel"] = rel(t7["normal_por_hora_aerop"])
# lo que de verdad deja una hora de lluvia en el aeropuerto (SYNOP)
t7["mm_hora_aerop_rel"] = rel(t5["mm_por_hora_lluvia"])
# diferencia entre estaciones, tres medidas
t7["estacion_mm_rel"] = rel(pa["aerop_entre_ciudad_mm"])
t7["estacion_presencia_rel"] = rel(pw["aerop_entre_ciudad_presencia"])
t7["aerop_est_entre_normal_rel"] = rel(t5["aerop_entre_normal"])
# horas de lluvia de más (o de menos) que las que darían sus ánimos con las horas medias de cada
# ánimo en la época de lluvias (mayo-noviembre): lo que no cambia con los ánimos
Hm = D[D["m"].between(5, 11)].groupby("animo")["lluvia_h"].mean()
pred = (pd.crosstab(D["m"], D["animo"], normalize="index") * Hm).sum(axis=1)
t7["horas_sobre_animos_rel"] = rel(D.groupby("m")["lluvia_h"].mean() / pred)
t7["mm_aguacero_aerop_rel"] = rel(t4m["mm_por_aguacero"])
t7["falta_en_sim"] = 1 / t7["sim_rel"]
t7["explicado_agua_x_horas"] = t7["mm_hora_aerop_rel"] * t7["horas_sobre_animos_rel"]
guardar(t7, "t7_reparto_del_hueco.csv", "%.3f")

# ---------------------------------------------------------------- T8: julio-septiembre contra los meses que cuadran, con intervalos
Wl = Wr[Wr["llueve"]]
cal, jas = Wl[Wl["m"].isin(CALIB)], Wl[Wl["m"].isin(JAS)]
Jc, Jj = J[J["m"].isin(CALIB)], J[J["m"].isin(JAS)]


def rr(a, b, num, den, n=4000):
    ia = rng.integers(0, len(a), size=(n, len(a)))
    ib = rng.integers(0, len(b), size=(n, len(b)))
    ra = a[num].to_numpy()[ia].sum(1) / a[den].to_numpy()[ia].sum(1)
    rb = b[num].to_numpy()[ib].sum(1) / b[den].to_numpy()[ib].sum(1)
    est = (a[num].sum() / a[den].sum()) / (b[num].sum() / b[den].sum())
    lo, hi = np.percentile(ra / rb, [5, 95])
    return est, lo, hi


filas = {}
for nombre, tope in [("todos los días", np.inf), ("sin días de 75 mm o más", 75)]:
    a, b = jas[jas["mm_aerop"] < tope], cal[cal["mm_aerop"] < tope]
    filas[f"mm por hora de lluvia, {nombre}"] = rr(a, b, "mm_aerop", "horas_lluvia")
    a2, b2 = a[a["aguaceros"] > 0], b[b["aguaceros"] > 0]
    filas[f"mm por aguacero, {nombre}"] = rr(a2, b2, "mm_aerop", "aguaceros")
filas["aeropuerto/ciudad, días pareados"] = rr(Jj, Jc, "mm_aerop", "mm_ciudad")
t8 = pd.DataFrame(filas, index=["jul_sep_entre_meses_que_cuadran", "ic90_lo", "ic90_hi"]).T
guardar(t8, "t8_jas_contra_meses_que_cuadran.csv", "%.3f")
# parte de los días de 75 mm o más en el agua de cada grupo (aeropuerto, ventanas con total)
t8b = Wr.groupby("g").apply(lambda z: pd.Series({
    "pct_agua_en_dias_75mm_o_mas": 100 * z.loc[z["mm_aerop"] >= 75, "mm_aerop"].sum() / z["mm_aerop"].sum(),
    "dias_75mm_o_mas": int((z["mm_aerop"] >= 75).sum())}), include_groups=False).reindex(ORDEN_G)
guardar(t8b, "t8b_dias_grandes.csv", "%.1f")

print("\nresumen jul-sep contra may/jun/oct/nov:")
for c in t7.columns:
    print(f"  {c:28s}", " ".join(f"{v:.2f}" for v in t7.loc[JAS, c]), " | media", round(t7.loc[JAS, c].mean(), 2))
print("años METAR", n_anios_metar, "| ventanas con total del aeropuerto", int(Wr.shape[0]),
      "| días pareados", len(J), J.index.year.min(), "-", J.index.year.max())
