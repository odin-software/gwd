---
tipo: reglas
demo: 1
fecha: 2026-12-08
duena: master
estado: las cinco reglas aprobadas
---

# Demo 1 — Las reglas del clima

Las reglas con las que el sistema de clima del [[demo-01-tiempo-y-clima|Demo 1]] produce sus datos del [[demo-01-contrato|contrato]]. Se aprueban una por una con Kendry. Es lo que lee `chief-of-staff` para construir.

La nota tiene dos partes, y la diferencia importa ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]):

- **La forma** es del sistema de clima. No menciona ningún lugar. Es lo que se construye como código.
- **La configuración de Santo Domingo** son las listas y los números que llenan esa forma. Es lo que el sistema lee como datos. Otro [[mundo|mundo]] traería otra.

Que la forma sirva para otros mundos está por comprobarse: salió de un solo lugar. Lo que se sabe que no cubre está al final de la primera parte.

---

# Primera parte — La forma (del sistema)

El clima se sortea en dos pisos ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]).

## Regla 1 — El piso del año: el ánimo de cada día

Aprobada por Kendry el 2026-12-08 ([[d-0021-tres-animos-sin-intensidad|D-0021]]).

1. **Cada día tiene un ánimo**, uno de una lista corta que trae la configuración. El ánimo no lleva intensidad.
2. **El reparto de los ánimos cambia a lo largo del año.** La configuración trae, para cada mes, qué parte de los días toca a cada ánimo.
3. **El ánimo de hoy se sortea mirando el de ayer.** La configuración trae, para cada época del año, una tabla de pegado: cuántas veces más o menos probable es cada ánimo de hoy que su parte del mes, según el de ayer. La probabilidad de cada ánimo es su parte del mes por el número de la tabla, y se ajustan para que sumen 1. (Esta forma de juntar las dos tablas la propuso Claude; no la midió nadie.)
4. **El sorteo sale del año.** Con el año como semilla se decide de una vez el ánimo de todos sus días, en orden. El primer día mira al último del año anterior, que sale del sorteo de ese año. Una misma fecha del mismo año da siempre el mismo ánimo.

## Regla 2 — El piso del día: los aguaceros de la zona

Aprobada por Kendry el 2026-12-08. Los puntos 5 y 6 se agregaron el mismo día ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]]), y el 7 también, después de ver correr la simulación.

Todo se sortea con la fecha como semilla, sabiendo ya el ánimo del día. Una misma fecha da siempre los mismos aguaceros. La configuración trae, para cada ánimo y cada época:

1. **Si llueve aquí hoy, y cuántas veces.** La probabilidad de que llueva y la de que haya un segundo aguacero.
2. **A qué hora empieza cada aguacero.** Qué parte empieza dentro de la ventana de la tarde, y la curva de horas dentro y fuera de ella.
3. **Hasta dónde llega y cuánto dura.** El reparto entre las clases de fuerza, y la duración de cada una.
4. **La forma de un aguacero**, la misma para todos: una entrada corta, una subida rápida, el pico antes de la mitad y una bajada lenta, con o sin cola. La configuración trae el pico de cada clase y cuánto dura lo más fuerte.

5. **Cada aguacero tiene un sitio:** a qué rumbo y a qué distancia del lugar está, y se mueve. Los que caen aquí están encima a su hora. La configuración trae qué parte de ellos se ve venir, desde cuánto antes y desde dónde; el resto nace encima. Cuando dejan de caer aquí, se alejan mientras les quede vida.
6. **Hay aguaceros que caen cerca y no llegan.** La configuración trae cuántos, a qué horas, hacia dónde, cómo se mueven y hasta qué distancia se ven.
7. **El agua de cada aguacero puede cambiar con el mes.** La configuración puede traer, por mes, un número que multiplica el agua que deja cada aguacero; si no lo trae, vale 1. No cambia cuántos hay ni cuánto duran. De un mes al siguiente se pasa de a poco, como la temperatura. Lo más fuerte no pasa del pico más alto de las clases. (Estas dos últimas las puso `chief-of-staff` al construirlo, dentro de los límites del encargo m-0011; `master` las aceptó y se le contaron a Kendry.)

7. **Un aguacero puede traer rayos.** La configuración dice qué parte los trae. El sistema solo dice si hay rayos y si están cerca o lejos; no cuenta cada uno ([[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]], agregado el 2026-12-09; hasta que se construya, [[m-0016-tres-cambios-al-clima|m-0016]]).

Los puntos 1 a 4 sortean lo que cae aquí, y no cambian: lo medido en el punto sigue saliendo en el punto. Lo que llueve a la vista sin caer aquí sale en `lluvia_cerca`.

Un día al que su ánimo le daba lluvia probable y el sorteo no le da aguacero es el día que amenaza y no cumple. Con el punto 6, ese día puede ver llover cerca.

## Regla 3 — Las nubes

Forma aprobada por Kendry el 2026-12-08. Las nubes salen del ánimo del día y de los aguaceros que le tocaron.

1. **Cada ánimo tiene su curva del día:** cuánta nube hay a cada hora en un día de ese ánimo sin lluvia. La trae la configuración.
2. **Cada día se corre un poco de su curva.** Con la fecha como semilla se sortea si viene algo más nublado o más limpio, para que dos días del mismo ánimo no sean idénticos. La configuración trae cuánto puede correrse.
3. **Alrededor de su curva, la nube se mueve sola.** Sube y baja de a poco a lo largo del día, sorteada con la fecha; la configuración trae cuánto. Agregado tras el conteo de m-0004, aprobado por Kendry el 2026-12-08.
4. **Un aguacero carga el cielo.** Las nubes suben desde unas horas antes, se quedan altas mientras llueve y bajan despacio después. Cuanto más fuerte el aguacero, más cubierto. La configuración trae cuánto y desde cuándo.
5. **Hay un piso y un techo**, que trae la configuración.

El punto 4 hace que la lluvia se vea venir sin anunciar nada: el cielo se carga porque el aguacero de esa tarde ya está sorteado.

## Regla 4 — La temperatura

Aprobada por Kendry el 2026-12-08.

1. **Cada mes tiene su mínima y su máxima, las de un día seco.** Las trae la configuración, y de un mes al siguiente se pasa suave, sin salto el día 1. La lluvia enfría a partir de ahí (punto 5), una sola vez ([[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]).
2. **El día sigue una curva entre las dos.** La configuración dice a qué hora cae lo más fresco, a qué hora lo más caliente y qué tan rápido sube y baja.
3. **El ánimo mueve la máxima.** La configuración trae cuánto, para cada ánimo y época.
4. **Cada día se corre un poco**, sorteado con la fecha: hay días más calientes y más frescos que su mes. La configuración trae cuánto se corre el sorteo de un día, un número o una tabla por época ([[m-0023-el-desvio-del-dia-por-epoca|m-0023]], 2026-12-11), y **cuánto de lo que se corrió ayer arrastra hoy**: con cero, cada día sale por su cuenta y ese número es el tope; con más, los días calientes y los frescos vienen en racha y un día puede correrse más que el número, porque suma lo que arrastra ([[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]).
5. **Un aguacero la corta.** Empieza a refrescar unas horas antes, cae de golpe cuando empieza a llover y se recupera despacio. La caída no depende de qué tan fuerte llueve. **Depende de la hora:** la configuración trae cuánto corta a cada hora del día ([[d-0030-numero-curva-o-variante|D-0030]], 2026-12-09; antes era un solo número).

## Regla 5 — El viento

Aprobada por Kendry el 2026-12-08: después de contestar la pregunta de la ráfaga, dijo de seguir con lo que venía.

1. **Cada hora del día tiene su viento de costumbre:** de dónde viene y qué tan fuerte. La configuración trae esa curva para cada época.
2. **El rumbo gira por un lado fijo.** Para ir del viento de una hora al de otra, pasa por el rumbo que diga la configuración y no por el camino más corto.
3. **Alrededor de su hora, el viento se mueve solo.** La fuerza sube y baja de a poco, con ratos de calma y ratos más fuertes, y el rumbo baila unos grados. Se sortea con la fecha; la configuración trae cuánto.
4. **Un aguacero puede traer su viento:** una brisa que se levanta poco antes de que llegue. La configuración trae cuánta y desde cuándo.

El ánimo no toca el viento.

## Lo que la forma no cubre

Lo que Claude ve hoy; debe haber más.

- **Lo que cae es agua.** No hay nieve ni granizo, ni una regla que decida cuál según la temperatura.
- **El clima es el de alrededor de un punto.** Los aguaceros tienen sitio y se mueven ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]]), pero se sortean para un solo lugar: no hay mapa ni dos lugares que compartan el mismo cielo. El paso completo está en [[donde-llueve-y-donde-no|¿Dónde llueve y dónde no?]].
- **El día es la unidad.** Un clima donde lo que manda dura semanas (un monzón, un invierno) quizá pide otro piso encima.
- **Un año no se parece más a otro que por azar.** No hay años secos ni lluviosos.
- **Un frente no deja frío detrás.** En Tucson, al día siguiente de un frente la máxima baja 5.2 °C en la estación y 1.4 en la simulación ([[m-0021-el-ano-entero-de-tucson|m-0021]], 2026-12-11).
- **La temperatura es la del aire, no cómo se siente.** No hay humedad, así que no hay bochorno. Kendry, el 2026-12-08: después de un aguacero de tarde "queda más bochorno que antes. Pero eso no me importa tanto." La humedad queda como candidata a entrar al contrato más adelante, sin prisa.

---

# Segunda parte — La configuración de Santo Domingo

Los números salen del conteo del encargo [[m-0003-los-animos-del-dia|m-0003]]: 7 022 días de partes del aeropuerto Las Américas, 2005–2025 ([[animos-del-dia|informe]]). Para la forma del aguacero, de [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]] (pregunta 2 y regla candidata R5) con el testimonio de Kendry.

**Las épocas:** la seca, de diciembre a abril; la de lluvias, de mayo a noviembre.

## Para la regla 1

**Los ánimos:**

| Ánimo | Cómo es el día | Qué suele caer |
|---|---|---|
| Tranquilo | Cúmulos sueltos que crecen a media mañana y se deshacen de tarde. | Casi siempre nada. Llueve 1 de cada 6 días: corto, flojo y más de noche que de tarde. |
| Cargado | De tarde hay tormentas cerca. | Llueve 6 de cada 10 días, de tarde. Los otros 4 amenaza y no cumple. |
| De temporal | Gris desde temprano. | Llueve 8 o 9 de cada 10 días: largo y a cualquier hora. |

**El reparto por mes:**

| Mes | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| ene | 67 % | 24 % | 9 % |
| feb | 64 % | 26 % | 10 % |
| mar | 70 % | 21 % | 9 % |
| abr | 60 % | 29 % | 11 % |
| may | 56 % | 28 % | 16 % |
| jun | 61 % | 28 % | 11 % |
| jul | 49 % | 45 % | 7 % |
| ago | 44 % | 46 % | 10 % |
| sep | 40 % | 49 % | 10 % |
| oct | 37 % | 50 % | 13 % |
| nov | 46 % | 42 % | 12 % |
| dic | 58 % | 34 % | 8 % |

**El pegado.** Sale de dividir la tabla medida de qué ánimo sigue a cuál entre el reparto de la época.

Época seca:

| Ayer \ Hoy | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| Tranquilo | ×1.13 | ×0.78 | ×0.78 |
| Cargado | ×0.81 | ×1.48 | ×0.89 |
| De temporal | ×0.70 | ×1.11 | ×2.89 |

Época de lluvias:

| Ayer \ Hoy | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| Tranquilo | ×1.30 | ×0.80 | ×0.55 |
| Cargado | ×0.77 | ×1.32 | ×0.91 |
| De temporal | ×0.74 | ×0.71 | ×3.27 |

## Para la regla 2

**Si llueve, y cuántas veces:**

| Ánimo | Llueve, en la seca | Llueve, en lluvias | Cuántos aguaceros, si llueve |
|---|---|---|---|
| Tranquilo | 13 % de los días | 19 % | Uno; dos, 1 de cada 10 veces en la seca y 1 de cada 6 en lluvias |
| Cargado | 61 % | 59 % | Uno; dos, 2 de cada 5 veces |
| De temporal | 77 % | 89 % | Dos, 4 de cada 5 veces en la seca y siempre en lluvias |

La última columna se rehízo con el encargo [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009]], contando los episodios de la estación; la de antes daba menos aguaceros al año que los medidos.

**A qué hora empieza.** La ventana de la tarde va de las 11:00 a las 19:00. Parte de los aguaceros que empieza dentro:

| Ánimo | Seca | Lluvias |
|---|---|---|
| Tranquilo | 26 % | 15 % |
| Cargado | 77 % | 73 % |
| De temporal | 49 % | 44 % |

Los demás empiezan de noche, de madrugada o temprano en la mañana. Dentro de cada ventana, la hora sigue la curva por hora de la estación ([[un-dia-de-clima-en-santo-domingo|pregunta 1]]): de tarde, lo más probable es de 14:00 a 17:00; fuera, la madrugada pesa más que la media mañana. Esa curva no está contada por ánimo; si al verlo hace falta, se cuenta.

**Hasta dónde llega y cuánto dura.** Las clases son las de la OMM, las del contrato. Lo más fuerte a que llega el aguacero (ligera / moderada / fuerte):

| Ánimo | Seca | Lluvias |
|---|---|---|
| Tranquilo | 81 / 17 / 1 % | 76 / 21 / 3 % |
| Cargado | 64 / 27 / 9 % | 54 / 33 / 13 % |
| De temporal | 60 / 28 / 13 % | 44 / 32 / 24 % |

Cuánto dura (seca / lluvias), rehecho con m-0009 desde los episodios de la estación ([[cuatro-ajustes|informe]]):

| Ánimo | Dura una hora o menos | Dura, la mitad de las veces | Pasa de 3 horas |
|---|---|---|---|
| Tranquilo | 71 % / 73 % | 1 hora | 2 % / 3 % |
| Cargado | 58 % / 58 % | 1 hora | 5 % / 7 % |
| De temporal | 49 % / 33 % | 1¼ horas / 2 horas | 18 % / 35 % |

La tabla de antes la había armado Claude con horas de reporte y daba aguaceros demasiado largos: al sortear 200 años, 3 de cada 10 pasaban de 3 horas, contra 1 de cada 10 medido. Lo más corto que dura un aguacero son 15 minutos.

Los que llegan a fuerte son los largos: 2 horas o más. En la estación es menos parejo (entre 1 y 3 de cada 10 fuertes duran una hora o menos); se dejó así porque es la lectura que Kendry aprobó.

**La forma del aguacero:**

- Unos minutos de lluvia ligera y una subida rápida. Kendry: "empieza fuerte, no de inmediato, pero sí es rápido".
- En la época de lluvias deja una cola de llovizna; en la seca, no.
- El pico, según hasta dónde llega: de 1 a 2.5 mm/h (ligera), de 5 a 10 (moderada), de 30 a 50 (fuerte). La lluvia recia alrededor de lo fuerte, 9 mm/h. **Son un ajuste para que la lluvia del año cuadre** (m-0009), no una medida: antes eran 0.3–2.5, 2.5–10, 10–30 y 6, y el año daba 920 mm contra los 1 483 de las normales.
- **En un aguacero que llega a fuerte, lo fuerte de verdad dura de 20 a 40 minutos.** Antes y después va lluvia moderada, hasta completar una o dos horas de lluvia recia. Así se juntan la investigación, que mide un pico de minutos, y Kendry, que dice que "lo fuerte puede durar 1 a 2 horas". La lectura es de Claude; Kendry dijo que le cuadra.

**El agua por mes** (punto 7): 1.2 en julio, agosto y septiembre; 1 el resto del año. Medido por el encargo [[m-0010-por-que-julio-a-septiembre-salen-secos|m-0010]] ([[julio-a-septiembre|informe]]): en esos meses cada aguacero deja más agua, porque llega a fuerte más a menudo; no hay más aguaceros ni duran más. Contando todo, el número es 1.3; sin los días de tormenta tropical, que el demo deja fuera y que traen la quinta parte del agua de esos meses, es 1.2. Kendry aprobó 1.2 el 2026-12-08. Con el paso gradual y el techo de 50 mm/h, lo que de verdad se aplica es 1.16 en julio y septiembre y 1.18 en agosto.

**Dónde están y cómo se mueven** (puntos 5 y 6). Medido por el encargo [[m-0007-la-lluvia-en-las-cercanias|m-0007]] ([[lluvia-en-las-cercanias|informe]]), salvo donde se dice. Todo lo medido es lo que el observador anota "en las cercanías": de 8 a 16 km.

Los aguaceros que caen aquí (punto 5):

| Ánimo | Se ven venir | Se siguen viendo al alejarse |
|---|---|---|
| Tranquilo | 7 % | 1 de cada 7 |
| Cargado | 45 a 49 % | 1 de cada 3 |
| De temporal | 27 a 32 % | 3 de cada 10 |

- **Según la hora:** de tarde se ve venir el 56 %; de noche, el 10 %. El resto nace encima.
- **Desde cuánto antes:** una hora, la mitad de las veces; 4 de cada 10, dos horas o más.
- **Al alejarse:** se ven una hora la mitad de las veces; tres horas, 1 de cada 10.

Los que caen cerca y no llegan (punto 6), dentro de 16 km:

| Ánimo | Cuántos por día, seca / lluvias | A qué horas |
|---|---|---|
| Tranquilo | 0.05 / 0.04 | 6 de cada 10, de madrugada y temprano; nunca de 12:00 a 19:00 |
| Cargado | 0.53 / 0.43 | La mitad de 14:00 a 17:00; 1 de cada 4 antes y 1 de cada 4 después |
| De temporal | 0.25 / 0.19 | Repartido |

- **Duran** una hora la mitad de las veces; 1 de cada 5, tres horas o más.
- La cuenta del cargado sale inflada y la del tranquilo baja, porque el ánimo se define en parte por tener lluvia cerca de tarde.

Para los dos:

- **Hacia dónde están:** de tarde y al anochecer, 6 de cada 10 entre el noroeste y el noreste, tierra adentro; de noche y de madrugada, sobre el mar, al sur. Casi nunca al oeste. Kendry, desde su terraza: "Es tierra adentro casi siempre, y pasa mucho de largo, pero es más porque la visión desde la terraza es bien amplia."
- **Cómo se mueven:** ningún parte lo dice. Provisional, de Claude: los que llegan vienen derecho hacia el lugar y siguen de largo; los que no llegan se corren hacia el oeste a unos 10 km/h (pista de la investigación para Puerto Rico, sin verificar aquí).
- **Hasta dónde se ven: 30 km.** Provisional, de Claude, sin verificar.
- **Cuántos hay hasta ahí: el conteo medido por 3.5**, que es cuánto más terreno hay dentro de 30 km que dentro de 16. Vale para los que no llegan: uno o dos por día cargado (1.9 en la seca, 1.5 en lluvias), casi uno por día de temporal (0.9 / 0.7), y uno cada cinco o seis días tranquilos (0.18 / 0.14). Provisional: escalar por el terreno es razonamiento de Claude, no medida. Kendry, el 2026-12-08: "Sí, me cuadra, déjalo así provisional." Se afina al verlo correr.

## Para la regla 3

Medido por el encargo [[m-0004-las-nubes-por-animo-y-hora|m-0004]] en los mismos 21 años de partes ([[nubes-por-animo-y-hora|informe]]). Reemplaza los números que Claude había armado.

**Qué nube se cuenta.** La baja y media, bajo unos 3 000 m: la que se ve como nube. Los cirros altos quedan fuera por ahora y esperan con el encargo [[v-0002-que-clase-de-nube-hay|v-0002]]. Lo recomendaron `chief-of-staff` y Claude; Kendry lo aprobó el 2026-12-08.

**La curva de cada ánimo.** Parte del cielo cubierta, de 0 a 1, lejos de la lluvia. La curva completa, hora por hora, es `p1_curva_por_animo_y_hora.csv` en `vault/recursos/clima-santo-domingo/nubes/`. En corto (seca / lluvias):

| Ánimo | Madrugada (3:00) | 9:00 | 12:00 | 16:00 | 19:00 | 22:00 |
|---|---|---|---|---|---|---|
| Tranquilo | 0.32 / 0.30 | 0.30 / 0.31 | 0.44 / 0.43 | 0.37 / 0.34 | 0.34 / 0.33 | 0.30 / 0.30 |
| Cargado | 0.32 / 0.29 | 0.31 / 0.28 | 0.52 / 0.47 | 0.49 / 0.43 | 0.50 / 0.45 | 0.38 / 0.35 |
| De temporal | 0.46 / 0.43 | 0.70 / 0.60 | 0.70 / 0.65 | 0.57 / 0.53 | 0.55 / 0.55 | 0.46 / 0.45 |

- En los tres ánimos la nube sube de golpe entre las 10:00 y las 11:00.
- **Un día cargado amanece como uno tranquilo:** hasta las 9:00 la diferencia es de 0.01 o menos. Se separan desde las 11:00, porque el tranquilo se deshace por la tarde y el cargado no. Kendry lo había dicho antes del conteo: "sí, así lo vivo".
- La curva de temporal sale algo inflada, porque el ánimo se define en parte por su cielo gris.

**Lo que se corre cada día.** La mitad de los días cae entre 0.06 por debajo y 0.05 por encima de su curva; nueve de cada diez, entre −0.12 y +0.16.

**El aguacero.** Sobre la curva de su hora:

| | 2 h antes | 1 h antes | Empieza | Mientras llueve | 1 h después | 2 h | 4 h |
|---|---|---|---|---|---|---|---|
| Cuánto sube | +0.05 | +0.10 | +0.20 | hasta 0.75 (0.82 si llega a fuerte) | +0.20 | +0.15 | +0.08 |

Se va al doble de lento de lo que llega. La fuerza casi no cambia la forma.

**Piso y techo.** Nunca baja de 0.1: el cielo despejado del todo es 1 hora de cada 700. Cubierto del todo, 1 de cada 4 horas de lluvia y casi nunca sin ella.

**Lo que se mueve dentro del día.** Una hora sola se aparta de su curva el doble que un día entero: cerca de 0.17 para arriba o para abajo, lo normal (0.21 en temporal). El cielo real pasa de pocas nubes a dispersas y a nublado de una hora a otra.

## Para la regla 4

De [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]] (pregunta 6 y regla candidata R7) y, para el ánimo, del conteo de m-0003.

- **Mínima y máxima de cada mes:** las normales 1991–2020 de la estación de la ciudad, en [[clima-de-santo-domingo|El clima de Santo Domingo]]. Agosto, por ejemplo, va de 24.3 a 32.3 °C.
- **La curva:** lo más fresco cae cerca de las 6:00. De 7:00 a 11:00 sube entre 1.5 y 2.5 °C por hora. Lo más caliente cae entre las 12:00 y las 14:00. En la época de lluvias la noche casi no enfría: baja cerca de 1 °C de medianoche al amanecer.
- **El ánimo:** tranquilo y cargado quedan igual (la diferencia medida es de 0.2 a 0.4 °C). De temporal baja la máxima 1.2 °C en las dos épocas. Lo medido es 1.6 en la seca y 2.3 en lluvias, pero eso ya incluye el efecto de su propia lluvia, y aquí el aguacero la corta aparte; con 1.2, la máxima del temporal sale como la medida (m-0009).
- **Lo que se corre cada día:** hasta 1 °C para arriba o para abajo. El número es de Claude, sin verificar. **Lo que arrastra de ayer:** cero.
- **Desde el 2026-12-09** ([[m-0016-tres-cambios-al-clima|m-0016]]) la mínima y la máxima que lee la simulación son las de un día seco, sacadas de nuevo por `chief-of-staff`; los números están en [[tres-cambios|Tres cambios al clima]]. Con eso, lo que baja la máxima un día de temporal pasó de 1.2 a 1.4 °C en la seca y 1.8 en lluvias.
- **El corte por hora:** medido en [[enfriamiento-por-hora|Cuánto enfría un aguacero según la hora]] (m-0018): de tarde, 2.9 a 3.7 °C; al atardecer, la mitad; de noche y de madrugada, nada. Construido el 2026-12-09 ([[m-0019-el-corte-del-aguacero-por-hora|m-0019]]): 24 números por época; las mínimas quedan a 0.5 °C o menos de la normal. Con eso, lo que baja la máxima un día de temporal en lluvias pasó a 1.9 °C.
- **El aguacero:** en las tres horas previas refresca entre 0.5 y 1.2 °C. En la primera hora de lluvia cae unos 3 °C (2.9 en la seca, 3.6 en lluvias). Seis horas después sigue entre 1.2 y 1.8 °C por debajo: después de un aguacero de tarde, el día ya no vuelve a calentar.

## Para la regla 5

De [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]] (regla candidata R8). Son los números del aeropuerto por 0.8, que es la corrección para la ciudad.

| Hora | De dónde viene | Fuerza |
|---|---|---|
| Noche y madrugada | Norte-noreste (el terral) | Unos 6.5 km/h; calma en 1 de cada 10 horas |
| 9:00 a 12:00 | Gira por el este | Sube |
| Tarde | Sureste a sur-sureste (la brisa del mar) | Unos 12 km/h, algo más en la seca |
| 18:00 a 23:00 | Vuelve por el este al noreste | Baja |

- **El giro pasa siempre por el este.** Del oeste no sopla casi nunca.
- **Lo que se mueve:** en 1 de cada 10 horas de la tarde pasa de 17 km/h.
- **La brisa del aguacero.** No está medida. Kendry: "con las primeras gotas se empieza a sentir un poco mala brisa. Y de hecho, creo que normalmente empieza un poco de brisa y luego termina lloviendo." Con eso, provisional y con números de Claude: la brisa se levanta unos 15 minutos antes de las primeras gotas, llega a cerca del doble de la fuerza de su hora (unos 20 a 25 km/h de tarde) y afloja en los primeros minutos de lluvia. En un aguacero que llega a fuerte, el viento sigue alto mientras dura lo fuerte; esto último es lectura de Claude de una frase de Kendry que no quedó clara.

## Lo que está flojo en los números

- **Julio, agosto y septiembre quedan en el 87.5 % de su lluvia normal** (142, 168 y 166 mm), con el 1.2; el año, en 1 423 mm, el 96 %. Lo que falta son las tormentas tropicales, que el demo no tiene. Si un día entran como algo propio, el total cierra.
- **El 1.2 vale para los tres ánimos**, aunque lo medido está casi todo en los días de temporal; los cargados no cambian. Se dejó parejo por sencillez.
- **La simulación da más aguaceros sobre 10 mm/h que lluvia fuerte anotada en la estación**, en todos los meses. Es consecuencia de los picos subidos para que el año cuadre.
- **El tiempo que pasa lloviendo** sale menor que en la estación (de tarde en lluvias, 7.8 % contra 10.2 %), porque la estación cuenta como una hora entera todo aguacero que cabe en un parte. La forma de la curva por hora es la medida; su altura, no.
- **Junio sale algo más tranquilo y diciembre algo más cargado** que su reparto, hasta 5 puntos, porque el pegado es de la época entera. Se deja así hasta ver si se nota.

- **La brisa del aguacero** sale del testimonio de Kendry; los minutos y los km/h son de Claude, sin verificar.
- **Si el viento cambia con el ánimo** no lo ha contado nadie. Se dejó igual para los tres.

- **Cuánto varía la temperatura de un día a otro** no lo ha contado nadie; el ±1 °C es de Claude.

- **Las nubes son las que anota un observador**, que de noche ve menos: la noche puede salir más limpia de lo que está, y parte del salto de las 10:00 puede ser que con luz se ve mejor. Sin verificar.

- **Todo es del aeropuerto**, junto al mar y 22 km al este de la ciudad. En la ciudad los días cargados podrían llover algo más; no hay datos por hora de la ciudad para corregirlo.
- **Tranquilo y cargado son los dos lados de una pendiente**, no dos cajas; uno de cada cuatro días medidos queda dudoso ([[d-0021-tres-animos-sin-intensidad|D-0021]]).
- **El pico de un aguacero en un punto no lo mide ninguna fuente.** Los de hoy están puestos para que el total del año cuadre. Está en [[por-investigar|Por investigar]].
- "Ligera, moderada y fuerte" en los partes es el juicio del observador, que puede usar la frontera de Estados Unidos (7.6 mm/h) y no la de la OMM (10).

## Lo que se dejó fuera de esta configuración

- **Las torres lejanas en días tranquilos.** Uno de cada diez días de lluvias tiene nubes de tormenta anotadas tierra adentro y nada más. Es asunto de `visual` y va con el encargo [[v-0002-que-clase-de-nube-hay|v-0002]], en espera.
- **El viento algo más fuerte de julio** (el chorro del Caribe): cambia pocos km/h.
- **Los frentes fríos** (regla candidata R9): noches 1 o 2 °C más frescas en la seca. Su efecto en la ciudad está sin verificar; entran solo si enero se ve poco creíble.
- **Que un mes venga seco o lluvioso según el año** (la regla candidata R2 de la investigación). La forma tampoco lo cubre.

---

# Cómo se comprueba

Se comprueba la forma con la configuración de Santo Domingo. Sorteando muchos años (cien o más), tiene que salir:

- el reparto de cada mes, a menos de 4 puntos de su tabla, y junio y diciembre a menos de 6. Eran 3 puntos; se aflojó porque un mes que no se parece a su época queda arrastrado por el pegado, y según qué tramo de años se sortee, mayo y octubre pasaban de 3 por décimas;
- que un día cargado siga a otro cerca del 40 % en la seca y del 54 % en lluvias, y un día tranquilo a otro cerca del 72 % y del 61 %;
- que el temporal casi siempre dure un día: racha media de 1.3 días en la seca y 1.5 en lluvias;
- los días con lluvia de cada ánimo, los aguaceros por día y el reparto de ligera, moderada y fuerte, cerca de sus tablas;
- la máxima de los días de temporal a 0.3 °C de lo medido: 28.6 °C en la seca y 29.5 °C en lluvias;
- cuánto duran los aguaceros (hasta 1 hora y más de 3 horas) a 3 puntos de la estación, y cuántos hay al año a 5 %;
- la lluvia por grupos de meses a 10 % de su normal, salvo julio a septiembre, que tienen que dar entre 80 y 95 %: quedan por debajo porque faltan las tormentas tropicales;
- que agregar los aguaceros de cerca no cambie nada de lo que cae aquí: con y sin ellos, la misma `lluvia` en cada momento;
- sumando los tres ánimos, la hora en que llueve da la curva de la estación: la hora más lluviosa es de la tarde, de 14:00 a 17:00 llueve al menos el 90 % de lo que en esa hora, y la media mañana es más seca que el día. La versión de antes pedía "lo más lluvioso de 14:00 a 17:00", y la propia estación no la cumple en lluvias: su hora más lluviosa es la de las 17:00, por décimas.

Si juntar las tablas de la regla 1 como dice su punto 3 no da eso, se le avisa a `master`.

Y una prueba de que la forma está separada de los números: cambiar la configuración por otra inventada (dos ánimos, otras tablas) no debería pedir tocar el código.

# Lo que falta

Nada del clima: las cinco reglas están aprobadas. La regla de mojarse es de otro sistema y está en [[demo-01-reglas-de-mojarse|Las reglas de mojarse]].
