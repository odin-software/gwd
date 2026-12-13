---
tipo: investigacion
encargo: m-0029
fecha: 2026-12-12
de: chief-of-staff (subagente constructor)
---

# La luna, comprobada

Parte 1 del encargo [[m-0029-la-luna-y-el-cielo-de-noche|m-0029]]. El sistema de tiempo deja `luna_altura`, `luna_rumbo` y `luna_iluminada` en todos los mundos (contratos v4 del Demo 1 y del Demo 2). Salen solo de la fecha, la hora y el lugar; nada se guarda.

## Cómo se calcula

`motor/tiempo/luna.go`, con Jean Meeus, *Astronomical Algorithms* (2.ª ed., 1998):

- Posición: capítulo 47, con los términos más grandes de sus tablas (32 de longitud y distancia, 20 de latitud, los de más de unas 0.002°).
- Nutación corta (cap. 22), hora sideral (cap. 12), paso a ecuatoriales (cap. 13).
- **Paralaje, sí** (cap. 40): la luna se calcula vista desde el lugar, no desde el centro de la Tierra. Cambia la altura hasta ~1° y la salida y la puesta unos 4 minutos.
- Parte iluminada: cap. 48, fórmula 48.4 (el ángulo de fase sin calcular el sol aparte), vista desde el centro de la Tierra.
- Sin refracción, igual que `sol_altura`. La altura es la del centro del disco.
- Mismas reglas de determinismo que el sol: ángulos de `cuentas`, cada producto en `float64(...)`. La huella de la luna de 2026 da lo mismo en darwin/arm64 y darwin/amd64 (Rosetta), 2026-12-12.

## Contra qué se comparó

La fuente pedida era el Observatorio Naval de Estados Unidos (USNO, `aa.usno.navy.mil/api/rstt/oneday`): el 2026-12-12 cortaba la conexión (TLS reset, desde curl y desde WebFetch). Se usó **JPL Horizons** (NASA, `ssd.jpl.nasa.gov/api/horizons.api`), que es la efeméride de referencia (DE440). Las consultas están anotadas en `motor/tiempo/luna_test.go` y en `motor/tiempo/testdata/luna-horizons-2026.csv`; las pruebas corren sin red.

Lugares: Santo Domingo (18.4733 N, −69.8706, el de `santo-domingo.json`) y Tucson (32.1315 N, −110.9564, el de `tucson.json`).

## El error

| Qué | Muestras | Error máximo | Tope en la prueba |
|---|---|---|---|
| Posición (ángulo entre la luna de aquí y la de Horizons, sin refracción, vista desde el lugar) | 728: todo 2026 en los dos lugares, cada 1447 min | 0.015° (rms 0.005°) | 0.1° |
| Altura sola | las mismas | 0.012° | — |
| Salida y puesta | 114: agosto de 2026 en Santo Domingo, abril de 2026 en Tucson | 0.5 min (rms 0.3 min) | 1 min |
| Parte iluminada, un mes (diciembre de 2026, cada día a las 0:00 UT, desde el centro de la Tierra) | 31 | 0.0018 | 0.005 |
| Parte iluminada vista desde el lugar (Horizons la da así; aquí es la del centro de la Tierra) | 728 | 0.0091 | 0.012 |

Cómo se mide la salida y la puesta: Horizons (`R_T_S_ONLY=TVH`, con refracción) marca el minuto en que el borde de arriba toca el horizonte. Aquí se busca el instante en que el centro, sin refracción, está a 34′ más el radio aparente del disco por debajo del horizonte (la definición de USNO y de Meeus). Horizons marca el primer minuto **después** del cruce: comparado con la mitad del minuto marcado, el error medio era −1.0 min exacto; con la mitad del minuto anterior es 0.0 min. El error que queda cabe en el minuto de resolución de Horizons.

Algunas, en hora local (Santo Domingo −4, Tucson −7):

| Lugar | | Horizons (minuto marcado) | Aquí | Diferencia (min) |
|---|---|---|---|---|
| Santo Domingo | sale | 2026-07-31 20:46 | 20:45:09 | −0.8 |
| Santo Domingo | se pone | 2026-08-05 12:24 | 12:23:27 | −0.6 |
| Santo Domingo | sale | 2026-08-10 03:54 | 03:53:04 | −0.9 |
| Santo Domingo | se pone | 2026-08-14 20:36 | 20:35:06 | −0.9 |
| Santo Domingo | sale | 2026-08-19 12:34 | 12:33:19 | −0.7 |
| Santo Domingo | se pone | 2026-08-24 03:07 | 03:06:52 | −0.1 |
| Santo Domingo | sale | 2026-08-28 19:21 | 19:20:21 | −0.7 |
| Tucson | se pone | 2026-04-03 06:45 | 06:44:08 | −0.9 |
| Tucson | sale | 2026-04-08 00:27 | 00:26:41 | −0.3 |
| Tucson | se pone | 2026-04-12 14:07 | 14:06:00 | −1.0 |
| Tucson | sale | 2026-04-17 05:44 | 05:43:02 | −1.0 |
| Tucson | se pone | 2026-04-22 00:17 | 00:16:33 | −0.5 |
| Tucson | sale | 2026-04-26 14:37 | 14:36:52 | −0.1 |

Todas caen dentro del minuto anterior al que marca Horizons (diferencia entre −1 y 0), que es lo esperado.

Diciembre de 2026 según Horizons: luna nueva el 9 (0.2 % iluminada a las 0:00 UT), llena el 24 (99.9 %).

## Lo que no se hizo

- La parte iluminada es la vista desde el centro de la Tierra; desde el lugar cambia hasta un 1 %. No se nota en la imagen; si hiciera falta, se calcula el sol aparte.
- `deltaT` (tiempo terrestre menos hora universal) es fijo, 69 s, bueno para 2015–2030. Fuera de eso el error crece unos segundos de tiempo, menos de 0.01° de luna.
