#!/usr/bin/env python3
"""Arma config/santo-domingo.json con los números de las reglas del clima.

La configuración es el archivo JSON; este guion solo deja escrito de dónde salió cada número
la primera vez. Si alguien cambia un número a mano en el JSON, vale el JSON.

Fuentes (todas dentro del repositorio):
- vault/demos/demo-01-reglas-del-clima.md, segunda parte (tablas copiadas abajo a mano).
- vault/recursos/clima-santo-domingo/nubes/p1_curva_por_animo_y_hora.csv (curva de nubes).
- vault/recursos/clima-santo-domingo/nubes/p2_*.csv (cuánto se corre un día y una hora).
- vault/recursos/clima-santo-domingo/estaciones/q2_episodios.csv (hora en que empiezan).
- vault/recursos/clima-santo-domingo/estaciones/q5_*.csv (viento por hora, por 0.8).
- vault/recursos/clima-santo-domingo/estaciones/q6_*.csv (curva de temperatura y aguacero).
- vault/recursos/clima-santo-domingo/estaciones/q11_temperatura_dia_seco.csv (día seco, m-0016).
- vault/fuentes/clima-de-santo-domingo.md (normales 1991-2020, copiadas abajo).
- vault/recursos/m-0018/caida_santo_domingo.csv (el corte del aguacero por hora, m-0019; ver
  motor/clima/corte_por_hora.py).

Uso, desde la raíz del repositorio:  python3 demos/demo-01/sim/config/armar_santo_domingo.py
"""
import csv
import json
import math
import os
import sys
from collections import Counter

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))

# La curva del corte por hora es del clima, no de un lugar: vive en motor/clima (A-0002).
sys.dont_write_bytecode = True  # que importar corte_por_hora no deje __pycache__ en motor/clima/
sys.path.insert(0, os.path.join(RAIZ, "motor", "clima"))
import corte_por_hora  # noqa: E402
REC = os.path.join(RAIZ, "vault", "recursos", "clima-santo-domingo")
EPOCAS = ["seca", "lluvias"]
ANIMOS = ["tranquilo", "cargado", "temporal"]
NOMBRE_CSV = {"tranquilo": "Tranquilo", "cargado": "Cargado", "temporal": "De temporal"}


def leer(ruta):
    with open(os.path.join(REC, ruta), newline="") as f:
        return list(csv.reader(f))


def r(x, n=3):
    return round(x, n)


# --- Regla 1 ---------------------------------------------------------------------
reparto = [  # tranquilo, cargado, temporal (por ciento), ene..dic
    [67, 24, 9], [64, 26, 10], [70, 21, 9], [60, 29, 11], [56, 28, 16], [61, 28, 11],
    [49, 45, 7], [44, 46, 10], [40, 49, 10], [37, 50, 13], [46, 42, 12], [58, 34, 8],
]
pegado = {
    "seca": [[1.13, 0.78, 0.78], [0.81, 1.48, 0.89], [0.70, 1.11, 2.89]],
    "lluvias": [[1.30, 0.80, 0.55], [0.77, 1.32, 0.91], [0.74, 0.71, 3.27]],
}

# --- Regla 2, puntos 1 a 4 ---------------------------------------------------------
llueve = {"tranquilo": (0.13, 0.19), "cargado": (0.61, 0.59), "temporal": (0.77, 0.89)}
ventana = {"tranquilo": (0.26, 0.15), "cargado": (0.77, 0.73), "temporal": (0.49, 0.44)}
fuerza = {  # ligera, moderada, fuerte; seca y lluvias
    "tranquilo": ([81, 17, 1], [76, 21, 3]),
    "cargado": ([64, 27, 9], [54, 33, 13]),
    "temporal": ([60, 28, 13], [44, 32, 24]),
}
FUERTE_MINIMA_HORAS = 2  # "Los que llegan a fuerte son los largos: 2 horas o más" (regla 2)

# --- Cuántos aguaceros y cuánto duran (encargo m-0009) --------------------------------------
# Hasta m-0009 la duración era una tabla armada por Claude con la mediana y la parte que pasa
# de 3 horas de cada ánimo, y daba aguaceros más largos que los que cuenta la estación. Ahora
# sale de los mismos episodios con que la estación cuenta la duración (q2_episodios.csv, m-0002:
# lluvia seguida, un hueco seco de menos de 60 minutos no corta), cada uno con el ánimo del día
# en que empieza (dias_animo.csv, m-0003). Sumando los ánimos da lo que mide la estación.
dia_animo = {}
dias_de = Counter()
for f in leer("animos/dias_animo.csv")[1:]:
    a = [k for k, v in NOMBRE_CSV.items() if v == f[2]][0]
    dia_animo[f[0]] = a
    dias_de[(a, f[1])] += 1
dur_de = {(a, e): [] for a in ANIMOS for e in EPOCAS}
_ep = leer("estaciones/q2_episodios.csv")
for f in _ep[1:]:
    fecha, e = f[_ep[0].index("inicio")][:10], f[_ep[0].index("epoca")]
    if fecha in dia_animo:
        a = dia_animo[fecha]
        dur_de[(a, e)].append(float(f[_ep[0].index("dur_min")]))

# Cuántos aguaceros por día: la simulación da uno o dos a los días con lluvia (llueve, de la
# regla), así que "segundo" sale de los episodios por día de la estación. Con más de dos por
# día con lluvia (temporal en lluvias: 1.86 por día del ánimo entre 0.89 de días con lluvia de
# la regla da 2.09), se queda en 1 y falta un poco.
segundo = {a: tuple(r(min(1.0, max(0.0, len(dur_de[(a, e)]) / dias_de[(a, e)] / llueve[a][i] - 1)), 2)
                    for i, e in enumerate(EPOCAS)) for a in ANIMOS}

# La tabla de cuantiles [parte, horas] lleva la parte de los episodios que dura hasta cada una de
# estas horas. Entre dos puntos la simulación va en línea recta. Lo más corto, 15 minutos (de
# chief-of-staff); lo más largo, lo más largo medido, sin pasar de 18 horas (un aguacero no
# puede durar más de un día: la simulación solo mira el de ayer y el de hoy).
NUDOS_HORAS = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 9, 12]


def tabla_de_duracion(d, f_fuerte):
    """Los que llegan a fuerte duran al menos FUERTE_MINIMA_HORAS: la simulación sortea la
    duración de la tabla y a los fuertes la sube a ese mínimo. Para que, contando todos, la parte
    que dura hasta una hora sea la medida, la tabla lleva más cortos: por debajo del mínimo, la
    parte medida dividida entre la de los que no son fuertes."""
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
        t.append([r(p), h])
    t.append([1, max(t[-1][1] + 0.5, min(18.0, math.ceil(max(d) / 30) / 2))])
    return t


duracion = {a: tuple(tabla_de_duracion(dur_de[(a, e)], fuerza[a][i][2] / 100) for i, e in enumerate(EPOCAS))
            for a in ANIMOS}

episodios = leer("estaciones/q2_episodios.csv")
cab = episodios[0]
i_ep, i_h = cab.index("epoca"), cab.index("hora_inicio")
cuenta = Counter((f[i_ep], int(f[i_h])) for f in episodios[1:])
hora_de_inicio = {e: [cuenta[(e, h)] for h in range(24)] for e in EPOCAS}

# --- Regla 2, puntos 5 y 6: medido por m-0007 (reglas, "Dónde están y cómo se mueven") ----
# Se ven venir, por ánimo (seca, lluvias); cargado y temporal: el medio del tramo medido.
ven_venir = {"tranquilo": (0.07, 0.07), "cargado": (0.47, 0.47), "temporal": (0.30, 0.30)}
# Por hora: de tarde se ve venir el 56 %, de noche el 10 %. No está contado por ánimo y hora a
# la vez; chief-of-staff supone que la razón tarde/noche (5.6) es la misma en todos los ánimos y
# reparte el número del ánimo entre dentro y fuera de la ventana para que el total dé igual.
def venir_partido(p, w):
    k = p / (0.56 * w + 0.10 * (1 - w))
    return [r(min(1.0, 0.56 * k)), r(min(1.0, 0.10 * k))]
se_ven_irse = {"tranquilo": 1 / 7, "cargado": 1 / 3, "temporal": 0.3}
# Los que no llegan, por día, ya multiplicados por 3.5 (alcance de 30 km).
no_llegan = {"tranquilo": (0.18, 0.14), "cargado": (1.9, 1.5), "temporal": (0.9, 0.7)}
# A qué horas empiezan los que no llegan (24 pesos), armados con lo medido:
# tranquilo: 6 de cada 10 de madrugada y temprano (0 a 9 h), nunca de 12 a 19, el resto en las
# horas que quedan; cargado: la mitad de 14 a 17, un cuarto antes y un cuarto después;
# temporal: repartido.
def pesos_hora(tramos):
    p = [0.0] * 24
    for desde, hasta, parte in tramos:
        for h in range(desde, hasta):
            p[h] += parte / (hasta - desde)
    return [r(x, 4) for x in p]
hora_no_llegan = {
    "tranquilo": pesos_hora([(0, 9, 0.6), (9, 12, 0.2), (19, 24, 0.2)]),
    "cargado": pesos_hora([(0, 14, 0.25), (14, 17, 0.5), (17, 24, 0.25)]),
    "temporal": pesos_hora([(0, 24, 1.0)]),
}
# Hacia dónde están: de tarde y al anochecer (12 a 22 h) 6 de cada 10 entre el noroeste y el
# noreste; el resto, de chief-of-staff, entre el este y el sur (casi nunca al oeste). De noche y
# de madrugada, sobre el mar, al sur; un poco hacia el este, también de chief-of-staff.
rumbos = [
    {"desde": 12, "hasta": 22, "abanicos": [{"centro": 0, "ancho": 90, "peso": 0.6},
                                            {"centro": 135, "ancho": 90, "peso": 0.4}]},
    {"desde": 22, "hasta": 12, "abanicos": [{"centro": 180, "ancho": 90, "peso": 0.8},
                                            {"centro": 90, "ancho": 90, "peso": 0.2}]},
]

# --- Regla 3 ---------------------------------------------------------------------
p1 = leer("nubes/p1_curva_por_animo_y_hora.csv")
c1 = p1[0]
curvas = {e: {a: [0.0] * 24 for a in ANIMOS} for e in EPOCAS}
for f in p1[1:]:
    e, a, h = f[c1.index("epoca")], f[c1.index("animo")], int(f[c1.index("h")])
    for k, v in NOMBRE_CSV.items():
        if v == a:
            curvas[e][k][h] = r(float(f[c1.index("nubes_bajas")]))

p2d = leer("nubes/p2_cuanto_se_aparta_un_dia.csv")
cd = p2d[0]
p2h = leer("nubes/p2_variacion_de_una_hora.csv")
desvio_dia, movimiento = {e: {} for e in EPOCAS}, {e: {} for e in EPOCAS}
for f in p2d[1:]:
    e, a = f[0], f[1]
    k = [k for k, v in NOMBRE_CSV.items() if v == a][0]
    q = {n: float(f[cd.index("bajas_" + n)]) for n in ["p05", "p25", "p50", "p75", "p95", "sd"]}
    # Los extremos (parte 0 y 1) se alargan 0.05 más allá de los percentiles 5 y 95.
    desvio_dia[e][k] = [[0, r(q["p05"] - 0.05)], [0.05, q["p05"]], [0.25, q["p25"]], [0.5, q["p50"]],
                        [0.75, q["p75"]], [0.95, q["p95"]], [1, r(q["p95"] + 0.05)]]
    hora = [float(g[2]) for g in p2h[1:] if g[0] == e and g[1] == a][0]
    # Una hora se aparta 'hora' en total; el día ya pone 'sd'. Lo que se mueve dentro del día
    # es el resto: raíz de la diferencia de los cuadrados.
    movimiento[e][k] = r(math.sqrt(max(hora * hora - q["sd"] * q["sd"], 0.0)))

# --- Regla 4 ---------------------------------------------------------------------
# Las normales 1991-2020 de la ciudad traen dentro los días de lluvia. La regla 4 lee las de un día
# seco (D-0028): a cada normal se le suma cuánto más caliente (o fresco) es un día seco que el día
# promedio de su mes en el aeropuerto, sin lluvia ni ese día ni el anterior (m-0016,
# estaciones/q11_temperatura_dia_seco.csv, de dia_seco.py).
normal_max = [30.0, 30.0, 30.5, 30.9, 31.3, 31.9, 32.2, 32.3, 32.4, 32.0, 31.3, 30.6]
normal_min = [21.2, 21.2, 21.7, 22.5, 23.5, 24.2, 24.2, 24.3, 24.1, 23.8, 22.9, 21.9]
q11 = leer("estaciones/q11_temperatura_dia_seco.csv")
c11 = q11[0]
seco_max = [float(f[c11.index("maxima_seco_menos_todos")]) for f in q11[1:]]
seco_min = [float(f[c11.index("minima_seco_menos_todos")]) for f in q11[1:]]


def mitad_de_mes(medias):
    """El número de cada mes es el que vale a mitad de mes; entre dos mitades se va en línea recta
    (regla 4, punto 1). Así, la media de un mes es 3/4 de su número más 1/8 de cada vecino, y en un
    mes de pico (junio en Tucson) queda por debajo de lo medido. Se busca el número de mitad de mes
    que da de media lo medido. Es la misma cuenta en los dos mundos (m-0016)."""
    v = list(medias)
    for _ in range(200):
        v = [(medias[i] - 0.125 * (v[i - 1] + v[(i + 1) % 12])) / 0.75 for i in range(12)]
    return [r(x, 1) for x in v]


maxima = mitad_de_mes([a + b for a, b in zip(normal_max, seco_max)])
minima = mitad_de_mes([a + b for a, b in zip(normal_min, seco_min)])
q6 = leer("estaciones/q6_temperatura_por_hora.csv")
c6 = q6[0]
curva_t = {}
for e in EPOCAS:
    v = [float(f[c6.index("media_" + e)]) for f in q6[1:]]
    lo, hi = min(v), max(v)
    curva_t[e] = [r((x - lo) / (hi - lo)) for x in v]
q6c = leer("estaciones/q6_aguacero_de_dia_compuesto.csv")
anom = {e: {} for e in EPOCAS}
for f in q6c[3:]:
    anom[f[0]][int(f[1])] = float(f[2])
aguacero_t = {}
for e in EPOCAS:
    a = anom[e]
    # Minutos desde que empieza a llover, y grados respecto a un día seco. La hora 0 del conteo
    # mezcla antes y después de la primera gota; se salta. Después de 6 h se vuelve a 0 a las 12 h.
    aguacero_t[e] = [[-240, 0.0], [-180, a[-3]], [-120, a[-2]], [-60, a[-1]], [0, a[-1]],
                     [30, a[1]], [60, a[1]], [120, a[2]], [180, a[3]], [240, a[4]],
                     [300, a[5]], [360, a[6]], [720, 0.0]]
# Regla 4, punto 5 (D-0030, m-0019): qué parte de ese corte le toca a un aguacero según la hora en
# que empieza. El corte se midió con los que empiezan de 9:00 a 17:00; ahí la curva vale 1 en
# promedio. De noche y de madrugada vale 0: en la estación, un aguacero que empieza de 22:00 a
# 5:00 no baja la temperatura (corte_por_hora.py).
aguacero_por_hora = corte_por_hora.curvas(RAIZ, "santo-domingo", aguacero_t, range(9, 18))

# --- Regla 5 ---------------------------------------------------------------------
q5f = leer("estaciones/q5_viento_fuerza_por_hora.csv")
c5 = q5f[0]
q5r = leer("estaciones/q5_viento_rumbo_medio.csv")
viento = {}
for e in EPOCAS:
    viento[e] = {
        "fuerza": [r(float(f[c5.index("mean_" + e)]) * 0.8, 2) for f in q5f[1:]],
        "calma": [r(float(f[c5.index("pct_calma_" + e)]) / 100) for f in q5f[1:]],
        "rumbo": [float(f[1 if e == "lluvias" else 2]) for f in q5r[3:]],
    }

config = {
    "nombre": "Santo Domingo",
    "semilla": 20261208,
    "tiempo": {"latitud": 18.4733, "longitud": -69.8706, "horas_respecto_a_utc": -4},
    "clima": {
        "anio_de_partida": 1900,
        "epocas": [{"nombre": "seca", "meses": [12, 1, 2, 3, 4]},
                   {"nombre": "lluvias", "meses": [5, 6, 7, 8, 9, 10, 11]}],
        "animos": ANIMOS,
        "reparto_por_mes": [[x / 100 for x in fila] for fila in reparto],
        "pegado": pegado,
        "lluvia": {
            "ventana": {"desde": 11, "hasta": 19},
            "hora_de_inicio": hora_de_inicio,
            "por_animo": {
                a: {e: {
                    "llueve": llueve[a][i],
                    "segundo": segundo[a][i],
                    "en_ventana": ventana[a][i],
                    "reparto_de_fuerza": [x / 100 for x in fuerza[a][i]],
                    "duracion_horas": duracion[a][i],
                    "se_ven_venir": venir_partido(ven_venir[a][i], ventana[a][i]),
                    "se_ven_irse": r(se_ven_irse[a]),
                    "no_llegan_por_dia": no_llegan[a][i],
                    "no_llegan_hora": hora_no_llegan[a],
                } for i, e in enumerate(EPOCAS)} for a in ANIMOS},
            # Los picos (m-0009) son un ajuste para que el total del mes cuadre con las
            # normales, no una medida: el pico en un punto no lo midió nadie. Antes iban de 0.3 a
            # 2.5, de 2.5 a 10 y de 10 a 30 mm/h, con lluvia recia a 6. Se subieron dentro de
            # cada clase del contrato (lo fuerte, sin pasar de 50 mm/h) hasta que los meses de
            # la seca, mayo, junio, octubre y noviembre dan su normal en promedio. Julio a
            # septiembre siguen cortos, y con picos no se arreglan (vault/construccion/
            # investigacion/m-0009/cuatro-ajustes.md).
            "clases": [
                {"nombre": "ligera", "pico": [1, 2.5], "duracion_minima_horas": 0},
                {"nombre": "moderada", "pico": [5, 10], "duracion_minima_horas": 0},
                {"nombre": "fuerte", "pico": [30, 50], "duracion_minima_horas": FUERTE_MINIMA_HORAS,
                 "lo_fuerte_minutos": [20, 40], "recio_minutos": [60, 120], "nivel_recio": 9},
            ],
            # Regla 2, punto 7 (m-0011): en julio a septiembre cada aguacero deja 1.2 veces el
            # agua de los otros meses. Lo midió m-0010 en el aeropuerto: 1.23 por hora de lluvia,
            # 1.19 sin los días de 75 mm o más (vault/construccion/investigacion/m-0010/
            # julio-a-septiembre.md). Es 1.2 y no 1.3 porque la normal trae las tormentas
            # tropicales, que el demo deja fuera; lo que falte para la normal son ellas. Un solo
            # número para todos los ánimos. Decidido por master y Kendry el 2026-12-08.
            "agua_por_mes": [1, 1, 1, 1, 1, 1, 1.2, 1.2, 1.2, 1, 1, 1],
            "forma": {
                "entrada_minutos": 5, "nivel_entrada": 0.8,
                "subida_minutos": 10, "nivel_tras_subida": 0.6,
                "fraccion_del_pico": 0.43,
                "cola": {"seca": 0.0, "lluvias": 0.25}, "nivel_cola": 0.4,
                "entrada_parte_maxima": 0.1, "subida_parte_maxima": 0.15,
                "fuerte_rampa_minutos": 3, "fuerte_dentro_de_recio": 0.4,
                "bajada_minima_minutos": 10,
            },
            "sitio": {
                # Una hora la mitad de las veces; 4 de cada 10, dos horas o más. El mínimo
                # (15 min) y el máximo (3 h, lo que se recorre hasta 30 km a 10 km/h) son de
                # chief-of-staff.
                "venir_desde_horas": [[0, 0.25], [0.5, 1], [0.6, 2], [1, 3]],
                "rumbos": rumbos,
                "velocidad_llegada_kmh": 10,
                "fuerza_al_venir": [0.3, 0.7],
                "fuerza_al_irse": [0.5, 0.1],
                # Una hora la mitad de las veces; tres horas, 1 de cada 10.
                "vida_al_irse_horas": [[0, 0.25], [0.5, 1], [0.9, 3], [1, 4]],
                # Una hora la mitad de las veces; 1 de cada 5, tres horas o más.
                "no_llegan_duracion_horas": [[0, 0.25], [0.5, 1], [0.8, 3], [1, 6]],
                "deriva_rumbo": 270,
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
            "aguacero": {
                "antes": [[-180, 0.0], [-120, 0.05], [-60, 0.10], [0, 0.20]],
                "despues": [[0, 0.20], [60, 0.20], [120, 0.15], [240, 0.08], [360, 0.0]],
                "nivel_lloviendo": 0.75, "nivel_lloviendo_fuerte": 0.82,
                "rampa_al_empezar_minutos": 20, "rampa_al_terminar_minutos": 60,
            },
            "piso": 0.1, "techo": 1.0,
        },
        "temperatura": {
            "minima_por_mes": minima,
            "maxima_por_mes": maxima,
            "curva": curva_t,
            # Lo medido (regla 4) es −1.6 en la seca y −2.3 en lluvias, pero esa diferencia ya
            # incluye la lluvia del propio día, y aquí el aguacero la corta otra vez. Con m-0009 se
            # baja hasta que la máxima de los días de temporal da la medida: 28.6 y 29.5 °C. Era
            # −1.2 en las dos; con m-0016 la máxima de entrada es la de un día seco (más alta) y se
            # volvió a ajustar: −1.4 y −1.8. Con m-0019 (el corte por hora), los aguaceros de noche y
            # de madrugada ya no enfrían el día siguiente, y en lluvias la de temporal subió a 29.6
            # a 29.7; con −1.9 vuelve a 29.5 a 29.6. La seca queda en 28.6 a 28.7 sin tocarla.
            "animo_en_la_maxima": {"seca": {"temporal": -1.4}, "lluvias": {"temporal": -1.9}},
            "desvio_del_dia": 1.0,
            "aguacero": aguacero_t,
            "aguacero_por_hora": aguacero_por_hora,
        },
        "viento": {
            "por_epoca": viento,
            "rumbo_de_paso": 90,
            "movimiento": {"fuerza": 0.3, "rumbo": 15, "nudo_minutos": 20, "calma_rampa_minutos": 10},
            "brisa": {"antes_minutos": 15, "factor": 2.0, "afloja_minutos": 10},
        },
    },
}

salida = os.path.join(os.path.dirname(__file__), "santo-domingo.json")
with open(salida, "w") as f:
    json.dump(config, f, ensure_ascii=False, indent=1)
    f.write("\n")
print("escrito", os.path.relpath(salida, RAIZ))
