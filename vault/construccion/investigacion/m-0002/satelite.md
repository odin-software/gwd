---
tipo: investigacion
encargo: m-0002
preguntas: [1, 2, 3, 7]
fecha: 2026-11-29
autor: agente hijo `satelite` de chief-of-staff (Claude Opus 5.5)
estado: terminado
---

# m-0002 — La lluvia de Santo Domingo vista por satélite: a qué hora, qué tan fuerte, si viene en rachas y cuánto cambia de un año a otro

Responde las preguntas 1, 2, 3 y 7 del encargo [[m-0002-como-es-un-dia-de-clima-en-santo-domingo|m-0002]]. Sirve a un solo valor del [[demo-01-contrato|contrato]]: `lluvia` en mm/h.

Datos, scripts y gráficas: `vault/recursos/clima-santo-domingo/satelite/` (ver su `leeme.md`).

## En corto

- **A qué hora (1):** de tarde. La mitad de la lluvia cae entre las 12 y las 8 de la noche, con el máximo entre las 3 y las 5. La mañana es lo más seco del día. Vale para las dos épocas; en la seca hay excepciones de lluvia nocturna.
- **Cómo es un aguacero (2):** la mayoría son chispeos de media hora, pero el agua la traen pocos aguaceros de 5 mm o más (unos 9 al año en la época seca, 45 en la de lluvias), que en el promedio de 10 km del satélite duran 4–5 horas, suben en una hora hasta unos 6–8 mm/h y bajan despacio. En un punto de la ciudad caen más fuerte y duran menos (cuánto, no lo sé).
- **Rachas (3):** sí vienen juntos. Si hoy llovió, mañana llueve 44 % (seca) o 64 % (lluvias); si hoy fue seco, 13 % o 34 %. En la época seca las rachas secas duran una semana en promedio y una de cada diez pasa de 19 días.
- **Entre años (7):** cambia mucho. En la época seca un mismo mes puede tener 0 mm o 250; julio y agosto son los más estables. Un mes no anuncia el siguiente.
- **Fuentes:** IMERG (satélite calibrado con pluviómetros) es la buena: acierta el total del año. ERA5 (un modelo) llovizna demasiado; CMORPH (otro satélite) se queda en un tercio de la lluvia. La estación diaria tiene huecos que la hacen inútil para rachas; la mensual sirve para la pregunta 7.

## Las fuentes, y qué tan buenas son

Ninguna es perfecta. Cada una sirve para una cosa.

| Fuente | Qué es | Periodo usado | Para qué sirve aquí | Para qué no |
|---|---|---|---|---|
| **IMERG V07B Final Run** (NASA GPM) | Estimación por satélite cada 30 min, celda de 0.1° (~10 km), corregida mes a mes con pluviómetros | Medias horas: 2020–2023. Diario: 2001–2024 | La fuente principal de las cuatro preguntas | No es un pluviómetro: promedia 100 km², así que suaviza los picos y alarga un poco las lluvias |
| **CMORPH v1.0 ajustado** (NOAA CPC) | Estimación por satélite cada 30 min, celda de 8 km | 2020–2024 | Contraste para la forma del ciclo diario | **Las cantidades no sirven**: da ~1/3 de lo que mide la estación (ver abajo) |
| **ERA5** (ECMWF, vía Open-Meteo) | **Reanálisis: un modelo del tiempo ajustado a observaciones, no una medición.** Hora a hora, celda de 0.25° (~28 km) | 1991–2024 | Mostrar el error típico de los modelos (llovizna constante) | Ni intensidad ni frecuencia de días de lluvia |
| **Estación 78486, GHCN-Daily** (NOAA) | Lo que reportó la estación de Santo Domingo, día a día | 1996–2024 | Poco: solo para comprobar picos diarios | Persistencia: le faltan sobre todo días secos (ver Problemas) |
| **Estación 78486, GHCN-Monthly v4** (NOAA) | Totales de cada mes medidos en la estación | 1909–2026; principal 1951–1990 | Pregunta 7 (variación entre años) y para juzgar a los satélites | Nada dentro del mes |

Celda usada: la de IMERG centrada en 18.45 N, 69.85 O, que contiene la estación (cubre del Malecón a la Zona Colonial y medio mar al sur). Repetí todo con la celda vecina del oeste (18.45 N, 69.95 O: Gazcue, Naco, Piantini) y los números cambian en el segundo decimal: no importa cuál se use.

**Cómo se comparan con la estación (totales mensuales):**

| Fuente | Meses comparados | Correlación | Suma de la fuente / suma de la estación |
|---|---|---|---|
| IMERG | 100 (2001–2024) | 0.78 | 1.11 |
| ERA5 | 180 (1991–2024) | 0.66 | 0.68 |
| CMORPH | 36 (2020–2024) | 0.50 | 0.32 |

IMERG diario 2001–2024 da 1 552 mm al año en la celda; la normal de la estación 1991–2020 es 1 482 ([[clima-de-santo-domingo|El clima de Santo Domingo]]). IMERG está bien en cantidad. ERA5 se queda en dos tercios. CMORPH en un tercio: algo falla en su ajuste sobre esta costa (no averigüé qué; sin verificar).

Día a día IMERG y la estación coinciden menos (correlación 0.42 en 4 683 días con dato en los dos): un pluviómetro es un punto y una tormenta de tarde puede caer a 3 km. De los días en que la estación midió ≥1 mm, IMERG también vio ≥1 mm en el 63 %.

**Sesgos conocidos, según lo publicado:**

- **ERA5 llovizna demasiado y se queda corto en los aguaceros.** En sistemas convectivos tropicales produce demasiada lluvia débil y muy poca fuerte (44 % menos volumen de lluvia fuerte sobre tierra), y el pico del día llega 2 a 4 horas antes de lo observado. Fuente: PNNL, resumen de publicación, https://www.pnnl.gov/publications/can-era5-be-used-study-mesoscale-convective-system-climatological-characteristics (consultado 2026-11-29; leí el resumen del buscador, no el artículo). Sobre tierra adelanta el pico del día 1 a 2 horas respecto a IMERG: https://hess.copernicus.org/articles/29/4929/2025/hess-29-4929-2025.pdf (resumen del buscador, 2026-11-29). En el Caribe, a escala mensual, ERA5 fue el mejor de los reanálisis evaluados, aunque los productos con más estaciones (GPCC, MSWEP) fueron mejores: Centella-Artola y otros, 2020, *Atmosphere* 11(12):1334, resumen leído en Crossref https://api.crossref.org/works/10.3390/atmos11121334 (2026-11-29). Nuestros datos lo confirman: ERA5 tiene lluvia el 21 % de las horas de la época de lluvias (IMERG: 9 %) y casi nunca pasa de 7.5 mm/h.
- **IMERG** V07 mejora la detección y el sesgo respecto a V06 (notas de NASA: https://gpm.nasa.gov/sites/default/files/2024-01/IMERG_V07_ReleaseNotes_231220.pdf, 2026-11-29, no leídas completas). Los estudios no coinciden en el signo del error en lluvia ligera (en Sudamérica la sobreestima, en China la pierde) y coinciden en que le cuesta la lluvia más fuerte: https://mdpi-res.com/d_attachment/remotesensing/remotesensing-16-02671/article_deploy/remotesensing-16-02671.pdf y https://mdpi-res.com/d_attachment/remotesensing/remotesensing-16-04722/article_deploy/remotesensing-16-04722.pdf (resúmenes del buscador, 2026-11-29). **Pierde lluvia de nubes bajas y tibias** (sin hielo arriba), que los sensores de microondas por dispersión no ven: estudio de los Países Bajos (https://repository.tudelft.nl/record/uuid:1ef7d3c5-070a-4158-a848-d452621e6fd0) y de África del Oeste (https://repository.library.noaa.gov/view/noaa/33424), resúmenes del buscador, 2026-11-29. Esto importa en la época seca de Santo Domingo, cuando los chubascos del alisio son de nubes bajas (esto último sin verificar).
- **Escala:** un satélite promedia un área; su "pico" de media hora es más bajo que el de un pluviómetro en un punto. No encontré cuánto más bajo para el Caribe (por investigar).

## 1. ¿A qué hora llueve?

![[p1-a-que-hora-llueve.png]]

Fuente principal: IMERG cada 30 min, 2020–2023 (4 años; 2024 no terminó de bajar, ver Problemas). Contraste: CMORPH 2020–2024 (satélite) y ERA5 1991–2024 (modelo). Tabla hora por hora: `datos/p1_ciclo_diario.csv`.

| Qué parte de la lluvia cae… (IMERG) | Época seca | Época de lluvias |
|---|---|---|
| de 12:00 a 20:00 | 51 % | 48 % |
| de 22:00 a 6:00 | 24 % | 26 % |
| de 6:00 a 12:00 | 17 % | 16 % |
| Hora con más lluvia | 16:00–17:00 | 15:00–16:00 |

En la época de lluvias, la probabilidad de que esté lloviendo en una media hora dada (≥0.2 mm/h) va de **5 % a las 10 de la mañana a 15 % a las 3 de la tarde**, y se queda en 12–13 % hasta las 8 de la noche. De madrugada ronda el 7–9 %.

**La lluvia es de tarde, en las dos épocas.** La mañana, de 6 a 12, es lo más seco del día: ahí cae solo una sexta parte de la lluvia. La subida empieza al mediodía, el máximo está entre las 3 y las 5, y la lluvia sigue fuerte hasta las 8 o 9 de la noche antes de bajar. Hay un repunte pequeño de madrugada (1 a 3 de la mañana) en la época de lluvias, que es el patrón del mar (lluvia nocturna sobre el océano; Bowman y otros, 2005, resumen del buscador, enlace abajo).

Las tres fuentes coinciden en lo grande (tarde lluviosa, mañana seca). Difieren en el detalle, y la diferencia es la que predicen los estudios: **ERA5 pone el pico a las 3 y lo corta a las 6**, CMORPH e IMERG lo alargan hasta la noche. Es el sesgo publicado de ERA5 de adelantar la lluvia de tarde sobre tierra.

**Época seca: menos firme.** Cuatro temporadas secas son pocos aguaceros. Año por año, la parte de la lluvia que cae entre 12 y 20 h fue 65 %, 70 %, 54 % y 44 %, y en diciembre de 2023 casi toda cayó de noche (en un solo evento de 76 mm). O sea: en la época seca lo normal es el chubasco de tarde, pero de vez en cuando llega un sistema que llueve de noche o todo el día (frentes fríos o vaguadas: sin verificar).

**Confianza:** alta en la época de lluvias (cuatro años parecidos entre sí, tres fuentes de acuerdo en la forma). Media en la seca.

## 2. ¿Cómo es un aguacero?

![[p2-como-es-un-aguacero.png]]

Fuente: IMERG cada 30 min, 2020–2023. "Lloviendo" = 0.2 mm/h o más en la media hora. Un **aguacero** es un tramo seguido de medias horas con lluvia; si entre dos tramos hay solo media hora seca, cuentan como el mismo aguacero. Datos: `datos/p2_intensidad.csv` y `datos/p2_aguaceros_imerg.csv` (cada aguacero, con su inicio, duración, pico y total).

**Advertencia que vale para toda esta sección:** IMERG mide el promedio de un cuadro de 10 × 10 km. Un aguacero que en tu calle cae a 40 mm/h y cubre 3 km del cuadro sale en IMERG como unos pocos mm/h. Los picos reales en un punto son más altos y los aguaceros en un punto son más cortos que lo que dice esta tabla. No encontré cuánto (queda por investigar).

**¿Qué tan seguido llueve?** En la época seca está lloviendo el 2.6 % del tiempo (unas 40 min al día en promedio, concentrados en pocos días); en la de lluvias, el 9.6 % (unas 2 h 20 min al día).

**¿Con qué fuerza?**

| Cuando llueve (IMERG) | Época seca | Época de lluvias |
|---|---|---|
| Intensidad típica (mediana) | 1.0 mm/h | 1.2 mm/h |
| 1 de cada 10 medias horas pasa de | 5.5 mm/h | 5.4 mm/h |
| 1 de cada 100 pasa de | 14 mm/h | 17 mm/h |
| La más fuerte en 4 años | 29 mm/h | 40 mm/h |
| Parte de la lluvia que cae a menos de 2.5 mm/h (ligera) | 28 % | 29 % |
| … a 2.5–7.5 mm/h (moderada) | 42 % | 41 % |
| … a 7.5–20 mm/h (fuerte) | 28 % | 22 % |
| … a 20 mm/h o más (muy fuerte) | 2 % | 8 % |

(Los cortes 2.5 y 7.5 mm/h son los de la nota del contrato: lluvia ligera y fuerte según la definición meteorológica usual, de memoria y sin verificar.)

**Casi todo el tiempo que llueve, llueve poco; casi toda el agua cae en ratos fuertes.** Siete de cada diez medias horas con lluvia son ligeras, pero la lluvia ligera trae menos de un tercio del agua.

**¿Cuánto dura?**

| Aguaceros (IMERG) | Época seca | Época de lluvias |
|---|---|---|
| Cuántos al año | 60 | 198 |
| Duración típica (mediana) | 1 h | 1.5 h |
| 1 de cada 10 dura más de | 3.6 h | 5.5 h |
| Aguaceros de 5 mm o más, al año | 9 | 45 |
| Duración típica de esos | 4 h | 5 h |
| Pico típico de esos | 8 mm/h | 6 mm/h |
| Parte de toda la lluvia que traen esos | 77 % | 85 % |

La mayoría de los "aguaceros" son chispeos de media hora. Lo que importa son los de 5 mm o más: menos de uno por semana en la época seca, casi dos por semana en la de lluvias, y traen casi toda el agua.

**¿Cómo empieza y termina?** (panel de la derecha: el aguacero promedio de 5 mm o más, alineado en su momento más fuerte). **Sube rápido y baja despacio.** Una hora antes del pico llueve a la quinta parte; media hora antes, a la mitad. Después del pico, en la época seca se apaga en una hora y media; en la de lluvias deja una cola: a la hora todavía llueve al 30 % y a las dos horas al 16 %. El pico cae en general antes de la mitad del aguacero (a los 43 % de su duración).

ERA5, para comparar, dice que el 86 % (seca) y el 66 % (lluvias) del agua cae como lluvia ligera, y que el pico típico de un aguacero de 5 mm es 3–4 mm/h. Es la "llovizna eterna" de los modelos: no sirve para la forma de los aguaceros.

**Confianza:** media. Alta en la forma (pocos aguaceros grandes traen casi toda el agua; sube rápido, baja despacio; los de la época de lluvias son más largos). Baja en los números absolutos de intensidad y duración, por el promedio de 10 km.

## 3. ¿Vienen juntos los días de lluvia?

![[p3-rachas.png]]

Día de lluvia: **1 mm o más**. Es el umbral de la Organización Meteorológica Mundial para "día con precipitación" en las normales (de memoria, sin verificar), y deja fuera el rocío y los errores pequeños de los satélites, que inventan décimas de milímetro. Probé también 0.5, 2, 5 y 10 mm (`datos/p3_umbral_sensibilidad_imerg.csv`): las probabilidades cambian, la conclusión no.

Fuente principal: IMERG diario 2001–2024 (24 años). El día de IMERG va de 8 de la noche a 8 de la noche, hora local (es el día UTC); como la lluvia cae sobre todo de tarde, casi ningún aguacero queda partido entre dos días.

| | Época seca (dic–abr) | Época de lluvias (may–nov) |
|---|---|---|
| Días con lluvia | 19 % (unos 6 al mes) | 49 % (unos 15 al mes) |
| Si hoy llovió, mañana llueve | **44 %** | **64 %** |
| Si hoy fue seco, mañana llueve | **13 %** | **34 %** |
| Racha seca típica (media) | 7.5 días | 3 días |
| Racha seca larga (1 de cada 10 pasa de…) | 19 días | 6 días |
| Racha seca más larga en 24 años | 45 días | 24 días |
| Racha de lluvia típica (media) | 1.8 días | 2.8 días |
| Racha de lluvia larga (1 de cada 10 pasa de…) | 3 días | 6 días |
| Racha de lluvia más larga | 11 días | 20 días |

**Sí, los días de lluvia vienen juntos.** En las dos épocas, que haya llovido hoy triplica (seca) o duplica (lluvias) la probabilidad de que llueva mañana. En la época seca lo normal son una o dos semanas secas y luego uno o dos días de lluvia; en la de lluvias, dos o tres días de lluvia, dos o tres secos.

Días de lluvia por mes según IMERG: ene 4.2 · feb 3.4 · mar 4.5 · abr 9.8 · may 13.5 · jun 13.5 · jul 14.5 · ago 17.1 · sep 16.8 · oct 17.0 · nov 11.6 · dic 6.8. Los de ONAMET 1971–2000 (vía Wikipedia, sin umbral conocido): 8, 7, 7, 7, 11, 9, 11, 12, 12, 13, 11, 9. **IMERG cuenta menos días de lluvia en la época seca y más en la de lluvias.** Lo segundo se explica porque una celda de 10 km recoge lluvia que a un pluviómetro no le cae. Lo primero cuadra con que IMERG pierda los chubascos de nubes bajas del alisio. Así que la época seca real probablemente tiene más días con un chubasco corto que lo que dice el satélite, y rachas secas algo más cortas. Es lo menos firme de esta pregunta.

Contraste: ERA5 dice que llueve 67 % de los días de la época de lluvias, con rachas de lluvia de 4 días en promedio y hasta 41. Es la llovizna del modelo: no usarlo para esto.

**Confianza:** media-alta en la forma (los días de lluvia se agrupan, la época seca tiene rachas secas largas), media en los números exactos de la época seca.

**Huracanes:** no los excluí. Son pocos días en 24 años y apenas mueven probabilidades calculadas sobre miles de pares de días. Sí pueden estar detrás de las rachas de lluvia más largas (20 días) y de los meses más extremos de la pregunta 7.

## 7. ¿Cuánto se parece un año a otro?

![[entre-anios-lluvia-por-mes.png]]

Fuente principal: los totales mensuales medidos en la estación 78486, **1951–1990**, el último tramo de 40 años casi sin huecos (GHCN-Monthly v4). Después de 1990 la serie tiene muchos meses faltantes. Para lo reciente uso IMERG 2001–2024. Datos: `datos/entre_anios_resumen.csv` y `datos/p7_imerg_2001_2024_por_mes.csv`.

| Mes | Mediana (mm) | 1 de cada 10 años, menos de | 1 de cada 10 años, más de | Mínimo | Máximo | Variación (CV) |
|---|---|---|---|---|---|---|
| ene | 42 | 17 | 126 | 3 | 193 | 0.80 |
| feb | 38 | 7 | 121 | 0 | 247 | 0.96 |
| mar | 42 | 9 | 112 | 0 | 273 | 0.99 |
| abr | 60 | 14 | 138 | 4 | 262 | 0.86 |
| may | 162 | 61 | 367 | 9 | 745 | 0.75 |
| jun | 131 | 55 | 269 | 8 | 450 | 0.65 |
| jul | 134 | 86 | 260 | 68 | 347 | 0.44 |
| ago | 140 | 97 | 289 | 45 | 360 | 0.48 |
| sep | 149 | 82 | 318 | 45 | 565 | 0.61 |
| oct | 165 | 49 | 273 | 28 | 623 | 0.64 |
| nov | 85 | 34 | 178 | 13 | 294 | 0.67 |
| dic | 61 | 36 | 119 | 28 | 314 | 0.73 |

(CV = desviación entre años dividida por el promedio. 0.5 quiere decir que un año normal se aparta la mitad del promedio.)

**Cambia mucho, sobre todo en la época seca.** Un febrero o un marzo puede no tener lluvia (0 mm) o tener más que un agosto típico; uno de cada tres febreros tiene menos de la mitad de lo normal y uno de cada tres más del doble. Julio y agosto son los meses más parecidos de un año a otro: nunca bajaron de 45 mm. Mayo es el más caprichoso de la época de lluvias: unos años llueve 60 mm y otros más de 360.

Por épocas: la temporada seca (dic–abr) suma entre 168 y 511 mm en 8 de cada 10 años (mediana 305); la de lluvias (may–nov), entre 772 y 1 565 (mediana 1 085). La época de lluvias varía menos en proporción (CV 0.28 contra 0.45).

**Un mes no anuncia el siguiente.** La correlación entre un mes y el siguiente va de −0.12 a 0.23: un mayo muy lluvioso no dice casi nada de junio.

IMERG 2001–2024 da una variación parecida en la época de lluvias (CV 0.41–0.58) y mayor en la seca (CV 0.6–1.6), en parte porque ve menos los chubascos pequeños. **El reparto entre meses también cambió:** con la estación, noviembre tenía mediana 85 mm en 1951–1990 y 171 en los meses con dato desde 1991; la normal 1991–2020 es 148. Puede ser un cambio real del clima o de la estación; no lo averigüé.

**Confianza:** alta para 1951–1990 (40 años medidos en la estación). Media para trasladarlo a hoy. Los meses extremos (745 mm en un mayo, 623 en un octubre) pueden ser tormentas tropicales que el demo deja fuera; no los quité porque la serie mensual no dice qué causó cada mes.

## Lo que quedó sin verificar

- Cuánto más fuerte es el pico de un pluviómetro que el de una celda de 10 km de IMERG en el Caribe.
- Por qué CMORPH se queda en un tercio de la lluvia en Santo Domingo.
- Que los chubascos de la época seca sean de nubes bajas sin hielo (y por eso IMERG los pierda).
- El umbral de 1 mm como estándar de la OMM para "día de lluvia", y el umbral que usó ONAMET para sus días de lluvia.
- Si el cambio de noviembre entre 1951–1990 y después es del clima o de la estación.
- No hay ningún estudio del ciclo diario de la lluvia en La Española; la búsqueda solo encontró trabajos tropicales generales (Bowman y otros, 2005: https://people.tamu.edu/~k-bowman/pdf/Bowman_et_al_2005.pdf, resumen del buscador).

Anotarlos en `vault/fuentes/por-investigar.md` (no lo edito: es de otra dueña).

## Problemas que encontré

1. **IMERG pide cuenta.** Kendry creó la de NASA Earthdata a pedido; quedó en `~/.netrc` y no se copió a ningún lado.
2. **El servidor OPeNDAP de NASA (`gpm1.gesdisc.eosdis.nasa.gov`) me cortó** tras 16 pedidos en paralelo y siguió cerrado más de una hora. Cambié a la OPeNDAP en la nube (`opendap.earthdata.nasa.gov`) con 6 pedidos a la vez: 2020–2023 bajaron a ~40–60 min por año. **2024 se trancó:** el servidor empezó a dar timeouts y en 3 horas avanzó solo 6 semanas; lo corté. Las medias horas cubren 2020–2023 (4 años). Se puede completar después con `bajar_imerg.py hh 2024 2024 …`; el script retoma por año.
3. **CMORPH no tiene recorte en línea** (su THREDDS respondía 503): bajé cada archivo global (1.6 MB por hora) a memoria, saqué el bloque y lo descarté. Unos 14 GB por año en tránsito; no se guardó nada grande.
4. **CHIRPS** (otra serie diaria larga por satélite) en la biblioteca de datos de IRI ahora pide inicio de sesión. Lo dejé: IMERG diario cubre lo mismo.
5. **ERA5-Land** devuelve vacío en esta celda (es costera). Usé ERA5.
6. **La estación diaria GHCN no sirve para persistencia.** Le falta el 40–55 % de los días y no al azar: faltan más en la época seca, ninguna racha seca pasa de 6 días y "llueve mañana" sale más probable después de un día seco que después de uno lluvioso, que es al revés de todo lo demás. Parece que muchos días sin lluvia no se reportaron (los datos vienen de mensajes SYNOP; la causa exacta no la verifiqué). También los totales mensuales que salen de sumar sus días son más bajos que los mensuales oficiales. Tampoco hay meses completos: 8 en 48 años.
7. **La serie mensual de la estación tiene huecos después de 1990** (82 meses en los 90, 31 en los 2000, 43 en los 2010). Por eso la pregunta 7 usa 1951–1990.

## Preguntas para Kendry

1. **Un aguacero de agosto en tu calle: ¿cuánto dura lo fuerte?** ¿Diez minutos, media hora, una hora? ¿Y después queda lloviznando un rato largo? El satélite ve aguaceros de 4–5 horas con una hora fuerte y una cola larga, pero eso es el promedio de 10 km. Lo que tú ves es un punto, que es lo que va a ver quien mire el demo.
2. **¿Empieza de golpe o va subiendo?** El satélite dice que sube en una hora; en un punto suele empezar de golpe. ¿Cómo lo recuerdas: primero gotas gordas sueltas y enseguida el palo de agua, o va subiendo poco a poco?
3. **En la época seca, ¿hay chubascos cortos que mojan la calle y se van en diez minutos?** ¿Cuántas veces por semana, más o menos? El satélite casi no los ve y puede estar contando de menos.
4. **En diciembre a marzo, ¿hay días grises enteros con llovizna o lluvia de noche?** Algunos años el satélite muestra la lluvia de la época seca de noche y no de tarde.
5. **¿A qué hora te agarra la lluvia en la época de lluvias: a las 3 o 4 de la tarde, o más hacia el anochecer?** IMERG pone el máximo a las 3–4 y sigue alto hasta las 8; el modelo ERA5 la corta a las 6.

## Fuentes de datos (todas consultadas el 2026-11-29)

- IMERG V07B Final, media hora: https://disc.gsfc.nasa.gov/datasets/GPM_3IMERGHH_07/summary ; diario: https://disc.gsfc.nasa.gov/datasets/GPM_3IMERGDF_07/summary . Acceso por https://opendap.earthdata.nasa.gov (colecciones C2723754847-GES_DISC y C2723754864-GES_DISC).
- CMORPH v1.0 ajustado, 30 min, 8 km: https://www.ncei.noaa.gov/data/cmorph-high-resolution-global-precipitation-estimates/access/30min/8km/
- ERA5 por Open-Meteo: https://open-meteo.com/en/docs/historical-weather-api (la lluvia de cada hora es la suma de la hora anterior).
- GHCN-Daily, estación DRM00078486: https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/DRM00078486.dly
- GHCN-Monthly v4 lluvia, misma estación: https://www.ncei.noaa.gov/data/ghcnm/v4/precipitation/access/DRM00078486.csv ; formato: https://www.ncei.noaa.gov/data/ghcnm/v4/precipitation/doc/ghcn-m_v4_prcp_readme.txt
