---
tipo: investigacion
encargo: m-0014
fecha: 2026-12-08
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0014 — El clima de Tucson, contado con la forma de las reglas

Responde el [[m-0014-el-clima-de-tucson-contado|encargo m-0014]]: los números del clima de Tucson (aeropuerto KTUS) de abril a septiembre, con la misma forma de [[demo-01-reglas-del-clima|Las reglas del clima]], y la simulación del Demo 1 corriendo con ellos sin tocar el código. Primero el relato, con las seis respuestas; después las tablas, los archivos, las fuentes y lo que queda sin verificar.

Todo es hora de Arizona (UTC−7 todo el año; sin verificar, ver al final). "La estación" es el aeropuerto de Tucson. "La simulación" es `demos/demo-01/sim` con `config/tucson.json`, sin cambios de código.

## En corto

1. **La serie:** 21 años de partes del aeropuerto (2005–2025, 194 317 partes), con el mismo método de Santo Domingo, más la lluvia diaria oficial del mismo aeropuerto. Lo que depende de los rayos (los ánimos, lo de cerca y los rayos mismos) se cuenta de 2007 a 2025, 19 años, porque en 2005 y 2006 el sensor de rayos casi no reporta.
2. **Los ánimos sirven los tres, con la ventana de la tarde corrida a las 13:00–22:00.** Abril y mayo son casi todos tranquilos (97 %); junio empieza a cargarse (9 %); julio y agosto son 4 de cada 10 cargados; septiembre, 15 %. El de temporal casi no existe de abril a septiembre (de 0.5 a 3 % de los días, unos 4 días al año): sobra casi, pero cuesta nada dejarlo y recoge los días de lluvia larga.
3. **Los números de las cinco reglas** están abajo, con el formato de la segunda parte de la nota de reglas, y en `demos/demo-01/sim/config/armar_tucson.py`, que escribe `tucson.json`.
4. **Lo que no cupo**, medido: los años distintos (el monzón varía de un año a otro 1.5 veces más que en la simulación), los días sin memoria en la temperatura (en Tucson un día se parece al de ayer; en la forma, no), las ráfagas de tormenta (unos 14 días al año pasan de 65 km/h; la simulación no pasa de unos 40), las tormentas secas encima (unas 5 tardes al año) y la nube que no ve el ceilómetro. La lluvia de madrugada **sí cabe**. La virga y el polvo no se pueden contar con esta estación.
5. **La simulación cuadra con la estación** en cinco tramos de 150 años: la lluvia de cada mes de abril a septiembre a menos de 10 % en promedio (julio de 69 a 79 mm contra 74), la duración de los aguaceros a 2 puntos, y las máximas y mínimas a 0.3 °C. Para eso hubo que ajustar tres cosas que no salen de un conteo directo (los picos, el agua por mes y las temperaturas de entrada): se dice cuáles y por qué.
6. **Los rayos:** de abril a septiembre hay unas **59 tardes al año con rayos a la vista** (21 en julio, 20 en agosto). En 24 de ellas llueve aquí esa tarde; en 30, no cae nada aquí en todo el día. Además, unas 30 noches con rayos.

---

## 1. La serie

Se bajaron, con el método de Santo Domingo ([[estaciones|m-0002]]), los partes del aeropuerto de Tucson de 2005 a 2025 del archivo de NOAA (ISD) y del de la Universidad de Iowa (IEM), y se juntaron: 190 749 partes del primero y 3 568 que solo tenía el segundo. Hay de 9 000 a 9 500 partes por año, sin huecos.

Los partes de Estados Unidos traen tres cosas que los de Santo Domingo no tenían, y se aprovecharon:

- **La lluvia de cada hora**, en centésimas de pulgada. Con ella se mide cuánta agua deja cada aguacero, en vez de ajustarla. Se comprobó contra la lluvia diaria oficial del mismo aeropuerto (GHCN): la correlación día a día es 0.97, y los promedios por mes se parecen: de abril a septiembre, a 10 % o menos (julio 74.5 mm contra 74.4, agosto 43.8 contra 45.8, junio 7.9 contra 7.3); en invierno hay un mes que se va (febrero, 21.1 contra 16.8). Esa lluvia diaria también se bajó y se guardó.
- **Los rayos**: "rayos a lo lejos" (`LTG DSNT`, con su rumbo), "tormenta en las cercanías" (`VCTS`) y "tormenta aquí" (`TS`). Los pone un sensor automático. **En 2005 y 2006 casi no reporta** (70 y 81 partes con rayos al año, contra 400 a 800 desde 2007; de noche dice `TSNO`, "sensor de tormentas apagado"). Con esos dos años, julio salía la mitad de cargado. Por eso los ánimos y todo lo que depende de ellos se cuentan de 2007 a 2025.
- **La temperatura en décimas**, que da curvas más finas.

Una diferencia que importa: **la nube es la de un aparato, no la de un observador.** Santo Domingo tiene observador, que mira todo el cielo. Tucson tiene un ceilómetro, que mira solo hacia arriba y no ve más allá de 3 700 m (12 000 pies). No ve las torres de tormenta de lado ni las nubes altas. La nube de Tucson sale, entonces, menos de la que ve una persona (ver "Lo que no cupo").

**Dos periodos.** La lluvia de julio de 2005–2025 (74 mm en promedio) es un tercio más que la normal 1991–2020 (56 mm), por unos pocos julios enormes (2021 y 2006). Como todo lo demás sale de 2005–2025, la lluvia de la simulación se compara con ese periodo. La temperatura, con las normales, como manda la regla 4.

## 2. Los ánimos

**Sirven los tres**, con el mismo criterio de Santo Domingo ([[animos-del-dia|m-0003]]) y un solo cambio: la ventana de la tarde va corrida al horario de Tucson. Las tormentas de aquí empiezan de 13:00 a 22:00, con lo más fuerte de 15:00 a 20:00 (en Santo Domingo, de 11:00 a 19:00). El criterio queda así:

- **De temporal:** gris desde temprano (nube media o baja cubriendo más de la mitad del cielo 4 de cada 6 horas de la mañana y la mitad de las horas de luz) o una lluvia de 6 horas o más.
- **Cargado:** tormenta aquí o en las cercanías (`VC`, de 8 a 16 km) de 12:00 a 22:00, o un aguacero que empieza de 13:00 a 21:00 y dura 2 horas o llega a moderado.
- **Tranquilo:** lo demás.

Cuántos días de cada uno, de abril a septiembre (2007–2025):

| Mes | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| abr | 97 % | 1 % | 2 % |
| may | 97 % | 3 % | 0.5 % |
| jun | 90 % | 9 % | 0.7 % |
| jul | 55 % | 42 % | 3 % |
| ago | 57 % | 41 % | 2 % |
| sep | 82 % | 15 % | 3 % |

Lo que eso dice:

- **El tranquilo de Tucson es otra cosa que el de Santo Domingo.** Aquí casi nunca llueve (2 % de los días en primavera, 10 % en el monzón) y el cielo está despejado: el ceilómetro no ve nada 9 de cada 10 horas. El nombre sirve; el día es distinto.
- **El cargado es el día de monzón.** 95 de cada 100 días cargados tienen rayos a la vista de tarde. Llueve aquí 2 de cada 3 (67 %); el otro tercio amenaza y no cumple, como en Santo Domingo.
- **El de temporal casi sobra.** De abril a septiembre son unos 4 días al año. En el monzón, 8 de cada 10 entran por una lluvia larga, no por gris (restos de tormentas grandes de la noche, o de huracanes del Pacífico; sin verificar cuáles). En primavera son días grises y frescos de algún frente tardío (16 días en 19 años). No hace falta un ánimo nuevo: el polvo y los rayos no son de un día entero, y lo demás cabe.

**Qué tan firme es la frontera tranquilo–cargado.** Con la ventana de Santo Domingo (12:00–19:00), julio sale 40 % cargado en vez de 42 %: casi igual. Pero **si se cuentan los rayos lejanos** (`LTG DSNT`, más de 16 km) como señal, julio y agosto pasan a 65 % cargados: 4 de cada 10 días tranquilos de julio tienen rayos a lo lejos de tarde. Se dejó el criterio de Santo Domingo (tormenta a menos de 16 km), que es el que tiene el mismo alcance que la lluvia de cerca. Es una decisión de `master`; ver "Lo que hay que decidir".

**El pegado** se saca igual que en Santo Domingo, con medio caso de más en cada casilla para que un paso que no se vio nunca (en primavera, de temporal a cargado) no quede imposible. En el monzón, un cargado sigue a otro el 51 % de las veces y un tranquilo a otro el 74 %; en primavera, el tranquilo se repite el 96 %.

**Tres épocas.** Primavera (abril a junio) y monzón (julio a septiembre) son las del demo. El invierno (octubre a marzo) se contó con el mismo método para que la simulación corra el año entero, pero **está fuera del demo y nadie lo comparó con nada**: la lluvia de invierno (lloviznas de días) no cabe en la forma ([[lugar-y-clima|m-0012]], punto 3). Si un día alguien abre la simulación en enero, verá algo con números de enero y forma de verano.

## 3. Los números de las cinco reglas

En el formato de la segunda parte de [[demo-01-reglas-del-clima|Las reglas del clima]]. Lo que lee la simulación es `config/tucson.json`, que escribe `armar_tucson.py` desde las tablas de la estación; cada número tiene ahí su comentario.

### Regla 1

El reparto por mes está arriba (y el de los 12 meses, en `a_reparto_por_mes.csv`). El pegado, tal como lo lee la simulación:

| Ayer \ Hoy | Primavera: tranquilo / cargado / temporal | Monzón: tranquilo / cargado / temporal |
|---|---|---|
| Tranquilo | ×1.02 / ×0.67 / ×0.75 | ×1.14 / ×0.73 / ×0.87 |
| Cargado | ×0.59 / ×9.11 / ×5.34 | ×0.72 / ×1.54 / ×1.06 |
| De temporal | ×0.88 / ×0.63 / ×14.5 | ×0.94 / ×0.83 / ×4.76 |

Los números grandes de primavera son porque el cargado y el temporal son muy raros ahí (4 % y 1 % de la época): un día cargado de primavera es casi siempre de junio y viene en racha.

### Regla 2

**Si llueve, y cuántas veces:**

| Ánimo | Llueve, primavera / monzón | Segundo aguacero, si llueve |
|---|---|---|
| Tranquilo | 2 % / 10 % | 1 de cada 4 / 1 de cada 6 |
| Cargado | 66 % / 67 % | 1 de cada 3 |
| De temporal | 94 % / 98 % | Siempre / 4 de cada 5 |

**A qué hora.** La ventana de la tarde va de 13:00 a 22:00. Empiezan dentro: tranquilo 28 % / 18 %, cargado 82 % / 78 %, temporal 40 % / 49 % (primavera / monzón). La curva por hora es la de la estación: en el monzón sube de golpe a las 13:00, tiene su meseta de 14:00 a 20:00 y baja despacio hasta medianoche; de 0:00 a 6:00 empiezan 15 de cada 100.

**Hasta dónde llega** (ligera / moderada / fuerte, por lo que dice el parte):

| Ánimo | Primavera | Monzón |
|---|---|---|
| Tranquilo | 93 / 7 / 0 % | 81 / 7 / 12 % |
| Cargado | 73 / 16 / 11 % | 55 / 14 / 31 % |
| De temporal | 48 / 24 / 28 % | 36 / 17 / 48 % |

**Cuánto dura.** Como en Santo Domingo desde m-0009: de los episodios de la estación (un hueco seco de menos de 60 minutos no corta), por ánimo y época. En el monzón, 54 % dura una hora o menos y 11 % pasa de tres horas; en primavera, 62 % y 8 %. **Lo fuerte de Tucson dura menos**: 28 % de los aguaceros que llegan a fuerte duran una hora o menos, y la mitad menos de dos. La regla de Santo Domingo ("los que llegan a fuerte duran 2 horas o más") aquí es 1 hora.

**La forma y el agua.** Aquí está lo único que no se pudo contar directo, igual que en Santo Domingo: el pico de un aguacero en un punto. Los partes dicen cuánta agua dejó cada hora: un aguacero fuerte de Tucson deja 12 mm en promedio, uno moderado 3, uno ligero 0.3 (casi nada: la mitad no alcanza a medirse). La hora más lluviosa de uno fuerte deja 5 mm la mitad de las veces, 15 mm 1 de cada 10, y lo más que dejó una hora en 21 años fueron 36 mm. Con eso como guía, los picos quedan:

- ligera de 0.3 a 1.2 mm/h; moderada de 2.5 a 5; fuerte de 25 a 60;
- en un fuerte, lo fuerte de verdad dura de 8 a 18 minutos, dentro de 15 a 40 minutos de lluvia recia a 4.5 mm/h;
- la entrada, a 0.3 mm/h (en Santo Domingo, 0.8);
- la cola: ninguna en primavera, 15 % de la duración en el monzón. **Sin medir**: es de Claude.

**El agua por mes** (punto 7), puesta para que cada mes dé su lluvia de 2005–2025: abril 0.6, mayo 1.4, junio 0.65, julio 1.22, agosto 0.7, septiembre 0.85. No son una medida, son el ajuste fino; lo que sí está medido es que julio deja más agua por aguacero (4.2 mm) que agosto (3.1) y septiembre (3.3).

**Dónde están y cómo se mueven** (puntos 5 y 6), con el método de [[lluvia-en-las-cercanias|m-0007]]:

| Ánimo | Se ven venir, de tarde / fuera de la tarde | Se siguen viendo al irse | Caen cerca y no llegan, por día (hasta 30 km) |
|---|---|---|---|
| Tranquilo | 0 / 9 % (primavera); 0 / 30 % (monzón) | 0 % / 5 % | 0.01 / 0.11 |
| Cargado | 59 / 41 %; 69 / 41 % | 34 % / 21 % | 1.6 / 1.5 |
| De temporal | 37 / 18 %; 42 / 23 % | 9 % / 16 % | 0 / 0.24 |

- "Se ve venir" es que hubo tormenta en las cercanías, sin lluvia aquí, en las 3 horas antes. Desde cuánto antes: una hora la mitad de las veces, dos horas 1 de cada 4. Al irse se ven una hora la mitad de las veces.
- **Con los rayos lejanos como vara, se ve venir mucho más**: 95 % de los aguaceros de tarde de un día cargado del monzón tuvo rayos a la vista en las 3 horas antes. Se dejó la vara de Santo Domingo; es la misma decisión de arriba.
- Los que no llegan: casi todos de 13:00 a 20:00 en días cargados, una hora la mitad de las veces, tres horas 1 de cada 10.
- **Hacia dónde**: los rumbos de los rayos lejanos están repartidos casi parejo, con algo más al sureste y al sur de tarde (16 % y 15 %, contra 9 % al norte y al noroeste). Van en la configuración como ocho abanicos con esos pesos. Son rumbos vistos desde el aeropuerto, no desde los Tucson Mountains, que quedan unos 20 km al oeste-noroeste.
- **Cómo se mueven**: los partes que lo dicen (216 en 21 años) apuntan a cualquier lado; la media, débil, hacia el norte. La velocidad (10 km/h) y el alcance (30 km) son los de Santo Domingo, sin verificar aquí.

### Regla 3

Se usa **toda la nube que ve el ceilómetro** (hasta 3 700 m), no solo la de bajo 3 000 m como en Santo Domingo: aquí las bases están más altas. Parte del cielo cubierta, lejos de la lluvia:

| Ánimo | Época | 3:00 | 9:00 | 12:00 | 16:00 | 19:00 | 22:00 |
|---|---|---|---|---|---|---|---|
| Tranquilo | primavera | 0.02 | 0.01 | 0.02 | 0.03 | 0.02 | 0.02 |
| Tranquilo | monzón | 0.05 | 0.04 | 0.04 | 0.07 | 0.06 | 0.05 |
| Cargado | primavera | 0.02 | 0.07 | 0.07 | 0.18 | 0.11 | 0.10 |
| Cargado | monzón | 0.07 | 0.05 | 0.04 | 0.14 | 0.15 | 0.12 |
| De temporal | primavera | 0.19 | 0.51 | 0.43 | 0.66 | 0.39 | 0.20 |
| De temporal | monzón | 0.25 | 0.22 | 0.16 | 0.25 | 0.24 | 0.14 |

- **No hay piso**: despejado del todo 81 % de las horas en el monzón y 94 % en primavera. Cubierto del todo sin lluvia, 1 hora de cada 50 o menos.
- Cargado y tranquilo amanecen iguales y se separan desde las 14:00, como en Santo Domingo.
- Las de temporal salen de pocos días y se suavizaron con las horas de al lado.
- **El aguacero**, sobre la curva y descontando lo que ya había 6 horas antes: +0.07 tres horas antes, +0.11 dos, +0.17 una, +0.31 al empezar; mientras llueve, 0.78 (0.86 si llega a fuerte); +0.41 la hora después, +0.20 a las dos, +0.11 a las tres, +0.05 a las cuatro.

### Regla 4

- **Mínima y máxima de cada mes:** las normales 1991–2020 del aeropuerto, corridas para que lo que sale de la simulación las dé (ver el punto 5). Agosto, por ejemplo, va de 24.0 a 37.0 °C en la normal; la simulación lee 26.1 y 37.7.
- **La curva:** lo más fresco a las 6:00. Sube rápido de 7:00 a 11:00 (2 a 3 °C por hora). Lo más caliente a las 15:00 o 16:00, más tarde que en Santo Domingo. Baja despacio toda la noche. En primavera hay 15 °C entre las 6:00 y las 16:00; en el monzón, 11.
- **El ánimo:** cargado y tranquilo igual (en días sin lluvia, la diferencia es de 0.4 °C o menos). De temporal baja la máxima 8.2 °C en primavera y 4.1 en el monzón, puesto para que la máxima de esos días dé la medida (22.2 y 31.6 °C), con el corte del aguacero aparte.
- **Lo que se corre cada día: hasta 4 °C** para arriba o para abajo (en Santo Domingo, 1, sin medir). Medido: la máxima de un día tranquilo sin lluvia se aparta de su quincena 2.2 °C en el monzón y 3.1 en primavera, lo normal.
- **El aguacero: el corte es mucho más grande que en Santo Domingo.** En las tres horas antes refresca de 1.8 a 2.7 °C en el monzón (de 2.5 a 3.9 en primavera). En la primera hora de lluvia cae a 7.7 °C por debajo de un día seco a esa hora (7.9 en primavera; en Santo Domingo, 3). Tarda en volver: 4 °C abajo a las 6 horas, 1.5 a las 12. Después de una tormenta de tarde, la noche ya no se recupera.

### Regla 5

| Hora | De dónde viene | Fuerza |
|---|---|---|
| Noche y madrugada | Sureste (145–160°) | De 9 a 11 km/h; calma 1 de cada 10 horas |
| 9:00 a 12:00 | Gira por el sur y el suroeste | Baja: es la hora más floja, con calma 1 de cada 4 |
| Tarde | Oeste a oeste-noroeste (255–290°) | 17 a 19 km/h en primavera, 13 a 15 en el monzón |
| 20:00 a 23:00 | Vuelve por el suroeste y el sur | Baja |

- **El giro pasa siempre por el sur-suroeste** (210°), a la ida y a la vuelta.
- **Lo que se mueve**: en una hora de tarde, 1 de cada 10 pasa de 1.7 veces la media (en Santo Domingo, 1.4); el rumbo baila más. Se puso 0.55 para la fuerza y 30° para el rumbo (Santo Domingo: 0.3 y 15°).
- **La brisa del aguacero está medida**: en la hora antes de un aguacero de tarde, el viento llega a 2 veces el de costumbre en el monzón (1.7 en primavera), con ráfagas de unos 50 km/h. Es el mismo número que Santo Domingo tenía de testimonio. Los minutos (15 antes, 10 para aflojar) siguen sin medir.
- Sin corrección para el sitio: Santo Domingo llevaba 0.8 por la ciudad; para los Tucson Mountains no hay nada medido.

## 4. Lo que no cupo

Medido en la serie, de abril a septiembre (2007–2025), de lo que más pesa a lo que menos.

**Los años distintos. Pesa mucho.** De julio a septiembre caen 149 mm en promedio, pero de un año a otro varía de 41 a 321 mm (desviación de 64 mm). En la simulación el promedio sale igual (150 mm) y la variación es de 41 mm (de 53 a 272 en 150 años): **la estación varía 1.5 veces más**. Los días cargados por año, igual: 7.2 de desviación en la estación, 5.7 en la regla 1. Es lo que la nota de reglas ya decía ("no hay años secos ni lluviosos"). Para el demo pesa poco si se mira un año; pesa si se quiere que dos veranos se sientan distintos. Pediría un piso encima del año (un "ánimo del verano").

**La temperatura sin memoria. Pesa para el Demo 2.** En Tucson, la máxima de un día se parece a la de ayer (correlación 0.6 a 0.7): hay rachas de días más calientes o más frescos. La forma sortea cada día sin mirar el anterior. Con 4 °C, el nivel de un día sale bien, pero el salto de un día al siguiente sale más grande que el real (3.3 °C contra 2 a 2.5). Para un lagarto que vive de lo caliente que esté la piedra, una ola de calor de varios días es algo que se nota. Pediría que el corrimiento de un día mire el de ayer.

**El monzón por semanas. Pesa poco.** Se temía que el monzón, que llega en rachas y pausas de semanas, no cupiera en una cadena de un día. Medido: si hace k días fue cargado, la probabilidad de cargado hoy baja con k casi igual en la estación y en la regla 1 (de 2 a 7 días, a 2 o 3 puntos). Lo que hace el reparto por mes ya lo cubre. Queda un resto de 2 a 4 puntos más de pegado a 8–14 días en la estación.

**Las ráfagas de tormenta. Pesa medio.** Unos 14 días al año de abril a septiembre (5 en julio) alguna ráfaga pasa de 65 km/h, y unos 4 pasan de 80. En 6 de cada 10 de esos días llovió en el aeropuerto (165 de 270); los otros, sobre todo en abril y mayo, son días de viento sin lluvia aquí. La simulación no da nada así: su viento de tarde más fuerte, con la brisa del aguacero, anda por 35 a 40 km/h. Pediría una ráfaga corta con la tormenta, o con la que pasa cerca.

**Las tormentas secas encima. Pesa poco.** Unas 5 tardes al año hay tormenta a menos de 8 km (`TS`) sin una gota en el aeropuerto en todo el día (2.7 en agosto). La forma ya tiene "amenaza y no cumple" y la lluvia de cerca; lo que no tiene es el trueno.

**La nube que no ve el ceilómetro. Pesa para cómo se ve.** Las curvas de nube de Tucson salen muy bajas (un día cargado de monzón, 0.15 de cielo cubierto a las 19:00) porque el aparato solo mira hacia arriba: una torre de tormenta a 20 km, que es lo que se ve de tarde en el monzón, no la cuenta. No es un problema de la forma sino de la medida. Si `visual` necesita más nube, habría que medirla con satélite o fotos; sin verificar.

**Lo que no se puede contar con esta estación.** La virga: 4 días en 19 años, porque el aparato no la reporta. El polvo: 11 días en 19 años, por la misma razón (la fuente de m-0012 cuenta 2 a 3 muros de polvo al año en Phoenix). El granizo: 1 día. Estos tres siguen "sin verificar" en Tucson.

**Lo que sí cabe, para que no se pierda.** La lluvia de madrugada: unos 7 días al año de abril a septiembre empieza a llover de 0:00 a 7:00, con 10 a 20 % del agua de julio a septiembre. La forma la da: la curva de horas es la medida, y la simulación tiene lloviendo 2.1 % de las horas de la madrugada en el monzón contra 2.3 % en la estación. Las tormentas de noche, igual. El agua que llega por el arroyo desde la sierra no se midió.

## 5. La simulación contra la estación

`config/tucson.json` corre sin cambios de código. Se sortearon cinco tramos de 150 años (1900 a 2649) con `cmd/medir`, y la lluvia de cada año de 2000 a 2149 aparte. Las pruebas de `main` (`go vet ./... && go test ./...`) pasan, con las huellas de Santo Domingo iguales.

**Lluvia por mes** (lo más bajo y lo más alto de los cinco tramos, contra 2005–2025):

| Mes | Simulación, mm | Estación, mm | Días con 1 mm o más, simulación / estación |
|---|---|---|---|
| abr | 4 a 6 | 4.3 | 0.6–0.7 / 1.0 |
| may | 3 a 5 | 4.1 | 0.4–0.6 / 0.5 |
| jun | 7 a 8 | 7.3 | 1.0–1.2 / 1.1 |
| jul | 69 a 79 | 74.4 | 7.5–8.3 / 7.2 |
| ago | 46 a 50 | 45.8 | 6.4–6.6 / 5.3 |
| sep | 26 a 28 | 28.5 | 3.2–3.4 / 3.2 |

**Horas de lluvia.** En el monzón, la estación tiene lloviendo 0.80 horas por día y la simulación 0.68; en primavera, 0.15 y 0.13. Como en Santo Domingo, la estación cuenta como hora entera todo aguacero que cabe en un parte, así que la altura de la curva le queda corta a la simulación; la forma por hora es la medida (meseta de 14:00 a 21:00, madrugada a la mitad).

**Aguaceros:**

| Época | Hasta 1 h, sim / est | Más de 3 h | Más de 6 h | Al año |
|---|---|---|---|---|
| Primavera | 64 / 62 % | 7 / 8 % | 2.7 / 3.0 % | 9 / 8 |
| Monzón | 54 / 54 % | 11 / 11 % | 2.7 / 2.5 % | 39 / 38 |

**Temperatura** (cinco tramos; la normal entre paréntesis): máximas de abril a septiembre 28.3 (28.3), 33.3 (33.2), 38.2–38.3 (38.4), 37.8–38.0 (37.9), 36.8–36.9 (37.0), 35.0–35.1 (35.1); mínimas 11.8–11.9 (11.8), 16.6–16.7 (16.6), 21.7–21.9 (21.7), 24.4–24.5 (24.6), 23.8–24.0 (24.0), 21.2–21.4 (21.3). La máxima de los días de temporal: 21.4–22.0 °C en primavera (22.2 medido) y 31.2–31.5 en el monzón (31.6).

**Ánimos:** el reparto de cada mes sale a menos de 4 puntos de su tabla en cuatro de los cinco tramos (en uno, 5.6); los que más se van son junio (3 puntos más cargado) y septiembre (3 menos), porque el pegado es de la época entera, lo mismo que pasaba en Santo Domingo con junio y diciembre. Un cargado sigue a otro 53 % en el monzón (51 % medido).

**Viento:** la fuerza por hora a menos de 1 km/h; de tarde (13:00 a 16:00) pasa de 17 km/h 47 % de las horas en primavera (40 % en la estación) y 26 % en el monzón (23 %).

**Nube:** la de un día tranquilo sale de 0.02 a 0.05 más alta que su curva, porque la curva está pegada a cero y lo que se mueve solo no puede bajar de cero. Cargado y temporal, a 0.03.

### Lo que se ajustó y no sale de un conteo directo

Tres cosas, y se dicen porque no son medidas:

1. **Los picos de cada clase y el agua por mes**, como en Santo Domingo, para que cada mes dé su lluvia. Aquí con más guía: el agua por aguacero sí está medida.
2. **Las mínimas y máximas que lee la simulación no son las normales tal cual.** Con las normales, la simulación daba las noches del monzón hasta 2.2 °C más frescas y junio 1 °C más fresco de día. Dos causas: el corte del aguacero, que en Tucson es de 7 a 8 °C y dura toda la noche, y el paso suave de un mes a otro, que le baja el pico a junio. Se corrigió el número de entrada (por ejemplo, la mínima de julio entra a 27.1 en vez de 24.6) hasta que lo que sale da la normal. Es una corrección de la configuración, no del código; pero quiere decir que "la mínima del mes" en la configuración ya no es la mínima del mes.
3. **Lo que baja la máxima un día de temporal**, como en Santo Domingo.

## 6. Los rayos

Una tarde "con rayos a la vista" es una con rayos lejanos (`LTG DSNT`, más de 16 km), tormenta en las cercanías (`VCTS`, 8 a 16 km) o tormenta aquí (`TS`, menos de 8 km) en algún parte de 12:00 a 22:00. Días por mes, en promedio de 2007 a 2025:

| Mes | Tardes con rayos | Con lluvia aquí esa tarde | Sin lluvia aquí en todo el día | Solo rayos lejanos | Noches con rayos |
|---|---|---|---|---|---|
| abr | 0.7 | 0.5 | 0.3 | 0.4 | 0.5 |
| may | 1.8 | 0.7 | 1.0 | 1.0 | 0.5 |
| jun | 5.0 | 1.8 | 2.9 | 2.3 | 1.8 |
| jul | 21.1 | 10.0 | 9.3 | 7.6 | 11.9 |
| ago | 20.3 | 7.1 | 11.3 | 7.7 | 10.8 |
| sep | 9.7 | 3.6 | 5.4 | 4.8 | 4.5 |
| **abr–sep** | **58.7** | **23.7** | **30.2** | **23.8** | **30.0** |

- **Dos de cada tres días de julio y agosto tienen rayos a la vista de tarde.** En más de la mitad de esos, no llueve en el aeropuerto.
- **Los rayos sin lluvia aquí son más que con lluvia** desde agosto: es el "se ve llover lejos" de Tucson.
- **Un tercio de las tardes con rayos solo tienen rayos lejanos**, sin tormenta a menos de 16 km. Esas son las que la vara de "lluvia de cerca" (30 km) deja fuera.
- **Por ánimo**: 95 % de los días cargados tienen rayos de tarde (casi por definición), 26 % de los de temporal y 8 % de los tranquilos.
- En una tarde con rayos, se ven 4 horas o más la mitad de las veces.

Si entran al contrato, lo que la simulación ya tiene alcanza para la mayoría: una tarde con rayos es casi siempre una tarde con algo en `lluvia_cerca` o con lluvia aquí. Lo que falta son los rayos más allá de 30 km.

---

## Lo que hay que decidir (para `master` y Kendry)

1. **La vara de "cerca".** Hoy, cargado y "se ve venir" usan tormenta a menos de 16 km, como en Santo Domingo. En el desierto se ve mucho más lejos: con los rayos a lo lejos, julio sería 65 % cargado y 95 % de los aguaceros de tarde se verían venir. Recomendación de Claude: dejar la vara de Santo Domingo para que los dos climas se comparen, y si los rayos entran al contrato, que lleven ellos lo lejano.
2. **Si los rayos entran al contrato.** Recomendación: sí, son lo que más se ve de tarde en el monzón (59 tardes al año). Cabrían como algo que acompaña a los aguaceros de `lluvia_cerca` y a los de aquí, más un alcance mayor.
3. **Si la forma gana memoria entre días** (la temperatura, y quizá un ánimo del verano). Es lo que más se nota de lo que no cupo. Recomendación: la temperatura primero, porque es lo que leen los lagartos.
4. **Si se acepta que la configuración corrija las temperaturas de entrada** (punto 5) o si se prefiere que la regla 4 diga "la máxima y la mínima de un día seco" en vez de "del mes". Recomendación: cambiar la palabra en la regla; el número ya es eso.
5. **El invierno**: queda contado pero sin validar. Si el demo nunca va a enero, nada que hacer.

---

## Tablas y archivos

Todo se vuelve a sacar con `bash vault/recursos/sonora/clima/serie/bajar_datos.sh /carpeta/de/trabajo/nueva` (Python con pandas y numpy de un venv fuera del repo; `PY=/ruta/al/venv/bin/python`), luego `python3 demos/demo-01/sim/config/armar_tucson.py`, y `bash vault/recursos/sonora/clima/simulacion/correr.sh` para la simulación. Los crudos (unos 150 MB) no van al repositorio.

| Archivo (en `vault/recursos/sonora/clima/`) | Qué es |
|---|---|
| `serie/bajar_datos.sh` | Baja ISD, IEM y GHCN y corre lo demás |
| `serie/parsear_metar.py` | Junta y descifra los partes (con lluvia por hora, rayos, virga, ráfaga) |
| `serie/metar_ktus.csv.gz` | Los 194 317 partes descifrados (hora UTC) |
| `serie/ghcn_diario_USW00023160.csv` | Lluvia y temperaturas diarias oficiales, 2005–2025 |
| `serie/analizar.py` | Todos los conteos; escribe `serie/tablas/` |
| `serie/rachas_de_la_forma.py` | La regla 1 sorteada en Python, contra las rachas de la estación |
| `serie/tablas/a_*.csv` | Ánimos: días, reparto, pegado, rachas, lluvia por ánimo, sensibilidad |
| `serie/tablas/e_*.csv` | Episodios de lluvia (con agua), hora de inicio, duración, por mes |
| `serie/tablas/l_*.csv` | Lluvia por mes y año (GHCN), por hora |
| `serie/tablas/n_*.csv`, `t_*.csv`, `v_*.csv` | Nubes, temperatura, viento |
| `serie/tablas/c_*.csv` | Lluvia de cerca: no llegan, se ven venir, rumbos, hacia dónde se mueven |
| `serie/tablas/r_*.csv` | Los rayos |
| `serie/tablas/f_*.csv` | Lo que no cupo |
| `simulacion/medir-tucson-*.md` | `cmd/medir` en cinco tramos de 150 años (la columna "medido" de esas tablas es de Santo Domingo: no leerla) |
| `simulacion/lluvia-por-anio-2000-2149.csv` | La lluvia de cada año simulado |

Y en `demos/demo-01/sim/config/`: `armar_tucson.py` y `tucson.json`.

**Normales 1991–2020 contra 2005–2025** (aeropuerto):

| Mes | Lluvia normal | Lluvia 2005–2025 | Máx. normal / 2005–2025 | Mín. normal / 2005–2025 |
|---|---|---|---|---|
| abr | 6 | 4.3 | 28.3 / 29.2 | 11.8 / 12.2 |
| may | 5 | 4.1 | 33.2 / 33.4 | 16.6 / 16.5 |
| jun | 6 | 7.3 | 38.4 / 39.1 | 21.7 / 22.4 |
| jul | 56 | 74.4 | 37.9 / 38.4 | 24.6 / 24.9 |
| ago | 50 | 45.8 | 37.0 / 37.4 | 24.0 / 24.2 |
| sep | 34 | 28.5 | 35.1 / 35.5 | 21.3 / 21.5 |

---

## Fuentes

Consultadas el 2026-12-08.

1. NOAA NCEI, Global Hourly (ISD), estación 722740-23160 (Tucson International Airport), 2005–2025. https://noaa-global-hourly-pds.s3.amazonaws.com/<año>/72274023160.csv
2. Iowa Environmental Mesonet, archivo ASOS/METAR, estación TUS. https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py
3. NOAA NCEI, GHCN diario, USW00023160, 2005–2025. https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=USW00023160
4. Normales 1991–2020 de KTUS, en [[lugar-y-clima|m-0012, El lugar y el clima]] (de NOAA NCEI).
5. El método: [[estaciones|m-0002]], [[animos-del-dia|m-0003]], [[nubes-por-animo-y-hora|m-0004]], [[lluvia-en-las-cercanias|m-0007]], [[julio-a-septiembre|m-0010]], [[agua-por-mes|m-0011]], y `armar_santo_domingo.py`.

## Sin verificar

- **Qué ve el sensor de rayos y a qué distancia.** Se leyó `TS` como "a menos de 5 millas", `VCTS` como "de 5 a 10" y `LTG DSNT` como "de 10 a 30", y se pasaron a km como millas terrestres (8, 16 y 48 km), que es lo que dice el `VC` de los METAR. Si el sensor de rayos cuenta en millas náuticas, serían 9, 18 y 55 km. Es lo que Claude recuerda del sistema automático de rayos de las estaciones de EE. UU.; no se leyó la fuente.
- Que `TSNO` en 2005 y 2006 sea "sensor de tormentas apagado" y que por eso falten rayos esos años (la falta sí está medida).
- Que el ceilómetro solo vea hasta 12 000 pies y solo encima (lo que se ve en los datos es que nunca hay capas más altas).
- Que Arizona no cambie de hora en verano (UTC−7 todo el año). Lo usaba ya m-0012.
- Qué son los días de temporal del monzón (restos de huracanes, tormentas grandes de la noche).
- La velocidad a que se mueven las tormentas (10 km/h) y hasta dónde se ven (30 km): de Santo Domingo.
- La cola del aguacero en el monzón (15 % de la duración) y los minutos de la brisa (15 antes, 10 para aflojar).
- El viento en los Tucson Mountains contra el del aeropuerto, y los rumbos de las tormentas vistos desde allá.
- Cuánto polvo, virga y granizo hay de verdad en Tucson: la estación no los ve.
- Cuánta nube ve una persona en una tarde de monzón (el ceilómetro ve menos).
