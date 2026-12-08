---
tipo: investigacion
encargo: m-0003
fecha: 2026-12-08
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0003 — Los ánimos del día, contados

Responde el [[m-0003-los-animos-del-dia|encargo m-0003]]: cada día de 21 años de partes horarios (METAR) del aeropuerto Las Américas (MDSD), 2005–2025, clasificado en **Tranquilo**, **Cargado** o **De temporal**, y contado. Los datos y cómo se descifraron son los del [[estaciones|informe de estaciones]] de m-0002. Todo es **hora local (UTC−4)**, y un día va de 0:00 a 23:59 hora local.

Script y CSV: `vault/recursos/clima-santo-domingo/animos/`. Se vuelve a sacar todo con, desde la raíz del repositorio:

```
python -I vault/recursos/clima-santo-domingo/animos/animos.py
```

(Python con pandas y numpy; se corrió con Python 3.12, pandas 3.1.2.)

## En corto

- **La definición de partida no sirve, como se temía.** Con "cualquier CB, TCU o chubasco cercano de tarde = Cargado", en la época de lluvias solo el 12 % de los días sale Tranquilo. El cumulonimbo (`CB`) está anotado en la tarde del 86 % de los días de lluvias.
- **El CB solo no dice nada.** Los días que solo tienen CB (sin truenos, sin chubasco cercano, sin aguacero) se parecen en todo lo demás a los días sin CB: la misma nube baja de tarde, la misma temperatura, casi la misma lluvia. Por eso la definición que uso **no mira el CB**.
- **Con la definición D1** (abajo): en la seca, 64 % Tranquilo, 27 % Cargado, 9 % De temporal; en lluvias, 47 %, 41 % y 11 %. De julio a octubre los Cargados pasan a la mitad de los días.
- **De temporal es el ánimo más claro y el que más se pega** (si hoy es de temporal, mañana lo es 3 veces más de lo normal). Tranquilo y Cargado se pegan menos, pero se pegan.
- **El 39–41 % de los días Cargados termina sin una gota en la estación**, y la mitad no tiene lluvia de tarde.
- **La separación entre Tranquilo y Cargado es un corte en una pendiente, no una frontera natural.** No hay dos grupos de días con un hueco en medio; hay más y menos señales de tormenta. El corte se ve en las otras variables, pero de forma moderada. **Uno de cada cuatro días (26 %) queda dudoso.**

## La definición usada (D1), y por qué

Un día se clasifica en este orden: primero se mira si es De temporal; si no, si es Cargado; si no, es Tranquilo.

**De temporal**, si se cumple una de dos:

1. **Gris desde temprano:** nube baja o media nublada o cubierta (`BKN` u `OVC` bajo 10 000 pies) en al menos 4 de las 6 horas de la mañana (6:00–11:00) **y** en al menos la mitad de las horas de luz (7:00–18:00).
2. **Lluvia larga:** un episodio de lluvia de 6 horas o más, empiece a la hora que empiece.

*Por qué.* Es lo que el encargo describe ("gris desde temprano", "lluvia larga, a cualquier hora"), dicho con cosas que el METAR sí mide. El cielo gris de mañana es lo que distingue un día de temporal de un día de tormentas de tarde, que amanece con nubes sueltas. Seis horas es el doble de lo que dura un aguacero fuerte en un punto (2–3 h, [[estaciones#2. ¿Cómo es un aguacero?|estaciones, P2]]).

**Cargado**, si tiene al menos una señal de tormenta de tarde que no dependa solo del CB:

- **Truenos** (`TS`) en la estación entre las 11:00 y las 20:00; o
- **Chubasco o tormenta en las cercanías** (`VCSH`, `VCTS`) entre las 12:00 y las 19:00; o
- **Un aguacero de tarde en la estación:** un episodio que empieza entre las 11:00 y las 19:00 y dura 2 horas o más, o llega a moderado o fuerte.

*Por qué.* Son cosas que el observador ve u oye cerca (truenos, lluvia a 8–16 km) o que caen en la estación, y no la nube que anota "con mucha facilidad". Un chubasco corto y ligero de tarde no basta: el encargo lo deja dentro de Tranquilo ("a veces un chubasco corto").

**Tranquilo:** lo demás. Incluye los días con CB anotado y nada más.

**Episodio de lluvia:** horas seguidas con lluvia en la estación (`RA`, `DZ`, `SH`, `TSRA`, con su intensidad), donde un hueco de una sola hora no corta. Se cuenta en el día en que empieza. Es casi la misma regla de m-0002, pero por hora y no por reporte.

**Cobertura.** Un día entra si tiene reporte en al menos 20 de sus 24 horas y en al menos 7 de las 8 horas de la tarde (12:00–19:00). De 7 667 días en el archivo entran **7 022**; quedan fuera **645**, casi todos de 2006 (188), 2011 (142), 2020 (105) y 2005 (66) (`cobertura_dias.csv`). Los días de viento de tormenta **no se quitaron** (a diferencia de m-0002): un temporal de verdad es parte de lo que se cuenta. Son 63 entre los completos; solo 12 salen De temporal, porque la mayoría son ráfagas de un aguacero de tarde.

### Lo que probé y descarté

| Definición | Qué da | Por qué se descarta |
|---|---|---|
| **V0, la de partida del encargo.** Cargado = CB, TCU, `VCSH`/`VCTS` o lluvia entre 12:00 y 19:00. De temporal = episodio de 3 h o más fuera de la tarde, o nube baja `BKN`/`OVC` en más de la mitad de las horas de luz. | Seca: 51 % Tranquilo, 33 % Cargado, 17 % De temporal. **Lluvias: 12 % Tranquilo, 72 % Cargado, 16 % De temporal.** | Casi todos los días de lluvias salen cargados por el CB. De los 3 850 días que V0 llama Cargado, 1 691 no tienen ninguna otra señal (`q4_v0_contra_d1.csv`). |
| **D1 más "CB en 6 o más horas de la tarde".** | Lluvias: 54 % Cargado. | Los días que entran solo por el CB no se distinguen de los Tranquilo (ver abajo). |
| **D1 más "CB que crece de tarde tierra adentro":** CB al N, NE o NO en 3 o más horas de la tarde, con a lo sumo una hora de CB en la mañana. Es la señal que el encargo sugiere (rumbos, crecimiento). | Lluvias: unos 10 % más de Cargados. | Esos días tienen la misma nube baja de tarde (0.33), la misma máxima (32.0 °C) y la misma lluvia de tarde (2.8 % de los días) que los Tranquilo sin CB (0.35, 31.7 °C, 1.2 %). La señal no separa nada que se mida. |
| **De temporal con "lluvia de 3–5 h fuera de la tarde"** (lo que pide el encargo literalmente). | Unos 150 días más (2 % del total). | Esos días, sin el cielo gris, tienen nube y temperatura de día normal (nube baja 0.25 de día, 30.7 °C de máxima en lluvias): son la lluvia de noche que trae R4, no un temporal. Quedan en su ánimo de tarde y marcados como dudosos. |

La prueba de los días "solo CB" está en `q4_tranquilos_con_y_sin_cb.csv`:

| Días Tranquilo, lluvias | Días | Llueve en el día | Llueve de tarde | Nube baja 14–17 h | Máxima |
|---|---|---|---|---|---|
| Sin CB de tarde | 490 | 13 % | 1.2 % | 0.35 | 31.7 °C |
| CB que crece de tarde tierra adentro | 424 | 14 % | 2.8 % | 0.33 | 32.0 °C |
| Otros CB | 986 | 24 % | 3.1 % | 0.36 | 31.8 °C |

(Los "otros CB" llueven más en el día porque muchos son CB sobre el mar de noche, con lluvia de noche.)

**Lo que esto no prueba:** que esas torres no existan. Una torre a 30 km tierra adentro no cambia la nube sobre el aeropuerto ni suelta truenos que se oigan ahí. Los datos no pueden distinguir "el observador anota CB por costumbre" de "hay torres lejos que no llegan". Ver [[#Para Kendry|Para Kendry]].

## 1. Cuántos días de cada ánimo

Por época (`q1_dias_por_epoca.csv`):

| | Días | Tranquilo | Cargado | De temporal |
|---|---|---|---|---|
| Seca (dic–abr) | 3 021 | **64 %** | **27 %** | **9 %** |
| Lluvias (may–nov) | 4 001 | **47 %** | **41 %** | **11 %** |

Por mes (`q1_dias_por_mes.csv`); cada mes tiene entre 553 y 639 días, así que todos alcanzan:

| Mes | Días | Tranquilo | Cargado | De temporal |
|---|---|---|---|---|
| ene | 639 | 67 % | 24 % | 9 % |
| feb | 571 | 64 % | 26 % | 10 % |
| mar | 619 | 70 % | 21 % | 9 % |
| abr | 571 | 60 % | 29 % | 11 % |
| may | 572 | 56 % | 28 % | **16 %** |
| jun | 553 | 61 % | 28 % | 11 % |
| jul | 583 | 49 % | 45 % | 7 % |
| ago | 577 | 44 % | 46 % | 10 % |
| sep | 558 | 40 % | **49 %** | 10 % |
| oct | 583 | 37 % | **50 %** | 13 % |
| nov | 575 | 46 % | 42 % | 12 % |
| dic | 621 | 58 % | 34 % | 8 % |

- **De temporal pesa casi lo mismo todo el año (7–16 %).** Su pico es **mayo**, que encaja con lo que ya se sabía: en mayo y junio la lluvia se reparte más entre el día y la noche ([[estaciones#1. ¿A qué hora llueve?|estaciones, P1]]).
- **Cargado es lo que cambia con la época:** de 21 % en marzo a 50 % en octubre. **Mayo y junio no son todavía meses cargados** (28 %): la lluvia de mayo es más de temporal que de tormenta de tarde.
- De un año a otro la mezcla cambia bastante: en lluvias, Cargado va de 31 % (2014) a 54 % (2013) (`q4_por_anio.csv`). Puede ser el clima de cada año o el observador de turno; con estos datos no se separa.

## 2. Qué tanto se pegan

Probabilidad del ánimo de hoy según el de ayer, solo entre días seguidos con cobertura (`q2_transiciones.csv`). Entre paréntesis, cuántas veces más que su parte del total en esa época.

**Seca**

| Ayer \ Hoy | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| Tranquilo | **72 %** (×1.1) | 21 % | 7 % |
| Cargado | 52 % | **40 %** (×1.5) | 8 % |
| De temporal | 45 % | 30 % | **26 %** (×2.8) |

**Lluvias**

| Ayer \ Hoy | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| Tranquilo | **61 %** (×1.3) | 33 % | 6 % |
| Cargado | 36 % | **54 %** (×1.3) | 10 % |
| De temporal | 35 % | 29 % | **36 %** (×3.2) |

Rachas (días seguidos con el mismo ánimo; `q2_rachas.csv`):

| | Racha media | La mitad dura | 1 de cada 10 pasa de | La más larga |
|---|---|---|---|---|
| Seca, Tranquilo | 3.3 días | 2 | 7 | 31 |
| Seca, Cargado | 1.6 | 1 | 3 | 9 |
| Seca, De temporal | 1.3 | 1 | 2 | 4 |
| Lluvias, Tranquilo | 2.4 | 2 | 5 | 19 |
| Lluvias, Cargado | 2.1 | 1 | 4 | 14 |
| Lluvias, De temporal | 1.5 | 1 | 3 | 7 |

- **Los tres se pegan, ninguno mucho.** De temporal es el que más se pega en proporción (×3), pero es raro, así que sus rachas son cortas: casi siempre un día, a veces dos o tres.
- **Después de un temporal no se vuelve directo a la calma:** en lluvias, el día siguiente es Cargado o De temporal en el 65 % de los casos.
- **De agosto a octubre, Cargado se repite el 58–61 % de las veces** (`q2_repite_por_mes.csv`): son semanas de tormentas de tarde casi diarias. En la seca, Tranquilo se repite el 70–78 %.
- Comparado con R3 (días de lluvia: 0.48 / 0.17 en la seca, 0.56 / 0.25 en lluvias), los ánimos se pegan parecido o algo menos.

## 3. Qué cae en cada ánimo

Lluvia **en la estación** (`q3_que_cae.csv`). Los episodios se cuentan en el día en que empiezan.

| | Días | Días con lluvia | Días **sin** lluvia | Con lluvia de tarde (12–19 h) | Horas de lluvia por día | Parte de toda la lluvia de la época (horas) | Episodios por día |
|---|---|---|---|---|---|---|---|
| Seca, Tranquilo | 1 930 | 13 % | 87 % | 3 % | 0.2 | 16 % | 0.14 |
| Seca, Cargado | 811 | 61 % | **39 %** | 52 % | 1.4 | 46 % | 0.77 |
| Seca, De temporal | 280 | 77 % | 23 % | 51 % | 3.4 | 38 % | 1.06 |
| Lluvias, Tranquilo | 1 900 | 19 % | 81 % | 3 % | 0.3 | 10 % | 0.21 |
| Lluvias, Cargado | 1 653 | 59 % | **41 %** | 48 % | 1.5 | 39 % | 0.78 |
| Lluvias, De temporal | 448 | 89 % | 11 % | 69 % | 7.0 | 51 % | 1.42 |

Cómo son esos episodios (`q3_que_cae.csv`, `q3_episodios_por_intensidad.csv`). "Ligera, moderada, fuerte" es lo más fuerte a que llega el episodio, según el `-`/`+` del METAR:

| | Episodios | Empiezan de tarde (11–19 h) | Duración mediana | De 3 h o más | Con truenos | Ligera / moderada / fuerte |
|---|---|---|---|---|---|---|
| Seca, Tranquilo | 271 | 26 % | 1 h | 10 % | 3 % | 81 / 17 / 1 % |
| Seca, Cargado | 626 | 77 % | 2 h | 26 % | 8 % | 64 / 27 / 9 % |
| Seca, De temporal | 296 | 49 % | 2 h | 49 % | 9 % | 60 / 28 / 13 % |
| Lluvias, Tranquilo | 403 | 15 % | 1 h | 12 % | 20 % | 76 / 21 / 3 % |
| Lluvias, Cargado | 1 293 | 73 % | 1 h | 25 % | 45 % | 54 / 33 / 13 % |
| Lluvias, De temporal | 637 | 44 % | 4 h | 63 % | 51 % | 44 / 32 / 24 % |

**De los días cargados, cuántos terminan sin lluvia aquí** (`q3_cargados_sin_lluvia_por_mes.csv`): **39 % en la seca y 41 % en lluvias**, sin lluvia en todo el día; y **la mitad (44–60 % según el mes) sin lluvia de tarde**. Va de 36 % (diciembre) a 47 % (septiembre) para el día entero. Ojo: un día cargado puede entrar por su aguacero de tarde, así que estos porcentajes son un mínimo de lo que "no llega": entre los que entran solo por truenos o chubasco cercano, la mayoría no llueve aquí.

Lo que esto le dice a cada ánimo:

- **Tranquilo** casi nunca llueve (13–19 % de los días), y cuando llueve es ligero, corto, y sobre todo **de noche o de madrugada** (solo 15–26 % de sus episodios es de tarde). Encaja con "a veces un chubasco corto", con un matiz: el chubasco del día tranquilo cae más de noche que de tarde.
- **Cargado** es el de la tarde: tres de cada cuatro episodios empiezan entre las 11:00 y las 19:00. En lluvias, casi la mitad trae truenos.
- **De temporal** trae la lluvia larga y la fuerte: la mitad de las horas de lluvia de la época de lluvias cae en el 11 % de los días, y uno de cada cuatro episodios llega a fuerte. La mitad de sus episodios empieza fuera de la tarde. El 11–23 % de esos días no llueve en la estación: son días grises secos.

## 4. Qué tan firme es la separación

**Respuesta corta:** De temporal se distingue bien. Tranquilo y Cargado se distinguen de forma moderada: hay diferencias reales, pero los días forman una pendiente continua, no dos grupos. Uno de cada cuatro días queda dudoso.

**(a) No hay hueco entre Tranquilo y Cargado.** Si se cuentan las horas de la tarde con truenos o chubasco cercano, los días bajan parejo: 0 horas, 1 948 días (lluvias); 1 hora, 473; 2, 335; 3, 262; 4, 191; 5, 137… No hay una joroba de "días cargados" separada de la de "días tranquilos". El corte en "al menos una señal" es una decisión, no algo que los datos marquen.

**(b) Lo que no entra en la definición también cambia, pero no mucho** (`q4_rasgos_por_animo.csv`, `q4_separacion_auc.csv`). La "separación" es la probabilidad de que un día del segundo ánimo tenga más (o menos) que uno del primero: 50 % es nada, 100 % es separación perfecta.

| | Nube baja 14–17 h, seca | Lluvias | Máxima del día, seca | Lluvias |
|---|---|---|---|---|
| Tranquilo | 0.39 | 0.35 | 30.2 °C | 31.8 °C |
| Cargado | 0.56 | 0.50 | 29.8 °C | 31.6 °C |
| De temporal | 0.66 | 0.70 | 28.6 °C | 29.5 °C |
| Separación Tranquilo–Cargado | 79 % | 77 % | 61 % | 56 % |
| Separación Cargado–De temporal | 67 % | 79 % | 72 % | 82 % |
| Separación Tranquilo–De temporal | 88 % | 93 % | 81 % | 86 % |

La nube de tarde de De temporal está en parte dentro de su definición (cielo gris), así que su separación por nube está inflada; la máxima no lo está, y separa bien (81–86 %). **Entre Tranquilo y Cargado la temperatura casi no separa (56–61 %).**

Para que la lluvia misma no haga la diferencia, se miraron solo los días **sin lluvia en la estación**: la nube baja de tarde sigue siendo mayor en los Cargados (lluvias: 0.40–0.45 contra 0.35; seca: 0.48–0.54 contra 0.38). La diferencia existe sin la lluvia, pero es de una o dos décimas de cielo.

**(c) Días dudosos** (`q4_dudosos.csv`, columna `dudoso` en `dias_animo.csv`). Un día es dudoso por cualquiera de estas razones:

| Razón | Seca | Lluvias |
|---|---|---|
| Cambia de ánimo si un umbral se mueve un paso (4 → 3 o 5 horas grises de mañana; 6 → 5 o 7 horas de lluvia larga; ventanas de la tarde una hora más cortas o más largas; aguacero de 3 h) | 12 % | 13 % |
| Cargado con una sola hora de truenos o chubasco cercano, sin aguacero | 8 % | 10 % |
| Tranquilo con CB que crece de tarde tierra adentro (¿torres lejanas?) | 3 % | 11 % |
| Lluvia de 3–5 h fuera de la tarde en un día que no es De temporal | 2 % | 3 % |
| **Dudoso por alguna razón** (sin contar dos veces) | **21 %** | **31 %** |

Por ánimo, en lluvias: dudosos el 34 % de los Cargados, el 29 % de los Tranquilos y el 25 % de los De temporal. Ningún umbral por sí solo mueve más del 2.7 % de los días (`q4_cambio_por_umbral.csv`): la clasificación es estable ante cambios chicos; lo dudoso viene más de los días con una sola señal débil y de las torres lejanas.

**Mi lectura.** Tres ánimos sirven como **sorteo del primer piso** (D-0020): cada uno tiene su propia lluvia, su propia hora y su propio cielo, y las diferencias de la tabla 3 son grandes. Pero en los datos no son tres cajas cerradas: Tranquilo y Cargado son los dos extremos de una misma pendiente. Si la vista lo necesita, un ánimo podría llevar una **intensidad** (de "algo cargado" a "muy cargado") en vez de ser un sí o no; eso es para `master`.

## Sin verificar

- Que `VCSH`/`VCTS` quiere decir de 8 a 16 km de la estación y que un trueno (`TS`) se oye a unos 15–20 km: es la convención METAR que usó el informe de estaciones, sin verificar contra el documento de la OMM ni la práctica de Las Américas.
- Que los días De temporal son frentes fríos (en la seca) o vaguadas y ondas tropicales (en lluvias). Los datos solo dicen que son grises desde temprano y con lluvia larga; la causa no la miré.
- Que una torre lejana tierra adentro no deja rastro en el METAR (ni nube baja sobre el aeropuerto ni truenos audibles). Es lo que se espera por la distancia, pero no lo comprobé, por ejemplo con imágenes de satélite de nubes.
- Que la variación de un año a otro (Cargado de 31 % a 54 % en lluvias) es clima y no el observador de turno.
- Que lo que se ve en el aeropuerto, junto al mar y 22 km al este, vale para una azotea en la ciudad. Para las tormentas de tarde, que crecen tierra adentro, la ciudad podría tener más días cargados con lluvia (la estación de la ciudad llueve algo más a las 17:00, [[estaciones#1. ¿A qué hora llueve?|estaciones, P1]]).
- Que el `+RA` (fuerte) se juzga igual en todos los años y turnos.

## Para Kendry

1. **¿Las torres que "se ven y no llegan" cuentan?** En el aeropuerto, 1 de cada 10 días de lluvias tiene CB anotado tierra adentro toda la tarde sin nada más (ni truenos, ni chubasco cerca, ni más nube). Los cuento como Tranquilo, porque nada medido los separa. Si en la azotea esos días se ven distintos (torres al fondo, sin lluvia), hay dos salidas: que Tranquilo pueda pintar torres lejanas a veces, o buscar esos días en imágenes de satélite de nubes. **Recomiendo la primera**: es más barata y no inventa una clase que los datos no ven.
2. **Lluvia de noche en días normales.** Una lluvia de 3–5 horas de madrugada, sin cielo gris, la dejé en el ánimo de la tarde (no es De temporal). Así la noche puede llover en cualquier ánimo, como dice R4 y como confirmó Kendry ("muy común que al menos llovizne en la noche"). **Recomiendo dejarlo así.**

## Archivos

En `vault/recursos/clima-santo-domingo/animos/`:

| Archivo | Qué tiene |
|---|---|
| `animos.py` | El script: lee `../estaciones/metar_mdsd.csv.gz`, clasifica y escribe todo lo demás. |
| `dias_animo.csv` | Un renglón por día completo: ánimo, por qué entró, si es dudoso y por qué, y los rasgos medidos. |
| `cobertura_dias.csv` | Días en el archivo y días completos, por año. |
| `q1_dias_por_mes.csv`, `q1_dias_por_epoca.csv` | Pregunta 1. |
| `q2_transiciones.csv`, `q2_repite_por_mes.csv`, `q2_rachas.csv` | Pregunta 2. |
| `q3_que_cae.csv`, `q3_episodios_por_intensidad.csv`, `q3_cargados_sin_lluvia_por_mes.csv` | Pregunta 3. |
| `q4_rasgos_por_animo.csv`, `q4_separacion_auc.csv`, `q4_dudosos.csv`, `q4_cambio_por_umbral.csv`, `q4_tranquilos_con_y_sin_cb.csv`, `q4_definicion_de_partida_v0.csv`, `q4_v0_contra_d1.csv`, `q4_por_anio.csv` | Pregunta 4 y las definiciones descartadas. |
