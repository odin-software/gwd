---
tipo: investigacion
encargo: m-0021
fecha: 2026-12-11
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0021 — El año entero de Tucson

Responde el [[m-0021-el-ano-entero-de-tucson|encargo m-0021]]: el clima de Tucson de enero a diciembre con la forma de [[demo-01-reglas-del-clima|Las reglas del clima]], sin tocar el código. Mismo método, misma estación (KTUS) y mismos años (2005–2025) que [[clima-de-tucson|m-0014]].

"La estación" es el aeropuerto de Tucson. "La simulación" es el motor con `demos/demo-02/sim/config/tucson.json` del commit `ca2842f` (rama `m-0021`), corrido en cinco tramos de 150 años (1900 a 2649). De la simulación se da lo más bajo y lo más alto de los cinco tramos.

## En corto

1. **El invierno ya estaba contado** desde m-0014, con la época "invierno" de octubre a marzo; nadie lo había comparado. Se volvió a correr el conteo de m-0014 y sale idéntico, byte a byte, también de abril a septiembre.
2. **La forma le queda al invierno mejor de lo que se temía.** El número de aguaceros por mes, los días con lluvia, cuánto duran, las rachas de días mojados y las temperaturas medias cuadran sin tocar nada. Lo que no cuadraba era el agua: cada aguacero de invierno dejaba más agua que en la estación, de casi nada al doble según el mes (marzo, de 79 a 100 % de más; enero y febrero, de 30 a 55 %; noviembre y octubre, de 0 a 25 %; `comparacion-antes.md`). **Se arregló con el número que ya existe, el agua por mes**, los seis meses. Y los rayos de invierno, con la parte por ánimo que ya existe.
3. **Marzo y octubre también entraron** (la opción B, decidida por `chief-of-staff` tras la primera versión). Su número llega al 1–15 de abril y al 16–30 de septiembre: en los cinco tramos abril pasó de 4.1–5.6 mm a 3.6–5.0 (estación 4.3) y septiembre de 25.6–28.1 a 24.8–27.1 (28.5), y cambió la huella de abril del Demo 2. Antes, en un primer commit (`27806b8`), se habían dejado en 1 y marzo daba 16 mm contra 9.9.
4. **Los tres ánimos sirven en invierno.** El de temporal es el día de frente del Pacífico: lleva 74 % del agua de diciembre a marzo, en la estación y en la simulación. El cargado es casi solo de octubre (la cola del monzón). No hace falta un ánimo nuevo.
5. **Lo que no cupo es el frío.** Faltan dos tercios de las heladas (enero: 1.1 noches contra 3.8) y el frío que deja el frente detrás (al día siguiente de un temporal la máxima baja 1.4 °C en la simulación y 5.2 en la estación). Piden código, no números: un desvío del día por época, y que el temporal deje frío al día siguiente. Con un desvío de 6 °C en invierno las heladas cuadran (medido abajo).
6. **El Demo 2 casi no cambió:** las pruebas pasan en los tres módulos; la huella de la semana del 2026-04-10 es nueva (por el agua de marzo; la misma en arm64 y amd64), la de agosto es la misma, y `cmd/medir` de 2026 a 2035 sale idéntico byte a byte al de `main`.

---

## 1. Lo que se hizo

- **El conteo.** `vault/recursos/sonora/clima/serie/analizar.py` sobre los partes descifrados de m-0014 (`metar_ktus.csv.gz`, que ya estaban en el repositorio): las 38 tablas que escribe salen idénticas a las del repositorio. No hubo que bajar nada.
- **La comparación.** Una herramienta nueva, `dias` (en `vault/recursos/m-0021/dias/`), que usa el motor tal cual y escribe un renglón por día simulado: ánimo, lluvia, máxima, mínima y los aguaceros con su duración. `comparar.py` la pone al lado de la lluvia diaria oficial (GHCN, 2005–2025), de los aguaceros de m-0014 y de sus ánimos (2007–2025). `cmd/medir` del Demo 1 se corrió también, como en m-0014.
- **El ajuste.** `ajustar.py` busca el agua por mes que da la lluvia de la estación, corriendo la simulación entera en cada vuelta.

Lo que cambió en `armar_tucson.py` (y con él `tucson.json`):

| Qué | Antes | Ahora | Por qué |
|---|---|---|---|
| Agua por mes, ene / feb / mar | 1 / 1 / 1 | 0.85 / 0.68 / 0.52 | Para que cada mes dé su lluvia de 2005–2025 |
| Agua por mes, oct / nov / dic | 1 / 1 / 1 | 0.78 / 0.83 / 0.69 | Ídem |
| Parte de aguaceros con rayos en invierno, cargado | 0.15 | 0.6 | Las tardes con rayos y lluvia aquí: 4.2 al año contra 4.1 |
| Lo mismo, tranquilo y temporal | 0.15 | 0.1 | Ídem |

Nada más se tocó: ni el reparto ni el pegado de invierno, ni las temperaturas. Esas tres cosas mueven abril (ver la sección 6). Y la huella de abril en `demos/demo-02/sim/armar/armar_test.go`.

**Historial.** El primer commit (`27806b8`, la opción A) dejó marzo y octubre en 1 para que el Demo 2 no cambiara en nada, con enero 0.86, febrero 0.61, noviembre 0.79 y diciembre 0.70. Marzo daba 15.2–17.7 mm contra 9.9 y octubre 13.6–17.5 contra 12.5. `chief-of-staff` pidió aplicar la B; entró en `ca2842f`. La comparación de A queda en `simulacion/comparacion-opcion-a.md`.

## 2. Los ánimos del invierno

**Sirven los tres.** Cómo se reparten (2007–2025, de m-0014):

| Mes | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| oct | 92 % | 5.4 % | 2.4 % |
| nov | 93 % | 1.2 % | 5.6 % |
| dic | 87 % | 2.4 % | 10.8 % |
| ene | 88 % | 1.5 % | 10.0 % |
| feb | 88 % | 2.2 % | 9.5 % |
| mar | 92 % | 1.7 % | 6.0 % |

- **El de temporal es el día de frente.** De diciembre a marzo lleva 74 % del agua en la estación y de 75 a 77 % en la simulación. Llueve 78 % de los días de temporal. Las rachas de días con 1 mm o más duran 1.41 días en la estación y de 1.30 a 1.37 en la simulación; las de 3 días o más son 9 % y de 6 a 7 %. Las "lloviznas de días" que se temían en [[lugar-y-clima|m-0012]] caben: son días de temporal seguidos, y la regla 1 los da.
- **El de temporal acierta el día mismo:** su máxima queda 5.6 °C bajo la del mes en la estación y de 5.2 a 5.4 en la simulación.
- **El cargado** es casi solo de octubre: 32 de los 84 días cargados de invierno en 19 años. Llueve 88 % de ellos. De noviembre a marzo son 1 o 2 % de los días (tormentas con el frente; sin verificar). Sobra casi, como el temporal en verano, pero cuesta nada dejarlo.
- **El tranquilo** es el día despejado del invierno, y lleva 15 % del agua (en la simulación, de 12 a 16 %).

Lo que le falta al invierno no es un ánimo: es lo que el frente deja detrás (sección 5).

## 3. La lluvia, mes por mes

Simulación (cinco tramos) / estación (GHCN 2005–2025; aguaceros y duración, de los partes de m-0014). Lo que no cuadra va en negrita.

| Mes | mm al mes | Días con 1 mm o más | Aguaceros al mes | Hasta 1 h | Más de 3 h | Más de 6 h |
|---|---|---|---|---|---|---|
| ene | 17.7–22.9 / 21.3 | 2.6–3.3 / 3.0 | **5.7–7.2 / 8.0** | 45–48 / 46 % | 18–22 / 17 % | 4–8 / 5 % |
| feb | 15.9–17.7 / 16.8 | 2.5–2.7 / 2.7 | 6.0–6.2 / 5.9 | 44–48 / 40 % | 19–21 / 26 % | 5–7 / 10 % |
| mar | 9.4–10.8 / 9.9 | 1.8–2.0 / 2.2 | 4.4–5.0 / 5.2 | 45–48 / 55 % | 18–22 / 17 % | **5–6 / 3 %** |
| abr | 3.6–5.0 / 4.3 | 0.5–0.7 / 1.0 | 2.0–2.2 / 2.2 | 54–64 / 53 % | **13–17 / 4 %** | 6–8 / 4 % |
| may | 2.8–5.0 / 4.1 | 0.4–0.6 / 0.5 | 1.5–2.0 / 1.9 | 64–74 / 67 % | 4–7 / 8 % | 1–3 / 3 % |
| jun | 6.9–8.2 / 7.3 | 1.0–1.2 / 1.1 | 4.2–4.8 / 3.8 | 61–65 / 65 % | 3–6 / 10 % | 1–3 / 3 % |
| jul | 69.5–78.6 / 74.4 | 7.5–8.3 / 7.2 | 15.7–16.8 / 16.8 | 53–56 / 50 % | 10–12 / 12 % | 2–3 / 2 % |
| ago | 46.2–50.1 / 45.8 | **6.4–6.6 / 5.3** | 15.2–15.6 / 13.5 | 55–56 / 56 % | 9–10 / 9 % | 1–2 / 1 % |
| sep | 24.8–27.1 / 28.5 | 3.1–3.3 / 3.2 | 7.6–8.1 / 8.0 | 55–58 / 61 % | 12–15 / 12 % | 3–4 / 5 % |
| oct | 11.3–14.5 / 12.5 | **2.0–2.3 / 1.7** | 4.8–5.5 / 4.7 | **46–50 / 61 %** | 14–15 / 11 % | 2 / 1 % |
| nov | 9.6–13.5 / 11.6 | 1.6–1.8 / 1.6 | 3.6–4.2 / 3.5 | 45–51 / 49 % | 16–20 / 12 % | 4–7 / 5 % |
| dic | 20.3–24.9 / 22.9 | 3.1–3.7 / 3.4 | 7.0–8.2 / 6.9 | 44–48 / 42 % | 19–22 / 26 % | 5–7 / 8 % |

Antes de m-0021 el invierno daba 120 a 136 mm de octubre a marzo contra 97.5; ahora, de 88 a 100.

- **Marzo** sobraba 60 % (cada aguacero dejaba 3.4 mm contra 1.9); con su agua por mes, cuadra.
- **Octubre** es la cola del monzón con tablas de invierno: en la estación 61 % de sus aguaceros duran una hora o menos; en la simulación, 48 %, como el resto del invierno. Con su agua por mes, los milímetros cuadran, pero tiene 30 % más días con lluvia que la estación. Pediría una época suya; ver la sección 5.
- **Lo largo de cada mes** sale de la tabla de la época entera: febrero y diciembre tienen menos aguaceros de más de 6 horas que en la estación, marzo más. Pesa poco.
- **Abril tiene de más los aguaceros de más de 3 horas** (13 a 17 % contra 4 %). Es del Demo 2 y viene de m-0014: la época de primavera junta abril, mayo y junio, y la tabla de duración es de las tres; contada por época cuadraba (7 contra 8 %). No se tocó. Se dice para que no se pierda.

## 4. La temperatura, mes por mes

Simulación / normal 1991–2020 / estación 2005–2025. "Helada" es una mínima de 0 °C o menos.

| Mes | Máxima media | Mínima media | Noches con helada | La mínima más fría de cada 20 | Días con máxima bajo 15 °C |
|---|---|---|---|---|---|
| ene | 19.3–19.4 / 19.2 / 19.4 | 4.2–4.4 / 4.9 / 4.5 | **1.0–1.2 / 3.8 / 3.8** | **0.3–0.4 / — / −1.4** | **2.2–2.6 / — / 4.8** |
| feb | 21.2–21.4 / 20.7 / 21.2 | 6.0–6.2 / 6.2 / 6.0 | **0.1–0.2 / 1.7 / 1.7** | **1.9–2.1 / — / 0.0** | **1.1–1.4 / — / 3.3** |
| mar | 24.8–24.9 / 24.3 / 24.7 | 9.0–9.1 / 8.9 / 8.9 | 0 / 0.3 / 0.3 | 4.7–5.1 / — / 2.8 | 0.2–0.4 / — / 0.8 |
| abr | 28.4–28.7 / 28.3 / 29.2 | 11.8–12.0 / 11.8 / 12.2 | 0 | 7.5–7.9 / — / 6.7 | 0 |
| may | 33.4–33.6 / 33.2 / 33.4 | 16.6–16.8 / 16.6 / 16.5 | 0 | 12.0–12.3 / — / 11.1 | 0 |
| jun | 38.2–38.4 / 38.4 / 39.1 | 21.3–21.5 / 21.7 / 22.4 | 0 | 16.7–17.1 / — / 17.2 | 0 |
| jul | 38.4–38.6 / 37.9 / 38.4 | 24.9–25.0 / 24.6 / 24.9 | 0 | 20.6–20.9 / — / 21.1 | 0 |
| ago | 37.1–37.3 / 37.0 / 37.4 | 23.6–23.9 / 24.0 / 24.2 | 0 | 19.4–19.6 / — / 21.1 | 0 |
| sep | 35.3–35.5 / 35.1 / 35.5 | 20.9–21.1 / 21.3 / 21.5 | 0 | 16.0–16.2 / — / 17.2 | 0 |
| oct | 30.0–30.2 / 30.2 / 30.9 | 14.5–14.8 / 15.0 / 15.1 | 0 / 0.1 / 0.1 | 9.5–9.8 / — / 8.3 | 0 |
| nov | 24.1–24.3 / 23.9 / 25.1 | 8.7–8.9 / 8.8 / 9.3 | **0 / 1.0 / 0.4** | 4.1–4.3 / — / 2.8 | 0.3–0.4 / — / 0.5 |
| dic | 18.7–19.0 / 18.6 / 19.7 | 4.2–4.4 / 4.7 / 5.1 | **1.1–1.7 / 4.8 / 3.6** | **−0.2–0.4 / — / −1.4** | **3.0–3.8 / — / 4.9** |

- **Las medias cuadran los doce meses**, a 0.7 °C o menos de la normal o de 2005–2025, la que esté más cerca. Lo que más se va es la mínima de diciembre y enero: 0.3 a 0.7 °C bajo la normal. No se corrigió: las mínimas de entrada se resuelven las doce juntas, y mover enero mueve abril.
- **Lo que no cuadra es la cola fría.** Al año, la simulación da unas 3 noches con helada; la estación, unas 10 (2005–2025) y la normal, 12 (la misma que cita [[el-desierto-de-sonora|El desierto de Sonora]]). El día más frío de cada 20 queda 1.5 a 2 °C más tibio que en la estación.

## 5. Lo que no cupo

Medido de diciembre a febrero (o de octubre a marzo donde se dice), de lo que más pesa a lo que menos.

**El frío detrás del frente. Pesa mucho.** En la estación, después de un día de temporal la máxima sigue 5.2 °C bajo la del mes al día siguiente y 3.4 al otro; la mínima, 0.9 y 1.7 °C bajo (el cielo se despeja y la noche se enfría). En la simulación: 1.4 y 0.4 °C la máxima, 0.3 y 0.1 la mínima. Y la noche del día de temporal es al revés: en la estación, 1.4 °C **más tibia** que la del mes (la nube la tapa); en la simulación, 0.8 más fría (el corte del aguacero). Pediría que el ánimo dejara algo al día siguiente (el temporal, frío detrás) y que la nube de la noche subiera la mínima. Es una regla nueva, o una variante de la regla 4; no se construyó.

**Los días más distintos entre sí. Pesa mucho; es lo que hace las heladas.** La máxima de un día se aparta de la del mes 4.7 °C en la estación (desviación) y 3.3 en la simulación, y se parece a la de ayer con 0.72 contra 0.47. El desvío del día de la regla 4 es un solo número para el año (4 °C); el invierno pide más. **Medido sin tocar el código**, subiéndolo para todo el año en una copia de la configuración (tres tramos de 150 años; `desvio.sh`, salida en `simulacion/desvio-del-dia.md`):

| Desvío del día | Heladas ene / feb / dic | La mínima más fría de cada 20, ene | Mínima de julio, la más fría de cada 20 |
|---|---|---|---|
| 4 (el de hoy) | 1.0–1.1 / 0.1 / 1.1–1.4 | 0.3–0.4 °C | 20.7–20.9 °C |
| 5 | 2.2–2.4 / 0.4–0.6 / 2.1–2.6 | −0.7 a −0.5 °C | 19.9–20.0 °C |
| 6 | 3.4–3.8 / 1.1–1.3 / 3.4–4.0 | −1.6 a −1.3 °C | 19.0–19.2 °C |
| Estación | 3.8 / 1.7 / 3.6 | −1.4 °C | 21.1 °C |

Con 6 en invierno las heladas cuadran; en julio, ese mismo 6 empeora las noches (19.0–19.2 contra 21.1). Pediría que el desvío del día pudiera ser **uno por época** (el escalón 2 de [[d-0030-numero-curva-o-variante|D-0030]], una tabla), pero hoy la configuración solo lee un número: es un cambio de código en `motor/clima`, pequeño. Habría que cuidar el paso de una época a otra, para que el 1 de abril no salte.

**La nieve. Pesa poco, pero se ve.** Los partes reportan nieve cayendo 16 días en 21 años (0.8 al año), todos de diciembre a marzo (un parte de junio de 2005 con `-SN` y sin temperatura es un parte malo y se descarta). Ninguna aguanieve ni lluvia que se congela; un día de niebla que se congela (2007-01-22, `FZFG`, con −2 a −3 °C). La normal cuenta 0.2 días al año con nieve medible ([[el-desierto-de-sonora|El desierto de Sonora]], [15]). La forma no tiene nieve ("Lo que cae es agua"): pediría una regla que decida qué cae según la temperatura. Con las heladas de menos, hoy la simulación casi nunca tendría el frío para eso.

**Octubre. Pesa medio.** Es la cola del monzón metida en la época de invierno: tormentas cortas (61 % de una hora o menos contra 48 %), 5 % de días cargados, y en la estación 2.9 tardes con rayos al mes (la simulación da 1.7, porque no ve rayos más allá de 30 km, como en m-0014). Cabría como **una época propia** de un mes, que es configuración. Pero cambiarla cambia el pegado del invierno, y con él la cadena de ánimos de enero a marzo, que llega a abril: el Demo 2 cambiaría entero. No se hizo.

**Los inviernos distintos. Pesa medio.** El agua de octubre a marzo varía de un año a otro 52 mm en la estación (de 23 a 208) y de 31 a 39 en la simulación: la estación varía 1.3 a 1.7 veces más. De diciembre a febrero, contado sobre la media, 0.63 contra 0.44–0.50. Es lo mismo que m-0014 vio en el monzón ("no hay años secos ni lluviosos"). En Tucson los inviernos lluviosos se suelen atribuir a El Niño (sin verificar).

**Lo que no se midió:** las inversiones de la noche (el frío que se junta en el valle mientras la ladera queda tibia; [[el-desierto-de-sonora|El desierto de Sonora]], punto 3) piden dos temperaturas, y la forma tiene un punto. El viento del frente no se contó aparte.

## 6. El Demo 2

Con la configuración del commit `ca2842f` (la opción B):

- `go vet ./... && go test -count=1 ./...` pasa en `motor/`, `demos/demo-01/sim` y `demos/demo-02/sim`.
- **La huella de la semana del 2026-04-10 cambió**: ahora es `40130ffc23cac45b4ebeb65b40cfebe615fbf67b2c07184b7e6c95445cdf9115` (antes `01ac494d…`), la misma en darwin/arm64 y con `GOARCH=amd64`. La del 2026-08-10 no cambió. Está puesta en `demos/demo-02/sim/armar/armar_test.go`.
- `cmd/medir` del Demo 2 de 2026 a 2035 sale idéntico byte a byte al de `main`.
- **Qué se movió del Demo 2:** solo la lluvia del 1–15 de abril y del 16–30 de septiembre, que lleva parte del agua de marzo y de octubre (el paso suave entre mitades de mes; el 10 de abril, 18 % es la de marzo). En los cinco tramos, abril pasó de 4.1–5.6 mm a 3.6–5.0 (estación 4.3) y septiembre de 25.6–28.1 a 24.8–27.1 (estación 28.5); de media, de unos 4.9 a 4.5 y de 26.9 a 26.0 (lo que dio `ajustar.py`; `comparacion-antes.md` y `comparacion.md`). Los días con lluvia, los aguaceros, la duración y todas las temperaturas de abril a septiembre salen iguales que antes.

Por qué no se movió más: cada sorteo del clima sale de su etiqueta y su fecha, sin estado, así que lo de noviembre a febrero no llega a abril. Lo que sí llegaría y no se tocó: el reparto y el pegado de invierno (la cadena de ánimos corre desde el 1 de enero) y las temperaturas de entrada (se resuelven las doce juntas).

**Historial, la opción A** (commit `27806b8`): marzo y octubre en 1, y el Demo 2 sin ningún cambio (las dos huellas iguales). La comparación está en `simulacion/comparacion-opcion-a.md`.

---

## Lo que hay que decidir (para `master`)

La opción B (marzo y octubre con su agua) ya entró, pedida por `chief-of-staff`; `master` puede revertirla volviendo al commit `27806b8`.

1. **El desvío del día por época.** Recomendación: sí, primero que lo del frente. Es el cambio más pequeño (un número que pasa a ser una tabla), cierra las heladas casi solo, y sirve a cualquier mundo con invierno.
2. **El frío detrás del frente**, que el temporal deje algo al día siguiente. Recomendación: anotarlo como candidato; es una regla nueva y pide una decisión de forma.
3. **Octubre como época propia.** Recomendación: no por ahora; el costo (el Demo 2 entero cambia) es más grande que lo que gana.
4. **La nieve.** Recomendación: no antes de las heladas.

---

## Tablas y archivos

Todo se vuelve a sacar con `PY=/ruta/a/python/con/pandas bash vault/recursos/m-0021/correr.sh` (por defecto lee `demos/demo-02/sim/config/tucson.json`). Los `dias-*.csv` (3.5 MB cada tramo) no van al repositorio: se rehacen en segundos.

| Archivo (en `vault/recursos/m-0021/`) | Qué es |
|---|---|
| `correr.sh` | Arma `dias`, corre los cinco tramos y `cmd/medir`, y escribe `simulacion/comparacion.md` |
| `dias/main.go` | Un renglón por día simulado; usa el motor sin cambiarlo |
| `comparar.py` | Simulación contra estación, mes por mes, y lo del invierno entero |
| `ajustar.py` | Busca el agua por mes de los meses que se le digan |
| `nieve.py` | Nieve, aguanieve, lluvia que se congela y niebla que se congela en los partes |
| `desvio.sh` | El experimento del desvío del día en 4, 5 y 6 °C; escribe `simulacion/desvio-del-dia.md` |
| `simulacion/comparacion.md` | La comparación con la configuración de m-0021 (la opción B, la que entró) |
| `simulacion/comparacion-antes.md` | La misma, con la de `main` antes de m-0021 |
| `simulacion/comparacion-opcion-a.md` | La misma, con la opción A (historial: marzo y octubre en 1) |
| `simulacion/medir-tucson-*.md` | `cmd/medir` del Demo 1 en los cinco tramos (la columna "medido" es de Santo Domingo: no leerla) |

En `comparacion*.md`, la tabla "El invierno entero" usa nombres cortos: `inv_mm` es la lluvia de octubre a marzo; `corr_max_ayer_dic_feb`, la máxima con la de ayer; `amax_dia+1_tras_temporal`, la máxima del día siguiente a un temporal contra la media de su mes; `agua_en_temporal`, la parte del agua de diciembre a marzo que cae en días de temporal.

## Fuentes

Consultadas el 2026-12-11.

1. NOAA NCEI, GHCN diario, USW00023160 (Tucson International Airport), 2005–2025, en `vault/recursos/sonora/clima/serie/ghcn_diario_USW00023160.csv` (bajado en m-0014).
2. Los partes de KTUS 2005–2025 (NOAA ISD e Iowa Environmental Mesonet), descifrados en m-0014: `metar_ktus.csv.gz`, y sus tablas.
3. Normales 1991–2020 de KTUS (NOAA NCEI), `vault/recursos/sonora/clima/normales-USW00023160.csv`: lluvia, máximas, mínimas y noches con 32 °F o menos.
4. [[el-desierto-de-sonora|El desierto de Sonora]], puntos 2 y 3: heladas (12 noches al año) y nieve (0.2 días al año), con sus fuentes [11] y [15].
5. El método: [[clima-de-tucson|m-0014]] y `armar_tucson.py`.

## Sin verificar

- Que las tormentas de noviembre a marzo en Tucson vengan con los frentes, y que los inviernos lluviosos sean los de El Niño.
- Que el `SN` de los partes sea nieve cayendo y no siempre cuajando (lo que cuadra con 0.8 días al año en los partes y 0.2 en la normal).
- Las mismas de m-0014 sobre el sensor de rayos, el ceilómetro y la hora de Arizona.
