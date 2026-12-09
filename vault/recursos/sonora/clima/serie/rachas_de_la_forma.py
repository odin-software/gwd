"""¿Dura el monzón más que lo que da la regla 1? Encargo m-0014, punto 4.

Sortea muchos años de ánimos con la regla 1 tal como está escrita (reparto del mes por la tabla
de pegado de la época, ajustado para sumar 1; vault/demos/demo-01-reglas-del-clima.md) y con los
números de demos/demo-02/sim/config/tucson.json (antes en el Demo 1), y cuenta lo mismo que se cuenta en la estación
(tablas/a_dias_animo.csv): si hace k días fue cargado, qué tan seguido hoy también.

No es la simulación de Go: es la misma regla escrita en Python, para contar algo que cmd/medir no
cuenta. El azar es otro; los números deben salir iguales en promedio.

Uso: python -I rachas_de_la_forma.py <tucson.json> <tablas/a_dias_animo.csv> <salida.csv>
"""
import json
import sys

import numpy as np
import pandas as pd

MUNDO, DIAS, SALIDA = sys.argv[1:4]
cfg = json.load(open(MUNDO))["clima"]
animos = cfg["animos"]
epoca_de = {m: e["nombre"] for e in cfg["epocas"] for m in e["meses"]}
reparto = np.array(cfg["reparto_por_mes"])
pegado = {e: np.array(v) for e, v in cfg["pegado"].items()}
rng = np.random.default_rng(20261208)
fechas = pd.date_range("2000-01-01", "3999-12-31", freq="D")
meses = fechas.month.to_numpy()
u = rng.random(len(fechas))
seq = np.empty(len(fechas), int)
ayer = 0
for i, (m, x) in enumerate(zip(meses, u)):
    p = reparto[m - 1] * pegado[epoca_de[m]][ayer]
    p = np.cumsum(p / p.sum())
    hoy = int(np.searchsorted(p, x, side="right"))
    seq[i] = min(hoy, len(animos) - 1)
    ayer = seq[i]
sim = pd.Series(seq == animos.index("cargado"), index=fechas).astype(float)

D = pd.read_csv(DIAS, parse_dates=["fecha"]).set_index("fecha")
med = (D["animo"] == "Cargado").astype(float).asfreq("D")


def por_k(s):
    s = s[s.index.month.isin([7, 8, 9])]
    filas = []
    for k in range(1, 15):
        a, b = s, s.shift(k, freq="D").reindex(s.index)
        ok = a.notna() & b.notna()
        filas.append(a[ok & (b == 1)].mean())
    return filas


out = pd.DataFrame({"dias": range(1, 15), "estacion": por_k(med), "regla_1": por_k(sim)})
# Y de un año a otro: días cargados de julio a septiembre.
anio_med = med[med.index.month.isin([7, 8, 9])].groupby(med.index[med.index.month.isin([7, 8, 9])].year).sum()
anio_sim = sim[sim.index.month.isin([7, 8, 9])].groupby(sim.index[sim.index.month.isin([7, 8, 9])].year).sum()
out.to_csv(SALIDA, index=False, float_format="%.3f")
print(out.round(3))
print("cargados jul-sep por año: estación media %.1f sd %.1f; regla 1 media %.1f sd %.1f" % (
    anio_med.mean(), anio_med.std(), anio_sim.mean(), anio_sim.std()))
