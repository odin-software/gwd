#!/usr/bin/env python3
"""Arma config/darwin.json: el clima de Darwin (aeropuerto YPDN) con la forma de las reglas del clima.

Encargo m-0032. Es la misma forma que santo-domingo.json y tucson.json (D-0022) con los números de
otro lugar, armada igual que armar_tucson.py: el JSON es la configuración y este guion deja escrito
de dónde salió cada número. No se edita el JSON a mano: se cambia aquí y se vuelve a correr.

Fuentes (todas dentro del repositorio):
- vault/construccion/investigacion/m-0032/clima/tablas/*.csv: los conteos de analizar_darwin.py
  sobre los METAR de YPDN 2005-2025 (bajados del IEM; ver bajar_darwin.sh en esa carpeta). Son los
  mismos conteos que los de Tucson (m-0014), con los mismos nombres de tabla.
- Normales 1991-2020 del aeropuerto, de GHCN-Daily (m-0026, lugar-y-clima.md), llevadas a las de un
  día seco con tablas/t_dia_seco.csv.
- tablas/caida_darwin.csv: el corte del aguacero por hora de inicio (como m-0018/m-0019).
Lo que no se pudo medir en Darwin se tomó de Santo Domingo o se puso a mano, y lo dice al lado.
La nota es vault/construccion/investigacion/m-0032/clima-de-darwin.md.

Las épocas: lluvias (dic-mar), retirada (abr), seca (may-sep) y subida (oct-nov). Abril va solo
porque es el mes en que se acaban las lluvias (la mediana del final es el 12 de abril, m-0026):
tiene la mitad de los días cargados de marzo y su lluvia es otra. La subida es la *build-up*: la
lluvia de tarde, con tormentas. Mayo y septiembre van en la seca: los dos dejan menos de 25 mm.

Uso, desde la raíz del repositorio:  python3 demos/demo-03/sim/config/armar_darwin.py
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
TAB = os.path.join(RAIZ, "vault", "construccion", "investigacion", "m-0032", "clima", "tablas")
EPOCAS = ["lluvias", "retirada", "seca", "subida"]
MESES_DE = {"lluvias": [12, 1, 2, 3], "retirada": [4], "seca": [5, 6, 7, 8, 9], "subida": [10, 11]}
ANIMOS = ["tranquilo", "cargado", "temporal"]
NOMBRE_CSV = {"tranquilo": "Tranquilo", "cargado": "Cargado", "temporal": "De temporal"}
DE_CSV = {v: k for k, v in NOMBRE_CSV.items()}
VENTANA = (12, 20)  # la ventana de la tarde de Darwin: de 12:00 a 20:00 (Tucson 13-22, Santo Domingo 11-19)

# --- Ajustes: lo que no sale de un conteo directo -------------------------------------------
# Los METAR de Australia no traen la lluvia de la hora (no hay grupo P), así que, como en Santo
# Domingo (m-0009), los picos son un ajuste y el agua del mes se cuadra con la lluvia diaria. Se
# parte de las clases de Santo Domingo, que también es trópico húmedo. Lo fuerte dura al menos una
# hora: en Darwin el 20 % de los episodios que llegan a fuerte (+RA, +TSRA) duran una hora o menos y
# el 43 % dos o menos (e_episodios.csv), entre Tucson y Santo Domingo.
CLASES = [
    {"nombre": "ligera", "pico": [0.05, 0.8], "duracion_minima_horas": 0},
    {"nombre": "moderada", "pico": [3, 8], "duracion_minima_horas": 0},
    {"nombre": "fuerte", "pico": [30, 60], "duracion_minima_horas": 1,
     "lo_fuerte_minutos": [15, 40], "recio_minutos": [40, 120], "nivel_recio": 9},
]
FUERTE_MINIMA_HORAS = 1
# Regla 2, punto 7: el agua por mes, puesta para que la simulación dé la lluvia de 1991-2020 de
# GHCN (m-0026: ene 471, feb 412, mar 314, abr 105, may 21, jun 2, jul 1, ago 1, sep 14, oct 69,
# nov 144, dic 279 mm). Se buscó corriendo cmd/medir-clima 100 años. Como el número de cada mes
# vale a mitad de mes y se pasa en línea recta al vecino, el de junio a agosto, bajo, llega a mayo y
# a septiembre, y el de abril, alto, a marzo y mayo.
AGUA_POR_MES = [1.1, 1.42, 1.13, 0.71, 1.09, 0.22, 0.23, 0.06, 0.85, 0.58, 0.82, 1.07]
# Regla 4, punto 3: cuánto baja la máxima un día de temporal. Sin lluvia no hay días de temporal
# para contarlo (2 a 7 por época en 21 años); se ajusta para que la máxima media de cada mes dé la
# normal, con el corte del aguacero aparte (como Santo Domingo y Tucson).
TEMPORAL_EN_LA_MAXIMA = {"lluvias": -1.0, "retirada": -1.0, "seca": -1.0, "subida": -1.0}
# Regla 4, punto 4: cuánto se corre un día. Con D, la dispersión de un día es D/√3. La máxima de
# un día tranquilo sin lluvia se aparta de su quincena 1.1 a 1.2 °C en lluvias, retirada y subida,
# y 1.5 en la seca; la mínima, 1.4 a 1.6 y 2.2 (t_desvio_del_dia.csv): D = 2 y, en la seca, 3.
DESVIO_TEMPERATURA = {"lluvias": 2.0, "retirada": 2.0, "seca": 3.0, "subida": 2.0}
# Regla 4, punto 4: cuánto arrastra hoy lo que se corrió ayer. La máxima de un día se parece a la
# de ayer con correlación 0.6 en lluvias y retirada, 0.7 en la seca y 0.4 en la subida (GHCN
# 2005-2025, todos los días). El arrastre es uno para todo el año: 0.6.
ARRASTRE_TEMPERATURA = 0.6
# Regla 2, punto 7, el de los rayos (D-0028): qué parte de los aguaceros, de aquí y de cerca, trae
# rayos. Los METAR de Darwin no traen LTG; se cuenta la tormenta (TS encima o VCTS en las
# cercanías). Se ajusta para que las tardes con tormenta y lluvia aquí den las de la estación
# (r_rayos_por_mes.csv, 2005-2025): de 7 a 9 al mes de noviembre a marzo, 2.7 en abril y octubre,
# casi ninguna de mayo a septiembre. Cerca es a menos de 16 km, la vara del VC.
RAYOS = {"cerca_km": 16,
         "parte": {"tranquilo": {"lluvias": 0.17, "retirada": 0.13, "seca": 0.05, "subida": 0.2},
                   "cargado": {"lluvias": 0.3, "retirada": 0.22, "seca": 0.1, "subida": 0.4},
                   "temporal": {"lluvias": 0.3, "retirada": 0.22, "seca": 0.1, "subida": 0.4}}}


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
# Tucson, con medio caso de más en cada casilla.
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
dur_de = defaultdict(list)
for f in leer("e_episodios.csv"):
    if f["animo"]:
        dur_de[(f["epoca"], DE_CSV[f["animo"]])].append(float(f["dur_min"]))
NUDOS_HORAS = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 9, 12]


def tabla_de_duracion(d, f_fuerte):
    """La de Santo Domingo y Tucson: los fuertes duran al menos FUERTE_MINIMA_HORAS, y por debajo
    la tabla lleva más cortos para que, contando todos, la parte que dura hasta cada hora sea la
    medida."""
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
        # El segundo aguacero: los episodios de un día de ese ánimo, menos uno. Los días de temporal
        # de las lluvias traen 3 episodios en promedio y la forma admite dos: queda en 1 (lo que
        # falta de agua lo pone agua_por_mes).
        segundo = min(1.0, max(0.0, len(dur_de[(e, a)]) / dias / llueve - 1))
        fuerza = [float(f["ligera"]), float(f["moderada"]), float(f["fuerte"])]
        lluvia_animo[a][e] = {
            "llueve": r(llueve), "segundo": r(segundo, 2), "en_ventana": r(f["en_ventana"], 2),
            "reparto_de_fuerza": [r(x, 3) for x in fuerza],
            "duracion_horas": tabla_de_duracion(dur_de[(e, a)], fuerza[2]),
        }
hdi = leer("e_hora_de_inicio.csv")
hora_de_inicio = {e: [int(f[e]) for f in hdi] for e in EPOCAS}

# --- Regla 2, puntos 5 y 6 ---------------------------------------------------------------
# Se ven venir: algún VCSH o VCTS sin lluvia aquí en las 3 h antes de que empiece, por ánimo,
# época y si empieza dentro o fuera de la ventana. Con menos de 30 aguaceros en una casilla, vale la
# del ánimo con todas las épocas juntas.
sv = {(f["epoca"], DE_CSV[f["animo"]], f["en_ventana"] == "True"): f for f in leer("c_se_ven.csv")}


def parte_vista(e, a, dentro, col):
    f = sv.get((e, a, dentro))
    if f and int(f["aguaceros"]) >= 30:
        return float(f[col])
    eps = [x for x in (sv.get((ee, a, dentro)) for ee in EPOCAS) if x]
    n = sum(int(x["aguaceros"]) for x in eps)
    return sum(float(x[col]) * int(x["aguaceros"]) for x in eps) / n if n else 0.0


svi = {(f["epoca"], DE_CSV[f["animo"]]): f for f in leer("c_se_ven_por_animo.csv")}
nl = {(f["epoca"], DE_CSV[f["animo"]]): f for f in leer("c_no_llegan.csv")}
nlh = leer("c_no_llegan_hora.csv")
hora_no_llegan = {}
for a in ANIMOS:
    cuenta = [float(f[NOMBRE_CSV[a]]) for f in nlh]
    if sum(cuenta) < 30:
        cuenta = [1.0] * 24
    hora_no_llegan[a] = [r(x + 0.1, 2) for x in cuenta]
for a in ANIMOS:
    for e in EPOCAS:
        lluvia_animo[a][e]["se_ven_venir"] = [r(parte_vista(e, a, True, "venir_vc"), 2),
                                              r(parte_vista(e, a, False, "venir_vc"), 2)]
        lluvia_animo[a][e]["se_ven_irse"] = r(svi[(e, a)]["irse_vc"], 2)
        # Los de 16 km por 3.5 para llegar a 30 km, como en Tucson (el área).
        lluvia_animo[a][e]["no_llegan_por_dia"] = r(nl[(e, a)]["no_llegan_por_dia_30km"], 2)
        lluvia_animo[a][e]["no_llegan_hora"] = hora_no_llegan[a]

# Hacia dónde: los METAR de Darwin no dicen dónde están las tormentas (no hay LTG con rumbo).
# Sin verificar: de tarde, las tormentas de la subida nacen tierra adentro, al sur y al este, y
# llegan a la costa; de noche, la lluvia del monzón viene del mar, del oeste y el noroeste (el
# viento de las lluvias sopla del oeste-noroeste a toda hora, v_viento.csv).
rumbos = [
    {"desde": 12, "hasta": 22, "abanicos": [{"centro": 90, "ancho": 45, "peso": 0.3},
                                            {"centro": 135, "ancho": 45, "peso": 0.3},
                                            {"centro": 180, "ancho": 45, "peso": 0.15},
                                            {"centro": 292, "ancho": 45, "peso": 0.25}]},
    {"desde": 22, "hasta": 12, "abanicos": [{"centro": 270, "ancho": 45, "peso": 0.35},
                                            {"centro": 315, "ancho": 45, "peso": 0.35},
                                            {"centro": 0, "ancho": 45, "peso": 0.15},
                                            {"centro": 90, "ancho": 45, "peso": 0.15}]},
]

# --- Regla 3 ---------------------------------------------------------------------
# La nube es todo lo que reporta el parte (nubes_total), como en Tucson. En Darwin la da un
# observador; no se separó lo alto de lo bajo.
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
        if int(f["dias"]) < 30:  # de temporal fuera de las lluvias: se usa el de las lluvias
            f = nd[("lluvias", a)]
        q = {n: float(f["dev_total_" + n]) for n in ["p05", "p25", "p50", "p75", "p95", "sd"]}
        t = [[0, r(q["p05"] - 0.05)], [0.05, r(q["p05"])], [0.25, r(q["p25"])], [0.5, r(q["p50"])],
             [0.75, r(q["p75"])], [0.95, r(q["p95"])], [1, r(q["p95"] + 0.05)]]
        desvio_dia[e][a] = t
        hora = float(f["hora_sd_total"])
        movimiento[e][a] = r(math.sqrt(max(hora * hora - q["sd"] * q["sd"], 0.0)))
na = {(f["momento"], f["fuerte"]): f for f in leer("n_aguacero.csv")}


def sobre(m, fuerte=False):
    return float(na[(m, str(fuerte))]["sobre"])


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
# Normales 1991-2020 del aeropuerto (GHCN, m-0026). Traen dentro los días de lluvia; la regla 4
# lee las de un día seco (D-0028). A cada normal se le suma cuánto más caliente (o fresco) es un
# día seco que el día promedio de su mes, sin lluvia ni ese día ni el anterior (t_dia_seco.csv). En
# enero un día seco tiene la mínima 2 °C más alta: sin lluvia de noche, no refresca.
normal_min = [25.1, 25.1, 24.9, 24.2, 22.3, 20.0, 19.3, 19.8, 22.9, 24.8, 25.4, 25.5]
normal_max = [31.9, 31.7, 32.3, 33.0, 32.3, 31.1, 31.1, 31.9, 33.1, 33.7, 33.7, 33.0]
ds = leer("t_dia_seco.csv")
seco_max = [float(f["maxima_seco_menos_todos"]) for f in ds]
seco_min = [float(f["minima_seco_menos_todos"]) for f in ds]
# Con solo eso, la mínima media de los meses de lluvia salía de 0.5 a 0.8 °C alta (enero 25.9
# contra 25.1): en la estación la lluvia de la noche enfría la madrugada más de lo que la
# simulación la enfría (el corte de un aguacero de noche vale la mitad o menos del de la tarde,
# aguacero_por_hora). Puede ser también la forma de contar los días de GHCN en Australia, de 9 a 9
# de la mañana (sin verificar). Se resta lo que sobraba, medido con cmd/medir-clima 100 años.
AJUSTE_MINIMA = [-0.8, -0.5, 0.0, 0.3, 0.3, 0.1, 0.0, 0.1, 0.3, 0.0, -0.6, -0.6]


def mitad_de_mes(medias):
    """El número de cada mes vale a mitad de mes y entre dos mitades se va en línea recta (regla
    4, punto 1). Se busca el número de mitad de mes que da de media lo medido (m-0016)."""
    v = list(medias)
    for _ in range(200):
        v = [(medias[i] - 0.125 * (v[i - 1] + v[(i + 1) % 12])) / 0.75 for i in range(12)]
    return [r(x, 1) for x in v]


maxima = mitad_de_mes([a + b for a, b in zip(normal_max, seco_max)])
minima = mitad_de_mes([a + b + c for a, b, c in zip(normal_min, seco_min, AJUSTE_MINIMA)])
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
    a = {k: min(x, 0.0) for k, x in anom[e].items()}
    # Minutos desde que empieza a llover, y grados respecto a un día seco a esa hora. Como en
    # Tucson, sin la hora 0. En la seca, a las 6 h ya está más caliente que un día seco (pocos casos,
    # 100): lo de encima de cero queda en cero.
    aguacero_t[e] = [[-240, 0.0], [-180, r(a[-3], 2)], [-120, r(a[-2], 2)], [-60, r(a[-1], 2)], [0, r(a[-1], 2)],
                     [30, r(a[1], 2)], [60, r(a[1], 2)], [120, r(a[2], 2)], [180, r(a[3], 2)], [240, r(a[4], 2)],
                     [360, r(a[6], 2)], [480, r(a[8], 2)], [720, r(a[12], 2)], [1080, 0.0]]


def corte_por_hora_de(ruta, perfiles, ventana):
    """La cuenta de motor/clima/corte_por_hora.py (curvas), leyendo la caída de Darwin de
    m-0032/clima/tablas en vez de vault/recursos/m-0018. Misma regla: para cada hora, el número
    que, por el corte de la configuración, más se parece a lo medido con las horas de al lado,
    dividido por lo de la ventana con que se midió el corte; lo negativo vale 0."""
    d = {}
    with open(ruta, newline="") as f:
        for fila in csv.DictReader(f):
            d[(fila["epoca"], int(fila["inicio"][1:]), int(fila["k"]))] = (float(fila["anomalia"]), int(fila["casos"]))
    out = {}
    for e, perfil in perfiles.items():
        def ajuste(horas):
            num = den = 0.0
            for h in horas:
                for k in corte_por_hora.K:
                    if (e, h, k) in d:
                        x, n = d[(e, h, k)]
                        p = corte_por_hora._valor(perfil, 60 * k)
                        num += n * p * x
                        den += n * p * p
            return num / den if den else 0.0

        ref = ajuste(ventana)
        out[e] = [round(max(0.0, ajuste([(h - 1) % 24, h, (h + 1) % 24]) / ref), 2) if ref > 0 else 1.0
                  for h in range(24)]
    return out


# Regla 4, punto 5: qué parte del corte le toca a un aguacero según la hora en que empieza. El
# corte se midió con los que empiezan de 11:00 a 20:00. La seca y la retirada tienen pocos
# aguaceros aislados por hora (de 0 a 10): llevan la curva de las lluvias y de la subida.
aguacero_por_hora = corte_por_hora_de(os.path.join(TAB, "caida_darwin.csv"), aguacero_t, range(11, 21))
aguacero_por_hora["retirada"] = aguacero_por_hora["lluvias"]
aguacero_por_hora["seca"] = aguacero_por_hora["subida"]

# --- Regla 5 ---------------------------------------------------------------------
vv = defaultdict(dict)
for f in leer("v_viento.csv"):
    vv[f["epoca"]][int(f["h"])] = f
viento = {e: {"fuerza": [r(vv[e][h]["media"], 2) for h in range(24)],
              "calma": [r(vv[e][h]["calma"]) for h in range(24)],
              "rumbo": [float(vv[e][h]["rumbo"]) for h in range(24)]} for e in EPOCAS}

config = {
    "nombre": "Darwin",
    "semilla": 20261212,
    # Fogg Dam, unos 60 km al este-sureste del aeropuerto, donde está el rincón del demo. El clima
    # es el del aeropuerto (YPDN, GHCN ASN00014015); para el sol da casi lo mismo.
    "tiempo": {"latitud": -12.57, "longitud": 131.31, "horas_respecto_a_utc": 9.5},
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
            "rayos": {"cerca_km": RAYOS["cerca_km"], "parte": RAYOS["parte"]},
            "forma": {
                # Como Santo Domingo. La cola, la lluvia floja que sigue a un aguacero, se pone a mano
                # (sin medir): larga en las lluvias, donde el monzón deja lluvia pareja después de las
                # tormentas; corta en la seca.
                "entrada_minutos": 5, "nivel_entrada": 0.8,
                "subida_minutos": 10, "nivel_tras_subida": 0.6,
                "fraccion_del_pico": 0.43,
                "cola": {"lluvias": 0.3, "retirada": 0.2, "seca": 0.1, "subida": 0.15}, "nivel_cola": 0.6,
                "entrada_parte_maxima": 0.1, "subida_parte_maxima": 0.15,
                "fuerte_rampa_minutos": 3, "fuerte_dentro_de_recio": 0.4,
                "bajada_minima_minutos": 10,
            },
            "sitio": {
                # Desde cuánto antes se ve venir (primer VC en las 3 h antes) y cuánto se ve al
                # irse (último VC en las 3 h después), c_cuanto_antes_y_despues.csv.
                "venir_desde_horas": [[0, 0.25], [0.25, 0.5], [0.5, 1.2], [0.75, 2.5], [0.9, 2.9], [1, 3]],
                "rumbos": rumbos,
                "velocidad_llegada_kmh": 10,
                "fuerza_al_venir": [0.3, 0.7],
                "fuerza_al_irse": [0.5, 0.1],
                "vida_al_irse_horas": [[0, 0.25], [0.25, 1.0], [0.5, 1.8], [0.75, 2.5], [0.9, 3.0], [1, 4]],
                # Los que no llegan: una hora la mitad de las veces, dos 4 de cada 5, tres 9 de
                # cada 10 (c_no_llegan_duracion.csv), igual que Tucson.
                "no_llegan_duracion_horas": [[0, 0.25], [0.5, 1], [0.8, 2], [0.9, 3], [1, 6]],
                # Hacia dónde se mueven: sin verificar. Las líneas de tormenta de Darwin vienen del
                # este y se mueven al oeste (m-0026, "sin verificar").
                "deriva_rumbo": 270,
                "deriva_kmh": 15,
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
            "piso": 0.0, "techo": 1.0,
        },
        "temperatura": {
            "minima_por_mes": minima,
            "maxima_por_mes": maxima,
            "curva": curva_t,
            "animo_en_la_maxima": {e: {"temporal": TEMPORAL_EN_LA_MAXIMA[e]} for e in EPOCAS},
            "desvio_del_dia": DESVIO_TEMPERATURA,
            "arrastre_del_dia": ARRASTRE_TEMPERATURA,
            "aguacero": aguacero_t,
            "aguacero_por_hora": aguacero_por_hora,
        },
        "viento": {
            # El aeropuerto tal cual (v_viento.csv): en las lluvias, del oeste-noroeste a toda hora;
            # en la seca, del sureste de noche y de mañana, y del norte de tarde (la brisa del mar);
            # en la subida, del este de mañana y del noroeste de tarde.
            "por_epoca": viento,
            # Los giros de las cuatro épocas juntas van del sur-suroeste (215) por el oeste, el
            # norte y el este hasta el sur (194); nunca cruzan entre 194 y 215. El rumbo de paso es
            # el opuesto a ese hueco: 25.
            "rumbo_de_paso": 25,
            # El p90 de la hora es 1.4 a 1.5 veces la media de tarde y 1.8 de noche (Santo Domingo
            # 1.4 con 0.3; Tucson 1.6 a 1.8 con 0.55): 0.4. La constancia del rumbo de tarde, 0.4 a
            # 0.7: 25°.
            "movimiento": {"fuerza": 0.4, "rumbo": 25, "nudo_minutos": 20, "calma_rampa_minutos": 10},
            # La hora antes de un aguacero el viento llega a 1.1 a 1.2 veces el de costumbre en la
            # mediana, 1.25 en promedio (v_brisa.csv), mucho menos que en Tucson (1.7 a 2).
            "brisa": {"antes_minutos": 15, "factor": 1.25, "afloja_minutos": 10},
        },
    },
}

salida = os.path.join(os.path.dirname(__file__), "darwin.json")
with open(salida, "w") as f:
    json.dump(config, f, ensure_ascii=False, indent=1)
    f.write("\n")
print("escrito", os.path.relpath(salida, RAIZ))
