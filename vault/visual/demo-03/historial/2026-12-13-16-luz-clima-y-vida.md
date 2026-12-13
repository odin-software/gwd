# Cuatro pruebas en el Mirador

[Abrir el estudio local](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?estudio=alba) · [Ver la partida en vivo](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?panel=0)

Kendry pidió recorrer las cuatro etapas en orden y dejar para el final la revisión del mundo completo. Visual propone este primer conjunto. El menú del estudio permite repetir 17 escenas de ejemplo sin pedir cambios al servidor. Las capturas son pruebas de la vista con valores elegidos para comparar, no registros de un año simulado.

## 1. Luz

| Amanecer | Mediodía | Atardecer |
|---|---|---|
| ![[mirador-1-alba.jpg]] | ![[mirador-1-dia.jpg]] | ![[mirador-1-tarde.jpg]] |

De la [[visual/demo-03/referencias|referencia r12]] se toma el oro en el agua. Las sombras cambian de dirección con el sol. La luz de la luna usa su altura, rumbo y fracción iluminada. La exposición se ajustó para observar al animal en movimiento.

| Primera noche de prueba con luna llena | Luz nueva con luna llena |
|---|---|
| ![[mirador-0-llena.jpg]] | ![[mirador-1-llena.jpg]] |

También cambió la vegetación entre las dos versiones. Para comparar solo la luz, ver estas tres noches con el mismo terreno y las mismas reservas.

| Luna llena | Media luna | Luna bajo el horizonte |
|---|---|---|
| ![[mirador-1-llena.jpg]] | ![[mirador-1-media.jpg]] | ![[mirador-1-oscura.jpg]] |
| ![[mirador-1-llena-cerca.jpg]] | ![[mirador-1-media-cerca.jpg]] | ![[mirador-1-oscura-cerca.jpg]] |

En el plano general, los promedios de gris de las tres noches fueron 49, 44 y 36 sobre 255. En el seguimiento fueron 62, 51 y 33. Son medidas de la imagen a 1200 × 800. [Seguir al ualabí de noche](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?estudio=llena&seguir=ualabi-1).

## 2. Clima

| Aguacero | Después de llover |
|---|---|
| ![[mirador-1-lluvia-cerca.jpg]] | ![[mirador-1-escampa-cerca.jpg]] |

[Ver la lluvia desde la orilla](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?estudio=lluvia&seguir=ganso-1). El viento orienta las gotas, las copas y los tallos. La lluvia activa ondas en la charca, que conserva su contorno. Cada mata conserva el tono de tierra húmeda mientras lo indique su propio dato de humedad.

## 3. Reservas

| Verde | Seco en pie |
|---|---|
| ![[mirador-1-verde.jpg]] | ![[mirador-1-seca.jpg]] |
| **Sin reservas en la sabana** | **Rebrote** |
| ![[mirador-1-pelada.jpg]] | ![[mirador-1-brote.jpg]] |

[Comparar las cuatro etapas](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?estudio=verde). La mata del agua queda constante para comparar. En la partida, la vista lee las reservas de cada una por separado. El suelo se aclara al perder cobertura y los brotes aparecen en pequeños grupos. Las cañas secas que quedan conservan altura.

## 4. Cada animal

| Ualabí 1 | Ualabí 2 | Ualabí 3 |
|---|---|---|
| ![[pelaje-1-1.jpg]] | ![[pelaje-1-2.jpg]] | ![[pelaje-1-3.jpg]] |

Pruebas aisladas de pelaje y energía. Los tonos se mantienen por nombre y el tamaño viene de la simulación.

![[pelaje-1-cero.jpg]]

[Ver el agotamiento](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?estudio=agotado&seguir=ualabi-1). El taller muestra la energía al seguir. El gesto y el paso lento responden a la señal de agotamiento. La vista no impone un umbral propio.

Para ver la partida de las aves, abrir [Mediodía](http://rambo-studio.taila7c6cd.ts.net:8120/demos/demo-3/?estudio=dia), elegir «Salida de los gansos» y después «Regreso de los gansos». El aleteo de salida y el aterrizaje son interpretaciones breves. El contrato solo comunica si el animal está fuera y en qué lugar vuelve a aparecer.

## Revisión final pendiente

Visual recomienda mirar el conjunto en movimiento, primero desde el Mirador y luego a la altura del animal. Revisar si se distinguen los cinco a distancia, si la noche sigue siendo legible en el celular y si la lluvia deja ver el gesto de comer. Quedan para esa revisión el acabado de los materiales, el rendimiento y la decisión sobre sonido.

Cambios en orden en Git, `93e3d13`, `5075520`, `5702fd9`, `629a480` y `4ab44e2`. Integrados en `565cddc`.
