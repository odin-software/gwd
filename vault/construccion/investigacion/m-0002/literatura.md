---
tipo: investigacion
encargo: m-0002
parte: literatura
fecha: 2026-11-29
hizo: agente hijo `literatura` de chief-of-staff (Claude Opus)
estado: terminado (primera pasada)
---

# m-0002 — Lo que dicen los estudios publicados

Qué dicen los estudios y los servicios meteorológicos sobre cómo se comporta el clima de Santo Domingo dentro de un día y de un día al siguiente, y **por qué**. Sirve para revisar y explicar los números que calculan las otras partes del encargo, que trabajan con las observaciones por hora.

Todo lo de esta nota se consultó el **2026-11-29**. Los archivos guardados están en `vault/recursos/clima-santo-domingo/literatura/`.

## Lo más importante, en seis líneas

1. **No hay un estudio del ciclo diario de la lluvia en Santo Domingo.** Lo más cercano son estudios de satélite del Caribe y estudios de Puerto Rico, que es una isla parecida. Las horas de lluvia de Santo Domingo hay que sacarlas de las observaciones (otra parte del encargo).
2. **En la época de lluvias, la lluvia sobre la isla es de tarde (14–18 h) y sobre el mar, de noche y madrugada.** La costa queda en medio: le pueden tocar las dos.
3. **El viento de Santo Domingo es flojo (8–11 km/h de promedio) y cambia de rumbo con la hora**: de noche baja del norte (terral) y de día entra del mar.
4. **Clases de lluvia verificadas (OMM):** ligera < 2.5 mm/h; moderada 2.5–10; fuerte 10–50; violenta > 50. El 7.5 del contrato es la clase de EE. UU., no la de la OMM.
5. **Desde una azotea, al norte no hay montañas.** Las montañas que se ven están al **oeste y oeste-noroeste**, a 40–80 km, y suben poco más de 1.5° sobre el horizonte. Al norte solo asoman lomas bajas. Esto le toca a `visual` y a `master`.
6. **Un año se parece poco a otro en la época de lluvias**: El Niño seca el verano en que se forma y moja la primavera siguiente.

## Fuentes

Las que sostienen esta nota. "Guardada" es que hay copia en la carpeta de recursos.

| # | Fuente | Qué es | Guardada |
|---|---|---|---|
| F1 | ONAMET, *Datos normales y extremos 1971–2000*, 75 estaciones. https://agricultura.gob.do/wp-content/uploads/2018/10/NORMAL-1971-a-2000-de-75-estaciones-ONAMET.pdf | Medición en estaciones. Promedios de 30 años, por mes. | `onamet-normales-1971-2000-75-estaciones.pdf` |
| F2 | INDOMET, *Conjuntos de datos publicados* (2023). https://indomet.gob.do/wp-content/uploads/2023/06/Conjuntos-de-Datos-Publicados-Descripcion-y-Caracteristicas-2.pdf | Lista de lo que publica el servicio | `indomet-conjuntos-de-datos-publicados-2023.pdf` |
| F3 | INDOMET, boletín *Temperaturas extremas y precipitaciones*, 16 jul 2026. https://indomet.gob.do/wp-content/uploads/2026/07/temperaturas-extremas-y-precipitaciones-2026x07x16-b.pdf | Ejemplo del boletín diario | `indomet-boletin-temperaturas-y-lluvia-2026-07-16.pdf` |
| F4 | OMM, *Guide to Instruments and Methods of Observation* (WMO-No. 8), vol. I, cap. 14, ed. 2018 (preliminar). https://old.wmo.int/extranet/pages/prog/www/IMOP/publications/CIMO-Guide/Prelim_2018_ed/8_I_14_en_MR_tc.pdf | Norma internacional | `wmo-8-guia-cap14-tiempo-presente-2018.pdf` |
| F5 | OFCM, *Federal Meteorological Handbook No. 1* (FMH-1), 2019, cap. 8. https://www.icams-portal.gov/resources/ofcm/fmh/FMH1/fmh1_2019.pdf | Norma de EE. UU. | `ofcm-fmh1-2019-observaciones-de-superficie.pdf` |
| F6 | Biasutti, Yuter, Burleyson y Sobel (2012), *Very high resolution rainfall patterns measured by TRMM Precipitation Radar: seasonal and diurnal cycles*, Climate Dynamics. https://www.ldeo.columbia.edu/~biasutti/papers/CLIDY-D-11-00074.pdf | **Satélite** (radar de lluvia TRMM), 1998–2010 | Solo el texto (el PDF pesa 53 MB): `biasutti-et-al-2012-trmm-ciclo-diario-texto.txt` |
| F7 | Jury, Chiao y Harmsen (2009), *Mesoscale structure of trade wind convection over Puerto Rico*, Boundary-Layer Meteorology. https://academic.uprm.edu/hdc/abe/PRAGWATER/Mesoscale%20Structure%20of%20Trade%20Wind%20Convection%20over%20Puerto%20Rico%20Composite%20Observations%20and%20Numerical%20Simulation%20-%20juryetal.pdf | Pluviómetros, radiosondeos, satélite y modelo. **Puerto Rico, no La Española.** | `jury-chiao-harmsen-2009-conveccion-puerto-rico.pdf` |
| F8 | Jury y Chiao (2011), *Meso-circulation associated with summer convection over the central Antilles*, Earth Interactions 15(25). Resumen en https://works.bepress.com/sen_chiao/2/ | Modelo WRF, julio 2007, **La Española y Jamaica**. Solo se leyó el resumen. | No (no se encontró PDF abierto) |
| F9 | Giannini, Kushnir y Cane (2000), *Interannual variability of Caribbean rainfall, ENSO and the Atlantic Ocean*, J. Climate 13. https://rainbow.ldeo.columbia.edu/papers/interannual.pdf | Estaciones y reanálisis | `giannini-kushnir-cane-2000-variabilidad-lluvia-caribe.pdf` |
| F10 | Herrera et al. (2020), *Dynamical characteristics of drought in the Caribbean from observations and simulations*, J. Climate. https://par.nsf.gov/servlets/purl/10342395 | Reanálisis, datos en rejilla y modelos | `herrera-et-al-2020-sequia-caribe.pdf` |
| F11 | Smith, Hilburn y Wentz, *Characterization of a regional wind using SSM/I and QuikSCAT data*, congreso AMS. https://ams.confex.com/ams/pdfpapers/146394.pdf | **Satélite**, viento sobre el mar | `smith-hilburn-wentz-viento-cllj-satelite.pdf` |
| F12 | Wilson Kemsley et al. (2021), *Selecting Markov chain orders for generating daily precipitation series across different Köppen climate regimes*, Int. J. Climatology. https://ueaeprints.uea.ac.uk/80056/1/Accepted_Manuscript.pdf | Método para generar lluvia diaria | `wilson-kemsley-et-al-2021-orden-cadenas-markov.pdf` |
| F13 | de Szoeke et al. (2017), *Cold pools and their influence on the tropical marine boundary layer*, J. Atmos. Sci. 74. Resumen en https://repository.library.noaa.gov/view/noaa/48348 | Barco en el océano Índico. Solo el resumen. | No |
| F14 | Revista Mercado, *Frente frío en RD* (4 nov 2026), citando una nota de INDOMET del 3 nov. https://revistamercado.do/money-invest/daily-news/frente-frio-rd-temporada-indomet-zonas-mas-frio/ | Prensa que cita al servicio | No |
| F15 | Copernicus (CAMS), *CAMS tracks ongoing Saharan dust transport to the Caribbean* (3 sep 2024). https://atmosphere.copernicus.eu/cams-tracks-ongoing-saharan-dust-transport-caribbean | Modelo y satélite | No |
| F16 | EPA, referencia de SWMM, tabla *Typical depression storage values* (de NRCS, *National Engineering Handbook*, cap. 7, 2009). https://usepa.github.io/SWMM-GUI/de/d22/reference.html | Ingeniería hidráulica | No |
| F17 | Relieve SRTM 90 m por el servicio público https://api.opentopodata.org (consultado con `perfil_montanas.py`) | **Medición de satélite** del terreno | El cálculo: `perfil_montanas.csv` |
| F18 | Wikipedia en inglés: *Visibility* (fórmula de Koschmieder), *Pico Duarte*, *Cordillera Central, Dominican Republic*. https://en.wikipedia.org/wiki/Visibility | Fuente secundaria | No |
| F19 | NOAA / NWS, ciclo de vida de una tormenta: https://www.weather.gov/spotterguide/life y https://noaa.gov/node/10781 | Divulgación del servicio de EE. UU. | No |

## Lo que dice cada fuente sobre Santo Domingo, en cifras

Las normales de ONAMET (F1) traen datos de tres estaciones de la ciudad que la nota [[clima-de-santo-domingo|El clima de Santo Domingo]] no tenía: nubosidad, viento, horas de sol y evaporación.

| | Santo Domingo (78486, 14 m) | Las Américas (78485, aeropuerto, 17 m) | Herrera (78484, 61 m) |
|---|---|---|---|
| Lluvia al año | 1 489 mm | 1 121 mm | 1 569 mm |
| Días con lluvia al año | 115 | 96 | 121 |
| Nubosidad (octavos de cielo) | 3.7 (ene) a 4.8 (may) | 3.5 (ene) a 4.8 (sep) | 4.0 a 5.0 |
| Viento medio | 7.9 (oct) a 9.3 (abr) km/h | 10.0 a 11.6 km/h | 11.0 a 13.9 km/h |
| Rumbo que más se repite | N todo el año | NE todo el año, salvo SE en mayo | SE de febrero a septiembre; N de octubre a enero |
| Horas de sol al mes | 220 (sep) a 253 (mar) | — | — |
| Evaporación (tanque) al mes | 108 (dic) a 157 (abr) mm | — | — |

El aeropuerto queda unos 25 km al este del centro y llueve un cuarto menos. **La ciudad no es una sola estación**: conviene saber de cuál salen los números de las otras partes del encargo.

---

## 1. ¿A qué hora llueve?

**Época de lluvias (mayo–noviembre).**
- **Sobre la isla llueve de tarde.** El radar del satélite TRMM ve que la lluvia pasa de las islas (por la tarde) al mar (de noche y temprano en la mañana), y que en Cuba la lluvia de la brisa de mar llega a su punto más alto entre las 15 y las 18 h (F6, secciones 5 y 7). En Puerto Rico, los aguaceros de la tarde se forman entre las 14 y las 17 h, y el patrón de "lluvia de isla" es más fuerte de 11 a 17 h (F7). Para La Española, un modelo de julio de 2007 pone la lluvia diaria donde se juntan las brisas de mar, donde la isla se calienta y a sotavento de las montañas (F8, solo el resumen).
- **Sobre el mar llueve de noche y de madrugada** (F6). La razón: de noche la tierra se enfría más que el mar, el terral sale hacia el mar y choca con el viento del este sobre el agua.
- **Qué implica para Santo Domingo.** La ciudad está en la costa sur, en medio de los dos regímenes. Puede recibir la lluvia marina de madrugada y la de la tarde, que se forma tierra adentro. Cuál pesa más **no lo dice ningún estudio**: hay que sacarlo de las horas medidas.

**Época seca (diciembre–abril).** Ningún estudio da el ciclo diario de esta época. El radar del satélite ve que en octubre–diciembre llueve **menos** sobre Cuba y La Española que sobre el mar de al lado, porque el mar está más caliente que la tierra (F6). Por eso, en la época seca se espera un ciclo de la tarde más débil y más lluvia de noche o mañana. En esa época, buena parte de la lluvia la traen los frentes fríos, que no siguen el reloj del sol (ver pregunta 3). **Sin verificar para Santo Domingo.**

**Confianza:** media en el mecanismo (varias fuentes coinciden), baja en las horas exactas para la ciudad. Satélite y Puerto Rico, no estaciones de Santo Domingo.

## 2. ¿Cómo es un aguacero?

**Clases de fuerza, verificadas.**

| Clase | OMM (F4, cap. 14) | EE. UU. (F5, tabla 8-1) | Cómo se ve (F5, tabla 8-2) |
|---|---|---|---|
| Ligera | menos de 2.5 mm/h | hasta 2.5 mm/h (0.10 pulgadas) | Gotas sueltas que se ven una a una. Puede no mojar del todo el suelo. |
| Moderada | 2.5 a 10 mm/h | 2.8 a 7.6 mm/h | Ya no se distinguen las gotas. Se ve un rocío sobre el pavimento. |
| Fuerte | 10 a 50 mm/h | más de 7.6 mm/h | Parece que cae en cortinas. Salpica varios centímetros sobre el suelo duro. |
| Violenta | más de 50 mm/h | — | — |

La OMM mide la fuerza en ventanas de 3 minutos (F4). La propia OMM dice que la palabra "violenta" confunde. **El contrato dice ~2.5 y ~7.5 de memoria: 2.5 está bien; 7.5 es la frontera de EE. UU.** Para un mundo tropical recomiendo la tabla de la OMM, porque su clase "fuerte" llega a 50 y deja lugar al aguacero de verdad. La columna "cómo se ve" de F5 le sirve a `visual` tal cual.

**Duración y forma (época de lluvias).**
- Una celda de tormenta vive **unos 30 minutos**, o de 30 a 60 (F19). Crece sin llover, llueve fuerte en su madurez y termina con lluvia floja y viento suave (F19). Esa es la forma de un aguacero: empieza de golpe y se apaga poco a poco.
- En Puerto Rico, los aguaceros de la tarde estudiados duraban más o menos de las 15 a las 17 h y dejaban en promedio **11.6 mm (unos 5 mm/h)**. El que más dejó fue 26 mm, y en el mismo cuadro de 16 km² hubo puntos con solo 3 mm (F7, tabla 1). **El aguacero es muy local**: a pocos kilómetros puede no llover.
- En un tercio de los días de lluvia del oeste de Puerto Rico cayeron 2 mm o menos (F7). La mayoría de los días "con lluvia" son lluvias cortas.
- Récords de un día en Santo Domingo, 1971–2000 (F1): entre 83 mm (marzo) y 409 mm (septiembre de 1998, el huracán Georges). Los récords grandes son de tormentas tropicales, que quedan fuera del demo.

**Época seca.** No encontré estudios de la forma del aguacero de esta época. Lo esperable (**sin verificar**) es menos tormentas de tarde y más lluvias largas y suaves con los frentes fríos.

**Confianza:** alta en las clases. Media-baja en duración y forma, porque los números son de Puerto Rico.

## 3. ¿Vienen juntos los días de lluvia?

**No encontré ningún estudio publicado que dé, para La Española, la probabilidad de que llueva mañana si llovió hoy.** Hay que calcularla con los datos diarios (otra parte del encargo). Lo que sí da la literatura:

- **Cómo modelarlo.** Los generadores de clima diario usan una "cadena de Markov": la probabilidad de lluvia hoy depende de si llovió ayer. En los climas tropicales funciona mejor mirar **los tres días anteriores**, no solo ayer, sobre todo para que las rachas secas salgan con el largo correcto (F12). El generador que se hizo para el Caribe (proyecto CARIWIG, Universidad de East Anglia) también distingue "ayer seco", "dos días secos", "ayer mojado" y así (https://ueaeprints.uea.ac.uk/id/eprint/57768/1/cariwig_wg_2015_revised_untracked.pdf).
- **Días con lluvia** (F1, Santo Domingo, 1971–2000): de 6.5 a 7 por mes en febrero–abril y de 10.5 a 12.5 en mayo–noviembre. Es decir, cerca de 1 día de cada 4 en la seca y 1 de cada 3 en la de lluvias. **No se dice el umbral de "día con lluvia"**; en la convención de la OMM suele ser 1 mm o más (**sin verificar** para ONAMET).
- **Época seca: los frentes fríos.** INDOMET dice que la temporada va de noviembre a mediados de abril y que, en promedio, **entre siete y ocho frentes** afectan al país de forma directa. Su lluvia cae sobre todo en el norte, el noroeste, el noreste y la vertiente norte de la Cordillera Central (F14). Santo Domingo, en la costa sur, queda a sotavento. Cada frente trae varios días seguidos de nubes y viento del norte, y eso hace que los días frescos o lloviznosos vengan juntos (**sin verificar** cuántos días dura cada uno).
- **Época de lluvias: la sequía de medio verano.** En el Caribe la temporada de lluvias se parte en dos por un mínimo en julio–agosto. Se explica porque el anticiclón del Atlántico se extiende hacia el oeste, el viento alisio se refuerza y el aire se vuelve más estable (F9, introducción; Gamble, Parnell y Curtis 2008, Int. J. Climatology, que no se leyó entero). En Santo Domingo se ve en las normales como un bache en **junio–julio** (116 y 131 mm, entre 177 en mayo y 178 en agosto; F1). Son semanas en que las rachas secas deberían ser más largas.

**Confianza:** baja para números de persistencia (no hay estudio). Media en los mecanismos.

## 4. ¿Cómo es el cielo?

- **Cuánto cielo cubierto en promedio** (F1, observación a ojo en octavos): 3.7–4.0 octavos en la época seca y 4.5–4.8 en la de lluvias. En la escala del contrato son **0.46–0.50 y 0.56–0.60**. No es lo mismo que "días nublados": es el promedio de las observaciones.
- **Horas de sol:** de 220 a 253 al mes. Más en marzo y menos en septiembre (F1).
- **Cómo cambia con la hora (época de lluvias).** Las nubes de tormenta de la isla crecen durante la tarde. En Puerto Rico llegan hasta donde el aire está a −20 °C (unos 7–8 km, **sin verificar** la altura). Por la mañana la capa de aire que se mezcla tiene unos 800–900 m y para las 14 h llega a unos 1 800 m (F7). Eso da la secuencia: mañana con pocos cúmulos bajos, cúmulos que crecen hacia el mediodía, torres sobre las montañas por la tarde y, a la noche, restos de nubes altas que se deshacen. **Sin verificar para Santo Domingo**; es lo que muestran Puerto Rico y el satélite.
- **Días sin lluvia.** Los días de alisio fuerte tienen pocos cúmulos y llueve poco en la tarde, porque el viento fuerte debilita la brisa de mar que los arma (F7 y el estudio sinóptico de Puerto Rico citado en la búsqueda). Los días de viento muy flojo traen más nubes en todo el cielo y un ciclo diario más apagado (F7).

**Confianza:** alta en los promedios mensuales (estación). Baja en el ciclo por hora para la ciudad.

## 5. ¿Cómo sopla el viento?

- **Fuerza media** (F1): **8–9 km/h** en la estación Santo Domingo, unos 11 en Las Américas y 12–14 en Herrera. Cambia poco con los meses: un poco más en la época seca (9.2 en enero) que en octubre (7.9). Es un viento flojo.
- **Rumbo: el día y la noche.** Que en la estación Santo Domingo el rumbo más frecuente sea **el norte todo el año** no cuadra con el alisio, que sopla del este. La explicación más probable es el **terral**: de noche el aire baja de la tierra hacia el mar, y las horas de noche y calma pesan en el promedio. En Herrera el rumbo más frecuente es **sureste** en febrero–septiembre (brisa de mar con alisio) y **norte** en octubre–enero (frentes fríos y noches largas). **La interpretación es mía, sin verificar**; las horas medidas lo confirmarán o no.
- **La brisa de mar.** Aparece a diario por el calentamiento del sol. En Puerto Rico la brisa del oeste sopla un tercio del tiempo en la costa oeste a 7–14 km/h, contra el alisio (F7). En la costa caribe de Colombia la brisa es más fuerte en la **época seca** (diciembre–marzo), cuando la diferencia de temperatura entre tierra y mar es mayor (búsqueda; **sin verificar** en el original).
- **El chorro del Caribe** (*Caribbean low-level jet*) es un viento del este fuerte sobre el mar Caribe, a unos 1 000 m de altura. Es más fuerte en **julio** y tiene un segundo máximo en **febrero**. Sobre el mar, en superficie, sopla más fuerte **de noche** (F11; Wang 2007, Climate Dynamics 29, citado sin leer). Su centro está más al sur (11–15° N). A Santo Domingo le llega como alisio más fuerte en julio, junto con la sequía de medio verano.
- **Frentes fríos** (época seca): traen viento del norte y noches más frescas (F14).

**Confianza:** alta en la fuerza media. Media en el ciclo día–noche del rumbo, que es interpretación y hay que confirmarlo con las horas.

## 6. ¿Cómo sube y baja la temperatura?

- **Mínimas y máximas normales** (F1, estación Santo Domingo, 1971–2000): mínima de 19.9–21.4 °C y máxima de 29.3–30.3 °C en la época seca; mínima de 22.5–23.1 y máxima de 30.6–31.8 en la de lluvias. **La diferencia entre el día y la noche es de unos 9–10 °C en la seca y unos 8–9 en la de lluvias.** Las normales 1991–2020 de NOAA (la nota de clima ya citada) dan casi 1 °C más: puede ser calentamiento o un cambio de estación.
- **A qué hora.** La literatura general dice que la mínima llega cerca del amanecer y la máxima a primera hora de la tarde (**sin verificar** con una fuente; las horas medidas lo dirán).
- **Qué le hace un aguacero.** El aire frío que baja con la lluvia (la "piscina fría") baja la temperatura de golpe. Sobre el océano tropical se recupera en **unos 20 minutos**, y la lluvia cae sobre todo en el frente de esa masa fría, que dura unos 20 minutos (F13, barco en el océano Índico; solo el resumen). Para que cuente como piscina fría, un estudio con drones marinos pide al menos 1.5 °C de caída en 10 minutos (Wills et al. 2021, citado por la búsqueda, no leído). **No encontré cuántos grados baja en tierra ni en Santo Domingo.** Sobre tierra, un aguacero de las 16 h deja la tarde nublada y con el sol ya bajo, así que lo esperable es que la temperatura no vuelva a subir (**sin verificar**). Esto hay que medirlo con las horas.
- **Frentes fríos:** el descenso se nota más de noche, de madrugada y temprano en la mañana, mientras que en la costa las tardes siguen calientes. Para el 4 de noviembre de 2026 INDOMET daba 22–23 de mínima y 30–33 de máxima en el Gran Santo Domingo (F14). El récord de frío de la estación es 15.3 °C (diciembre de 1990; F1).

**Confianza:** alta en mínimas y máximas medias. Baja en el efecto del aguacero.

## 7. ¿Cuánto se parece un año a otro?

- **El Niño cambia la época de lluvias** (F9): en el verano en que se forma un Niño, el Caribe tiende a estar **más seco** que lo normal. En la primavera siguiente, el mar del Caribe, ya calentado, favorece la lluvia, y al empezar la nueva temporada de lluvias ese exceso es **especialmente fuerte sobre las Antillas Mayores**. Así, un mismo mayo puede ser muy distinto de un año a otro según el Niño del año anterior.
- **El Atlántico también cuenta** (F9): si el anticiclón del Atlántico está más fuerte, el alisio sopla más, el mar se enfría y llueve menos.
- **Sequías de varios años:** 2013–2016 fue una sequía de todo el Caribe, con dos fases (junio–noviembre de 2014 y marzo–noviembre de 2015) (F10). En el noreste del país hubo años secos en 1989–1991, 2001–2003, 2014–2015 y 2018–2019 (estudio citado por la búsqueda, no leído). Las sequías también ocurren sin El Niño (F10).
- **Cuánto varía la lluvia de un mes entre años:** ningún estudio lo da para Santo Domingo. Sale de los datos mensuales: INDOMET publica la lluvia mensual de su estación central desde 2018 (F2), y las otras partes del encargo trabajan con series más largas.

**Confianza:** media (estudios regionales sólidos, nada propio de la ciudad).

## 8. ¿De dónde viene la lluvia, y se ve llegar?

**Dónde se forma.**
- **De día, sobre la isla:** donde chocan las brisas de mar de dos costas, donde el terreno se calienta y a sotavento de las montañas (F7, F8). La Cordillera Central se calienta por la mañana y arma torres de nubes a media tarde. En Puerto Rico, la lluvia de las montañas del centro llega a su máximo hacia las 16 h; en la estación del oeste, hacia las 20 h (F7).
- **De noche, sobre el mar** cerca de la costa (F6).

**Hacia dónde se mueven.** Con el alisio del este, las tormentas de la tarde **se corren hacia el oeste**: en Puerto Rico, a unos **10 km/h** (F7). Visto desde Santo Domingo, eso significa:
- Las torres sobre la Cordillera Central, al oeste-noroeste, **se ven crecer pero en general se alejan**, porque el alisio las empuja hacia el oeste. Para que lleguen a la ciudad tiene que pasar otra cosa: brisa de mar débil, viento del oeste o una onda tropical. **Sin verificar.**
- Lo que llega a la ciudad por la tarde se forma más probablemente sobre el llano, al norte o al este, sobre la línea donde la brisa de mar choca con el aire de tierra. **Sin verificar**: es lo que dicen los estudios de Puerto Rico y Cuba aplicado a Santo Domingo.
- La lluvia marina de la madrugada entra desde el mar, del sur o sureste.

**Cuánto tarda en llegar algo que se ve.** Una torre de 12 km de alto se ve, si el aire está limpio, desde más de 300 km (cálculo mío con la curvatura de la Tierra). El límite real es la bruma (pregunta 10). A 10–20 km/h, una celda a 20 km tarda **una a dos horas** en llegar, y a 40 km, dos a cuatro. Pero una celda vive 30–60 minutos (F19), así que la mayoría de las que se ven lejos **se deshacen antes de llegar**. Lo que llega es una celda nueva que nace cerca. **Estimación, sin verificar.**

**Confianza:** media en dónde se forma; baja en el recorrido sobre Santo Domingo. Es la pregunta en que más pesa lo que diga Kendry.

## 9. ¿Cuánto tarda en secarse todo?

No hay estudios para Santo Domingo. Una **estimación con física simple**, a partir de dos números con fuente:

- **Cuánta agua queda en una superficie dura después de escurrir:** las tablas de ingeniería dan de **1.3 a 2.5 mm** para el agua que se queda en charcos y huecos del pavimento (F16, 0.05–0.10 pulgadas). Una superficie lisa que escurrió bien guarda mucho menos: una película de décimas de milímetro (**sin verificar**).
- **Qué tan rápido evapora el aire de Santo Domingo:** el tanque de evaporación de ONAMET marca **108 a 157 mm al mes**, es decir, **3.5 a 5.2 mm al día** (F1). Casi todo eso evapora con sol, así que a mediodía son unos **0.4–0.7 mm por hora** (cálculo mío). Un tanque evapora algo más que un suelo (**sin verificar**).

**Lo que sale:**
- Una calle lisa, con sol después de la lluvia: seca **en media hora a dos horas**.
- Los charcos: **tres a seis horas o más** de sol.
- **De noche o con cielo cubierto casi no seca.** Con 82 % de humedad (F1) y sin sol, la evaporación es muy baja. Un aguacero de las 16–17 h, que es la hora típica de la época de lluvias, deja **la calle mojada toda la noche**. Y lo que lloviera de madrugada se seca rápido a media mañana.
- Depende, en orden: **del sol**, del viento (lo acelera: el aire húmedo se va), de la humedad del aire, del tipo de superficie (el asfalto oscuro se calienta y seca antes; la tierra y el concreto poroso absorben y guardan) y de la sombra.

**Confianza:** baja en los números exactos, alta en el orden de magnitud y en qué depende de qué.

## 10. ¿De qué depende qué tan claro está el aire?

**Dónde están las montañas.** El relieve medido por satélite (F17) dice esto, visto desde una azotea de 30 m en el centro (gráfica abajo):
- **Al norte no hay montañas.** Al norte y noreste el horizonte es llano. Solo asoman lomas de 200–300 m a 45–60 km, y suben menos de 0.1° sobre el horizonte: una línea apenas.
- **Las montañas están al oeste y oeste-noroeste.** Al oeste (rumbo 264–268°) hay un macizo de unos 1 400–1 600 m a 40–45 km, sobre San Cristóbal. Al oeste-noroeste (rumbo 290–298°), la **Cordillera Central**, con picos de 2 300–2 400 m a 75–80 km (por la posición, la zona de Valle Nuevo, **sin verificar**). Al noroeste (rumbo 318–326°), estribaciones de 400–900 m a 30–50 km.
- **Todo eso sube 1–2° sobre el horizonte**: una franja baja, de dos a cuatro lunas llenas de alto. El Pico Duarte (3 101 m; F18) está a unos 128 km al oeste-noroeste y queda detrás.
- **Para `visual` y `master`:** si la cámara mira al norte, las montañas quedan a la izquierda del cuadro o fuera de él. Si se quieren de fondo, el encuadre tiene que girar hacia el noroeste. Se lo paso a chief-of-staff para que lo lleve.

**Qué enturbia el aire.**
- **La humedad.** La distancia que se ve es inversamente proporcional a cuánto apaga la luz el aire (fórmula de Koschmieder: distancia ≈ 3.9 / coeficiente de extinción; F18). Con aire limpio se verían ~300 km (F18). La sal marina toma agua del aire y crece cuando la humedad pasa de **~75 %** (el punto en que se disuelve el cloruro de sodio), y las partículas más grandes apagan más luz. Así lo dicen los estudios de laboratorio y campo encontrados en la búsqueda, por ejemplo https://acp.copernicus.org/articles/15/11273/2015/acp-15-11273-2015.pdf (no leído entero). Santo Domingo vive entre 79 y 85 % de humedad (F1), justo encima de ese umbral: **la bruma marina es lo normal**, sobre todo de madrugada, cuando la humedad es más alta (**sin verificar** la hora).
- **El polvo del Sahara.** El alisio lo trae a través del Atlántico en **junio, julio y agosto** (F15). Según la prensa local, INDOMET dice que la temporada va de mayo a septiembre con pico en junio–agosto (búsqueda; las páginas originales dieron error 404). Una carga de polvo con espesor óptico 1 "equivale a condiciones brumosas" (F15). Cielo gris o amarillento y montañas borradas por días.
- **Después de la lluvia y con frentes fríos, el aire se limpia.** La lluvia lava las partículas, y el aire del norte que traen los frentes es más seco (**sin verificar** con fuente; es física general).
- **La contaminación de la ciudad** suma, sobre todo con viento flojo. No encontré mediciones para Santo Domingo.

**Lo que esto le dice al demo (propuesta):** las montañas se ven más nítidas **en la época seca, de mañana, después de un frente frío o de un aguacero**. Se ven peor **en verano** (polvo y humedad), **a mediodía y tarde** (calima y nubes sobre la cordillera, que además tapan los picos con sus torres) y en los días de polvo.

**Confianza:** alta en la geografía (medición). Media en los mecanismos de bruma. Baja en cuántos días de cada tipo hay.

---

## Gráficas

![[horizonte-desde-santo-domingo.png]]

Lo que asoma sobre el horizonte desde una azotea de 30 m en el centro. Archivo: `vault/recursos/clima-santo-domingo/literatura/horizonte-desde-santo-domingo.png`.

![[esquema-del-dia-segun-estudios.png]]

Esquema de un día de la época de lluvias, según los estudios. **No son datos**: es para comparar con lo que salga de las horas medidas. Archivo: `vault/recursos/clima-santo-domingo/literatura/esquema-del-dia-segun-estudios.png`.

## Cómo rehacer lo calculado

En `vault/recursos/clima-santo-domingo/literatura/`:

- `perfil_montanas.py`: pide el relieve (SRTM 90 m) a opentopodata.org cada 2° de rumbo y cada 2.5 km hasta 140 km. Solo usa la biblioteca estándar de Python. `python3 perfil_montanas.py > perfil_montanas.csv 2> perfil_montanas_resumen.txt`. El servicio permite unas 1 000 consultas al día; el script hace 62.
- `graficas.py`: dibuja las dos gráficas. Necesita matplotlib (venv en `/private/tmp/gwd-literatura-venv`, fuera del repositorio).

## ONAMET / INDOMET: qué publica y si sirve

- El servicio ahora se llama **INDOMET** (Instituto Dominicano de Meteorología). El dominio onamet.gob.do aún aparece en sus documentos (F2).
- **Lo que publica abierto** (F2): la lluvia **mensual** de la estación central de Santo Domingo desde 2018; la temperatura máxima, media y mínima **diaria** de la estación central del año en curso, actualizada cada trimestre; y un boletín diario en PDF con máxima, mínima y lluvia de unas 40–50 estaciones, entre ellas el aeropuerto de Las Américas y La Isabela (F3).
- **No encontré datos por hora ni series largas para bajar.** Las normales 1971–2000 (F1) son lo más completo que hay abierto.
- **¿Sirve?** Para comprobar promedios y la lluvia mensual reciente, sí. Para el ciclo diario, no: para eso están los archivos por hora de NOAA. Los boletines diarios en PDF se podrían juntar para tener máximas, mínimas y lluvia diaria de varias estaciones, pero da trabajo y hoy no hace falta.
- Un estudio de 2014 en *Ciencia y Sociedad* revisa los metadatos de las estaciones de ONAMET, en especial la de Santo Domingo, y concluye que hay que mejorar cómo se recogen y ordenan (https://www.redalyc.org/pdf/870/87031229007.pdf; no se pudo bajar, solo el resumen de la búsqueda). Vale como advertencia sobre la calidad de las series.

## Problemas que encontré

- **No hay un estudio del ciclo diario de la lluvia en La Española.** El único con La Española (F8) es un mes de modelo, y su PDF no está abierto: solo se leyó el resumen. Por eso uso Puerto Rico y el satélite.
- **El glosario de la AMS** (la fuente que pedía el encargo para las clases de lluvia) respondió 403 a la descarga automática. No se intentó por otras vías. Se usaron la OMM (F4) y el manual de EE. UU. (F5), que son la norma de primera mano.
- **Los PDF del repositorio de NOAA** (estudios de piscinas frías) no se dejan bajar sin navegador: solo se leyeron los resúmenes.
- **Dominican Today** (polvo del Sahara según INDOMET): las dos páginas dieron error 404. La temporada queda sostenida por Copernicus (F15).
- **La Sierra de Yamasá** no tiene página en Wikipedia. Las lomas al norte se identifican por el relieve medido, no por nombre.
- Dos fuentes de prensa no coinciden en cuántos frentes fríos llegan: 7–8 según INDOMET (F14) y 8–15 según un meteorólogo en otra nota (https://cdn.com.do/estilos-de-vida/temporada-frentes-frios-republica-dominicana/, 9 nov 2025). Me quedo con INDOMET.
- El PDF de Biasutti et al. (F6) pesa 53 MB; guardé solo su texto.

## Preguntas para Kendry

Lo que los estudios no resuelven y él puede contestar desde su casa.

1. **¿Ves montañas desde tu ciudad?** El relieve dice que al norte no hay nada: las montañas están al oeste y oeste-noroeste, bajas sobre el horizonte. ¿Las ves? ¿Hacia dónde, y qué días? *Mi recomendación: si las montañas importan en la imagen, que la cámara mire al noroeste, no al norte.*
2. **Los aguaceros de la tarde en verano: ¿de dónde llegan?** ¿Los ves venir del norte, del este, de las montañas o del mar? ¿Cuánto pasa entre que se pone oscuro por un lado y empieza a llover? *Recomiendo, mientras no conteste, que lleguen del norte o noreste y que las torres sobre las montañas se vean crecer y casi nunca lleguen.*
3. **¿Llueve de madrugada en Santo Domingo?** ¿Es común despertarse con lluvia en verano, o la lluvia es casi siempre de tarde? Los estudios dicen que en la costa pueden pasar las dos.
4. **¿Se nota el terral?** ¿De noche el viento cambia y viene del norte, de tierra, más fresco? ¿Y la brisa del mar entra por la tarde?
5. **Después del aguacero de la tarde, ¿amanecen mojadas las calles?** La física dice que sí: sin sol, casi no se seca. ¿Lo ves así?
