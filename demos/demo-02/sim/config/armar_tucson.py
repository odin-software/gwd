#!/usr/bin/env python3
"""Arma config/tucson.json: el clima de Tucson (aeropuerto KTUS) con la forma de las reglas del clima.

Encargo m-0014. Es la misma forma que santo-domingo.json (D-0022) con los números de otro lugar.
Igual que con Santo Domingo, el JSON es la configuración y este guion deja escrito de dónde salió
cada número la primera vez. No se edita el JSON a mano: se cambia aquí y se vuelve a correr.

Fuentes (todas dentro del repositorio):
- vault/recursos/sonora/clima/serie/tablas/*.csv: los conteos de analizar.py sobre los METAR de
  KTUS 2005-2025 (vault/construccion/investigacion/m-0014/clima-de-tucson.md).
- Normales 1991-2020 de KTUS (vault/construccion/investigacion/m-0012/lugar-y-clima.md), llevadas a
  las de un día seco con tablas/t_dia_seco.csv (m-0016).
- vault/recursos/m-0018/caida_tucson.csv (el corte del aguacero por hora, m-0019; ver
  motor/clima/corte_por_hora.py).

Las épocas: primavera (abr-jun) y monzón (jul-sep), que son las del Demo 2, e invierno (oct-mar).
El invierno se contó en m-0014 con el mismo método y se comparó con la estación en m-0021
(vault/construccion/investigacion/m-0021/el-ano-entero-de-tucson.md): la lluvia de cada mes, los
días con lluvia, cuánto dura y las temperaturas medias cuadran; lo que no cupo (las heladas, el frío
detrás de los frentes) está dicho allá. Las heladas entraron después, con el desvío del día por
época (m-0023).

Uso, desde la raíz del repositorio:  python3 demos/demo-02/sim/config/armar_tucson.py
"""
import csv
import json
import math
import os
import sys
from collections import defaultdict

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))

# La curva del corte por hora es del clima, no de un lugar: vive en motor/clima (A-0002).
sys.dont_write_bytecode = True  # que importar corte_por_hora no deje __pycache__ en motor/clima/
sys.path.insert(0, os.path.join(RAIZ, "motor", "clima"))
import corte_por_hora  # noqa: E402
TAB = os.path.join(RAIZ, "vault", "recursos", "sonora", "clima", "serie", "tablas")
EPOCAS = ["primavera", "monzon", "invierno"]
MESES_DE = {"primavera": [4, 5, 6], "monzon": [7, 8, 9], "invierno": [10, 11, 12, 1, 2, 3]}
ANIMOS = ["tranquilo", "cargado", "temporal"]
NOMBRE_CSV = {"tranquilo": "Tranquilo", "cargado": "Cargado", "temporal": "De temporal"}
DE_CSV = {v: k for k, v in NOMBRE_CSV.items()}
VENTANA = (13, 22)  # la ventana de la tarde de Tucson: de 13:00 a 22:00 (Santo Domingo: 11 a 19)

# --- Ajustes: lo que no sale de un conteo directo -------------------------------------------
# Como en Santo Domingo (m-0009), los picos son un ajuste para que el agua del mes cuadre; aquí,
# con la lluvia por hora de los METAR (grupo P) como guía: la hora más lluviosa de un episodio que
# llega a fuerte deja 5 mm la mitad de las veces y 15 mm 1 de cada 10; lo más que dejó una hora en
# 21 años, 36 mm. Un aguacero fuerte de Tucson deja 12 mm en promedio; uno moderado, 3; uno ligero,
# 0.3 (e_episodios.csv, abr-sep).
CLASES = [
    {"nombre": "ligera", "pico": [0.3, 1.2], "duracion_minima_horas": 0},
    {"nombre": "moderada", "pico": [2.5, 5], "duracion_minima_horas": 0},
    # Lo fuerte de Tucson dura menos que lo de Santo Domingo: 28 % de los episodios que llegan a
    # fuerte duran una hora o menos, y la mitad menos de dos (en Santo Domingo, "dos horas o más").
    {"nombre": "fuerte", "pico": [25, 60], "duracion_minima_horas": 1,
     "lo_fuerte_minutos": [8, 18], "recio_minutos": [15, 40], "nivel_recio": 4.5},
]
FUERTE_MINIMA_HORAS = 1
# Regla 2, punto 7: el agua por mes, puesta para que la simulación dé la lluvia de 2005-2025
# (ghcn_diario: abr 4.3, may 4.1, jun 7.3, jul 74.4, ago 45.8, sep 28.5 mm, de m-0014; oct 12.5,
# nov 11.6, dic 22.9, ene 21.3, feb 16.8, mar 9.9, de m-0021). En invierno llueve el número de veces
# de la estación, pero cada aguacero dejaba de 20 a 65 % más agua; se baja aquí. El número de marzo
# llega, por el paso suave entre mitades de mes, al 1-15 de abril (y el de octubre al 16-30 de
# septiembre): con m-0021 abril pasó de 4.9 a 4.5 mm y septiembre de 26.9 a 26.0, y cambió la
# huella de abril del Demo 2. Los de abril a septiembre son los de m-0014, sin tocar.
AGUA_POR_MES = [0.85, 0.68, 0.52, 0.6, 1.4, 0.65, 1.22, 0.7, 0.85, 0.78, 0.83, 0.69]
# Regla 4, punto 3: cuánto baja la máxima un día de temporal. Lo medido en días sin lluvia no se
# puede contar (casi no hay temporal sin lluvia); se ajusta para que la máxima media de los días de
# temporal dé la medida, con el corte del aguacero aparte (como Santo Domingo, m-0009).
TEMPORAL_EN_LA_MAXIMA = {"primavera": -8.2, "monzon": -4.1, "invierno": -3.6}
# Regla 4, punto 4: cuánto se corre un día. Sin arrastre, de −D a +D, parejo; con arrastre, D es
# la dispersión de un día (no un tope: con 0.7 un día llega a ~2.4·D, ver m-0016). Ver t_desvio_del_dia.csv: la
# máxima de un día tranquilo sin lluvia se aparta de su quincena 2.2 °C (monzón) a 3.1 (primavera),
# lo normal; con D = 4 se aparta 2.3. Va por época (m-0023): en invierno 6, para que salgan las
# heladas (noches con mínima de 0 °C o menos; estación 2005-2025: dic 3.6, ene 3.8, feb 1.7, unas
# 10 al año; con 4 salían 2.4 a 3). Con 5.5 quedaban cortas (7 a 8 al año) y con 6.5 sobraban en
# diciembre y enero. Ver vault/construccion/investigacion/m-0023/el-desvio-por-epoca.md. Primavera
# y monzón siguen en 4: el Demo 2 no cambia.
DESVIO_TEMPERATURA = {"primavera": 4.0, "monzon": 4.0, "invierno": 6.0}
# Regla 4, punto 4: cuánto de lo que se corrió ayer arrastra hoy (m-0016). En la estación, la
# máxima de un día se parece a la de ayer con correlación 0.71 de abril a septiembre, contando
# todos los días o solo los pares de días secos (serie/maxima_con_ayer.py). En la simulación, la
# correlación de los pares de días secos sale igual al arrastre; con todos los días sale menor,
# porque el corte de los aguaceros mueve la máxima por su cuenta. Se pone 0.7 para que los días
# secos den lo de la estación.
ARRASTRE_TEMPERATURA = 0.7
# Regla 2, punto 7, el de los rayos (m-0016, D-0028): qué parte de los aguaceros, de aquí y de
# cerca, trae rayos; igual para los tres ánimos. Se ajusta para que las tardes con rayos y lluvia
# aquí den las de la estación (r_rayos_por_mes.csv, 2007-2025): en el monzón la trae casi todo
# aguacero; en primavera, la mitad (abril a junio: 0.5, 0.7 y 1.8 tardes al mes). En invierno
# (m-0021) va por ánimo: el cargado, que es casi siempre de octubre (la cola del monzón), 0.6; los
# otros dos, 0.1. Así octubre a marzo dan 4.2 tardes al año con rayos y lluvia aquí (estación: 4.1;
# octubre 1.4 contra 1.5). Cerca es a menos de 16 km, la misma vara del ánimo cargado.
RAYOS = {"cerca_km": 16, "por_epoca": {"primavera": 0.5, "monzon": 1.0, "invierno": 0.1},
         "invierno_cargado": 0.6}


def leer(nombre):
    with open(os.path.join(TAB, nombre), newline="") as f:
        return list(csv.DictReader(f))


def r(x, n=3):
    return round(float(x), n)


def suavizar(xs, k=1):
    """Media circular de 2k+1 horas, para curvas contadas con pocos días."""
    n = len(xs)
    return [sum(xs[(i + j) % n] for j in range(-k, k + 1)) / (2 * k + 1) for i in range(n)]


# --- Regla 1 ---------------------------------------------------------------------
rep = {int(i + 1): f for i, f in enumerate(leer("a_reparto_por_mes.csv"))}
reparto = [[r(float(rep[m][f"pct_{NOMBRE_CSV[a]}"]) / 100, 4) for a in ANIMOS] for m in range(1, 13)]
# El pegado: la tabla medida de qué sigue a qué, dividida entre el reparto de la época, como en
# Santo Domingo. Con medio caso de más en cada casilla, para que un paso que no se vio en 21 años
# (en primavera, de temporal a cargado) no quede imposible.
peg = defaultdict(dict)
for f in leer("a_pegado.csv"):
    peg[f["epoca"]][(DE_CSV[f["ayer"]], DE_CSV[f["hoy"]])] = f
pegado = {}
for e in EPOCAS:
    filas = []
    for a in ANIMOS:
        n = sum(int(peg[e][(a, b)]["casos"]) + 0.5 for b in ANIMOS)
        filas.append([r((int(peg[e][(a, b)]["casos"]) + 0.5) / n / float(peg[e][(a, b)]["parte_epoca"]), 2)
                      for b in ANIMOS])
    pegado[e] = filas

# --- Regla 2, puntos 1 a 4 -----------------------------------------------------------------
la = {(f["epoca"], DE_CSV[f["animo"]]): f for f in leer("a_lluvia_por_animo.csv")}
episodios = [f for f in leer("e_episodios.csv")]
dur_de = defaultdict(list)
for f in episodios:
    if f["animo"]:
        dur_de[(f["epoca"], DE_CSV[f["animo"]])].append(float(f["dur_min"]))
NUDOS_HORAS = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 9, 12]


def tabla_de_duracion(d, f_fuerte):
    """La de Santo Domingo (armar_santo_domingo.py): los fuertes duran al menos
    FUERTE_MINIMA_HORAS, y por debajo la tabla lleva más cortos para que, contando todos, la
    parte que dura hasta cada hora sea la medida."""
    n = len(d)
    hasta = lambda h: sum(1 for x in d if x <= 60 * h) / n
    tope = hasta(FUERTE_MINIMA_HORAS)
    t = [[0, 0.25]]
    for h in NUDOS_HORAS:
        p = hasta(h)
        if h < FUERTE_MINIMA_HORAS:
            p = min(p / (1 - f_fuerte), tope)
        if p >= 0.999:
            break
        if p > t[-1][0]:
            t.append([r(p), h])
    t.append([1, max(t[-1][1] + 0.5, min(18.0, math.ceil(max(d) / 30) / 2))])
    return t


lluvia_animo = {}
for a in ANIMOS:
    lluvia_animo[a] = {}
    for e in EPOCAS:
        f = la[(e, a)]
        llueve = float(f["llueve"])
        dias = int(f["dias"])
        segundo = min(1.0, max(0.0, len(dur_de[(e, a)]) / dias / llueve - 1))
        fuerza = [float(f["ligera"]), float(f["moderada"]), float(f["fuerte"])]
        lluvia_animo[a][e] = {
            "llueve": r(llueve), "segundo": r(segundo, 2), "en_ventana": r(f["en_ventana"], 2),
            "reparto_de_fuerza": [r(x, 3) for x in fuerza],
            "duracion_horas": tabla_de_duracion(dur_de[(e, a)], fuerza[2]),
        }
hdi = leer("e_hora_de_inicio.csv")
hora_de_inicio = {e: [int(f[e]) for f in hdi] for e in EPOCAS}

# --- Regla 2, puntos 5 y 6 (como m-0007) ---------------------------------------------------
# Se ven venir: algún VCTS o VCSH sin lluvia aquí en las 3 h antes de que empiece. Contado por
# ánimo, época y si empieza dentro o fuera de la ventana (Santo Domingo lo tuvo que repartir con una
# razón; aquí alcanzan los casos). Con menos de 30 aguaceros en una casilla, vale la del ánimo con
# primavera y monzón juntos.
sv = {(f["epoca"], DE_CSV[f["animo"]], f["en_ventana"] == "True"): f for f in leer("c_se_ven.csv")}


def parte_vista(e, a, dentro, col):
    f = sv.get((e, a, dentro))
    if f and int(f["aguaceros"]) >= 30:
        return float(f[col])
    eps = [x for x in (sv.get((ee, a, dentro)) for ee in ["primavera", "monzon"]) if x]
    n = sum(int(x["aguaceros"]) for x in eps)
    return sum(float(x[col]) * int(x["aguaceros"]) for x in eps) / n if n else 0.0


svi = {(f["epoca"], DE_CSV[f["animo"]]): f for f in leer("c_se_ven_por_animo.csv")}
nl = {(f["epoca"], DE_CSV[f["animo"]]): f for f in leer("c_no_llegan.csv")}
nlh = leer("c_no_llegan_hora.csv")
hora_no_llegan = {}
for a in ANIMOS:
    cuenta = [float(f[NOMBRE_CSV[a]]) for f in nlh]
    if sum(cuenta) < 30:  # de temporal: 6 casos en 21 años; repartido, como en Santo Domingo
        cuenta = [1.0] * 24
    hora_no_llegan[a] = [r(x + 0.1, 2) for x in cuenta]
for a in ANIMOS:
    for e in EPOCAS:
        lluvia_animo[a][e]["se_ven_venir"] = [r(parte_vista(e, a, True, "venir_vc"), 2),
                                              r(parte_vista(e, a, False, "venir_vc"), 2)]
        lluvia_animo[a][e]["se_ven_irse"] = r(svi[(e, a)]["irse_vc"], 2)
        lluvia_animo[a][e]["no_llegan_por_dia"] = r(nl[(e, a)]["no_llegan_por_dia_30km"], 2)
        lluvia_animo[a][e]["no_llegan_hora"] = hora_no_llegan[a]

# Hacia dónde: los rumbos de todos los rayos con rumbo (LTG, LTG DSNT, VC) de abril a septiembre, en ocho abanicos.
rb = {(f["epoca"], f["franja"]): f for f in leer("c_rumbos_rayos.csv")}
CENTRO = {"N": 0, "NE": 45, "E": 90, "SE": 135, "S": 180, "SW": 225, "W": 270, "NW": 315}


def abanicos(franja):
    return [{"centro": c, "ancho": 45, "peso": r((float(rb[("primavera", franja)][k]) + float(rb[("monzon", franja)][k])) / 2)}
            for k, c in CENTRO.items()]


rumbos = [{"desde": 12, "hasta": 22, "abanicos": abanicos("tarde (12-22)")},
          {"desde": 22, "hasta": 12, "abanicos": abanicos("noche (22-12)")}]

# --- Regla 3 ---------------------------------------------------------------------
# La nube es la que ve el ceilómetro del aeropuerto: hasta 12 000 pies (3 700 m) y solo encima;
# no ve las nubes altas ni las torres de lado. Se usa todo lo que ve (nubes_total), no solo lo de
# bajo 3 000 m como en Santo Domingo: en Tucson las bases están más altas.
nc = defaultdict(lambda: [0.0] * 24)
horas_de = defaultdict(int)
for f in leer("n_curva.csv"):
    k = (f["epoca"], DE_CSV[f["animo"]])
    nc[k][int(f["h"])] = float(f["nubes_total"])
    horas_de[k] += int(f["horas"])
curvas = {e: {} for e in EPOCAS}
for e in EPOCAS:
    for a in ANIMOS:
        c = nc[(e, a)]
        if horas_de[(e, a)] < 2000:  # pocos días: se suaviza con las horas de al lado
            c = suavizar(c, 2 if horas_de[(e, a)] < 500 else 1)
        curvas[e][a] = [r(x) for x in c]
nd = {(f["epoca"], DE_CSV[f["animo"]]): f for f in leer("n_desvio.csv")}
desvio_dia, movimiento = {e: {} for e in EPOCAS}, {e: {} for e in EPOCAS}
for e in EPOCAS:
    for a in ANIMOS:
        f = nd[(e, a)]
        if int(f["dias"]) < 30:  # de temporal en primavera y monzón: se usa el del invierno
            f = nd[("invierno", a)]
        q = {n: float(f["dev_total_" + n]) for n in ["p05", "p25", "p50", "p75", "p95", "sd"]}
        t = [[0, r(q["p05"] - 0.05)], [0.05, r(q["p05"])], [0.25, r(q["p25"])], [0.5, r(q["p50"])],
             [0.75, r(q["p75"])], [0.95, r(q["p95"])], [1, r(q["p95"] + 0.05)]]
        desvio_dia[e][a] = t
        hora = float(f["hora_sd_total"])
        movimiento[e][a] = r(math.sqrt(max(hora * hora - q["sd"] * q["sd"], 0.0)))
na = {(f["momento"], f["fuerte"]): f for f in leer("n_aguacero.csv")}


def sobre(m, fuerte=False):
    return float(na[(m, str(fuerte))]["sobre"])


# Lo que sube la nube antes y después de un aguacero, sobre la curva; se le resta lo que ya está
# por encima 6 h antes (los días de tormenta tienen más nube todo el día, y eso no es del aguacero).
base = sobre("-6")
nub_aguacero = {
    "antes": [[-240, 0.0], [-180, r(sobre("-3") - base, 2)], [-120, r(sobre("-2") - base, 2)],
              [-60, r(sobre("-1") - base, 2)], [0, r(sobre("0") - base, 2)]],
    "despues": [[0, r(sobre("101") - base, 2)], [60, r(sobre("101") - base, 2)], [120, r(sobre("102") - base, 2)],
                [180, r(sobre("103") - base, 2)], [240, r(sobre("104") - base, 2)], [360, 0.0]],
    "nivel_lloviendo": r(na[("d", "False")]["nube"], 2), "nivel_lloviendo_fuerte": r(na[("d", "True")]["nube"], 2),
    "rampa_al_empezar_minutos": 20, "rampa_al_terminar_minutos": 60,
}
for k in ("antes", "despues"):
    for p in nub_aguacero[k]:
        p[1] = max(p[1], 0.0)

# --- Regla 4 ---------------------------------------------------------------------
# Normales 1991-2020 de KTUS (m-0012, lugar-y-clima.md). Traen dentro los días de lluvia; la regla
# 4 lee las de un día seco (D-0028). A cada normal se le suma cuánto más caliente (o fresco) es un
# día seco que el día promedio de su mes en el mismo aeropuerto, sin lluvia ni ese día ni el
# anterior (m-0016, t_dia_seco.csv, de dia_seco.py). Reemplaza la corrección de m-0014, que se había
# sacado corriendo la simulación.
normal_min = [4.9, 6.2, 8.9, 11.8, 16.6, 21.7, 24.6, 24.0, 21.3, 15.0, 8.8, 4.7]
normal_max = [19.2, 20.7, 24.3, 28.3, 33.2, 38.4, 37.9, 37.0, 35.1, 30.2, 23.9, 18.6]
ds = leer("t_dia_seco.csv")
seco_max = [float(f["maxima_seco_menos_todos"]) for f in ds]
seco_min = [float(f["minima_seco_menos_todos"]) for f in ds]


def mitad_de_mes(medias):
    """El número de cada mes es el que vale a mitad de mes; entre dos mitades se va en línea recta
    (regla 4, punto 1). Así, la media de un mes es 3/4 de su número más 1/8 de cada vecino, y en un
    mes de pico (junio) queda por debajo de lo medido. Se busca el número de mitad de mes que da de
    media lo medido. Es la misma cuenta en los dos mundos (m-0016)."""
    v = list(medias)
    for _ in range(200):
        v = [(medias[i] - 0.125 * (v[i - 1] + v[(i + 1) % 12])) / 0.75 for i in range(12)]
    return [r(x, 1) for x in v]


maxima = mitad_de_mes([a + b for a, b in zip(normal_max, seco_max)])
minima = mitad_de_mes([a + b for a, b in zip(normal_min, seco_min)])
tc = leer("t_curva.csv")
curva_t = {}
for e in EPOCAS:
    v = [float(f[e]) for f in tc]
    lo, hi = min(v), max(v)
    curva_t[e] = [r((x - lo) / (hi - lo)) for x in v]
anom = defaultdict(dict)
for f in leer("t_aguacero.csv"):
    anom[f["epoca"]][int(f["k"])] = float(f["mean"])
aguacero_t = {}
for e in EPOCAS:
    a = anom[e]
    # Minutos desde que empieza a llover, y grados respecto a un día seco a esa hora. La hora 0
    # mezcla antes y después de la primera gota; se salta, como en Santo Domingo. En Tucson tarda
    # más en volver: a las 12 h sigue 1 a 1.5 °C abajo; se vuelve a 0 a las 18 h.
    aguacero_t[e] = [[-240, 0.0], [-180, r(a[-3], 2)], [-120, r(a[-2], 2)], [-60, r(a[-1], 2)], [0, r(a[-1], 2)],
                     [30, r(a[1], 2)], [60, r(a[1], 2)], [120, r(a[2], 2)], [180, r(a[3], 2)], [240, r(a[4], 2)],
                     [360, r(a[6], 2)], [480, r(a[8], 2)], [720, r(a[12], 2)], [1080, 0.0]]
# Regla 4, punto 5 (D-0030, m-0019): qué parte de ese corte le toca a un aguacero según la hora en
# que empieza. El corte se midió con los que empiezan de 11:00 a 20:00; ahí la curva vale 1 en
# promedio. En el monzón, de noche queda en 0.3 a 0.4: el escalón de 1.5 a 2 °C de las noches de
# Tucson. La primavera tiene pocos aguaceros aislados (de 1 a 11 por hora de inicio) y lleva la
# curva del monzón. El invierno, la suya: de noche, 0 (corte_por_hora.py).
aguacero_por_hora = corte_por_hora.curvas(RAIZ, "tucson", aguacero_t, range(11, 21))
aguacero_por_hora["primavera"] = aguacero_por_hora["monzon"]

# --- Regla 5 ---------------------------------------------------------------------
vv = defaultdict(dict)
for f in leer("v_viento.csv"):
    vv[f["epoca"]][int(f["h"])] = f
viento = {e: {"fuerza": [r(vv[e][h]["media"], 2) for h in range(24)],
              "calma": [r(vv[e][h]["calma"]) for h in range(24)],
              "rumbo": [float(vv[e][h]["rumbo"]) for h in range(24)]} for e in EPOCAS}

config = {
    "nombre": "Tucson",
    "semilla": 20261208,
    # El aeropuerto (ISD 722740-23160). El sitio del demo, los Tucson Mountains, queda a unos
    # 20 km al oeste-noroeste; para el sol da lo mismo.
    "tiempo": {"latitud": 32.1315, "longitud": -110.9564, "horas_respecto_a_utc": -7},
    "clima": {
        "anio_de_partida": 1900,
        "epocas": [{"nombre": e, "meses": MESES_DE[e]} for e in EPOCAS],
        "animos": ANIMOS,
        "reparto_por_mes": reparto,
        "pegado": pegado,
        "lluvia": {
            "ventana": {"desde": VENTANA[0], "hasta": VENTANA[1]},
            "hora_de_inicio": hora_de_inicio,
            "por_animo": lluvia_animo,
            "clases": CLASES,
            "agua_por_mes": AGUA_POR_MES,
            "rayos": {"cerca_km": RAYOS["cerca_km"],
                      "parte": {a: dict(RAYOS["por_epoca"], **({"invierno": RAYOS["invierno_cargado"]}
                                                               if a == "cargado" else {}))
                                for a in ANIMOS}},
            "forma": {
                # Como Santo Domingo, salvo la entrada (más floja: la ligera de Tucson casi no deja
                # agua) y la cola (sin medir: ninguna en primavera, poca en el monzón).
                "entrada_minutos": 5, "nivel_entrada": 0.3,
                "subida_minutos": 10, "nivel_tras_subida": 0.6,
                "fraccion_del_pico": 0.43,
                "cola": {"primavera": 0.0, "monzon": 0.15, "invierno": 0.25}, "nivel_cola": 0.4,
                "entrada_parte_maxima": 0.1, "subida_parte_maxima": 0.15,
                "fuerte_rampa_minutos": 3, "fuerte_dentro_de_recio": 0.4,
                "bajada_minima_minutos": 10,
            },
            "sitio": {
                # Desde cuánto antes se ve venir (primer VC en las 3 h antes) y cuánto se ve al
                # irse (último VC en las 3 h después), c_cuanto_antes_y_despues.csv. Lo más corto,
                # 15 minutos; lo más largo, 3 h y 4 h, como en Santo Domingo.
                "venir_desde_horas": [[0, 0.25], [0.25, 0.6], [0.5, 1.0], [0.75, 1.9], [0.9, 2.8], [1, 3]],
                "rumbos": rumbos,
                "velocidad_llegada_kmh": 10,
                "fuerza_al_venir": [0.3, 0.7],
                "fuerza_al_irse": [0.5, 0.1],
                "vida_al_irse_horas": [[0, 0.25], [0.25, 0.5], [0.5, 1.1], [0.75, 2.0], [0.9, 2.75], [1, 4]],
                # Los que no llegan: una hora la mitad de las veces, dos 4 de cada 5, tres 9 de
                # cada 10 (c_no_llegan_duracion.csv).
                "no_llegan_duracion_horas": [[0, 0.25], [0.5, 1], [0.8, 2], [0.9, 3], [1, 6]],
                # Hacia dónde se mueven: los partes que lo dicen (MOV, 216 en 21 años) apuntan a
                # cualquier lado; la media, débil, hacia el norte. La velocidad no la dice nadie.
                "deriva_rumbo": 0,
                "deriva_kmh": 10,
                "alcance_km": 30,
                "no_llegan_distancia_km": [8, 30],
                "no_llegan_distancia_minima_km": 4,
            },
        },
        "nubes": {
            "curva": curvas,
            "desvio_del_dia": desvio_dia,
            "movimiento": movimiento,
            "nudo_minutos": 60,
            "aguacero": nub_aguacero,
            # Despejado del todo 8 a 9 de cada 10 horas: no hay piso.
            "piso": 0.0, "techo": 1.0,
        },
        "temperatura": {
            "minima_por_mes": minima,
            "maxima_por_mes": maxima,
            "curva": curva_t,
            # Cargado contra tranquilo, en días sin lluvia aquí: 0.2 °C o menos. Queda en 0.
            "animo_en_la_maxima": {e: {"temporal": TEMPORAL_EN_LA_MAXIMA[e]} for e in EPOCAS},
            "desvio_del_dia": DESVIO_TEMPERATURA,
            "arrastre_del_dia": ARRASTRE_TEMPERATURA,
            "aguacero": aguacero_t,
            "aguacero_por_hora": aguacero_por_hora,
        },
        "viento": {
            # El aeropuerto tal cual (Santo Domingo llevaba 0.8 por la ciudad; aquí no hay
            # corrección medida para la sierra).
            "por_epoca": viento,
            # De noche sopla del sureste y de tarde del oeste-noroeste; el giro pasa por el sur y
            # el suroeste, a la ida y a la vuelta (v_viento.csv).
            "rumbo_de_paso": 210,
            # p90 de la hora entre 1.6 y 1.8 veces la media (Santo Domingo, 1.4): 0.55. El rumbo
            # baila más que en Santo Domingo (constancia de tarde 0.3 a 0.6): 30°.
            "movimiento": {"fuerza": 0.55, "rumbo": 30, "nudo_minutos": 20, "calma_rampa_minutos": 10},
            # La hora antes de un aguacero de tarde el viento llega a 1.7 a 2 veces el de costumbre
            # (v_brisa.csv). Los minutos, los de Santo Domingo.
            "brisa": {"antes_minutos": 15, "factor": 2.0, "afloja_minutos": 10},
        },
    },
}

salida = os.path.join(os.path.dirname(__file__), "tucson.json")
with open(salida, "w") as f:
    json.dump(config, f, ensure_ascii=False, indent=1)
    f.write("\n")
print("escrito", os.path.relpath(salida, RAIZ))
