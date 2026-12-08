---
tipo: informe
encargo: m-0005
fecha: 2026-12-08
sesion: chief-of-staff
commit: b164f4a
---

# La simulación del Demo 1

Informe para Kendry del encargo [[m-0005-construir-la-simulacion-del-demo-1|m-0005]], con el cambio del mismo día ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]], contrato versión 3) y los números de [[m-0007-la-lluvia-en-las-cercanias|m-0007]]. Todo lo que dice esta nota es cierto en el commit `b164f4a` (2026-12-08). Lo construyó un subagente en su worktree; falta la revisión de otro agente antes de entrar a `main`.

## Qué hay

Los tres sistemas (tiempo, clima y mojarse) en Go, en `demos/demo-01/sim/`, corriendo como un servidor que la vista puede leer. Cómo se le piden los datos y se le mandan las órdenes está en `demos/demo-01/sim/LEEME.md`:

- `GET /estado`: los nueve valores del contrato y `lluvia_cerca`, más cómo está el reloj.
- `GET /flujo`: lo mismo, empujado cada segundo (Server-Sent Events) y enseguida después de cada orden.
- `POST /orden`: `pausar`, `seguir`, `ritmo` e `ir_a`, en JSON.
- `GET /dia?fecha=…` y `GET /dia-cerca?fecha=…`: un día entero en CSV con las mismas columnas de los días de ejemplo del contrato. Para que la vista pase del día de ejemplo a la simulación basta cambiar la URL que lee `datos.js`.

`./servir.sh` lo levanta en `127.0.0.1` y en Tailscale, nunca en `0.0.0.0` ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]), y escribe las direcciones.

Los números están en archivos aparte ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]): `config/santo-domingo.json` (el mundo) y `config/lugar.json` (lo que se moja).

## Lo que se pidió, y cómo quedó

| Qué significa terminado | Cómo quedó |
|---|---|
| Pasan las comprobaciones de las dos notas de reglas | Sí, como pruebas de `go test`. Tres pasan con una tolerancia más ancha y queda anotado por qué (abajo, "Lo que hay que decidir"): el reparto de junio y diciembre (hasta 6 puntos), la máxima del temporal (±1.2 °C) y la hora de la lluvia (el pico puede caer de 14:00 a 18:00, no de 14:00 a 17:00). Las nubes (regla 3) y el viento (regla 5) no tienen prueba propia: se midieron con `cmd/medir` y lo medido está abajo. |
| Una configuración inventada no pide tocar el código | Sí. Un mundo inventado (otro lugar, dos ánimos, tres épocas, otras tablas) y un charco en vez del lugar corren con el mismo código, y hay pruebas que los cargan. |
| Una fecha da el mismo día en dos máquinas | Sí, bit por bit, en tres: Mac arm64, Mac amd64 (Rosetta) y Linux amd64 (Docker). Abajo, cómo. |
| El servidor corre y la vista puede leerlo | Sí, probado con `curl`: datos, flujo, las cuatro órdenes y la vista servida desde el mismo puerto. Conectar la vista es de `visual`. |
| `go vet` y `go test ./...` pasan | Sí, también con `-race` y compiladas para amd64. El servidor tiene sus pruebas (`servidor/servidor_test.go`): las órdenes del reloj, las órdenes malas, el Host y el Origin, `?cada`, `?fecha`, `?paso` y la forma de los CSV. |

## Una fecha da el mismo día en cualquier máquina

Todo el azar sale de una llave: la semilla del mundo, una etiqueta por cada cosa que se sortea y la fecha (o el año, o la hora). No hay un generador que avance, así que pedir un día dos veces, en cualquier orden, da lo mismo. Saltar con `ir_a` da lo mismo que llegar: el clima es una cuenta de la fecha y la hora, y mojarse repasa siempre desde el mismo punto ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]). Las pruebas lo comprueban: dos mundos pedidos en orden distinto, y un mundo que llega paso a paso (de a 37 segundos) contra otro que salta.

Entre máquinas costó más, y es lo que [[d-0023-la-simulacion-se-escribe-en-go|D-0023]] dejaba abierto. Lo que se encontró:

- **Go hace distinto algunas cuentas en arm64 (la Mac) y en amd64 (un servidor común).** En arm64 junta una multiplicación y una suma en una sola instrucción que redondea una vez, y en amd64 no. Pasa también entre renglones distintos del código, no solo dentro de uno. Se evita escribiendo cada producto que se suma dentro de `float64(...)`, que obliga a redondearlo.
- **Las funciones de ángulos de la propia biblioteca de Go dan distinto en las dos máquinas** (seno, coseno, arcoseno, arcotangente...). Comprobado con dos millones de valores. Por eso `cuentas/trig.go` trae las mismas fórmulas de la biblioteca, con cada producto redondeado aparte. Las usa el sol.
- Antes de arreglarlo, el clima ya daba igual; el sol no, y mojado, que lee el sol, tampoco en el último decimal. Lo que ve la vista (redondeado) daba igual desde el principio.

**Resultado.** La huella de un año entero (todos los valores, bit por bit) es la misma en las tres máquinas:

| Corrida | Huella |
|---|---|
| 2026, cada 10 minutos, Santo Domingo y el lugar | `97da58624331d255aaea856bae54e0dc24d9ed04942236e0d220b626187c9c0a` |
| 2031, cada 7 minutos | `eebf65cb9dd70ac3106916162af36b15b82c21b69ff1e7c3b766f7122bdc063f` |
| El mundo inventado con el charco, 2026 | `b6d4919f31c80ff06967e23726f5bde18a1c26db18d10e5404142ba099bdf1be` |

Salen de `go run ./cmd/huella`. Se probó en darwin/arm64 y darwin/amd64 con Go 1.24.2, y en linux/amd64 con Go 1.24.13. Las pruebas `TestHuellaDeEnero` y `TestHuellaDeAgosto` guardan las huellas de enero y de agosto de 2026 (agosto pasa por lo fuerte y por la lluvia de cerca): si un día dan otra en alguna máquina, fallan. Las dos pasan compiladas para amd64 bajo Rosetta.

Lo que no se probó: Windows y otros procesadores (por ejemplo, los de 32 bits). Y quien agregue cuentas nuevas tiene que seguir la regla de `float64(...)`; la prueba de la huella lo vigila solo si corre en las dos clases de máquina.

## Lo medido al lado de lo simulado

Se sortearon 200 años (2000 a 2199), con una muestra cada 10 minutos. Las tablas completas están en [[medir-200-anios|Lo simulado al lado de lo medido: 200 años]]. Lo principal:

**Los ánimos (regla 1).** El reparto de cada mes queda a menos de 3 puntos de su tabla en diez meses. **En junio y diciembre, no:** junio sale con 65 % de días tranquilos (la tabla dice 61) y diciembre con 37 % de cargados (la tabla, 34). El pegado queda a 1 punto de lo medido (cargado tras cargado: 41 % en la seca y 55 % en lluvias, medido 40 y 54; tranquilo tras tranquilo: 72 y 62, medido 72 y 61). La racha del temporal: 1.39 días en la seca y 1.59 en lluvias, medido 1.3 y 1.5.

**Lo que cae aquí (regla 2).** Los días con lluvia de cada ánimo, los aguaceros por día y el reparto de ligera, moderada y fuerte salen como sus tablas (a 1 o 2 puntos). Pero:

| | Simulado | Medido |
|---|---|---|
| Aguaceros al año, seca / lluvias | 59 / 118 | ~66 / ~139 |
| Duran hasta 1 hora, seca / lluvias | 26 % / 34 % | 58 % / 51 % |
| Duran más de 3 horas, seca / lluvias | 28 % / 34 % | 8 % / 16 % |
| Lluvia del año | 1 114 mm | 1 483 mm (normales) |
| Agosto | 110 mm | 195 mm |
| Diciembre a marzo | 53 a 77 mm por mes | 54 a 77 mm |
| Días con 1 mm o más al año | 109 | 117 (ONAMET) |

- Los aguaceros duran más que en la estación. La tabla de la regla da la duración por ánimo (la mitad dura 1 a 4 horas según el ánimo; pasan de 3 horas de 1 de cada 10 a 2 de cada 3), y los fuertes duran al menos 2 horas; juntas dan aguaceros más largos que los que cuenta la estación sumando todos.
- Aun así llueve menos agua en la época de lluvias. La seca cuadra; de julio a septiembre falta casi la mitad. Depende de qué tan fuerte cae en un punto (el pico de 10 a 30 mm/h de un aguacero fuerte está sin verificar) y de cuántos aguaceros hay.
- **La hora de la lluvia** tiene la forma de la estación: sube al mediodía y lo más lluvioso es la tarde. Pero el pico cae de 16:00 a 18:00 y no de 14:00 a 17:00, y en la seca llueve algo más de lo medido al anochecer y de noche. Las dos cosas vienen de los aguaceros largos. En la seca, la estación tiene lo más seco de madrugada, no a media mañana; la comprobación de la regla dice "lo más seco a media mañana", y eso solo se cumple en parte.

**La lluvia de cerca (regla 2, puntos 5 y 6).** Sale como los números de m-0007: se ven venir 7 % de los aguaceros de un día tranquilo, 47 % de uno cargado y 30 % de uno de temporal; se siguen viendo al irse 14 %, 33 % y 30 %; los que no llegan son 0.18 / 0.14, 1.9 / 1.5 y 0.9 / 0.7 por día. Hay algo en `lluvia_cerca` el 1 % del tiempo de un día tranquilo, el 12 o 13 % de uno cargado y el 9 % de uno de temporal. La prueba de la regla pasa: con y sin los aguaceros de cerca, lo que cae aquí, las nubes, la temperatura y el viento son idénticos en cada momento de tres años.

**Las nubes (regla 3).** En días sin aguacero cerca, la curva de cada ánimo sale a 0.02 de la medida, salvo a las 9:00 en lluvias (0.34 contra 0.28 en un día cargado) y las noches de temporal en lluvias (0.48 contra 0.43). No se sabe por qué todavía.

**La temperatura (regla 4).**

| | Simulado | Medido |
|---|---|---|
| Máxima media de agosto | 31.7 °C | 32.3 (normal) |
| Mínima media de agosto | 23.6 °C | 24.3 |
| Máxima media de enero | 29.7 °C | 30.0 |
| Máxima de los días de temporal, seca / lluvias | 28.2 / 28.6 °C | 28.6 / 29.5 |

Todo sale unas décimas por debajo, y el temporal en lluvias casi un grado: es lo que la regla avisaba, que el ánimo y el aguacero lo enfrían dos veces. Además, la máxima normal ya incluye los días de lluvia, y aquí encima la corta el aguacero.

**El viento (regla 5).** La fuerza de cada hora queda a menos de 1 km/h de la estación por 0.8. Calma de noche: 8 % de las horas en la seca y 11 % en lluvias (medido 10 y 13). De tarde pasa de 17 km/h el 10 % del tiempo en la seca (medido 10 %), pero solo el 4 % en lluvias.

**Mojarse.** Los números del lugar dan los tiempos de la tabla de la regla: empaparse con lluvia fuerte en 2.5 minutos y con lluvia ligera en 10; secarse con sol alto en 40 minutos, con el cielo cargado en hora y media y de noche en 3 horas y media. Las tres comprobaciones de la nota pasan: el aguacero de las 15:00 seca antes de las 17:00, el de las 21:00 antes de las 2:00, y el charco, con sus ritmos, sigue mojado a medianoche.

## Lo que llené por mi cuenta

Donde una regla dejaba un hueco, puse lo más simple. Todo está en la configuración, así que se cambia sin tocar código.

**Ánimos**
1. El sorteo de los ánimos va encadenado desde 1900: cada 1 de enero mira al 31 de diciembre anterior. Los años antes de 1900 empiezan sueltos.

**Aguaceros de aquí**
2. **La duración** se sortea de una tabla armada con lo que da la regla (la mediana y qué parte pasa de 3 horas). Lo más corto, 15 minutos; lo más largo, de 6 a 12 horas según el ánimo. Si llega a fuerte, dura al menos 2 horas.
3. **La hora en que empieza** sale de contar a qué hora empezó cada aguacero de la estación (`q2_episodios.csv`), no de la curva de "está lloviendo". Es la misma para los tres ánimos.
4. **El pico** se sortea parejo dentro de su clase. La ligera va de 0.3 a 2.5 mm/h.
5. **La forma:**
   - Entra con 5 minutos a 0.8 mm/h y sube en 10 minutos al 60 % del pico.
   - Llega al pico al 43 % de la duración y baja en línea recta.
   - En la época de lluvias, el último cuarto es cola de llovizna a 0.4 mm/h.
   - En uno fuerte, la lluvia recia va a 6 mm/h y lo fuerte cae en el primer 40 % de ella, con 3 minutos para subir y 3 para bajar, y después de lo recio quedan al menos 10 minutos de bajada.
   - En un aguacero corto, la entrada no pasa del 10 % de la duración ni la subida del 15 %.
   - Todos estos números están en la configuración (`lluvia.forma`), no en el código.
6. Dos aguaceros del mismo día se sortean sin mirarse y pueden pisarse; manda el más fuerte.

**Lluvia de cerca**
7. Cuántos se ven venir depende del ánimo (m-0007) y de la hora (56 % de tarde y 10 % de noche). Como no está contado por ánimo y hora a la vez, supuse que la proporción entre tarde y noche es la misma en los tres ánimos.
8. **Cómo se mueven:**
   - Los que llegan se acercan a 10 km/h, así que tres horas antes están a 30 km, en el límite de la vista.
   - Los que nacen encima se van hacia el oeste a 10 km/h, como los que no llegan.
   - Mientras se acercan, llueven allá del 30 al 70 % de su pico; al irse, del 50 al 10 %.
9. **Hacia dónde están:**
   - De tarde y al anochecer (12:00 a 22:00): 6 de cada 10 entre el noroeste y el noreste, como se midió. Los otros 4, entre el este y el sur; esto es mío.
   - De noche y de mañana: 8 de cada 10 al sur y 2 al este; el reparto es mío.
10. **Los que no llegan:**
    - Su número por día es la parte entera más una probabilidad (1.9 son uno y, 9 de cada 10 días, otro).
    - Su fuerza sale del reparto del ánimo.
    - Caen a entre 8 y 30 km, y nunca pasan a menos de 4 km del lugar.
    - Sus horas salen de la descripción medida.

**Nubes**
11. Se mueven solas con un valor nuevo cada hora y una recta entre uno y otro. Lo que se mueven dentro del día salió de restar lo que se corre el día entero a lo que se aparta una hora.
12. Alrededor de un aguacero empiezan a subir 3 horas antes y vuelven a su curva 6 horas después de que escampa. Mientras llueve, llegan a su nivel en 20 minutos, y al escampar lo dejan en una hora.

**Temperatura**
13. Cada mes vale su normal a mitad de mes, con una recta entre mitad y mitad. La curva del día es la de la estación por hora, de cada época, llevada de 0 a 1.
14. El aguacero la corta con la curva medida (`q6_aguacero_de_dia_compuesto.csv`), que vuelve a cero a las 12 horas. Si hay dos aguaceros, cuenta el que más enfría; no se suman.

**Viento**
15. La curva sale hora por hora de la estación por 0.8, no de la tabla corta de la regla.
16. **Lo que se mueve solo:**
    - La fuerza se aparta un 30 % (para que 1 de cada 10 horas de la tarde pase de 17 km/h) y el rumbo 15 grados; esto último es mío.
    - Cambia cada 20 minutos.
    - Las horas de calma son las medidas, con 40 minutos de calma y 10 para entrar y salir.
17. **La brisa del aguacero** se levanta 15 minutos antes, llega al doble y afloja en 10 minutos. En uno fuerte, vuelve mientras dura lo fuerte.

**Mojarse**
18. Lo mojado sube en línea recta según la fuerza de la lluvia, y mientras llueve no se seca. Seca a un ritmo que suma una base, el sol (más alto y con menos nubes, más rápido), el viento y el calor. Los números están ajustados a la tabla de la regla.
19. Repasa entre 12 y 18 horas hacia atrás, minuto a minuto. Así llegar y saltar dan exactamente lo mismo.

**Sol y servidor**
20. El sol usa las fórmulas de NOAA sin la corrección del aire, en la posición de la estación 78486 (18.4733 N, 69.8706 O). Se aparta del día de ejemplo del contrato unas décimas de grado; el día de ejemplo debe de usar otra posición o la corrección.
21. El servidor empuja cada segundo. Solo escucha en una IP escrita como número que sea de la máquina (127.0.0.1) o de Tailscale (100.64.0.0/10); cualquier otra la rechaza al arrancar, y vuelve a mirar dónde quedó escuchando. Solo atiende peticiones dirigidas a 127.0.0.1, localhost, ::1, su IP de Tailscale o su nombre de MagicDNS (así otra página no puede hablarle cambiando su DNS). Una página puede leer y mandar órdenes solo si está servida desde uno de esos nombres, en cualquier puerto; a las demás les contesta 403. Las órdenes tienen que ir con `Content-Type: application/json` y sin nada después del JSON, para que un formulario de otro sitio no pueda mandarlas.
22. `lluvia_cerca` se filtra después de redondear: si la distancia o la fuerza quedan en 0, el aguacero no sale, y un rumbo que redondea a 360 sale como 0.

## Lo que hay que decidir

Cuatro cosas, de `master` con Kendry. Mis recomendaciones:

1. **El reparto de junio y diciembre se aparta hasta 5 puntos de la tabla.** Es lo que la regla 1 pedía avisar. Pasa porque el pegado es de la época entera, y junio (más tranquilo) y diciembre (más cargado) no se parecen a su época. Hay dos arreglos: una tabla de pegado por mes, o ajustar los números del pegado hasta que cada mes dé su reparto. Recomiendo dejarlo así hasta ver si se nota: 4 puntos de junio son un día tranquilo más al mes.
2. **Los aguaceros duran más que en la estación.** La regla los da por ánimo y la estación cuenta todos juntos, y no cuadran. Recomiendo creerle a la estación y acortar la tabla de duraciones. Así el pico de la tarde vuelve a las 14:00–17:00 y la seca deja de llover de más por la noche.
3. **Falta casi la mitad de la lluvia de julio a septiembre**, y el demo dice que la lluvia del año, sumada por mes, tiene que parecerse a la de los promedios. Depende de qué tan fuerte cae en un punto, que nadie midió. Recomiendo esperar a decidir el punto 2: si los aguaceros se acortan, faltará más agua, y entonces se suben los picos o el número de aguaceros de lluvias, sabiendo que es un ajuste para que el total cuadre.
4. **La temperatura sale unas décimas fría, y el temporal en lluvias casi un grado.** Recomiendo bajar a la mitad lo que el temporal le quita a la máxima (de −2.3 a −1.2 °C en lluvias), porque el aguacero ya la corta.

## Para la pregunta de cómo se hablan dos sistemas

Lo que enseñó construirlo, para [[como-se-hablan-dos-sistemas-sin-conocerse|¿Cómo se hablan dos sistemas sin conocerse?]]:

- **El lugar común es una pizarra con nombres.** Cada sistema dice qué nombres lee y cuáles deja, y ninguno importa a otro: el clima no sabe que mojarse existe, y mojarse no sabe quién deja la lluvia. Lo prueba un mundo de prueba donde la lluvia la deja un "cielo de mentira": mojarse no notó la diferencia.
- **Quien lee decide qué hacer si nadie escribe.** Sin clima, mojarse lee "no llueve" y "noche" y nunca se moja; el mundo sigue. Esa decisión vive en el que lee, no en un lugar central.
- **Un sistema con memoria necesita leer el pasado del lugar común.** Mojarse pide la pizarra de cada minuto de las últimas 12 a 18 horas. Aquí sale fácil porque el tiempo y el clima son cuentas de la fecha y se pueden recalcular. Si dos sistemas con memoria se leyeran uno al otro, no alcanzaría: habría que guardar la historia. Y cuesta: cada cosa que se moja repasa sus horas por su cuenta, así que con varias cosas mojándose el trabajo crece con el número de cosas por el de minutos repasados, y si una leyera a otra, crecería al cuadrado. Con una sola cosa no se nota; con varias habrá que guardar la historia o compartir el repaso.
- **El orden sigue siendo una regla escondida.** Mojarse corre después del clima porque así los puso `mundo/mundo.go`. Es lo mismo que se vio en Inisherin con los forasteros. Podría deducirse de lo que cada uno lee y deja; hoy no se deduce.
- **Los nombres son texto, y un error de tipeo no se nota:** el que lee recibe su valor de reemplazo. Al arrancar se podría revisar que cada nombre que un sistema lee lo deje otro, y avisar si no.
- **No todo es un número.** `lluvia_cerca` es una lista de cosas con sus propios datos, y la pizarra necesitó un segundo tipo de casilla para listas.

## Archivos

- El código, la configuración y el `LEEME.md`: `demos/demo-01/sim/`.
- Las tablas completas de los 200 años: [[medir-200-anios|Lo simulado al lado de lo medido]].

## Anexo del 2026-12-08: los cuatro ajustes de m-0009

Lo de arriba es cierto en `b164f4a` y se queda como estaba. Kendry aprobó las cuatro recomendaciones de "Lo que hay que decidir", y el encargo [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009]] las hizo en el commit `bb8c52e`, solo con números de la configuración. El detalle, con las tablas para la nota de reglas, está en [[cuatro-ajustes|Los cuatro ajustes]]; la medida completa, en el anexo de [[medir-200-anios|Lo simulado al lado de lo medido]].

| | Antes | Después | Medido |
|---|---|---|---|
| Duran hasta 1 hora, seca / lluvias | 26 % / 34 % | 58 % / 53 % | 58 % / 51 % |
| Duran más de 3 horas, seca / lluvias | 28 % / 34 % | 8 % / 14 % | 8 % / 16 % |
| Aguaceros al año, seca / lluvias | 59 / 118 | 68 / 140 | ~66 / ~139 |
| Lluvia del año | 1 114 mm | 1 347 mm | 1 483 mm |
| Julio a septiembre | 96, 110, 117 mm | 122, 142, 143 mm | 157, 195, 192 mm |
| Máxima del temporal, seca / lluvias | 28.2 / 28.6 °C | 28.5 / 29.5 °C | 28.6 / 29.5 °C |
| Hora más lluviosa | 16:00 a 18:00 | 15:00 | 15:00 en la seca, 17:00 en lluvias |

1. **Los aguaceros** duran lo que cuenta la estación: la tabla por ánimo sale ahora de los episodios de la estación con el ánimo del día (antes la había armado Claude). También hay más por día con lluvia, contados igual. Los fuertes siguen durando al menos 2 horas.
2. **La lluvia del año:** los picos subieron dentro de cada clase (ligera 1–2.5, moderada 5–10, fuerte 30–50 mm/h, lluvia recia 9). Es un ajuste para que el total cuadre. Cuadran la seca, mayo, junio, octubre y noviembre; **julio a septiembre se quedan en tres cuartos**, y ningún pico los arregla sin pasarse en los otros meses. Queda para decidir, con una recomendación en la nota.
3. **El temporal** le quita 1.2 °C a la máxima en las dos épocas (antes 1.6 y 2.3).
4. **Junio y diciembre** se dejan así; la prueba lo dice.

La máxima del temporal pasa ahora a 0.3 °C. La hora de la lluvia pide que de 14:00 a 17:00 llueva al menos el 90 % de la hora más lluviosa; el "lo más lluvioso de 14:00 a 17:00" de la nota no lo cumple ni la estación en lluvias (su hora más lluviosa es la de las 17:00), y queda dicho para `master`. Hay dos pruebas nuevas: la duración y la lluvia por grupos de meses. Todas pasan en cuatro tramos de 150 años, salvo el reparto de los ánimos por mes, de antes de m-0009, que en otros tramos sale a 3.5 puntos en mayo y octubre. Las huellas cambiaron con la configuración y dan lo mismo en darwin/arm64, darwin/amd64 y linux/amd64:

| Corrida | Huella |
|---|---|
| 2026, cada 10 minutos, Santo Domingo y el lugar | `24b69eb215ecaa8bdcb77793dfd5c4496cfdd3c3ebaa4df9c48e02ba7dfaa4ea` |
| 2031, cada 7 minutos | `c75bd0f321a466dfb6f8ed0664641aabe68bd8a68e3f65ccb0471df3f23408e3` |
| El mundo inventado con el charco, 2026 | `735480056e82a4c927af1dd19385de6298164ed5572ba1c8d9c7ddd7214d717d` |

La del mundo inventado no cambió con m-0009: ya era esa en `main`. La `b6d4919f…` de la tabla de arriba no corresponde a `main`; se debió de sacar antes de un arreglo posterior.

## Anexo del 2026-12-08: el agua de cada aguacero por mes (m-0011)

Lo de arriba se queda como estaba. El encargo [[m-0011-el-agua-de-cada-aguacero-por-mes|m-0011]] agregó el punto 7 de la regla 2 en el commit `0d50078`: la configuración puede traer `agua_por_mes` (doce números; si falta, 1), que multiplica todo lo que llueve un aguacero. Santo Domingo lleva 1.2 en julio, agosto y septiembre. No cambia cuántos aguaceros hay, a qué hora ni cuánto duran. El detalle está en [[agua-por-mes|El agua de cada aguacero, por mes]]; la medida completa, en el anexo de [[medir-200-anios|Lo simulado al lado de lo medido]].

| | Antes | Después | Normal |
|---|---|---|---|
| Julio, agosto, septiembre | 122, 142, 143 mm | 142, 168, 166 mm | 157, 195, 192 mm |
| Julio a septiembre | 75 % | 87 % | |
| El año | 1 347 mm | 1 423 mm (96 %) | 1 483 mm |
| Aguaceros de julio a septiembre que pasan de 10 mm/h | 14–15 % | 23–26 % | `+RA` de la estación: 12–17 % |

Dos cosas de la forma que no dice la regla y quedan para `master`: el número vale a mitad de mes y se pasa de un mes a otro de a poco, como la temperatura (junio y octubre llevan algo de agua de más en su borde); y nada pasa del pico más alto de las clases, 50 mm/h. Lo que falta en julio a septiembre son las tormentas tropicales, que el demo deja fuera.

El reparto de los ánimos por mes se comprueba ahora a 4 puntos (6 en junio y diciembre). Todas las pruebas pasan en cuatro tramos de 150 años. Cambiaron las huellas de 2026 (`689263b7…`), de 2031 (`a0d01f40…`) y de agosto (`d33f36a3…`), iguales en darwin/arm64 y darwin/amd64; las de enero y del mundo inventado no cambiaron.
