"""Análisis principal de m-0002 (preguntas 1, 2, 3 y comparación entre fuentes).
Uso: python -I analisis.py DIR_RECURSOS DIR_CRUDOS
  DIR_CRUDOS tiene imerg/imerg_hh_sd_*.csv, imerg/imerg_dia_sd_*.csv y cmorph/cmorph_sd_*.csv
  (salen de bajar_imerg.py y bajar_cmorph.py). ERA5 y GHCN se leen de DIR_RECURSOS/datos.
Hora local de Santo Domingo = UTC - 4 todo el año.
Celda usada: c11 de IMERG (centro 18.45 N, 69.85 O; cubre 18.40–18.50 N, 69.90–69.80 O), la que
contiene la estación 78486; c11 de CMORPH (18.48 N, 69.88 O); ERA5 18.5 N, 70.0 O (0.25°).
"""
import sys, os, glob, json, numpy as np, pandas as pd, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt
sys.path.insert(0, os.path.dirname(__file__)); import persistencia as P

R, C = sys.argv[1], sys.argv[2]
DAT, GRA = os.path.join(R, "datos"), os.path.join(R, "graficas")
CEL = os.environ.get("CELDA", "c11")
LOC = pd.Timedelta(hours=-4)
UMBRAL_HH = 0.2   # mm/h: media hora "con lluvia"
UMBRAL_DIA = 1.0  # mm: día "de lluvia"
SECA = (12, 1, 2, 3, 4)
res = {}

def epoca(idx):
    return np.where(idx.month.isin(SECA), "seca", "lluvias")

def lee(pat, col_t):
    d = pd.concat([pd.read_csv(f) for f in sorted(glob.glob(pat))])
    d["t"] = pd.to_datetime(d[col_t]) + LOC
    return d.set_index("t")

im = lee(f"{C}/imerg/imerg_hh_sd_*.csv", "tiempo_utc")[CEL].astype(float)          # mm/h, media hora
cm = lee(f"{C}/cmorph/cmorph_sd_*.csv", "hora_utc")[CEL].astype(float)            # mm/h, media hora
cm = cm[cm.index.year.isin(sorted(set(im.index.year)))] if os.environ.get("MISMOS_ANIOS") else cm
e5 = lee(f"{DAT}/era5_santo_domingo_horario_1991_2024.csv", "hora_utc")["era5_mm"]  # mm en la hora que TERMINA en t (Open-Meteo)
e5.index = e5.index - pd.Timedelta(minutes=30)   # centro de la hora (aprox.) para comparar con las medias horas
idd = pd.concat([pd.read_csv(f) for f in sorted(glob.glob(f"{C}/imerg/imerg_dia_sd_*.csv"))])
idd = idd.set_index(pd.to_datetime(idd.tiempo_utc))[CEL].astype(float)            # mm, día UTC (20:00–20:00 local)
vc = lambda s: sorted(y for y, n in s.index.year.value_counts().items() if n > 1000)
res["anios_imerg_hh"] = vc(im); res["anios_cmorph"] = vc(cm)

# ---------- Pregunta 1: a qué hora llueve ----------
def ciclo(serie, horas_por_paso):
    d = pd.DataFrame({"mm": serie * horas_por_paso, "ep": epoca(serie.index), "h": serie.index.hour})
    tab = d.groupby(["ep", "h"]).mm.sum().unstack(0)
    return tab / tab.sum() * 100   # % de la lluvia de la época que cae en esa hora

def frec(serie, umbral):
    d = pd.DataFrame({"ll": serie >= umbral, "ep": epoca(serie.index), "h": serie.index.hour})
    return d.groupby(["ep", "h"]).ll.mean().unstack(0) * 100

cyc = {"IMERG": ciclo(im, .5), "CMORPH": ciclo(cm, .5), "ERA5": ciclo(e5, 1)}
fr = {"IMERG": frec(im, UMBRAL_HH), "CMORPH": frec(cm, UMBRAL_HH), "ERA5": frec(e5, UMBRAL_HH)}
t1 = pd.concat({f"{k}_{ep}_pct_lluvia": v[ep] for k, v in cyc.items() for ep in ("seca", "lluvias")}, axis=1)
t1 = t1.join(pd.concat({f"{k}_{ep}_pct_horas_con_lluvia": v[ep] for k, v in fr.items() for ep in ("seca", "lluvias")}, axis=1))
t1.index.name = "hora_local"; t1.round(2).to_csv(f"{DAT}/p1_ciclo_diario.csv")
for k, v in cyc.items():
    for ep in ("seca", "lluvias"):
        s = v[ep]
        tarde = s.loc[12:19].sum(); noche = s.loc[list(range(0, 6)) + [22, 23]].sum()
        res[f"p1_{k}_{ep}"] = dict(hora_pico=int(s.idxmax()), pct_12a20=round(tarde, 1),
                                   pct_22a06=round(noche, 1), pct_06a12=round(s.loc[6:11].sum(), 1))

fig, axs = plt.subplots(1, 2, figsize=(11, 4.4), dpi=150, sharey=True)
estilo = {"IMERG": dict(color="#257de0", lw=2.4), "CMORPH": dict(color="#f47230", lw=1.6),
          "ERA5": dict(color="#555555", lw=1.6, ls="--")}
for ax, ep, tit in zip(axs, ("seca", "lluvias"), ("Época seca (dic–abr)", "Época de lluvias (may–nov)")):
    for k in ("IMERG", "CMORPH", "ERA5"):
        y = cyc[k][ep]; ax.plot(y.index + .5, y.values, label=k, **estilo[k])
    ax.axhline(100 / 24, color="#c2c2c2", lw=.8)
    ax.set_title(tit, loc="left", fontsize=11); ax.set_xticks(range(0, 25, 3), [f"{h}:00" for h in range(0, 25, 3)])
    ax.set_xlim(0, 24); ax.grid(axis="y", color="#e7e7e7", lw=.8); ax.set_axisbelow(True)
    for sp in ("top", "right"): ax.spines[sp].set_visible(False)
    ax.set_xlabel("hora local")
axs[0].set_ylabel("% de la lluvia de la época\nque cae en esa hora")
axs[1].text(5.2, 100 / 24 + .15, "si lloviera igual a toda hora", fontsize=7.5, color="#888")
axs[1].legend(frameon=False, fontsize=9, loc="upper left")
fig.suptitle("¿A qué hora llueve en Santo Domingo?", x=.01, ha="left", fontsize=12)
fig.text(.01, .01, f"IMERG V07B Final y CMORPH v1.0: satélite, {res['anios_imerg_hh'][0]}–{res['anios_imerg_hh'][-1]} y {res['anios_cmorph'][0]}–{res['anios_cmorph'][-1]}. "
         "ERA5: reanálisis (modelo), 1991–2024. Celda sobre la ciudad.", fontsize=7.5, color="#555")
fig.tight_layout(rect=(0, .04, 1, .95)); fig.savefig(f"{GRA}/p1-a-que-hora-llueve.png"); plt.close(fig)

# ---------- Pregunta 2: cómo es un aguacero ----------
CLASES = [(0.2, 2.5, "ligera <2.5"), (2.5, 7.5, "moderada 2.5–7.5"), (7.5, 20, "fuerte 7.5–20"), (20, 1e9, "muy fuerte ≥20")]
def intensidades(serie, paso_h, nombre):
    out = {}
    for ep in ("seca", "lluvias"):
        s = serie[(epoca(serie.index) == ep) & (serie >= UMBRAL_HH)]
        tot = (s * paso_h).sum()
        o = dict(n=int(len(s)), p50=s.median(), p90=s.quantile(.9), p99=s.quantile(.99), max=s.max(),
                 pct_tiempo_con_lluvia=100 * len(s) / (epoca(serie.index) == ep).sum())
        for a, b, lab in CLASES:
            m = (s >= a) & (s < b)
            o[f"pct_lluvia_{lab}"] = 100 * (s[m] * paso_h).sum() / tot
            o[f"pct_tiempo_{lab}"] = 100 * m.mean()
        out[ep] = {k: round(float(v), 2) for k, v in o.items()}
    res[f"p2_intensidad_{nombre}"] = out
    return out
ints = {"IMERG": intensidades(im, .5, "IMERG"), "CMORPH": intensidades(cm, .5, "CMORPH"), "ERA5": intensidades(e5, 1, "ERA5")}
pd.DataFrame({(k, ep): v[ep] for k, v in ints.items() for ep in v}).to_csv(f"{DAT}/p2_intensidad.csv")

def episodios(serie, paso_h, hueco=1):
    """Aguaceros: tramos de medias horas >= UMBRAL_HH; se unen si los separa <= `hueco` paso seco."""
    s = serie.asfreq(pd.Timedelta(hours=paso_h))
    ll = (s >= UMBRAL_HH).values
    idx = np.flatnonzero(ll)
    eps, ini, fin = [], None, None
    for k in idx:
        if ini is None: ini = fin = k
        elif k - fin <= hueco + 1: fin = k
        else: eps.append((ini, fin)); ini = fin = k
    if ini is not None: eps.append((ini, fin))
    filas = []
    v = s.values
    for a, b in eps:
        x = np.nan_to_num(v[a:b + 1]); kp = int(np.argmax(x))
        filas.append(dict(inicio=s.index[a], horas=(b - a + 1) * paso_h, pico=x.max(), total=(x * paso_h).sum(),
                          hora_pico=s.index[a + kp].hour, pos_pico=kp / max(len(x) - 1, 1),
                          primero=x[0], ultimo=x[-1]))
    d = pd.DataFrame(filas); d["ep"] = epoca(pd.DatetimeIndex(d.inicio)); return d

ep_im = episodios(im, .5); ep_im.to_csv(f"{DAT}/p2_aguaceros_imerg.csv", index=False)
ep_e5 = episodios(e5, 1, hueco=0)
for nom, d in (("IMERG", ep_im), ("ERA5", ep_e5)):
    o = {}
    for ep in ("seca", "lluvias"):
        x = d[d.ep == ep]; anios = len(set(d.inicio.dt.year))
        big = x[x.total >= 5]
        o[ep] = dict(n_por_anio=round(len(x) / anios, 1), dur_mediana_h=x.horas.median(), dur_p90_h=x.horas.quantile(.9),
                     pico_mediano=round(x.pico.median(), 2), pico_p90=round(x.pico.quantile(.9), 2),
                     n_ge5mm_por_anio=round(len(big) / anios, 1),
                     dur_mediana_ge5mm=big.horas.median(), pico_mediano_ge5mm=round(big.pico.median(), 2),
                     pos_pico_mediana_ge5mm=round(big.pos_pico.median(), 2),
                     pct_pico_en_primer_tercio_ge5mm=round(100 * (big.pos_pico < 1 / 3).mean(), 1),
                     pct_lluvia_en_aguaceros_ge5mm=round(100 * big.total.sum() / x.total.sum(), 1))
    res[f"p2_aguaceros_{nom}"] = o
# perfil medio de los aguaceros grandes de IMERG: intensidad relativa al pico, alineados al pico
perf = {}
s = im.asfreq("30min").fillna(0).values; tix = im.asfreq("30min").index
pos = {t: i for i, t in enumerate(tix)}
for ep in ("seca", "lluvias"):
    big = ep_im[(ep_im.ep == ep) & (ep_im.total >= 5)]
    filas = []
    for _, r in big.iterrows():
        a = pos[r.inicio]; x = s[a:a + int(r.horas / .5)]; kp = int(np.argmax(x)) + a
        w = s[max(kp - 6, 0):kp + 7]
        if len(w) == 13: filas.append(w / s[kp])
    perf[ep] = np.median(np.array(filas), axis=0) if filas else None

fig, axs = plt.subplots(1, 3, figsize=(13, 4.2), dpi=150, gridspec_kw=dict(width_ratios=[1.2, 1, 1]))
ax = axs[0]
labs = [c[2] for c in CLASES]; y = np.arange(2)
for j, src in enumerate(("IMERG", "ERA5")):
    pass
izq = np.zeros(4)
cols = ["#cce3fd", "#84b9f3", "#257de0", "#0e3d7e"]
filas_lab = ["IMERG seca", "IMERG lluvias", "ERA5 seca", "ERA5 lluvias"]
vals = np.array([[ints[s_][ep][f"pct_lluvia_{l}"] for l in labs] for s_, ep in (("IMERG", "seca"), ("IMERG", "lluvias"), ("ERA5", "seca"), ("ERA5", "lluvias"))])
left = np.zeros(4)
for k, l in enumerate(labs):
    ax.barh(range(4), vals[:, k], left=left, color=cols[k], edgecolor="white", linewidth=2, label=l + " mm/h", height=.65)
    for r in range(4):
        if vals[r, k] >= 8: ax.text(left[r] + vals[r, k] / 2, r, f"{vals[r, k]:.0f}%", ha="center", va="center", fontsize=8, color="white" if k >= 2 else "#0b0b0b")
    left += vals[:, k]
ax.set_yticks(range(4), filas_lab); ax.invert_yaxis(); ax.set_xlim(0, 100); ax.set_xlabel("% de la lluvia total")
ax.set_title("¿Con qué fuerza cae el agua?", loc="left", fontsize=11)
ax.legend(frameon=False, fontsize=7.5, ncol=2, loc="upper center", bbox_to_anchor=(.5, -.2))
ax = axs[1]
bins = np.arange(.25, 8.5, .5)
for ep, col in (("seca", "#f47230"), ("lluvias", "#257de0")):
    x = ep_im[(ep_im.ep == ep)].horas.clip(upper=8)
    h, _ = np.histogram(x, bins=bins); ax.plot(bins[:-1] + .25, 100 * h / h.sum(), marker="o", ms=4, color=col, lw=2, label=ep)
ax.set_xlabel("duración del aguacero (h; 8 = 8 o más)"); ax.set_ylabel("% de los aguaceros")
ax.set_title("¿Cuánto dura? (IMERG)", loc="left", fontsize=11); ax.legend(frameon=False, fontsize=9)
ax = axs[2]
xx = (np.arange(13) - 6) * .5
for ep, col in (("seca", "#f47230"), ("lluvias", "#257de0")):
    if perf[ep] is not None: ax.plot(xx, perf[ep], color=col, lw=2, marker="o", ms=3, label=ep)
ax.set_xlabel("horas desde el momento más fuerte"); ax.set_ylabel("fuerza relativa al pico")
ax.set_title("¿Cómo empieza y termina? (≥5 mm)", loc="left", fontsize=11); ax.legend(frameon=False, fontsize=9)
for a in axs[1:]:
    a.grid(color="#e7e7e7", lw=.8); a.set_axisbelow(True)
for a in axs:
    for sp in ("top", "right"): a.spines[sp].set_visible(False)
fig.text(.01, .01, "IMERG V07B Final (satélite, media hora, celda de 10 km: promedia el área y suaviza los picos de un pluviómetro). ERA5: reanálisis (modelo), hora a hora.", fontsize=7.5, color="#555")
fig.tight_layout(rect=(0, .04, 1, 1)); fig.savefig(f"{GRA}/p2-como-es-un-aguacero.png"); plt.close(fig)

# ---------- Pregunta 3: vienen juntos los días de lluvia ----------
def dia_local(serie, paso_h):
    return (serie * paso_h).resample("D").sum(min_count=int(20 / paso_h))
series_dia = {"IMERG diario 2001–2024 (día UTC)": idd,
              f"IMERG media hora {res['anios_imerg_hh'][0]}–{res['anios_imerg_hh'][-1]} (día local)": dia_local(im, .5),
              "ERA5 1991–2024 (día local)": dia_local(e5, 1)}
gh = pd.read_csv(f"{DAT}/ghcn_santo_domingo_78486_diario.csv", parse_dates=["fecha"]).set_index("fecha").lluvia_mm["1996":"2024"]
series_dia["Estación GHCN 1996–2024 (con huecos; ver nota)"] = gh
t3 = []
for nom, s in series_dia.items():
    mk = P.markov(s, UMBRAL_DIA); ra = P.rachas(s, UMBRAL_DIA)
    ra["ep"] = np.where(ra.mes_inicio.isin(SECA), "seca", "lluvias")
    for ep in ("seca", "lluvias"):
        sec = ra[(ra.ep == ep) & (ra.tipo == "seco")].largo; llu = ra[(ra.ep == ep) & (ra.tipo == "lluvia")].largo
        t3.append(dict(fuente=nom, epoca=ep, pct_dias_lluvia=round(100 * mk[ep]["frec"], 1),
                       p_lluvia_si_llovio=round(mk[ep]["p_ll"], 3), p_lluvia_si_seco=round(mk[ep]["p_sl"], 3),
                       racha_seca_media=round(sec.mean(), 1), racha_seca_p90=sec.quantile(.9), racha_seca_max=sec.max(),
                       racha_lluvia_media=round(llu.mean(), 1), racha_lluvia_p90=llu.quantile(.9), racha_lluvia_max=llu.max()))
t3 = pd.DataFrame(t3); t3.to_csv(f"{DAT}/p3_persistencia.csv", index=False); res["p3"] = t3.to_dict("records")
# sensibilidad del umbral en IMERG diario
sens = []
for u in (0.5, 1, 2, 5, 10):
    mk = P.markov(idd, u)
    for ep in ("seca", "lluvias"):
        sens.append(dict(umbral_mm=u, epoca=ep, pct_dias=round(100 * mk[ep]["frec"], 1), p_ll=round(mk[ep]["p_ll"], 3), p_sl=round(mk[ep]["p_sl"], 3)))
pd.DataFrame(sens).to_csv(f"{DAT}/p3_umbral_sensibilidad_imerg.csv", index=False); res["p3_umbral"] = sens
# días de lluvia por mes (IMERG diario) contra la normal ONAMET 1971–2000 (vía Wikipedia)
dm = idd.groupby([idd.index.year, idd.index.month]).apply(lambda x: (x >= UMBRAL_DIA).sum()).groupby(level=1).mean()
res["p3_dias_lluvia_mes_imerg"] = dm.round(1).to_dict()
# gráfica: largo de las rachas secas, IMERG diario
ra = P.rachas(idd, UMBRAL_DIA); ra["ep"] = np.where(ra.mes_inicio.isin(SECA), "seca", "lluvias")
fig, axs = plt.subplots(1, 2, figsize=(11, 4.2), dpi=150, sharey=True)
for ax, tipo, tit in zip(axs, ("seco", "lluvia"), ("Rachas de días secos", "Rachas de días con lluvia")):
    for ep, col, dx in (("seca", "#f47230", -.2), ("lluvias", "#257de0", .2)):
        x = ra[(ra.ep == ep) & (ra.tipo == tipo)].largo.clip(upper=15)
        h = x.value_counts(normalize=True).reindex(range(1, 16), fill_value=0) * 100
        ax.bar(h.index + dx, h.values, width=.38, color=col, label=ep)
    ax.set_xticks(range(1, 16), [str(i) for i in range(1, 15)] + ["15+"]); ax.set_xlabel("días seguidos")
    ax.set_title(tit, loc="left", fontsize=11); ax.grid(axis="y", color="#e7e7e7", lw=.8); ax.set_axisbelow(True)
    for sp in ("top", "right"): ax.spines[sp].set_visible(False)
axs[0].set_ylabel("% de las rachas"); axs[0].legend(frameon=False, title="época", fontsize=9)
r3 = t3[t3.fuente.str.startswith("IMERG diario")].set_index("epoca")
fig.suptitle(f"¿Vienen juntos los días de lluvia? Si hoy llovió (≥1 mm), mañana llueve: seca {100*r3.loc['seca','p_lluvia_si_llovio']:.0f}% · lluvias {100*r3.loc['lluvias','p_lluvia_si_llovio']:.0f}%;"
             f" si hoy fue seco: seca {100*r3.loc['seca','p_lluvia_si_seco']:.0f}% · lluvias {100*r3.loc['lluvias','p_lluvia_si_seco']:.0f}%", x=.01, ha="left", fontsize=10.5)
fig.text(.01, .01, "IMERG V07B Final diario (satélite calibrado con pluviómetros), 2001–2024, celda sobre la estación de Santo Domingo. Día de lluvia: ≥1 mm.", fontsize=7.5, color="#555")
fig.tight_layout(rect=(0, .04, 1, .94)); fig.savefig(f"{GRA}/p3-rachas.png"); plt.close(fig)

# ---------- Comparación con la estación ----------
m = pd.read_csv(f"{DAT}/ghcnm_santo_domingo_78486_mensual.csv"); m = m[m.usado == 1]
m.index = pd.to_datetime(dict(year=m.anio, month=m.mes, day=1))
comp = pd.DataFrame({"estacion": m.lluvia_mm, "imerg": idd.resample("MS").sum(),
                     "era5": (e5).resample("MS").sum().loc["1991":], "cmorph": (cm * .5).resample("MS").sum()})
c2 = comp.dropna(subset=["estacion", "imerg"])
res["comp_mensual_imerg"] = dict(n=len(c2), r=round(c2.estacion.corr(c2.imerg), 2), cociente_sumas=round(c2.imerg.sum() / c2.estacion.sum(), 2))
c3 = comp.dropna(subset=["estacion", "era5"])
res["comp_mensual_era5"] = dict(n=len(c3), r=round(c3.estacion.corr(c3.era5), 2), cociente_sumas=round(c3.era5.sum() / c3.estacion.sum(), 2))
c4 = comp.dropna(subset=["estacion", "cmorph"])
res["comp_mensual_cmorph"] = dict(n=len(c4), r=round(c4.estacion.corr(c4.cmorph), 2), cociente_sumas=round(c4.cmorph.sum() / c4.estacion.sum(), 2))
comp.round(1).to_csv(f"{DAT}/comparacion_mensual_fuentes.csv", index_label="mes")
# variación entre años en IMERG (2001–2024), para comparar con la estación 1951–1990
mi = idd.resample("MS").sum(); mi = mi.groupby(mi.index.month).agg(["median", "mean", "std", lambda x: x.quantile(.1), lambda x: x.quantile(.9)])
mi.columns = ["mediana", "media", "std", "p10", "p90"]; mi["cv"] = mi["std"] / mi["media"]
mi.round(2).to_csv(f"{DAT}/p7_imerg_2001_2024_por_mes.csv", index_label="mes"); res["p7_imerg"] = mi.round(2).to_dict("index")
json.dump(res, open(f"{DAT}/resultados.json", "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o), ensure_ascii=False)
print(json.dumps(res, indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o), ensure_ascii=False))
