---
tipo: fuente
clase: datos
encargo: m-0002
fecha: 2026-11-29
estado: primera pasada (síntesis de tres investigaciones, con el testimonio de Kendry)
trajo: Claude, agente `sintesis` de chief-of-staff, para el Demo 1
sesion: chief-of-staff
---

# Un día de clima en Santo Domingo

Contesta las diez preguntas del [[m-0002-como-es-un-dia-de-clima-en-santo-domingo|encargo m-0002]]: cómo es el clima de Santo Domingo dentro de un día y de un día al siguiente, en la época seca (diciembre a abril) y en la de lluvias (mayo a noviembre). Completa los promedios de cada mes de [[clima-de-santo-domingo|El clima de Santo Domingo]] y sirve para escribir las reglas que producen los cinco valores de clima del [[demo-01-contrato|contrato]]: `lluvia`, `nubes`, `temperatura`, `viento_fuerza` y `viento_rumbo`.

Esta nota junta tres investigaciones hechas el 2026-11-29 por agentes de `chief-of-staff`. Cada una mira desde un lado distinto, y valen distinto:

| Informe | De dónde sale | Qué tan bueno es |
|---|---|---|
| [[estaciones\|Estaciones]] | 180 747 reportes por hora (METAR) del aeropuerto Las Américas, 2005–2025, más la estación de la ciudad (78486) cada 3 horas. NOAA ISD e Iowa Mesonet. | **Medido.** Lo que vio un observador o un sensor en un punto. Es lo más parecido a lo que ve alguien en una azotea. Su límite: un reporte por hora, y el aeropuerto está junto al mar, 22 km al este de la ciudad. |
| [[satelite\|Satélite]] | IMERG V07B (NASA) cada media hora, 2020–2023, y diario 2001–2024; contraste con CMORPH y ERA5; totales mensuales de la estación 78486, 1951–1990. | **Estimado.** IMERG es satélite corregido con pluviómetros y acierta el total del año, pero promedia un cuadro de 10 × 10 km: suaviza los picos, alarga los aguaceros y pierde chubascos de nubes bajas. ERA5 es un **modelo** (reanálisis): llovizna de más y no sirve para la forma de la lluvia. |
| [[literatura\|Literatura]] | Estudios publicados (Caribe, Puerto Rico), las normales de ONAMET 1971–2000, las clases de lluvia de la OMM, el relieve medido por satélite. | **Mecanismos.** Explica por qué pasa lo que miden los otros dos. Casi nada es de Santo Domingo: no hay un estudio del ciclo diario de la lluvia en La Española. |

Cuando las fuentes no coinciden, en general le creo a la estación para lo que pasa en un punto y a una hora (es lo que ve quien mira), al satélite para cantidades y para cómo se encadenan los días (la estación no da milímetros), y a la literatura para el porqué.

## Lo esencial

1. **Llueve de tarde.** De 13:00 a 19:00, en las dos épocas. De noche también llueve, sobre todo en la época de lluvias, pero la mitad o menos. La mañana es lo más seco.
2. **Casi todos los aguaceros son cortos y flojos; el agua la traen pocos, fuertes y largos.** La mitad dura una hora o menos. Los fuertes duran 2–3 horas en un punto, suben rápido y se apagan despacio.
3. **Los días de lluvia vienen juntos.** Si hoy llovió, mañana es dos o tres veces más probable. En la época seca hay semanas enteras sin lluvia.
4. **El cielo casi nunca está despejado ni cubierto del todo.** Nubes sueltas que crecen de 9:00 a 12:00; en un día de lluvia se quedan hasta el anochecer.
5. **El viento tiene dos caras:** flojo del norte-noreste de noche (el terral), más fuerte del sureste de tarde (la brisa del mar). Gira con el reloj.
6. **Fresco al amanecer, caliente a las 13–14 h**, unos 8–9 grados de diferencia. Un aguacero de tarde la baja 3 grados en una hora y el día ya no vuelve a calentar.
7. **Un año se parece poco a otro**, sobre todo en la época seca: un mismo febrero puede tener 0 mm o 250.
8. **Al norte de una azotea no hay montañas**; están al oeste y oeste-noroeste. Pero las tormentas de tarde sí se forman al norte, tierra adentro.

![[recursos/clima-santo-domingo/sintesis/dia-tipico-por-epoca.png]]

*Un día típico por época, hora por hora: probabilidad de que esté lloviendo, nubes, temperatura y viento. Gráfica hecha para esta nota con los resultados de los informes; script en `vault/recursos/clima-santo-domingo/sintesis/dia_tipico.py`.*

---

## 1. ¿A qué hora llueve?

**Respuesta.** De tarde, en las dos épocas. Lo más lluvioso es de 14:00 a 17:00; lo más seco, la mañana.

| | Seca (dic–abr) | Lluvias (may–nov) |
|---|---|---|
| Probabilidad de que esté lloviendo, en promedio (estación) | 3.5 % | 6.6 % |
| En el pico, de 14:00 a 17:00 (estación) | ~6 % | ~10 % |
| De madrugada (estación) | ~1.5–2 % | ~4–5 % |
| Dónde empiezan los episodios (estación) | 45 % entre 12:00 y 18:00; 13 % entre 0:00 y 6:00 | 40 % entre 12:00 y 18:00; 16 % entre 0:00 y 6:00 |
| Parte del agua que cae de 12:00 a 20:00 (satélite) | 51 % | 48 % |
| Parte del agua que cae de 6:00 a 12:00 (satélite) | 17 % | 16 % |

- **Mes a mes:** el pico de la tarde es más marcado de **agosto a noviembre** (12–15 % de las horas entre 13:00 y 18:00). **Mayo y junio** son distintos: la lluvia se reparte más entre el día y la noche ([[estaciones#1. ¿A qué hora llueve?|estaciones, P1]]).
- **La ciudad dice lo mismo que el aeropuerto**, con el pico a las 17:00 y algo más de lluvia (estación 78486, cada 3 h).
- **Por qué** ([[literatura#1. ¿A qué hora llueve?|literatura, P1]]): de día la brisa del mar entra a la isla y las tormentas crecen sobre tierra; de noche llueve sobre el mar. Santo Domingo, en la costa, recibe de las dos. Fuente: radar del satélite TRMM (Biasutti y otros 2012) y estudios de Puerto Rico (Jury y otros 2009).

![[recursos/clima-santo-domingo/estaciones/q1-a-que-hora-llueve.png]]

**Donde no coinciden.**

- *Cuánto llueve en el pico.* La estación dice ~10 % de las horas en lluvias; el satélite, 15 %. Le creo a la estación: el satélite cuenta como "lloviendo" cualquier lluvia dentro de su cuadro de 10 km, y a un punto no le cae toda. En la época seca pasa al revés (el satélite ve menos), porque pierde los chubascos de nubes bajas ([[satelite#Las fuentes, y qué tan buenas son|satélite, fuentes]]).
- *La época seca.* La literatura esperaba un ciclo de tarde más débil y más lluvia de noche en la seca, por razonamiento, sin datos de la ciudad. **La estación lo contradice**: en la seca el pico de la tarde es, en proporción, más marcado (4 veces la madrugada, contra 2.5 en lluvias). Le creo a la estación (21 años medidos). Lo que sí es cierto, según el satélite: **algunos años** la lluvia de la seca cae de noche o todo el día, con un sistema grande (diciembre de 2023: un evento de 76 mm de noche). Serían frentes fríos o vaguadas (sin verificar).
- *Hasta qué hora.* El modelo ERA5 corta la lluvia a las 18:00; la estación y el satélite la siguen hasta las 20:00. Es el sesgo publicado de ERA5 (adelanta la lluvia de tarde). ERA5 queda descartado para esto.

**Confianza:** alta en la forma del día (dos estaciones y un satélite de acuerdo). Media en los porcentajes: un chubasco de 10 minutos entre dos reportes horarios no queda en el METAR, así que la estación subestima algo la lluvia corta.

## 2. ¿Cómo es un aguacero?

**Cuánto dura** (estación, episodios de lluvia seguidos):

| | Seca | Lluvias |
|---|---|---|
| Episodios al año | ~66 | ~139 |
| Duran hasta 1 h | 58 % | 51 % |
| Más de 3 h | 8 % | 16 % |
| Más de 6 h | 2 % | 5 % |
| Llegan a fuerte (`+RA`, juicio del observador) | 7 % | 13 % |
| Con truenos | 6 % | 40 % |

- **Los fuertes son los largos.** Mediana: ~1 h si nunca pasa de ligera; ~1 h 40 min si llega a moderada; ~3 h (lluvias) o ~2 h (seca) si llega a fuerte ([[estaciones#2. ¿Cómo es un aguacero?|estaciones, P2]]).
- **Empiezan y terminan flojos**: 68–77 % empiezan como lluvia ligera y 77–83 % terminan así. El que se pone fuerte va ligera → fuerte → ligera.

**Qué tan fuerte cae** (satélite, medias horas con lluvia; [[satelite#2. ¿Cómo es un aguacero?|satélite, P2]]). Recalculé el reparto con las clases de la OMM, que son las del contrato (el informe usó 2.5 y 7.5, de memoria):

| Cuando llueve (IMERG, cuadro de 10 km) | Seca | Lluvias |
|---|---|---|
| Intensidad típica (mediana) | 1.0 mm/h | 1.2 mm/h |
| 1 de cada 10 medias horas pasa de | 5.5 mm/h | 5.4 mm/h |
| 1 de cada 100 pasa de | 14 mm/h | 17 mm/h |
| Ligera (< 2.5): parte del tiempo / parte del agua | 72 % / 28 % | 71 % / 29 % |
| Moderada (2.5–10) | 25 % / 54 % | 26 % / 50 % |
| Fuerte (10–50) | 3 % / 18 % | 3 % / 21 % |
| Violenta (> 50) | nunca en 4 años | nunca en 4 años |

- **Casi todo el tiempo que llueve, llueve poco; casi toda el agua cae en ratos fuertes.** Los aguaceros de 5 mm o más son unos 9 al año en la seca y 45 en lluvias, y traen el 77–85 % del agua.
- **Forma:** sube rápido y baja despacio. El pico llega antes de la mitad (al 43 % de la duración). En lluvias deja una cola: a la hora del pico todavía llueve al 30 %.

![[recursos/clima-santo-domingo/satelite/graficas/p2-como-es-un-aguacero.png]]

![[recursos/clima-santo-domingo/estaciones/q2-cuanto-dura-un-aguacero.png]]

**Donde no coinciden, y lo que creo.**

- *Duración de los grandes.* El satélite ve los aguaceros de 5 mm o más durar 4–5 horas; la estación ve los fuertes durar 2–3. La literatura dice que una celda de tormenta vive 30–60 minutos (NOAA/NWS). **Para un punto le creo a la estación**: el satélite suma, en 10 km, celdas que pasan por distintos sitios. Lo que ve quien mira es una hora fuerte o menos, dentro de un episodio de 2–3 horas con lluvia floja antes y después.
- *Intensidad en un punto.* Ninguna fuente la da bien. El satélite suaviza (pico típico de un aguacero grande: 6–8 mm/h); la estación no da mm/h. Lo único medido en un punto son los pocos campos de lluvia de 1 hora de los SYNOP: mediana 2 mm (lluvias) y 1 mm (seca), y 1 de cada 10 pasa de 10–11 mm (estaciones, sección AA1). En Puerto Rico, un aguacero de tarde deja unos 12 mm en dos horas, con puntos a 3 km que reciben solo 3 (Jury y otros 2009). **Mi lectura:** en un punto, lo fuerte de un aguacero de lluvias llega a **10–30 mm/h por unos minutos**, más que lo que dice el satélite. **Sin verificar**: no encontré cuánto más alto es el pico de un pluviómetro que el de una celda de 10 km en el Caribe.
- *Qué es "fuerte" en el METAR.* El `+RA` lo juzga el observador. Si usa la tabla de EE. UU., "fuerte" empieza en 7.6 mm/h, no en 10 como la OMM (sin verificar qué tabla usa Las Américas). El 7–13 % de "llegan a fuerte" es, entonces, "llegan a más de 7.6–10 mm/h".
- *Cómo empieza.* El satélite dice que sube en una hora; la literatura, que una celda empieza de golpe. Con reportes horarios la estación no lo puede ver. Le creo a la literatura para un punto (el satélite promedia la llegada de varias celdas), pero es la pregunta 1 para Kendry.

**Cómo se ve cada clase** (manual de EE. UU., FMH-1, tabla 8-2, en [[literatura#2. ¿Cómo es un aguacero?|literatura, P2]]): ligera, gotas que se ven una a una; moderada, ya no se distinguen y se ve un rocío sobre el pavimento; fuerte, cae en cortinas y salpica varios centímetros.

**Confianza:** alta en el reparto (muchos chispeos, pocos aguaceros fuertes que traen el agua; los fuertes duran más). Baja en los mm/h exactos de un punto.

## 3. ¿Vienen juntos los días de lluvia?

**Respuesta.** Sí. Fuente: satélite IMERG diario, 24 años, día de lluvia = 1 mm o más ([[satelite#3. ¿Vienen juntos los días de lluvia?|satélite, P3]]).

| | Seca | Lluvias |
|---|---|---|
| Días con lluvia | 19 % (~6 al mes) | 49 % (~15 al mes) |
| Si hoy llovió, mañana llueve | 44 % | 64 % |
| Si hoy fue seco, mañana llueve | 13 % | 34 % |
| Racha seca media / 1 de cada 10 pasa de / la más larga | 7.5 / 19 / 45 días | 3 / 6 / 24 días |
| Racha de lluvia media / la más larga | 1.8 / 11 días | 2.8 / 20 días |

![[recursos/clima-santo-domingo/satelite/graficas/p3-rachas.png]]

**Donde no coinciden.** El satélite cuenta **menos** días de lluvia que ONAMET en la seca (4–7 al mes contra 7–9) y **más** en la de lluvias (12–17 contra 9–13). Las dos diferencias tienen explicación: en la seca el satélite pierde los chubascos de nubes bajas; en lluvias, su cuadro de 10 km recoge lluvia que a un punto no le cae. Para quien mira desde un punto, **los días de lluvia de ONAMET (la estación de la ciudad) son la mejor referencia**, aunque no se sabe con qué umbral los cuenta (sin verificar).

Lo que no cambia entre fuentes ni entre umbrales es **cuánto se pegan los días**: la diferencia entre "llovió ayer" y "ayer fue seco" es de 0.30–0.31 en las dos épocas. Con IMERG a 0.5 mm la época seca queda casi igual que ONAMET (25 % de días; 48 % y 18 %), lo que apoya la explicación de los chubascos que el satélite pierde.

La estación diaria (GHCN) no sirve aquí: le faltan sobre todo días secos y da resultados al revés de todo lo demás.

**Mecanismos** ([[literatura#3. ¿Vienen juntos los días de lluvia?|literatura, P3]]): en la seca, entre siete y ocho frentes fríos por temporada, que llueven sobre todo en el norte del país; Santo Domingo queda a sotavento (INDOMET, vía prensa). En lluvias, la "sequía de medio verano" en junio–julio (Giannini y otros 2000; en la ciudad se ve como el bache de junio en las normales). Los generadores de lluvia para climas tropicales funcionan mejor mirando los tres días anteriores, no solo ayer (Wilson Kemsley y otros 2021).

**Confianza:** media-alta en que los días se agrupan y en el largo de las rachas en lluvias. Media en los números de la seca.

## 4. ¿Cómo es el cielo?

**Respuesta.** Casi nunca despejado (menos del 0.5 % de las horas) y casi nunca cubierto. Un cielo de nubes sueltas que crece de golpe entre las 9:00 y las 12:00, toca techo al mediodía y se vacía de noche ([[estaciones#4. ¿Cómo es el cielo?|estaciones, P4]]).

Nubes bajas y medias, fracción del cielo (estación):

| | Seca, día seco | Seca, día con lluvia | Lluvias, día seco | Lluvias, día con lluvia |
|---|---|---|---|---|
| Madrugada | 0.32 | 0.42 | 0.30 | 0.41 |
| Mediodía | 0.46 | 0.59 | 0.44 | 0.56 |
| Tarde (16–17 h) | 0.38 | 0.55 | 0.37 | 0.56 |
| 22:00 | 0.32 | 0.45 | 0.32 | 0.48 |

- En un día seco, las nubes se deshacen poco a poco por la tarde; en un día de lluvia se quedan hasta las 19:00–20:00, y con los cirros de los yunques el cielo llega a ~0.66.
- En días secos: 47 % de las horas con pocas nubes, 40–44 % dispersas, 8–12 % nublado. En días con lluvia, 27–32 % nublado y 3–6 % cubierto.
- **Antes de llover el cielo ya se carga**: tres horas antes, unas 0.14–0.16 más nubes que un día seco a esa hora (estación, `q6_aguacero_de_dia_compuesto.csv`).
- Los días de alisio fuerte tienen menos cúmulos y llueve poco de tarde; los de viento muy flojo, más nubes y un ciclo apagado (Puerto Rico, [[literatura#4. ¿Cómo es el cielo?|literatura, P4]]).

![[recursos/clima-santo-domingo/estaciones/q4-nubes-por-hora.png]]

**Donde no coinciden.** ONAMET (observación a ojo, promedio de todo el cielo) da 3.7–4.0 octavos en la seca y 4.5–4.8 en lluvias: **0.46–0.50 y 0.56–0.60**. El METAR da algo menos (el promedio del día con todas las capas, 0.40–0.55). Le creo a ONAMET para el nivel y al METAR para la forma del día: el informe de estaciones toma la capa más cubierta, que es un mínimo, y de noche el observador ve peor las nubes. **El cielo real está unas 0.05–0.1 más cubierto que lo que dice la tabla.**

**Confianza:** media. La forma del día es clara y se repite; el nivel exacto tiene ese sesgo hacia abajo.

## 5. ¿Cómo sopla el viento?

**Respuesta.** Dos caras al día, en las dos épocas ([[estaciones#5. ¿Cómo sopla el viento?|estaciones, P5]]):

| | Seca | Lluvias |
|---|---|---|
| Noche y madrugada (0–8 h) | ~8 km/h del N–NE; 9–12 % de calma | ~7.7 km/h del N–NE; 12–15 % de calma |
| Giro | de 9:00 a 12:00 pasa por el este | igual, un poco antes |
| Tarde (13–16 h) | ~15–16 km/h del SE–S; 1 de cada 10 horas pasa de 22 | ~14–14.5 km/h del SE–S; 1 de cada 10 pasa de 20 |
| Vuelta | de 18:00 a 23:00, por el este al NE | igual |

Gira con el reloj (N → NE → E → SE → S de mañana a tarde) y casi nunca viene del oeste ni del noroeste (menos del 2 % de las horas). Es el alisio del este mezclado con la brisa de tierra de noche (el terral) y la brisa del mar de día, en una costa que mira al sur (Puerto Rico y normales de ONAMET, [[literatura#5. ¿Cómo sopla el viento?|literatura, P5]]).

![[recursos/clima-santo-domingo/estaciones/q5-viento-por-hora.png]]

**La ciudad sopla más flojo.** Las normales de ONAMET dan, de media, 7.9–9.3 km/h en la estación de la ciudad contra 10.0–11.6 en Las Américas: **unos 0.8 veces el aeropuerto**. En la ciudad el rumbo más frecuente es el norte todo el año (el terral pesa más tierra adentro); en el aeropuerto, el noreste. Las dos cosas encajan con el ciclo del aeropuerto. No hay datos por hora de la ciudad.

**Confianza:** alta en la forma y los rumbos (aeropuerto). Media en cuánto cambia en la ciudad, y entre edificios (sin verificar).

## 6. ¿Cómo sube y baja la temperatura en un día?

**Respuesta** ([[estaciones#6. ¿Cómo sube y baja la temperatura en un día?|estaciones, P6]]):

| | Seca | Lluvias |
|---|---|---|
| Media a las 6–7 h (lo más fresco) | 20.9 °C | 23.4 °C |
| Media a las 14 h (lo más caliente) | 29.4 °C | 30.8 °C |
| Subida de la mañana | de 7 a 11 h, 1.5–2.5 °C por hora | igual |
| Hora de la mínima | 3–7 h en el 77 % de los días; la más común, 6 h | repartida por toda la noche: casi no se enfría |
| Hora de la máxima | 12–14 h en el 80 % de los días | 12–14 h en el 77 % |

**Qué le hace un aguacero** (unos 2 200 aguaceros de día, comparados con días secos del mismo mes a la misma hora):

- **Antes de llover ya refresca**: 0.5–1.2 °C menos en las tres horas previas, porque las nubes tapan el sol.
- **La caída grande es en la primera hora**: −2.9 °C en la seca, −3.6 °C en lluvias (de 29.0 a 27.0 °C en números absolutos, en lluvias).
- **Se recupera despacio**: a las seis horas sigue 1.2–1.8 °C por debajo. **Después de un aguacero de tarde, el día ya no vuelve a calentar.**
- La humedad sube de ~76 % a ~86 % a la vez.

![[recursos/clima-santo-domingo/estaciones/q6-temperatura.png]]

**Donde no coinciden.** La literatura citaba que, sobre el océano, el aire frío de un aguacero se recupera en unos 20 minutos (de Szoeke y otros 2017, barco en el Índico). En tierra, en Santo Domingo, la estación mide que tarda horas. Le creo a la estación: es tierra, es aquí, y de tarde el sol ya va bajando.

**Niveles.** Para la mínima y la máxima de cada mes uso las normales 1991–2020 ([[clima-de-santo-domingo|El clima de Santo Domingo]]), que dan casi 1 °C más que las de ONAMET 1971–2000 y son de la estación de la ciudad. Los promedios por hora del aeropuerto son algo más bajos que la máxima media porque no todos los días llegan a su máximo a las 14 h.

**Frentes fríos** (seca): las noches y madrugadas más frescas, las tardes siguen calientes (INDOMET, vía prensa, en [[literatura#6. ¿Cómo sube y baja la temperatura?|literatura, P6]]). Récord de frío de la estación: 15.3 °C.

**Confianza:** alta en el ciclo del día. Media-alta en el efecto del aguacero (mezcla aguaceros fuertes con lloviznas).

## 7. ¿Cuánto se parece un año a otro?

**Respuesta.** Poco, sobre todo en la época seca. Fuente: totales mensuales medidos en la estación de la ciudad, 1951–1990, 40 años casi sin huecos ([[satelite#7. ¿Cuánto se parece un año a otro?|satélite, P7]]).

| | Mediana | 8 de cada 10 años entre | Variación entre años (CV) |
|---|---|---|---|
| Febrero (el más variable) | 38 mm | 7 y 121 mm (mín. 0, máx. 247) | 0.96 |
| Julio (el más estable) | 134 mm | 86 y 260 mm | 0.44 |
| Mayo (el más variable de lluvias) | 162 mm | 61 y 367 mm | 0.75 |
| Toda la época seca | 305 mm | 168 y 511 mm | 0.45 |
| Toda la época de lluvias | 1 085 mm | 772 y 1 565 mm | 0.28 |

- **Un mes no anuncia el siguiente**: la correlación entre un mes y el que sigue va de −0.12 a 0.23.
- **Por qué** ([[literatura#7. ¿Cuánto se parece un año a otro?|literatura, P7]]): El Niño seca el verano en que se forma y moja la primavera siguiente, sobre todo en las Antillas Mayores; el anticiclón del Atlántico, si está fuerte, trae menos lluvia; y hay sequías de varios años (2013–2016) (Giannini y otros 2000; Herrera y otros 2020).
- **El reparto entre meses cambió**: noviembre tenía mediana 85 mm en 1951–1990 y 148 en la normal 1991–2020. Puede ser el clima o la estación (sin verificar).

![[recursos/clima-santo-domingo/satelite/graficas/entre-anios-lluvia-por-mes.png]]

**Confianza:** alta para 1951–1990. Media para trasladarlo a hoy. Los meses más extremos pueden ser tormentas tropicales, que el demo deja fuera.

## 8. ¿De dónde viene la lluvia, y se ve llegar?

**Dónde se forma.** Lo que anota el observador del aeropuerto sobre nubes de tormenta (cumulonimbos y cúmulos altos, con su rumbo) ([[estaciones#8. ¿De dónde viene la lluvia, y se ve llegar?|estaciones, P8]]):

- **De tarde (14–17 h) las tormentas están tierra adentro: al noreste, norte y noroeste.** En lluvias, el 54 % de las menciones está entre NO y NE; sobre el mar, el 26 %.
- **De noche y de mañana están sobre el mar**, al sur, suroeste y sureste (57 % de las menciones de noche en lluvias).
- Pasa igual en las dos épocas; en la seca hay diez veces menos menciones.

La literatura explica lo mismo: de día crecen donde chocan las brisas y donde el terreno se calienta; de noche, sobre el mar ([[literatura#8. ¿De dónde viene la lluvia, y se ve llegar?|literatura, P8]]).

**Las montañas.** El relieve medido por satélite (SRTM) visto desde una azotea de 30 m en el centro: **al norte no hay montañas**, solo lomas de 200–300 m a 45–60 km que asoman menos de 0.1°. Las montañas están al **oeste** (macizo de 1 400–1 600 m a 40–45 km, sobre San Cristóbal) y al **oeste-noroeste** (Cordillera Central, 2 300–2 400 m a 75–80 km). Todo sube 1–2° sobre el horizonte.

![[recursos/clima-santo-domingo/literatura/horizonte-desde-santo-domingo.png]]

**Lo que esto quiere decir para una azotea que mira al norte** (los hechos; el encuadre lo deciden `visual` y `master`): las tormentas de tarde **sí se forman delante**, al norte, sobre el llano. Las montañas quedan a la izquierda o fuera del cuadro. Las torres que crecen sobre la cordillera, al oeste-noroeste, el alisio las empuja hacia el oeste: **se ven crecer y en general se alejan** (Puerto Rico: se corren unos 10 km/h; para Santo Domingo, sin verificar).

![[recursos/clima-santo-domingo/estaciones/q8-donde-se-forman-los-nubarrones.png]]

**¿Se ve llegar?**

- En **4 de cada 10 aguaceros** el observador anotó un chubasco o tormenta en las cercanías (8–16 km) en las tres horas previas, unas cinco veces más que en una hora cualquiera. **Mediana: una hora y media antes** (80–87 minutos). Solo el 17 % de esos avisos llega con menos de una hora.
- La literatura da el mismo orden: una celda a 20 km, a 10–20 km/h, tarda una o dos horas. Pero una celda vive 30–60 minutos, así que **muchas de las que se ven lejos se deshacen antes de llegar** y lo que llega es una celda nueva que nace cerca (estimación de la literatura, sin verificar).
- Las otras 6 de cada 10 llegan sin aviso visible en el reporte (pueden nacer encima, o el observador no las anotó).
- **Hacia dónde se mueven: los datos no lo dicen.** El METAR casi nunca lo anota.

**Confianza:** media. Las direcciones son a ojo de un observador que anota cumulonimbos con mucha facilidad; el contraste día–noche es muy claro y se repite todos los años. **Ojo:** el aeropuerto está 22 km al este de la ciudad; su norte no es exactamente el norte de una azotea en el centro. Es la pregunta donde más pesa lo que diga Kendry.

## 9. ¿Cuánto tarda en secarse todo después de un aguacero?

Ninguna fuente lo mide. Hay dos estimaciones que encajan entre sí:

- **El aire** (estación, [[estaciones#9. ¿Cuánto tarda en secarse todo? (parcial)|estaciones, P9]]): si para de día, la humedad queda 13 puntos por encima de lo normal (~85 %) y baja unos 2 puntos por hora; **vuelve a lo normal en 3 a 6 horas**. Si para de noche, el aire está saturado (92–93 %) hasta la mañana.
- **El suelo** (física simple, [[literatura#9. ¿Cuánto tarda en secarse todo?|literatura, P9]]): con la evaporación del tanque de ONAMET (3.5–5.2 mm al día, unos 0.4–0.7 mm por hora con sol) y el agua que queda en un pavimento (1.3–2.5 mm en charcos; una película de décimas en lo liso):
  - una calle lisa, con sol después: **media hora a dos horas**;
  - los charcos: **tres a seis horas o más** de sol;
  - **de noche o con el cielo cubierto casi no seca**. El aguacero típico de las 16–17 h deja la calle **mojada toda la noche**, y se seca a media mañana.
- Depende, en orden: del sol, del viento, de la humedad, de la superficie (el asfalto oscuro seca antes; la tierra y el concreto poroso guardan) y de la sombra.

**Confianza:** baja en los números; alta en el orden de magnitud y en qué depende de qué. Pregunta para Kendry.

## 10. ¿De qué depende qué tan claro está el aire?

**Lo que no hay:** ningún dato medido dice si las montañas se ven nítidas. El aeropuerto deja de contar a los 10 km, y las montañas están a 40–80 km ([[estaciones#10. ¿De qué depende qué tan claro está el aire?|estaciones, P10]]).

**Lo que sí dicen:**

- **De cerca, lo que tapa la vista es la lluvia.** En lluvias, de 14 a 18 h, la visibilidad baja de 10 km en el 19–21 % de las horas; sin lluvia, en el 11–13 %; de noche sin lluvia, ~1 %.
- **Neblina al amanecer, sobre todo en la seca**: de 7 a 8 h, en el 7 % de las horas sin lluvia, con humedad de 94 %, casi calma y unos 5 km de visibilidad. Se va antes de las 10:00.
- **Polvo del Sahara** de mayo a septiembre, más en junio–agosto (estación: códigos de polvo en julio y agosto; Copernicus CAMS; INDOMET vía prensa). Con una carga fuerte, "condiciones brumosas" por días.
- **La bruma marina es lo normal**: la sal del mar crece cuando la humedad pasa de ~75 %, y Santo Domingo vive entre 79 y 85 % (mecanismo de la literatura, [[literatura#10. ¿De qué depende qué tan claro está el aire?|literatura, P10]]; sin verificar para la ciudad).
- **La lluvia y los frentes fríos limpian el aire** (física general, sin verificar con fuente).
- Los códigos de bruma del METAR no sirven como estadística: dependen de quién estaba de turno (2009 tiene polvo en el 15 % de sus horas; los demás años, menos del 0.5 %).

**Donde no coinciden, poco.** La literatura propone que las montañas se ven mejor "de mañana"; la estación muestra neblina a las 7–8 h. Juntas: **lo más claro sería a media mañana** (9–11 h), después de que se va la neblina y antes de que las nubes de tarde tapen la cordillera, en la época seca, después de un frente frío o de un aguacero. Lo peor: tardes de verano, días de polvo.

![[recursos/clima-santo-domingo/estaciones/q10-claridad-del-aire.png]]

**Confianza:** baja en todo lo que sea "qué tan nítido se ve lejos". Alta en "la lluvia es lo que más tapa de cerca" y "hay neblina al amanecer en la seca".

---

## Lo que quedó sin verificar

Para `vault/fuentes/por-investigar.md` (no lo edito; es de otra dueña):

- Cuánto más alto es el pico de lluvia de un punto que el de una celda de 10 km de IMERG, en el Caribe.
- Con qué tabla juzga el observador de Las Américas la lluvia "fuerte" (`+RA`): la de EE. UU. (7.6 mm/h) o la de la OMM (10 mm/h).
- Con qué umbral cuenta ONAMET un "día con lluvia".
- Que los chubascos de la seca sean de nubes bajas sin hielo y por eso el satélite los pierda.
- Hacia dónde y a qué velocidad se mueven las tormentas sobre Santo Domingo.
- Cuántos días dura cada frente frío en la ciudad, y si traen lluvia o solo nubes.
- Cuánto más flojo y distinto es el viento entre edificios.
- Cuánto tarda en secarse una azotea o una calle.
- Cuántos días al año se ven las montañas nítidas.
- Si el cambio de noviembre (más lluvia desde 1991) es del clima o de la estación.

Lo que Kendry puede contestar va en [[preguntas-para-kendry|las preguntas para Kendry]].

---

## Testimonio de Kendry

Kendry vive en Santo Domingo. Contestó el 2026-11-29 las siete preguntas de [[preguntas-para-kendry|m-0002 — Preguntas para Kendry]], con sus palabras. Al lado de cada respuesta va lo que cambia, en lectura de Claude (`chief-of-staff`).

| # | Kendry | Qué cambia |
|---|---|---|
| 1. Cómo empieza un aguacero | "La mayoría de tiempo sí empieza fuerte, no de inmediato, pero sí es rápido, y lo fuerte puede durar 1 a 2 horas." | Desempata P2 a favor de los estudios: la subida es rápida, sin una entrada larga de lluvia ligera. En R5, el tramo ligero del principio dura pocos minutos y lo fuerte dura de 1 a 2 horas en un aguacero fuerte. |
| 2. De dónde lo ves venir | "Como del noroeste, pero no te lleves tanto de mí en esta." | Coincide con la estación (las tormentas de tarde están al norte, noreste y noroeste). Él mismo le da poco peso. |
| 3. Lluvia de madrugada | "Sí, muy común que al menos llovizne en la noche." | Confirma la lluvia de noche en la época de lluvias (R4). Llovizna más que aguacero: la noche lleva episodios ligeros. |
| 4. Chubascos cortos en la seca | "Correcto, termina subiendo el calor de la calle." | Confirma los días de lluvia de ONAMET sobre los del satélite: R3 usa los números ajustados. Además, después de un chubasco corto el calor sube de la calle: un chubasco corto no refresca como un aguacero (R7). |
| 5. Las montañas | "Para el oeste y noroeste se ven mucho." | Confirma el relieve medido. Las montañas se ven a menudo, así que la claridad del aire importa para el encuadre al noroeste. |
| 6. Cuánto tarda en secarse | "Poco, como Santo Domingo tiende a ser caluroso, se seca rápido." | Contradice la estimación física para un aguacero de tarde ("mojada hasta la mañana"). El suelo mojado dura poco; pedir un dato `suelo_mojado` al contrato pesa menos. |
| 7. La brisa en casa | "No me he fijado bien." | Nada. R8 se queda con los datos del aeropuerto. |

Kendry escogió además, el mismo día, que la azotea mire al **noroeste**. Esa decisión la anotan `visual` y `master`.

## Reglas candidatas

**Son propuestas.** Las decide `master` con Kendry. Cada una dice qué valor del contrato mueve, con qué números y de dónde salen. Marco con **(candidata a quitar)** las que modelan algo que casi no se ve, siguiendo a Tarn Adams: "opera al nivel de lo que el jugador ve, o una capa por debajo" ([[dwarf-fortress|Dwarf Fortress]]).

**R1. El mismo día siempre es el mismo día.** El clima de una fecha sale de una semilla fija hecha con esa fecha, no de lo que pasó antes en la sesión. Así, si alguien salta al 15 de agosto, vuelve y salta otra vez, ve el mismo aguacero a la misma hora. *Mueve:* los cinco valores. *Por qué:* la pregunta abierta del contrato sobre `ir_a`. Nota: como los días se encadenan (R3), el día de hoy depende de ayer; la simulación tiene que poder recalcular unos días hacia atrás desde la semilla, o recorrer el año entero desde el 1 de enero. Cómo, lo resuelve la construcción.

**R2. Cada mes trae su humor del año.** Al empezar cada mes, se sortea si viene seco, normal o lluvioso, independiente del mes anterior, y eso escala cuántos días de lluvia trae. Febrero, marzo y mayo varían mucho (CV 0.75–0.99: unos años casi nada, otros el triple); julio y agosto, poco (CV 0.44–0.48). *Mueve:* `lluvia` (cuántos días). *Fuente:* P7, estación 1951–1990. Que el humor sea por mes y no por año sale de que un mes no anuncia el siguiente.

**R3. Los días de lluvia se pegan.** Cada día es "de lluvia" o "seco" según si ayer llovió, con estas probabilidades, que ajustan el satélite a la cantidad de días de lluvia de la estación de la ciudad (ONAMET) y conservan cuánto se pegan los días según el satélite (0.30–0.31):

| | Seca | Lluvias |
|---|---|---|
| Si ayer llovió, hoy llueve | 0.48 | 0.56 |
| Si ayer fue seco, hoy llueve | 0.17 | 0.25 |
| Da: días de lluvia / racha seca media | 25 % / ~6 días | 37 % / ~4 días |

Ajustado por mes con los días de lluvia de [[clima-de-santo-domingo|las normales]] (abril, de transición; junio con su bache). *Mueve:* `lluvia`. *Fuente:* P3. **Por decidir:** si se usan los números del satélite tal cual (0.44/0.13 y 0.64/0.34; más días de lluvia en verano) o los ajustados; recomiendo los ajustados, porque quien mira está en un punto. Mirar tres días atrás en vez de uno, para que las rachas secas largas salgan bien, es **(candidata a quitar)**: solo vale si con un día las rachas de la seca salen visiblemente cortas.

**R4. En un día de lluvia, la lluvia busca la tarde.** Un día de lluvia trae 1 o 2 episodios. La hora en que empieza cada uno se sortea con esta forma (estación): en la seca, 45 % entre 12 y 18 h y 13 % entre 0 y 6 h; en lluvias, 40 % y 16 %. La probabilidad por hora es la de la gráfica (P1): mínima a media mañana, subida al mediodía, máximo de 14 a 17 h, cola hasta las 20 h. De agosto a noviembre la tarde pesa más; en mayo y junio la lluvia se reparte más por el día y la noche. *Mueve:* `lluvia`. *Fuente:* P1. Algunos días de la seca (pocos al año) traen en cambio una lluvia larga de noche o de todo el día (un frente o una vaguada; P1, satélite; sin verificar la causa).

**R5. Un aguacero empieza flojo, se pone fuerte rápido y se apaga despacio.** Cada episodio sortea primero hasta dónde llega:

| Llega a | Seca | Lluvias | Pico en un punto | Dura (mediana) |
|---|---|---|---|---|
| Ligera | 70 % | 57 % | < 2.5 mm/h | ~1 h |
| Moderada | 23 % | 30 % | 2.5–10 mm/h | ~1 h 40 min |
| Fuerte | 7 % | 13 % | 10–30 mm/h | ~2 h (seca), ~3 h (lluvias) |

Forma: unos minutos de lluvia ligera, subida rápida al pico, que cae antes de la mitad del episodio, y bajada lenta; en lluvias, una cola de llovizna. Lo fuerte dura minutos, no horas. *Mueve:* `lluvia`. *Fuente:* P2 (reparto y duraciones: estación; forma: satélite y literatura; el pico en un punto, 10–30 mm/h, es mi lectura y está **sin verificar**). Los truenos (40 % en lluvias) no están en el contrato.

**R6. Las nubes siguen al sol y anuncian la lluvia.** Base de un día seco: ~0.35–0.40 de madrugada, crece de 9 a 12 h hasta ~0.50–0.55, baja despacio por la tarde. Un día de lluvia va ~0.1 más arriba todo el día y se queda alto hasta las 19–20 h. Tres horas antes de un episodio las nubes suben unas 0.15; mientras llueve, 0.75 o más (nublado o cubierto). Nunca 0; 1 solo con lluvia larga. *Mueve:* `nubes`. *Fuente:* P4 (forma: estación; nivel ajustado +0.05–0.1 con ONAMET). Que el alisio fuerte quite nubes es **(candidata a quitar)** mientras el viento no tenga días fuertes y flojos.

**R7. La temperatura sigue al sol, y el aguacero la corta.** Curva del día entre la mínima y la máxima de cada mes ([[clima-de-santo-domingo|normales 1991–2020]]): mínima cerca de las 6 h (en lluvias, la noche casi no se enfría: baja ~1 °C de medianoche al amanecer), subida de 1.5–2.5 °C por hora de 7 a 11 h, máxima de 12 a 14 h. Las nubes la frenan antes de llover (−0.5 a −1.2 °C); un aguacero la baja ~3 °C en la primera hora (−2.9 seca, −3.6 lluvias) y se recupera despacio (−1.2 a −1.8 °C a las seis horas): un aguacero de tarde no deja volver a calentar. *Mueve:* `temperatura`. *Fuente:* P6, estación. Que la caída dependa de qué tan fuerte llovió es **(candidata a quitar)**: el promedio ya se ve bien.

**R8. El viento da la vuelta al reloj.** De noche ~6.5 km/h del norte-noreste (terral), con calma en 1 de cada 10 horas; de 9 a 12 h gira por el este; de tarde ~12 km/h del sureste–sur-sureste (brisa del mar), algo más fuerte en la seca; de 18 a 23 h vuelve por el este al noreste. Son los números del aeropuerto por 0.8, para la ciudad. Variación hora a hora: 1 de cada 10 horas de tarde pasa de ~17 km/h (en la ciudad). Casi nunca del oeste. *Mueve:* `viento_fuerza` y `viento_rumbo`. *Fuente:* P5 (estación; factor de la ciudad, ONAMET). Las ráfagas del aire frío de un aguacero no se midieron (sin verificar). El chorro del Caribe más fuerte en julio es **(candidata a quitar)**: cambia pocos km/h.

**R9. Los frentes fríos.** Entre noviembre y mediados de abril llegan unos siete u ocho; cada uno trae algunos días de viento del norte, más nubes y noches 1–2 °C más frescas, con poca lluvia en Santo Domingo (llueve en el norte del país). *Mueve:* `viento_rumbo`, `nubes`, `temperatura`. *Fuente:* INDOMET vía prensa (P3, P6 de la literatura); duración y efecto en la ciudad **sin verificar**. **(Candidata a quitar)** en la primera versión: solo se ve si las noches frescas de enero hacen falta para que el demo sea creíble.

**R10. La sequía de medio verano.** Junio y julio con algo menos de días de lluvia que mayo y agosto. *Mueve:* `lluvia`. *Fuente:* P3, normales. No hace falta como regla aparte si R3 ya se ajusta mes por mes con los días de lluvia de las normales. **(Candidata a quitar.)**

**Lo que el contrato no puede llevar todavía.** Tres respuestas no mueven ninguno de los cinco valores; si se quieren ver, `master` decide si la vista las calcula de lo que ya recibe o si el contrato crece:

- **De dónde viene la tormenta y cuánto antes se ve** (P8): la vista podría pintar las torres al norte una hora y media antes de un episodio de tarde con lo que ya sabe de `nubes` y `lluvia`, pero no sabe que viene un aguacero hasta que llega. Haría falta un dato nuevo (por ejemplo, la próxima lluvia) o que la vista vaya un poco atrasada.
- **El suelo mojado** (P9): sale de la lluvia reciente, el sol y la nubosidad, pero la vista necesitaría recordar la historia. Un valor `suelo_mojado` en el contrato sería más simple.
- **La claridad del aire** (P10): neblina al amanecer en la seca, bruma de polvo en verano. No hay valor en el contrato. Con lo poco medido que hay, **(candidata a quitar)** hasta que `visual` diga si el encuadre la necesita.

## Archivos

- Esta nota y su gráfica: `vault/recursos/clima-santo-domingo/sintesis/` (`dia_tipico.py` la rehace con los CSV de los informes; necesita pandas y matplotlib).
- Los datos y la forma de bajarlos de nuevo están en cada informe: [[estaciones]] (sección "Cómo volver a sacar todo"), [[satelite]] (con su `leeme.md`) y [[literatura]] (sección "Cómo rehacer lo calculado").
- El reparto de la intensidad con las clases de la OMM (P2) lo recalculé de `satelite/datos/imerg_hh_santo_domingo_2020_2023.csv`, celda `c11`, medias horas con 0.2 mm/h o más.
