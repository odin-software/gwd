# Las vistas con los días guardados, y Tucson sin cielo inventado

Encargo [[a-0008-la-ventana-en-las-vistas|a-0008]] (A-0007). Va junto con a-0007 de `chief-of-staff`, sin push hasta que estén los dos.

## Las dos vistas, sin simulación

**`?fuente=dias`** en el Demo 1 y en el Demo 2, junto a `sim` y `ejemplo`:
- Lee `/dias/demo-0N/<serie>/AAAA-MM-DD.csv`, los mismos CSV de `/dia`, `/dia-cerca`, `/dia-cosas` y `/dia-entes`.
- Lleva su propio reloj a la hora del lugar. Con `?fecha` y `?hora`, otro momento.
- El taller mueve solo el reloj de quien mira: pausa, ritmo e ir a una fecha.
- A medianoche pasa sola al día siguiente.
- Si falta el día, toma el más cercano, hasta ±7 días; primero pide el cielo, y sin él no pide lo demás.

**Cuándo arranca con ella:** sin `?fuente`, en la máquina (localhost o Tailscale) sigue como antes: la simulación si responde, y si no el ejemplo. Publicada (cualquier otro nombre, como gwd.systems), arranca con los días y no busca simulación, así no salen errores de conexión en la consola.

**Demo 2, entre una toma y otra:** el cielo y la lluvia de lejos van en línea recta (cada aguacero hacia el más cercano de la toma siguiente). Las cosas y los entes cambian de toma en toma, como llegan.

**No se subió a `motor/vista/`:** las dos fuentes y la de la portada se parecen poco. Cada una lee las columnas de su demo y la portada vive con npm.

## La portada

- **Santo Domingo** lee `dias/demo-01/dia/`.
- **Tucson** ya no usa `weather.js` (pedido de Kendry): hasta que m-0021 cuente su año, queda despejado y en calma con el sol de la cuenta. A `weather.js` se le quitó el clima de prueba; quedan las herramientas del cielo.

## Antes y después

Las vistas, sin simulación: a la izquierda el ejemplo de antes, a la derecha los días. Arriba el Demo 2 el 20 de julio a las 13:00, con sus lagartos; abajo el Demo 1 el 2 de diciembre a las 15:00, con el aguacero de ese día.

![[vistas-con-los-dias-antes-y-despues.jpg]]

"Dos lugares" en la portada: a la izquierda antes (sin días en la ruta vieja; Tucson con el clima de prueba), a la derecha después.

![[tucson-sin-clima-inventado-antes-y-despues.jpg]]
