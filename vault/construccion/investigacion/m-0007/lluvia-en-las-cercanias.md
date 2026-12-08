---
tipo: investigacion
encargo: m-0007
fecha: 2026-12-08
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0007 — La lluvia en las cercanías, contada

Responde el [[m-0007-la-lluvia-en-las-cercanias|encargo m-0007]]: cuánto llueve cerca del aeropuerto Las Américas (MDSD) sin que llueva en la estación, en los partes horarios (METAR) 2005–2025. Los partes son los del [[estaciones|informe de estaciones]] (m-0002) y los ánimos, los de [[animos-del-dia|Los ánimos del día, contados]] (m-0003). Todo es **hora local (UTC−4)**.

Script y CSV: `vault/recursos/clima-santo-domingo/cercanias/`. Se vuelve a sacar todo con, desde la raíz del repositorio:

```
python -I vault/recursos/clima-santo-domingo/cercanias/cercanias.py
```

(Python con pandas y numpy; se corrió con Python 3.12, pandas 3.1.2.) Para volver a sacar los rumbos desde los partes crudos, se le da la carpeta de los METAR de IEM que baja `estaciones/bajar_datos.sh`: `cercanias.py <carpeta_iem>`.

## En corto

- **Lluvia cerca que no llega, por día** (de 8 a 16 km, lo que el parte llama "en las cercanías"): **Tranquilo 0.04–0.05** (1 día de cada 20), **Cargado 0.43 en lluvias y 0.53 en la seca** (casi la mitad de los días cargados tienen uno; dos, 1 de cada 20), **De temporal 0.19–0.25**. Contando todos los días: 0.19 en la seca y 0.23 en lluvias. **Ojo: la cifra del Cargado sale inflada por definición** (ver abajo).
- **A qué horas:** de 12:00 a 19:00, con el máximo de 13:00 a 18:00; un segundo bulto pequeño a las 7:00–8:00. **Duran poco:** más de la mitad se ve en un solo parte (una hora o menos); 1 de cada 5 dura 3 horas o más.
- **De los aguaceros que caen en la estación, 1 de cada 3 se vio venir** (lluvia cerca en las 3 horas previas, sin otro aguacero de aquí antes): **Cargado 45–49 %, De temporal 27–32 %, Tranquilo 7 %**. El primer aviso llega, la mitad de las veces, **una hora antes**; 4 de cada 10 avisos llegan con 2 horas o más. Los de tarde se ven venir más (56 %) que los de noche y madrugada (10 %).
- **Rumbo:** solo 494 partes de lluvia cercana lo traen, casi todos de 2009–2010. Dicen lo mismo que los nubarrones: **de tarde, el 60 % al noroeste, norte o noreste**; de noche y de mañana, repartido, con más peso al sur y al sureste.
- **Después de un aguacero, 3 de cada 10 dejan lluvia cerca al acabar**: el aguacero que se aleja. Se anota **una hora la mitad de las veces**, dos horas 1 de cada 4, tres horas 1 de cada 10.
- **Hacia dónde se mueven no lo dice ningún parte.**

## Cómo se midió

**La señal.** Un parte trae "lluvia cerca sin lluvia aquí" si su tiempo presente lleva `VCSH`, `VCTS` o `VCRA` (chubasco, tormenta o lluvia en las cercanías) y **no** lleva lluvia en la estación. Son las columnas `vc_lluvia` y `vc_ts` que dejó `parsear_metar.py` en m-0002, sin cambiarlas. `VCRA` no es del código de la OMM pero el observador de MDSD lo usa mucho (1 718 partes contra 4 974 de `VCSH`); se cuenta, como ya hacía m-0002. "En las cercanías" es de 8 a 16 km de la estación (así lo trae el [[estaciones|informe de estaciones]]).

**La carga, la hora y los aguaceros de aquí** son los de `animos/animos.py`, copiados tal cual: la hora local es UTC−4; un aguacero de aquí es una racha de horas con lluvia en algún parte de la hora, y un hueco de una hora no la corta. Solo entran las 7 022 jornadas completas de m-0003, con su ánimo leído de `dias_animo.csv`.

**Un episodio de lluvia cercana** es lo mismo, con la otra señal: horas seguidas con algún parte de lluvia cerca sin lluvia aquí, fuera de cualquier aguacero de aquí; un hueco de una hora no lo corta, salvo que esa hora llueva aquí. Se cuenta en el día en que empieza.

**El margen: 3 horas.** Cada episodio cercano se clasifica por la distancia al aguacero de aquí más próximo:

| Clase | Regla | Episodios |
|---|---|---|
| **Se vio venir** | un aguacero de aquí empieza 3 horas o menos después de que acaba | 716 |
| **Cola de un aguacero** | empieza 3 horas o menos después de que acabó uno de aquí | 915 |
| **Entre dos aguaceros** | las dos cosas | 314 |
| **No llega** | ninguna de las dos | 1 482 |
| Sin datos después | faltan partes en las 3 horas siguientes para saberlo | 7 |

Las 3 horas son la ventana que usó m-0002 para "se ve llegar". La cuenta de los que no llegan cambia poco con el margen (`c1_sensibilidad_al_margen.csv`): con 1 hora el Cargado sube a 0.51–0.63 por día; con 6, baja a 0.37–0.47.

**El aviso** (respuesta 3) se mide con los partes, no por horas, como en m-0002: para cada aguacero de aquí, en los partes de las 3 horas antes del primer parte con lluvia, el primero que trae lluvia cerca sin lluvia aquí. Hace falta tener al menos dos partes en esa ventana. "Limpios" son los aguaceros sin otro aguacero de aquí en las 3 horas anteriores: así el aviso no es la cola del anterior.

**La cola** (respuesta 5) también: desde el último parte con lluvia de un aguacero, se siguen los partes mientras no pase más de una hora sin lluvia cerca; se corta si vuelve a llover aquí. La cola dura desde el último parte con lluvia hasta el último con lluvia cerca.

**Resolución: la hora.** Los partes rutinarios de MDSD son uno por hora; los especiales (SPECI) son pocos. Los minutos salen en múltiplos de 60 casi siempre: "60 minutos" quiere decir "en el parte siguiente".

**El rumbo** (respuesta 4) no quedó en `metar_mdsd.csv.gz`: el descifrador de m-0002 lo tira. Se sacó de los partes crudos de IEM (bajados de nuevo el 2026-12-08, igual que en `bajar_datos.sh`), buscando `VCSH/NE`, `VCRA/NW/N`, `VCSH NE` y parecidos, y se guardó en `vc_con_rumbo.csv`. Un parte con varios rumbos suma una mención por rumbo; `ALL` no se cuenta.

### Ojo con el ánimo: el Cargado y el Tranquilo salen sesgados por definición

El día **Cargado** se define, entre otras cosas, por tener lluvia cerca o truenos de 12:00 a 19:00 (`vc_tarde_h > 0`), y el **Tranquilo** por no tener nada de eso. Así que:

- **El Tranquilo no puede tener lluvia cerca de 12:00 a 19:00**: sus episodios son todos de la madrugada a las 11:00 o de las 20:00 en adelante. Su 0.05 por día es lo que queda fuera de la tarde.
- **El Cargado se lleva todos los días con lluvia cerca de tarde.** Su cuenta sale inflada por definición. Para ver cuánto, se separó en dos: los Cargados que lo son por truenos o por un aguacero de tarde aquí (0.11 en la seca, 0.22 en lluvias) y los que lo son **solo** por la lluvia cerca (0.83–0.88). Ninguno de los dos números es "el verdadero": el primero sale bajo, porque en esos días el aguacero de aquí se come la lluvia cercana como aviso o como cola.
- **La cifra que no depende de la definición es la de todos los días juntos**: 0.19 por día en la seca, 0.23 en lluvias. Como la simulación sortea primero el ánimo con las proporciones de m-0003, los números por ánimo de abajo son los que cuadran con esas proporciones: repartidos así, el promedio de todos los días da lo medido.

## 1. Cuántos episodios de lluvia cerca que no llega hay por día

`c1_no_llegan_por_dia.csv`

| Ánimo | Época | Días | Por día | Días con alguno | Días con 2 o más |
|---|---|---|---|---|---|
| Tranquilo | seca | 1 930 | 0.04 | 4 % | 0.2 % |
| Tranquilo | lluvias | 1 900 | 0.05 | 5 % | 0.2 % |
| Cargado | seca | 811 | **0.53** | 47 % | 6 % |
| Cargado | lluvias | 1 653 | **0.43** | 39 % | 4 % |
| De temporal | seca | 280 | 0.25 | 22 % | 3 % |
| De temporal | lluvias | 448 | 0.19 | 17 % | 2 % |
| *Cargado por truenos o aguacero* | seca / lluvias | 340 / 1 125 | 0.11 / 0.22 | 11 % / 21 % | |
| *Cargado solo por la lluvia cerca* | seca / lluvias | 471 / 528 | 0.83 / 0.88 | 73 % / 78 % | |
| **Todos los días** | seca / lluvias | 3 021 / 4 001 | **0.19 / 0.23** | | |

- **Cuando hay, casi siempre es uno**: el promedio en los días que tienen alguno es 1.04–1.16. Tres en un día casi no pasa (0.5 % de los Cargados de la seca).
- **El De temporal tiene menos que el Cargado** porque su lluvia de aquí es larga y se come la de cerca: de sus episodios cercanos, solo 1 de cada 4 "no llega" (156 de 618); en el Cargado, casi la mitad (46 %).
- **Por mes** (`c1_no_llegan_por_mes.csv`) apenas cambia: 0.17–0.18 por día de enero a marzo, 0.22–0.25 de abril a noviembre.
- **Por año** (`c1_no_llegan_por_anio.csv`) cambia más que por mes: 0.09–0.12 en 2005–2006 y 2020, 0.30–0.32 en 2024–2025. Es el observador, no el clima (ver "Sin verificar").

## 2. A qué horas empiezan y cuánto duran

**Hora de inicio** (`c2_hora_de_inicio.csv`): episodios que empiezan a cada hora, por cada 100 días.

| Hora | 0–5 | 6 | 7 | 8 | 9–11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21–23 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Seca | 0.1 c/u | 0.1 | 1.1 | 1.2 | 0.4–0.8 | 1.5 | 1.9 | **2.4** | 1.6 | 0.9 | **2.1** | **2.1** | 1.4 | 0.5 | 0.1–0.2 |
| Lluvias | 0.1 c/u | 0.5 | 1.1 | 0.7 | 0.5–0.8 | 1.3 | 2.3 | 2.2 | 2.3 | **2.5** | **2.9** | 1.9 | 1.5 | 0.5 | 0.1–0.3 |

Por franja y ánimo, la parte de los episodios que empieza en cada una (`c2_franja_por_animo.csv`):

| Ánimo | Época | 0–9 | 10–13 | 14–17 | 18–23 |
|---|---|---|---|---|---|
| Tranquilo | seca / lluvias | 61 / 64 % | 21 / 15 % | 0 / 0 % (por definición) | 18 / 20 % |
| Cargado | seca / lluvias | 8 / 6 % | 24 / 22 % | 43 / 52 % | 25 / 20 % |
| De temporal | seca / lluvias | 29 / 30 % | 20 / 28 % | 34 / 26 % | 17 / 16 % |

- En el Cargado, **la mitad empieza de 14:00 a 17:00** y casi nada de noche.
- Los de 6:00–8:00 están en los tres ánimos, la mitad en días Tranquilos (79 de 164). Lectura de Claude, sin verificar: es el aguacero de mar del amanecer que no entra.

**Duración** (`c2_duracion.csv`), en horas con partes de lluvia cerca:

| Ánimo | Época | Episodios | Mediana | Un solo parte (≤ 1 h) | 3 horas o más | 9 de cada 10, hasta |
|---|---|---|---|---|---|---|
| Tranquilo | seca / lluvias | 82 / 104 | 1 h | 84 / 77 % | 6 / 10 % | 2 h |
| Cargado | seca / lluvias | 428 / 712 | 1 h | 61 / 54 % | 18 / 24 % | 3 / 4 h |
| De temporal | seca / lluvias | 70 / 86 | 1 h | 59 / 55 % | 26 / 20 % | 4 h |

Con los minutos de los partes sale igual: la mitad dura hasta el parte siguiente (60 minutos); el cuartil de arriba, 120 minutos.

## 3. De los aguaceros que caen aquí, cuántos se vieron venir

`c3_se_vio_venir.csv`. "Limpios": sin otro aguacero de aquí en las 3 horas previas.

| Ánimo | Época | Aguaceros (limpios) | Se vio venir | Primer aviso, mediana | Aviso con menos de 1 h | Aviso con 2 h o más | Con CB o TCU en las 3 h |
|---|---|---|---|---|---|---|---|
| Tranquilo | seca | 259 | **7 %** | 60 min | 61 % | 33 % | 17 % |
| Tranquilo | lluvias | 367 | **7 %** | 60 min | 71 % | 21 % | 66 % |
| Cargado | seca | 551 | **49 %** | 70 min | 47 % | 40 % | 34 % |
| Cargado | lluvias | 1 117 | **45 %** | 79 min | 45 % | 44 % | 82 % |
| De temporal | seca | 248 | **32 %** | 60 min | 59 % | 35 % | 28 % |
| De temporal | lluvias | 455 | **27 %** | 60 min | 57 % | 34 % | 85 % |
| **Todos** | seca / lluvias | 1 058 / 1 939 | **35 / 34 %** | 61 / 70 min | 50 / 48 % | 39 / 41 % | 29 / 80 % |

Con todos los aguaceros (también los que siguen a otro) sale 37–38 %, con mediana de 75–90 minutos. **m-0002 había dado 39–41 % y 80–87 minutos**; la diferencia es que aquí el parte de aviso no puede traer lluvia aquí y los aguaceros son los de `animos.py`.

- **El Tranquilo casi nunca se ve venir, y en parte es por definición**: no puede tener lluvia cerca de tarde. Sus aguaceros son de noche o de mañana, que se ven venir poco en cualquier ánimo.
- **Contando el episodio cercano entero**, no solo las 3 horas de la ventana, la lluvia cerca empezó **2 horas antes** la mitad de las veces (de 1 a 3 horas en la mitad del medio; hasta 9).
- **Por hora del aguacero** (`c3_se_vio_venir_por_franja.csv`, limpios):

| Empieza | Se vio venir (seca / lluvias) | Primer aviso, mediana |
|---|---|---|
| 0:00–9:00 | 10 / 10 % | 60 min |
| 10:00–13:00 | 33 / 32 % | 35–45 min |
| 14:00–17:00 | **57 / 56 %** | 67–80 min |
| 18:00–23:00 | 41 / 41 % | **120 min** |

- **Desde dónde viene** (`c3_desde_donde_cb_antes_de_llover.csv`): el rumbo del último cumulonimbo o cúmulo alto anotado en las 3 horas antes de un aguacero limpio. De 14:00 a 23:00, la mitad de las menciones está entre el noroeste y el noreste (lluvias: 49 % de tarde y 55 % al anochecer; seca: 53 % y 74 %); de 0:00 a 13:00, en lluvias, el 58–59 % está entre el sureste y el suroeste (en la seca hay pocas menciones). Es lo mismo que ya decía m-0002 para todos los nubarrones.

## 4. Hacia qué rumbo está la lluvia cercana

**Lo que dicen los partes de lluvia cerca.** Pocos traen el rumbo: **494 partes de 7 596**, y casi todos de dos años (113 en 2009, 310 en 2010; 27 en 2011, 18 en 2012 y de 0 a 10 los demás; `c4_cuantos_traen_rumbo_por_anio.csv`). Es una muestra de un par de observadores, no del archivo. Lo que dice (`c4_rumbo_lluvia_cercana_por_franja.csv`, parte de las menciones):

| Franja | N | NE | E | SE | S | SO | O | NO | Menciones |
|---|---|---|---|---|---|---|---|---|---|
| 0:00–9:00 | 11 % | 8 % | 8 % | **19 %** | 14 % | 14 % | 10 % | 16 % | 73 |
| 10:00–13:00 | 13 % | 15 % | 17 % | 13 % | 11 % | 15 % | 11 % | 5 % | 167 |
| 14:00–17:00 | **20 %** | **23 %** | 14 % | 9 % | 6 % | 6 % | 5 % | **17 %** | 410 |
| 18:00–23:00 | 16 % | 14 % | 9 % | 10 % | 9 % | 13 % | 11 % | **18 %** | 316 |

Hora por hora, en `c4_rumbo_lluvia_cercana_por_hora.csv` (son pocas menciones por hora; mejor por franja).

**Lo que dicen los nubarrones con rumbo, en todos los años**, en las horas con lluvia cercana que no llega (`c4_rumbo_cb_durante_no_llega.csv`):

| Franja | N | NE | E | SE | S | SO | O | NO | Menciones |
|---|---|---|---|---|---|---|---|---|---|
| 0:00–9:00 | 7 % | 13 % | 11 % | **19 %** | **20 %** | **18 %** | 4 % | 7 % | 362 |
| 10:00–13:00 | 13 % | 20 % | 12 % | 13 % | 14 % | 13 % | 5 % | 10 % | 637 |
| 14:00–17:00 | **22 %** | **26 %** | 15 % | 8 % | 5 % | 5 % | 4 % | **15 %** | 2 193 |
| 18:00–23:00 | **21 %** | **24 %** | 13 % | 7 % | 5 % | 4 % | 4 % | **19 %** | 1 368 |

Las dos fuentes dicen lo mismo: **de tarde y al anochecer, 6 de cada 10 al noroeste, norte o noreste** (tierra adentro); **de noche y de madrugada, sobre el mar** (sureste, sur, suroeste); a media mañana, repartido. El oeste casi no aparece nunca. Por ánimo (`c4_rumbo_cb_durante_no_llega_por_animo.csv`) el patrón es el mismo; el De temporal de tarde está algo más repartido (los rumbos del mar suben a 31 %).

## 5. Después de un aguacero aquí, cuánto sigue la lluvia cerca

`c5_cola_despues_del_aguacero.csv`

| Ánimo | Época | Aguaceros | Deja lluvia cerca al acabar | Dura, la mitad | 1 de cada 4, hasta | 1 de cada 10, hasta | Lluvia cerca en las 3 h siguientes |
|---|---|---|---|---|---|---|---|
| Tranquilo | seca / lluvias | 271 / 400 | 13 / 15 % | 1 h | 1 h | 2 h | 17 / 19 % |
| Cargado | seca / lluvias | 623 / 1 285 | **36 / 33 %** | 1 h | 2 h | 3 h | 48 / 41 % |
| De temporal | seca / lluvias | 295 / 630 | 32 / 27 % | 1 h | 2 h | 3 h | 40 / 36 % |
| **Todos** | seca / lluvias | 1 189 / 2 315 | **30 / 28 %** | 1 h | 2 h | 3 h | 39 / 36 % |

"Deja lluvia cerca al acabar" es que el parte siguiente, o uno dentro de la hora, ya anota lluvia cerca. "En las 3 h siguientes" cuenta también la que aparece más tarde, que puede ser otra celda.

## Para los números provisionales de la regla 2

Cómo encaja cada resultado en los puntos 5 y 6 de la [[demo-01-reglas-del-clima#Regla 2 — El piso del día: los aguaceros de la zona|regla 2]] y en su lista provisional de "Dónde están y cómo se mueven". Los números son de los partes, a 8–16 km.

**Punto 5 — cada aguacero de aquí tiene un sitio.**

| Lo que trae la configuración | Provisional | Medido (m-0007) |
|---|---|---|
| Qué parte se ve venir | 4 de cada 10, sin ánimo | **Tranquilo 7 %, Cargado 45–49 %, De temporal 27–32 %**; 1 de cada 3 en total. Según la hora: 10 % de noche, 33 % de mañana, 56 % de tarde, 41 % al anochecer. El resto nace encima. |
| Desde cuánto antes | hora y media | **Una hora la mitad de las veces** (60–80 min), y 4 de cada 10 con 2 horas o más; al anochecer, 2 horas. Contando el episodio cercano entero, 2 horas de mediana (1 a 3). |
| Desde dónde | de tarde N, NE, NO; de noche y de mañana S, SO, SE | **Se confirma** con los nubarrones de los avisos: de 14:00 a 23:00, la mitad entre NO y NE; de 0:00 a 13:00, en lluvias, 58–59 % entre SE y SO. |
| Cuando dejan de caer aquí, se alejan | sin número | **3 de cada 10 se siguen viendo cerca al acabar** (Cargado 1 de cada 3, De temporal 3 de cada 10, Tranquilo 1 de cada 7); se ven **una hora** la mitad de las veces, hasta 3 horas 1 de cada 10. |

**Punto 6 — los que caen cerca y no llegan.**

| Lo que trae la configuración | Provisional | Medido (m-0007) |
|---|---|---|
| Cuántos | uno por día en Cargado y De temporal; ninguno en Tranquilo | **Tranquilo 0.05** (1 día de cada 20), **Cargado 0.53 en la seca y 0.43 en lluvias** (uno en casi la mitad de los días; dos, 1 de cada 20), **De temporal 0.25 / 0.19**. Todo dentro de 16 km. El Cargado sale inflado y el Tranquilo bajo por definición. |
| A qué horas | sin número | Cargado: la mitad de 14:00 a 17:00, 1 de cada 4 de 10:00 a 13:00, 1 de cada 4 de 18:00 a 23:00. Tranquilo: 6 de cada 10 de 0:00 a 9:00 (sobre todo 6:00–8:00), nunca de 12:00 a 19:00. De temporal: repartido. Duran **una hora** la mitad de las veces; 1 de cada 5, 3 horas o más. |
| Hacia dónde | (el mismo rumbo de los nubarrones) | Los partes de lluvia cerca con rumbo (2009–2010) y los nubarrones dicen lo mismo: **de tarde y al anochecer, 6 de cada 10 entre NO y NE**; de noche y de madrugada, sobre el mar. |
| Cómo se mueven | al oeste a unos 10 km/h (pista de Puerto Rico) | **Ningún parte lo dice.** Sigue sin dato de Santo Domingo. |
| Hasta qué distancia se ven | 30 km, de Claude | **El parte solo cuenta de 8 a 16 km.** Lo que está más lejos no entra en estas cuentas. |

**Lo que queda por decidir** (es de `master` y Kendry, no de este informe): los números de arriba son de un observador que anota lo que está a 16 km o menos. Kendry dice que desde su terraza ve muchos más ("la visión desde la terraza es bien amplia"). Si la vista llega a 30 km, el anillo visible es varias veces más grande que el de 8–16 km, y los que no llegan serían varias veces más; cuánto, depende del alcance que se escoja. Lectura de Claude, sin verificar: se puede tomar el conteo medido como el piso del anillo cercano y escalar por el área del anillo, o dejar que el alcance de la vista se afine al verlo.

## Sin verificar

- **Que el observador de MDSD aplique siempre el "en las cercanías" de 8 a 16 km.** Es lo que dice la norma; la estación puede anotarlo más lejos o más cerca.
- **El observador cambia con los años**: la lluvia cerca que no llega va de 0.09 a 0.32 por día según el año, sin tendencia del clima que lo explique. Los promedios mezclan observadores. Lo mismo con el rumbo: casi todo es de 2009–2010.
- **De noche se ve menos** (ya lo dijo m-0004 para las nubes): la lluvia cerca de noche puede estar contada de menos.
- **`VCRA`** no es del código de la OMM; se toma como lluvia en las cercanías, como en m-0002.
- **Que la cola sea el mismo aguacero que se aleja** y que el aviso sea el mismo que llega: el parte no lo dice. Puede ser otra celda que nace cerca (la literatura dice que una celda vive 30–60 minutos; ver la pregunta 8 de [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]]).
- **La escala por el alcance de la vista** (párrafo anterior) es razonamiento de Claude, no medida.
- **Hacia dónde se mueven**: sin dato.
