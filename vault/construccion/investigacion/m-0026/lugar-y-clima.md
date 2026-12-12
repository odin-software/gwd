---
tipo: investigacion
encargo: m-0026
parte: el lugar, el clima y lo que la forma no cubre (puntos 1 a 3)
fecha: 2026-12-11
trajo: agente hijo de chief-of-staff (Claude Opus)
estado: terminado
---

# m-0026 — El lugar y el clima

Detalle de trabajo de los puntos 1 a 3 del [[m-0026-un-pastizal-con-epoca-seca|encargo m-0026]]. La nota para leer es [[la-sabana-de-darwin|La sabana de Darwin]]. Aquí está el recorrido: qué estaciones se probaron, cómo se calcularon los números y qué salió.

Todo lo calculado está en `datos/`:

| Archivo | Qué es |
|---|---|
| `cobertura-semana-enero.txt` | Partes por hora en una semana de enero (10 al 17), en siete años, para diez estaciones |
| `darwin-diario-ghcnd-1991-2025.csv` | Lluvia, máxima y mínima diarias del aeropuerto de Darwin (GHCN-Daily `ASN00014015`), recortado a 1991–2025 |
| `clima_darwin.py` → `resultado-clima-darwin.md` | Normales por mes 1991–2020, cuándo empiezan y terminan las lluvias cada temporada, lluvia de la época seca año por año |
| `horas_darwin.py` → `resultado-horas-darwin.md` | De los partes por hora (1996–2025): cobertura por año, hora más fresca y más caliente, rocío, a qué hora llueve, días de tormenta, humo y ráfagas |
| `viento_y_rachas.py` → `resultado-viento-y-rachas.md` | Viento por mes a las 6:00 y a las 15:00 (2016–2025) y rachas de días seguidos con lluvia |
| `otras_estaciones.py` → `resultado-otras-estaciones.md` | Mínima y máxima por mes de Brasília y Nairobi, sacadas de sus partes por hora |

Los partes por hora (unos 130 MB en total) no se guardaron en el repositorio: se bajan de nuevo con la URL que está al principio de `horas_darwin.py`, año por año, con unos segundos entre pedidos (el IEM corta si se le pide rápido).

## 1. Las estaciones

Se buscaba un pastizal o sabana con una época seca marcada y, cerca, un aeropuerto con partes por hora de 20 años o más. Se contaron los partes de la semana del 10 al 17 de enero (168 horas) en el archivo del Iowa Environmental Mesonet [3], igual que en m-0012:

| Estación | 1995 | 2000 | 2005 | 2010 | 2015 | 2020 | 2025 | Lectura |
|---|---|---|---|---|---|---|---|---|
| **Darwin (YPDN)**, Australia | 166 | 166 | 206 | 383 | 395 | 386 | 354 | Completa; cada media hora desde ~2006 |
| Katherine (YPTN), Australia | 56 | 168 | 169 | 333 | 430 | 365 | 373 | Completa desde 2000 |
| **Brasília (SBBR)**, Brasil | 167 | 167 | 171 | 181 | 167 | 170 | 190 | Completa |
| **Nairobi (HKJK)**, Kenia | 156 | 157 | 109 | 167 | 214 | 319 | 105 | Con huecos |
| Kruger Mpumalanga (FAKN), Sudáfrica | 0 | 0 | 0 | 159 | 153 | 167 | 176 | Solo desde ~2010 |
| Skukuza (FASZ) y Phalaborwa (FAPH), Sudáfrica | 0 | 0 | 0 | 0 | 0 | 0 | 0 | No están en el archivo |
| San Fernando de Apure (SVSA), Venezuela | 116 | 6 | 117 | 90 | 115 | 0 | 164 | Con huecos grandes |
| Yopal (SKYP), Colombia | 0 | 0 | 0 | 0 | 0 | 0 | 112 | Solo reciente |
| Niamey (DRRN), Níger | 43 | 93 | 173 | 332 | 165 | 167 | — | Completa desde ~2005 |

Con eso se cayeron el Kruger (la sabana africana mejor estudiada, pero sin serie), los Llanos (series rotas) y el Sahel (serie corta, y casi todo lo que come pasto ahí es ganado). Quedaron tres: **Darwin**, **Brasília** y **Nairobi**.

En Darwin se contaron también las horas con parte de cada año, de 1996 a 2025 (`resultado-horas-darwin.md`): casi todos los años tienen más de 8 600 de las 8 760 horas. Faltan partes en 1997 (3 301 horas) y 1998 (6 860). Desde 1999 la serie está completa.

Para la lluvia diaria se usó GHCN-Daily [2]. Darwin está completo, día por día, de 1991 a 2025. Nairobi (`KE000063740`) tiene la lluvia rota desde 1999: menos de 130 días con dato al año en casi todos. Brasília (`BRM00083377`) casi no tiene datos diarios en GHCN desde 1991.

## 2. El clima de Darwin

### Por mes, 1991–2020 (calculado de GHCN-Daily)

| Mes | Mín. °C | Máx. °C | Lluvia mm | Días ≥0.2 mm | Días ≥1 mm | Días ≥25 mm | Mes más seco | Mes más lluvioso |
|---|---|---|---|---|---|---|---|---|
| ene | 25.1 | 31.9 | 471 | 22.2 | 19.6 | 6.2 | 148 | 940 |
| feb | 25.1 | 31.7 | 412 | 20.9 | 18.2 | 5.4 | 130 | 1110 |
| mar | 24.9 | 32.3 | 314 | 19.4 | 16.8 | 3.6 | 92 | 690 |
| abr | 24.2 | 33.0 | 105 | 10.0 | 7.6 | 1.3 | 1 | 396 |
| may | 22.3 | 32.3 | 21 | 2.4 | 1.7 | 0.2 | 0 | 117 |
| jun | 20.0 | 31.1 | 2 | 0.6 | 0.2 | 0.0 | 0 | 51 |
| jul | 19.3 | 31.1 | 1 | 0.2 | 0.1 | 0.0 | 0 | 27 |
| ago | 19.8 | 31.9 | 1 | 0.5 | 0.2 | 0.0 | 0 | 7 |
| sep | 22.9 | 33.1 | 14 | 2.4 | 1.5 | 0.1 | 0 | 88 |
| oct | 24.8 | 33.7 | 69 | 7.8 | 5.5 | 0.8 | 2 | 168 |
| nov | 25.4 | 33.7 | 144 | 13.1 | 10.1 | 1.7 | 44 | 314 |
| dic | 25.5 | 33.0 | 279 | 17.9 | 15.0 | 3.5 | 19 | 598 |
| **año** | | | **1 833** | **118** | **97** | | | |

**Comparado con la Oficina de Meteorología de Australia (BoM)**, que publica las mismas estadísticas de la estación 014015 con todos los años, 1941–2026 [1]: lluvia del año 1 732 mm, días de lluvia 113, días ≥1 mm 94.3, mínimas y máximas a menos de 0.6 °C de las de arriba. La diferencia en la lluvia es por el periodo: 1991–2020 fue más lluvioso que el promedio desde 1941. Los dos coinciden en la forma del año.

Del mismo cuadro de la BoM [1]: ráfaga más fuerte, 217 km/h, el 25 de diciembre de 1974 (el ciclón Tracy); nunca ha llegado a 40 °C; la mínima más baja, 10.4 °C (julio de 1942); de 0 a 1 día de cielo despejado al mes de diciembre a febrero, y de 15 a 19 de junio a septiembre; de 5.7 a 6.9 horas de sol al día en la época de lluvias y de 9.6 a 10.4 en la seca; humedad de las 9 de la mañana de 60 % en junio y julio y de 81 a 83 % de enero a marzo.

Entre diciembre y marzo cae el 80.5 % del agua del año; entre mayo y septiembre, el 2.1 % (calculado). El día más lluvioso de la serie fue el 16 de febrero de 2011, con 367.6 mm.

### Cuándo empiezan y terminan las lluvias

La BoM marca el **comienzo de las lluvias del norte** como el día en que se juntan 50 mm desde el 1 de septiembre, "más o menos lo que hace falta para que las plantas empiecen a crecer después de la seca" [4]. Para el final no se encontró una regla publicada que se pudiera aplicar directo; Claude usó la misma regla al revés: el último día antes del cual faltan 50 mm por caer hasta el 31 de agosto.

Resultado, temporadas 1991/92 a 2019/20 (tabla completa en `resultado-clima-darwin.md`):

- **Empiezan** el 24 de octubre (mediana), entre el 19 de septiembre y el 19 de noviembre.
- **Terminan** el 12 de abril (mediana), entre el 19 de marzo y el 2 de junio.
- **Duran** 171 días (mediana), entre 130 y 230.
- **Agua de la temporada:** mediana 1 725 mm, entre 1 040 (1991/92) y 2 959 (2010/11). Casi tres veces de un año a otro.
- **Pausas secas dentro de las lluvias:** la racha más larga de días sin 1 mm, dentro de la temporada, va de 6 a 38 días. En 1996/97 hubo 38; en 2009/10, 28.
- **Rachas de días seguidos con lluvia (≥1 mm):** la más larga de cada temporada tiene 13 días de mediana (de 5 a 21), y deja unos 411 mm. Hay unas 5 rachas de 5 días o más por temporada (de 1 a 10).

El **monzón** propiamente, que la BoM marca en el aeropuerto de Darwin por el cambio del viento a oeste-noroeste, llega en promedio el 29 de diciembre (promedio desde 1957) [6]; en 2025 llegó el 7 de febrero, el más tarde desde que se lleva la cuenta [6]. Antes del monzón está la *build-up* ("la subida"), de octubre a diciembre: caliente, húmeda, con lluvia muy aislada [5]. La BoM describe la época de lluvias como subida, "ráfagas" de monzón (*bursts*) y pausas (*breaks*) [5].

### La época seca, año por año

Lluvia sumada de mayo a septiembre, 1991–2020: de 0 mm (2017) a 128 mm (2016); en 13 de los 30 años, menos de 20 mm. Días con 1 mm o más en esos cinco meses: de 0 a 14. La tabla está en `resultado-clima-darwin.md`.

### El día (de los partes por hora, 1996–2025)

| Mes | Hora más fresca | °C | Hora más caliente | °C | Rocío °C |
|---|---|---|---|---|---|
| ene | 6:00 | 26.4 | 14:00 | 30.0 | 24.5 |
| abr | 6:00 | 24.9 | 14:00 | 31.7 | 22.2 |
| jul | 6:00 | 20.1 | 15:00 | 30.1 | 14.8 |
| oct | 6:00 | 25.4 | 14:00 | 32.3 | 22.1 |

(Los doce meses, en `resultado-horas-darwin.md`.) En los partes la diferencia entre la madrugada y la tarde es de 3.6 °C en enero y de 10 °C en julio. Es menor que la de la tabla de máximas y mínimas porque es la media de cada hora, no el extremo de cada día.

**A qué hora llueve** (porcentaje de horas con lluvia encima en el parte):

- **De diciembre a marzo** llueve a cualquier hora: entre 10 y 18 % de las horas, con el pico a las 15:00 (17.7 %) y lo más bajo a las 8:00 (10.3 %). De noche llueve casi tanto como de tarde (14 %).
- **En octubre y noviembre** la lluvia es de tarde: 8 % de las horas a las 15:00 contra 2.5 % a las 8:00.
- **De mayo a septiembre**, menos de 1 % de las horas a cualquier hora.

**Días por mes** (media 1996–2025):

| Mes | Tormenta encima | Solo en las cercanías | Humo | Ráfaga ≥60 km/h |
|---|---|---|---|---|
| ene | 8.3 | 2.1 | 0.1 | 3.4 |
| feb | 6.1 | 2.1 | 0.0 | 2.3 |
| mar | 5.6 | 2.9 | 0.0 | 1.4 |
| abr | 2.5 | 0.5 | 0.3 | 0.6 |
| may | 0.1 | 0.1 | 1.2 | 0.1 |
| jun–ago | 0.0 | 0.0 | 1.2–1.6 | 0.1 |
| sep | 0.4 | 0.1 | 1.0 | 0.2 |
| oct | 2.7 | 1.3 | 0.3 | 0.4 |
| nov | 6.8 | 2.5 | 0.2 | 1.5 |
| dic | 8.1 | 3.0 | 0.0 | 1.8 |
| **año** | **41** | **15** | **7** | **12** |

Los 41 días de tormenta encima más 15 en las cercanías (56) caen entre las cifras que se encontraron de días de trueno en Darwin, que van de unos 47 por verano (red de rayos, 2014–2024) a 80 al año (un estudio viejo de cinco años); leídas solo por el resumen del buscador.

**Viento** (2016–2025): de mayo a julio, sureste por la mañana y este por la tarde, de 9 a 17 km/h; en enero y febrero, oeste a toda hora, de 12 a 21 km/h (el monzón); de agosto a diciembre, este flojo por la mañana (6–9 km/h, con 7 a 11 % de calma) y brisa del mar de norte a noroeste por la tarde, de 18 a 22 km/h.

**Ciclones:** en aguas del Territorio del Norte se forman en promedio de 2 a 3 por temporada, y de 1 a 2 tocan tierra [7] (leído solo por el resumen del buscador). Uno que pase encima de Darwin es raro; el último grande fue Tracy, en 1974 [1].

## 3. Lo que la forma del clima no cubre

Contra la primera parte de [[demo-01-reglas-del-clima|Las reglas del clima]]. De lo más seguido a lo más raro:

| # | Qué pasa | Qué tan seguido | Por qué no cabe, o qué toca |
|---|---|---|---|
| 1 | Seis meses casi sin lluvia: de mayo a septiembre, 2 % del agua del año | Todos los años | **Cabe**: es un reparto de ánimos por mes. Va primero porque es lo que más pesa en el demo |
| 2 | La época de lluvias empieza y termina en otra fecha cada año: del 19 sep. al 19 nov., y del 19 mar. al 2 jun. | Cada año | El reparto de ánimos es por mes del calendario. No hay un "este año las lluvias llegaron tarde" |
| 3 | Años muy distintos: de 1 040 a 2 959 mm por temporada | Cada año | Ya listado ("no hay años secos ni lluviosos"); aquí la diferencia es de casi tres veces, y decide cuánto pasto hay |
| 4 | Rachas de monzón: días seguidos de lluvia, hasta 21, con 400 mm en una racha; y pausas de una a cinco semanas | ~5 rachas de 5+ días por temporada; la pausa más larga, de 6 a 38 días | Ya listado ("el día es la unidad"). El pegado de ánimos de un día a otro da rachas, pero no semanas de régimen |
| 5 | Lluvia de monzón larga y pareja, de día y de noche | De diciembre a marzo; de noche llueve casi tanto como de tarde | La regla 2 sortea aguaceros con la forma de subida rápida y bajada lenta, con ventana de tarde. La curva de horas puede ser plana; la forma del aguacero no es una lluvia de horas |
| 6 | La subida (*build-up*): calor húmedo y tormentas de tarde que muchas veces no llegan | Octubre a diciembre | **Cabe** casi todo (tormentas que se ven, que caen cerca, de tarde). No cabe el bochorno: no hay humedad |
| 7 | La humedad cambia mucho: rocío de 15 °C en julio y de 24.5 °C en enero | Todo el año | El contrato no tiene humedad. Para los animales pesa: con calor húmedo cuesta más enfriarse sudando o jadeando |
| 8 | El humo de las quemas | ~7 días al año en los partes, de mayo a septiembre | No hay humo ni fuego. **El fuego quema el pasto**: es lo único del clima que se come la planta sin un animal (ver el punto 4) |
| 9 | Tormentas y rayos | 41 días con tormenta encima y 15 solo cerca | Cabe con los rayos de [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]] |
| 10 | Ráfagas de 60 km/h o más | 12 días al año, casi todos de noviembre a marzo | La regla 5 da una brisa antes del aguacero, no una ráfaga |
| 11 | Ciclones | De 2 a 3 al año en aguas del Territorio; encima de Darwin, raro | Un evento de días, más grande que un aguacero, con viento de 200 km/h |
| 12 | Agua que se queda en el suelo: llanuras que se inundan semanas | Cada época de lluvias, en las llanuras bajas | El clima es de un punto; el agua por el suelo no existe. Pesa solo si el rincón está en una llanura |
| 13 | El viento cambia de lado con el monzón | Enero y febrero, oeste; el resto, este y sureste | **Cabe**: la curva de viento es por época |

## Sin verificar

- La regla para el final de las lluvias (50 mm contados hacia atrás) es de Claude, por simetría con la del comienzo. La BoM y el CSIRO tienen trabajos sobre el final de las lluvias ("Observing and forecasting the retreat of northern Australia's rainy season", *Climate Services*, 2023–2024) que no se pudieron leer: la página dio 404.
- Que entre 30 y 50 % de las temporadas tengan un "falso comienzo" en partes del norte de Australia. Leído solo en el resumen de una búsqueda que lo atribuye a una tesis de la USQ.
- El promedio del monzón (29 de diciembre desde 1957) y la fecha de 2025 (7 de febrero) salen de un resumen de la BoM leído solo por el buscador. La página de la BoM sobre el monzón dio 403.
- Las líneas de tormenta (*squall lines*) de la época de lluvias: la página de la autoridad de aviación (CASA) sobre el clima de Darwin no contestó.
- Los ciclones (2 a 3 por temporada) son de una nota del gobierno del Territorio, vista solo por el buscador.

## Fuentes

1. Bureau of Meteorology, "Climate statistics for Australian locations: Darwin Airport (014015)", todos los años 1941–2026. Bajada el 2026-12-11. https://www.bom.gov.au/climate/averages/tables/cw_014015_All.shtml
2. NOAA NCEI, Global Historical Climatology Network – Daily, estación `ASN00014015` (Darwin Airport). https://www.ncei.noaa.gov/data/global-historical-climatology-network-daily/access/ASN00014015.csv . También `KE000063740` (Nairobi) y `BRM00083377` (Brasília).
3. Iowa Environmental Mesonet, archivo de METAR/ASOS. https://mesonet.agron.iastate.edu/request/download.phtml
4. Bureau of Meteorology, "Northern rainfall onset". https://www.bom.gov.au/climate/rainfall-onset/
5. Bureau of Meteorology, blog, "The wet and the dry seasons in the tropics". https://media.bom.gov.au/social/blog/1989/the-wet-and-the-dry-seasons-in-the-tropics/
6. Bureau of Meteorology, resumen de la temporada en el trópico, abril de 2025. Leída solo por el resumen del buscador. https://www.bom.gov.au/climate/current/season/tropics/archive/202504.summary.shtml
7. NT Police, Fire and Emergency Services, aviso de temporada de ciclones. Leída solo por el resumen del buscador. https://pfes.nt.gov.au/node/39189
8. Wikipedia, "Brasília", tabla de clima (INMET, normales 1991–2020). https://en.wikipedia.org/wiki/Bras%C3%ADlia
9. Wikipedia, "Nairobi", tabla de clima (aeropuerto Jomo Kenyatta, normales 1991–2020, del Deutscher Wetterdienst). https://en.wikipedia.org/wiki/Nairobi
10. Kenya Wildlife Service, "About Nairobi National Park" (y Wikipedia: 117 km², a unos 7 km al sur de la ciudad). https://kws.go.ke/park/nairobi-national-park/
11. Wikipedia, "IBGE Ecological Reserve" (1 391 ha, a 26 km del centro de Brasília; lluvias de sep./oct. a abr./may.). https://en.wikipedia.org/wiki/IBGE_Ecological_Reserve
