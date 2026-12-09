"""La curva del corte del aguacero por hora (regla 4, punto 5; D-0030; encargo m-0019).

La usan demos/demo-01/sim/config/armar_santo_domingo.py y demos/demo-02/sim/config/armar_tucson.py.
Vive en el motor porque es la entrada de una regla del clima, no de un lugar (A-0002). Da, para
cada época, 24 números: qué parte del corte que trae temperatura.aguacero le toca a un aguacero
que empieza a cada hora del día.

De dónde sale (vault/construccion/investigacion/m-0019/corte-por-hora.md):
- vault/recursos/m-0018/caida_<lugar>.csv: en la estación, cuánto se aparta la temperatura de un
  día seco (el de D-0028: sin lluvia ese día ni el anterior) k horas después de que empieza un
  aguacero aislado (sin lluvia en las 12 horas antes), por la hora en que empieza.
- Para cada hora de inicio h se juntan los aguaceros que empiezan a h-1, h y h+1 (los casos de
  una sola hora son pocos) y se busca el número que, multiplicado por el corte de la
  configuración, más se parece a lo medido en las horas k = 1, 2, 3, 4 y 6 (mínimos cuadrados,
  pesando por casos). No solo la primera hora: un aguacero de mañana enfría poco al caer, pero el
  día que sube después queda frío, y eso también es del aguacero.
- Se divide por lo mismo medido en la ventana con que se midió el corte (de 9 a 17 en Santo
  Domingo, de 11 a 20 en Tucson), así que en esa ventana la curva vale 1 en promedio y el corte de
  la configuración no cambia de sentido. Lo que sale negativo (de noche, en Santo Domingo, la
  temperatura no baja: sube un poco) vale 0.
"""
import bisect
import csv
import os

K = [1, 2, 3, 4, 6]


def _valor(perfil, minuto):
    xs = [p[0] for p in perfil]
    i = bisect.bisect_right(xs, minuto) - 1
    if i < 0:
        return perfil[0][1]
    if i >= len(perfil) - 1:
        return perfil[-1][1]
    (x0, y0), (x1, y1) = perfil[i], perfil[i + 1]
    return y0 + (y1 - y0) * (minuto - x0) / (x1 - x0)


def curvas(raiz, lugar, perfiles, ventana):
    """perfiles: temperatura.aguacero de la configuración (época: [[minuto, grados], ...]).
    ventana: las horas de inicio con que se midió ese corte. Da {época: 24 números}."""
    ruta = os.path.join(raiz, "vault", "recursos", "m-0018", "caida_%s.csv" % lugar.replace("-", "_"))
    d = {}
    with open(ruta, newline="") as f:
        for r in csv.DictReader(f):
            if r["base"] == "d0028" and r["aguaceros"] == "aislados" and r["inicio"].startswith("h"):
                d[(r["epoca"], int(r["inicio"][1:]), int(r["k"]))] = (float(r["anomalia"]), int(r["casos"]))
    out = {}
    for e, perfil in perfiles.items():
        def ajuste(horas):
            num = den = 0.0
            for h in horas:
                for k in K:
                    if (e, h, k) in d:
                        a, n = d[(e, h, k)]
                        p = _valor(perfil, 60 * k)
                        num += n * p * a
                        den += n * p * p
            return num / den

        ref = ajuste(ventana)
        out[e] = [round(max(0.0, ajuste([(h - 1) % 24, h, (h + 1) % 24]) / ref), 2) for h in range(24)]
    return out
