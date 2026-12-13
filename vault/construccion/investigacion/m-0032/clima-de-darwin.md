---
tipo: investigacion
encargo: m-0032
parte: el clima de Darwin
fecha: 2026-12-12
trajo: agente hijo de chief-of-staff (Claude Opus)
estado: terminado
---

# m-0032 — El clima de Darwin

El clima del Demo 3 con la forma de [[demo-01-reglas-del-clima|Las reglas del clima]], sin tocar el motor: solo números ([[d-0030-numero-curva-o-variante|D-0030]]). Se armó igual que Tucson ([[clima-de-tucson|m-0014]]): un guion cuenta los METAR del aeropuerto y deja tablas; otro guion arma el JSON desde esas tablas y dice de dónde sale cada número.

| Archivo | Qué es |
|---|---|
| `demos/demo-03/sim/config/armar_darwin.py` → `darwin.json` | La configuración. El JSON no se edita a mano |
| `demos/demo-03/sim/cmd/medir-clima/main.go` | Corre el clima muchos años y lo pone al lado de lo medido |
| `clima/bajar_darwin.sh` | Baja los METAR de YPDN 2005–2025 del IEM y rehace las tablas |
| `clima/parsear_metar_darwin.py`, `clima/analizar_darwin.py` | Los conteos de Tucson (`vault/recursos/sonora/clima/serie/`) con lo propio de Darwin |
| `clima/tablas/` | Lo contado, con los nombres de tabla de Tucson |
| `clima/medida-2000-2099.md` | La salida de `medir-clima` con la configuración final |

Los METAR crudos (21 archivos, 42 MB, bajados el 2026-12-12 del Iowa Environmental Mesonet, `asos.py?station=YPDN&data=metar`, un año por pedido con 5 s entre pedidos) no están en el repositorio. Se bajan de nuevo con `bajar_darwin.sh`.

## La simulación contra la estación

Simulación: `darwin.json` corrido 100 años (2000–2099), una muestra cada 5 minutos. Medido: normales 1991–2020 de GHCN-Daily ([[construccion/investigacion/m-0026/lugar-y-clima|m-0026]]); las tardes con tormenta, de los METAR 2005–2025.

| Mes | Lluvia mm | Días ≥1 mm | Días ≥0.2 mm | Mínima °C | Máxima °C | Tardes con tormenta y lluvia |
|---|---|---|---|---|---|---|
| ene | 472 / 471 | 20.2 / 19.6 | 23.4 / 22.2 | 25.1 / 25.1 | 31.8 / 31.9 | 8.8 / 8.7 |
| feb | 412 / 412 | 18.1 / 18.2 | 20.6 / 20.9 | 25.2 / 25.1 | 31.5 / 31.7 | 7.5 / 6.7 |
| mar | 314 / 314 | 17.6 / 16.8 | 21.3 / 19.4 | 24.8 / 24.9 | 32.2 / 32.3 | 8.2 / 7.7 |
| abr | 105 / 105 | 7.2 / 7.6 | 9.8 / 10.0 | 24.1 / 24.2 | 33.2 / 33.0 | 2.8 / 2.7 |
| may | 21 / 21 | 1.7 / 1.7 | 2.8 / 2.4 | 22.3 / 22.3 | 32.3 / 32.3 | 0.3 / 0.2 |
| jun | 2 / 2 | 0.4 / 0.2 | 0.8 / 0.6 | 20.0 / 20.0 | 31.2 / 31.1 | 0.1 / 0.1 |
| jul | 1 / 1 | 0.2 / 0.1 | 0.4 / 0.2 | 19.3 / 19.3 | 31.1 / 31.1 | 0.1 / 0.0 |
| ago | 1 / 1 | 0.2 / 0.2 | 0.5 / 0.5 | 19.8 / 19.8 | 31.8 / 31.9 | 0.1 / 0.0 |
| sep | 14 / 14 | 1.6 / 1.5 | 2.7 / 2.4 | 22.9 / 22.9 | 33.0 / 33.1 | 0.5 / 0.4 |
| oct | 69 / 69 | 5.8 / 5.5 | 9.2 / 7.8 | 24.8 / 24.8 | 33.7 / 33.7 | 4.0 / 2.7 |
| nov | 143 / 144 | 9.6 / 10.1 | 13.0 / 13.1 | 25.4 / 25.4 | 33.9 / 33.7 | 6.3 / 6.8 |
| dic | 278 / 279 | 16.1 / 15.0 | 20.4 / 17.9 | 25.6 / 25.5 | 33.1 / 33.0 | 7.5 / 8.8 |
| **año** | **1834 / 1833** | **99 / 96** | **125 / 117** | | | |

Lectura:

- **El agua de cada mes cuadra** porque se ajustó con el agua por mes (abajo). Con otros 100 años (2100–2199) sale 1 785 mm al año, con octubre en 59 y enero en 448: de un siglo a otro cambia unos pocos por ciento.
- **La seca es seca:** de mayo a septiembre, 40 mm al año, 2.2 % del agua (medido 2.1 %). En 31 de cada 100 años caen menos de 20 mm en esos cinco meses (medido 13 de 30); el más lluvioso, 130 mm (medido 128).
- **Días con lluvia:** los de 1 mm o más, 3 % de más en el año; los de 0.2 mm, 7 % de más, sobre todo en marzo, octubre y diciembre. Los METAR dicen "llueve" en más días de los que el pluviómetro junta 0.2 mm, y la simulación toma de los METAR cuántos días llueve. Se bajó lo que deja una lluvia ligera para que muchas no lleguen a 0.2 mm; bajarlo más empezaba a quitar agua a los días que sí cuentan.
- **Temperaturas:** a 0.2 °C o menos de la normal todos los meses (las mínimas, con un ajuste: abajo).
- **Años distintos:** la lluvia de un año va de 1 276 a 2 981 mm en 100 años; 1 de cada 10 años, menos de 1 513 o más de 2 123. Medido 1991–2020: de 1 074 a 2 777, y 1 363 y 2 455. La simulación tiene los extremos pero los años se parecen más entre sí que en la estación (punto 3 de la lista de abajo).
- **Rachas de días con lluvia** (1 mm o más) por temporada: la más larga, mediana 10 días, de 5 a 30 (medido 13, de 5 a 21); rachas de 5 días o más, mediana 5 por temporada, de 1 a 10 (medido igual).
- **A qué hora llueve:** en las lluvias, de 7 % de las muestras a las 9:00 a 11.5 % a las 15:00 y 18:00, y de noche casi como de tarde (estación: de 10 a 18 % de las horas con lluvia en el parte, con el mínimo a las 8:00 y el pico a las 15:00). En la subida, de 2.7 % de mañana a 5.8 % a las 15:00 (estación: 2.5 % y 8 %). La forma del día cuadra; la estación da más porque cuenta horas con algún parte de lluvia, no instantes.
- **Viento:** el del aeropuerto por época, hora a hora; la simulación da lo mismo (en las lluvias, 11 km/h de madrugada y 20 a las 15:00, del oeste-noroeste; en la seca, 8 a 9 de noche del sureste y 20 de tarde del este al norte).

## De dónde salió cada número

Las épocas son **lluvias** (dic–mar), **retirada** (abr), **seca** (may–sep) y **subida** (oct–nov), y los ánimos los mismos tres (tranquilo, cargado, temporal), con los mismos criterios que Santo Domingo y Tucson. Abril va solo: es el mes en que se acaban las lluvias (mediana del final, 12 de abril, m-0026) y tiene la mitad de días cargados que marzo.

Contado en los METAR de YPDN 2005–2025, como en Tucson (`analizar_darwin.py`):

- El reparto de ánimos por mes y el pegado de un día al siguiente. La seca sale 92 a 99 % tranquila de mayo a septiembre.
- Por ánimo y época: si llueve, el segundo aguacero, la parte en la ventana de la tarde (12:00 a 20:00), lo fuerte que llega y cuánto dura; la hora en que empiezan; si se ven venir e irse (VCSH, VCTS); cuántos caen cerca sin llegar.
- Las nubes por hora, el desvío del día y lo que sube la nube con un aguacero.
- La curva de la temperatura en el día, por época; lo que baja con un aguacero y según la hora en que empieza (`caida_darwin.csv`, la cuenta de m-0018 con YPDN). La retirada y la seca tienen pocos aguaceros aislados por hora y llevan la curva de las lluvias y la subida.
- El viento hora a hora por época (fuerza, calma, rumbo) y la brisa antes de un aguacero: 1.25 veces el de costumbre (Tucson 2).
- Las tardes con tormenta (TS o VCTS) por mes.

Contado en GHCN-Daily (ASN00014015): las normales 1991–2020 de m-0026, y cuánto más caliente es un día seco que el día promedio (`t_dia_seco.csv`, 2005–2025): en enero la mínima de un día seco es 2 °C más alta. La dispersión del día (D de 2 °C, 3 en la seca) y el arrastre (0.6) también salen de ahí.

Ajustado corriendo la simulación, como en Santo Domingo:

- **El agua por mes** (`agua_por_mes`), para que la lluvia de cada mes dé la normal: de 1.1 a 1.4 en las lluvias, 0.72 en abril, 0.06 a 0.23 de junio a agosto. Los METAR de Australia no traen la lluvia de la hora (no hay grupo P), así que, a diferencia de Tucson, el agua no se mide por aguacero.
- **Los picos de las clases:** ligera de 0.05 a 0.8 mm/h, moderada de 3 a 8, fuerte de 30 a 60 (lo fuerte de 15 a 40 minutos dentro de 40 a 120 de lluvia recia). Se partió de Santo Domingo y se bajó la ligera por los días de 0.2 mm (arriba). Lo fuerte dura al menos una hora: en Darwin el 20 % de los episodios fuertes dura una hora o menos.
- **La parte de los aguaceros con rayos**, para que las tardes con tormenta y lluvia den las de la estación: 0.3 en un día cargado o de temporal de las lluvias, 0.4 en la subida, 0.22 en la retirada, 0.1 en la seca; los tranquilos, algo menos. La subida queda corta en noviembre y larga en octubre: es una época para los dos meses.
- **Un ajuste a la mínima** de −0.8 a +0.3 °C por mes. Con solo la corrección de día seco, la mínima de los meses de lluvia salía de 0.5 a 0.8 °C alta: en la estación la lluvia de noche enfría la madrugada más que en la simulación.
- **Lo que baja la máxima un día de temporal:** −1 °C en todas las épocas. Con eso las máximas ya cuadran.

Tomado de Santo Domingo, porque Darwin no lo da: la forma del aguacero (entrada, subida, dónde cae el pico), la velocidad a la que llega.

Puesto a mano (ver "Sin verificar"): la cola de cada época (0.3 en las lluvias, 0.1 en la seca), desde dónde llegan las tormentas y hacia dónde se mueven, el rumbo de paso del viento (25°: los giros de las cuatro épocas nunca cruzan entre 194° y 215°).

`tiempo`: Fogg Dam, latitud −12.57, longitud 131.31, UTC+9.5. El clima es el del aeropuerto, a unos 60 km.

## Lo que no cupo

Contra la lista de 13 puntos de [[construccion/investigacion/m-0026/lugar-y-clima|m-0026]], sección 3:

| # | Qué | Cupo |
|---|---|---|
| 1 | Seis meses casi sin lluvia | **Sí**, con números: 2.2 % del agua de mayo a septiembre (medido 2.1 %) |
| 2 | La lluvia empieza y termina en otra fecha cada año | **No.** El reparto de ánimos es por mes del calendario. Cada año las lluvias llegan más o menos en la misma fecha; lo que cambia es día a día |
| 3 | Años muy distintos | **A medias.** Los años varían (de 1 276 a 2 981 mm), pero 8 de cada 10 caen entre 1 513 y 2 123, más juntos que en la estación (1 363 a 2 455). No hay "año seco" ni "año lluvioso" |
| 4 | Rachas de monzón y pausas de semanas | **A medias.** El pegado da rachas de días mojados como las medidas (5 por temporada de 5 días o más); no da semanas de régimen ni las pausas de un mes |
| 5 | Lluvia de monzón larga y pareja, de día y de noche | **A medias.** La hora de inicio es casi plana en las lluvias y los aguaceros duran hasta 18 h. Pero un día lleva a lo más dos aguaceros, y los de temporal de las lluvias traen tres episodios en promedio en la estación: lo que falta de agua lo pone el agua por mes, con aguaceros más recios |
| 6 | La subida: calor húmedo, tormentas de tarde que no llegan | **Sí**, salvo el bochorno: ventana de tarde, tormentas que se ven y caen cerca. La humedad no existe |
| 7 | La humedad | **No.** No hay humedad en el contrato |
| 8 | Humo y fuego | **No** |
| 9 | Tormentas y rayos | **Sí**, con la parte de rayos de D-0028, ajustada a las tardes con TS o VCTS |
| 10 | Ráfagas de 60 km/h o más | **No.** La brisa antes del aguacero es de 1.25 veces el viento; no hay ráfagas |
| 11 | Ciclones | **No** |
| 12 | Agua que se queda en el suelo | **No**, y no es del clima |
| 13 | El viento cambia con el monzón | **Sí**: oeste-noroeste en las lluvias, sureste y brisa del norte en la seca, este y brisa del noroeste en la subida |

Dos más, que aparecieron al armarlo:

- **El corte del aguacero por hora** (`motor/clima/corte_por_hora.py`) solo lee las caídas de `vault/recursos/m-0018/`. Para no escribir fuera de esta carpeta, `armar_darwin.py` repite su cuenta (unas 20 líneas) leyendo `clima/tablas/caida_darwin.csv`. Si se mueve esa tabla a `vault/recursos/m-0018/`, el guion puede llamar a `corte_por_hora.curvas` como Tucson.
- **Una sola tabla de rayos y de lluvia por época**, y octubre y noviembre comparten la subida: octubre sale con más tardes de tormenta (4.0 contra 2.7) y días de 0.2 mm (9.2 contra 7.8) de los medidos, y noviembre con algo menos.

## Sin verificar

- **Desde dónde llegan las tormentas y hacia dónde se mueven.** Los METAR de Darwin no traen rayos con rumbo. Se puso, de memoria: de tarde, desde el este, el sureste y el sur (las tormentas de la subida nacen tierra adentro), con un cuarto desde el oeste-noroeste; de noche, desde el oeste y el noroeste (el monzón viene del mar). Se mueven hacia el oeste a 15 km/h (las líneas de tormenta, ya "sin verificar" en m-0026).
- **La cola del aguacero** (la lluvia floja después de la tormenta, más larga en el monzón): puesta a mano, sin medir.
- **Que la mínima salga alta por la forma de contar de GHCN en Australia** (lluvia y mínima de 9 a 9 de la mañana) y no solo por el corte de noche.
- **Que los METAR de 2005 cuenten igual que los demás:** en 2005 hay un parte por hora; desde 2006, dos. No se separó.

No se anotaron en `vault/fuentes/por-investigar.md`, que quedaba fuera de lo que este encargo podía tocar: queda para `chief-of-staff`.
