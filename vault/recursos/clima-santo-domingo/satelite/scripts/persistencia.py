"""Persistencia de días de lluvia (pregunta 3) para una serie diaria.
Funciones reutilizadas por analisis.py.
Día de lluvia: total del día local >= UMBRAL mm.
"""
import numpy as np, pandas as pd

def es_seca(mes):
    return mes in (12, 1, 2, 3, 4)

def markov(dias, umbral=1.0):
    """dias: Serie indexada por fecha (diaria, puede tener NaN). Devuelve por época:
    P(lluvia mañana | lluvia hoy), P(lluvia mañana | seco hoy), n pares, frecuencia de días de lluvia."""
    s = dias.asfreq("D")
    hoy, man = s, s.shift(-1)
    ok = hoy.notna() & man.notna()
    w0, w1 = hoy >= umbral, man >= umbral
    out = {}
    for nombre, mask in (("seca", s.index.month.map(es_seca)), ("lluvias", ~s.index.month.map(es_seca))):
        m = ok & np.asarray(mask)
        nww = (m & w0 & w1).sum(); nw = (m & w0).sum()
        ndw = (m & ~w0 & w1).sum(); nd = (m & ~w0).sum()
        val = s[np.asarray(mask) & s.notna()]
        out[nombre] = dict(p_ll=nww / nw if nw else np.nan, p_sl=ndw / nd if nd else np.nan,
                           pares=int(m.sum()), frec=float((val >= umbral).mean()))
    return out

def rachas(dias, umbral=1.0):
    """Rachas de días seguidos de lluvia o secos, solo tramos sin datos faltantes.
    Devuelve DataFrame: tipo (lluvia/seco), largo (días), mes_inicio."""
    s = dias.asfreq("D")
    filas = []
    est, largo, ini = None, 0, None
    for t, v in s.items():
        if np.isnan(v):
            est, largo = None, 0   # se corta: la racha no cuenta (no sabemos su largo)
            continue
        e = "lluvia" if v >= umbral else "seco"
        if e == est:
            largo += 1
        else:
            if est is not None and ini_valida:
                filas.append((est, largo, ini.month))
            ini_valida = est is not None  # la racha que empieza ahora tiene inicio conocido
            est, largo, ini = e, 1, t
    return pd.DataFrame(filas, columns=["tipo", "largo", "mes_inicio"])
