"""El corte del aguacero en la forma que lee la configuración (temperatura.aguacero), sacado de
caida_<lugar>.csv con una de las dos bases de día seco (m-0018).

Repite cómo armar_santo_domingo.py y armar_tucson.py pasan el compuesto de la estación a minutos:
k = -3, -2, -1 van a -180, -120 y -60 (y -60 vale también en 0); k = 1 va a 30 y 60; k = n, a
60 n; antes de -240 y al final, 0. Santo Domingo llega hasta k = 6 y cierra en 720; Tucson hasta
k = 12 (4, 6, 8 y 12) y cierra en 1080. Los aguaceros son los que empiezan en la ventana con que se
midió el corte: de 9 a 17 en Santo Domingo, de 11 a 20 en Tucson; todos, no solo los aislados.

Uso: python3 -I perfil.py <caida.csv> <santo-domingo|tucson> <mismo_dia|d0028>
Escribe el JSON de temperatura.aguacero en la salida estándar.
"""
import csv
import json
import sys

arch, lugar, base = sys.argv[1:4]
if lugar == "santo-domingo":
    horas, ks, cierre, epocas = range(9, 18), [1, 2, 3, 4, 5, 6], 720, ["seca", "lluvias"]
else:
    horas, ks, cierre, epocas = range(11, 21), [1, 2, 3, 4, 6, 8, 12], 1080, ["primavera", "monzon", "invierno"]
s = {}
for r in csv.DictReader(open(arch)):
    if r["base"] == base and r["aguaceros"] == "todos" and r["inicio"].startswith("h") and int(r["inicio"][1:]) in horas:
        a = s.setdefault((r["epoca"], int(r["k"])), [0.0, 0])
        a[0] += float(r["anomalia"]) * int(r["casos"])
        a[1] += int(r["casos"])
m = {k: v[0] / v[1] for k, v in s.items()}
out = {}
for e in epocas:
    p = [[-240, 0.0], [-180, m[(e, -3)]], [-120, m[(e, -2)]], [-60, m[(e, -1)]], [0, m[(e, -1)]],
         [30, m[(e, 1)]]]
    p += [[60 * k, m[(e, k)]] for k in ks]
    p.append([cierre, 0.0])
    out[e] = [[x, round(y, 3 if lugar == "santo-domingo" else 2)] for x, y in p]
print(json.dumps(out))
