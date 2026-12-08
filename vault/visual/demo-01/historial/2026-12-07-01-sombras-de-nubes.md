---
titulo: Las sombras de las nubes sobre la ciudad
fecha: 2026-12-07
elementos: cielo
antes: sombras-v1-12h50.jpg
despues: sombras-v1-13h00.jpg
---

# Las sombras de las nubes sobre la ciudad

Kendry aprobó las nubes ([[v-0008-las-nubes-se-dibujan-en-un-shader|V-0008]]) y pidió seguir con sus sombras: "Podemos con las sombras, lijeras."

## Una sombra que pasa: 12:50 y 13:00

| 12:50 | 13:00 |
|---|---|
| ![[sombras-v1-12h50.jpg]] | ![[sombras-v1-13h00.jpg]] |

## Cómo se hizo

- Cada punto de la ciudad (techos, paredes, árboles, el pretil) mira hacia el sol y lee **cuánta nube hay en la capa**, con el mismo ruido que dibuja el cielo. La sombra cae donde está su nube y se mueve con ella.
- **Solo se apaga la mitad de la luz directa del sol**; la del cielo sigue llegando. Por eso son ligeras.
- Sin el detalle fino de las nubes: bordes blandos, como una sombra que viene de un kilómetro arriba.
- **Se borran con el sol bajo** (antes de unos 15° son largas y difusas) **y con el cielo tapado**, donde ya no hay sol que cortar.
- Sigue a 60 cuadros por segundo.

## Lo que se notó

- **Las sombras son grandes**: miden lo que las nubes, uno o dos kilómetros, y la ciudad que se ve tiene unos tres de fondo. Muchas veces tapan todo lo que se ve o nada; lo bonito es cuando el borde cruza la ciudad. Por eso se aprecian más en movimiento que en una captura.
- Se agregó `?sombras=0` a la vista y `--extra=` a `capturar.mjs` para comparar con y sin sombras.

Estado: **aprobada** el 2026-12-08 ([[v-0009-las-nubes-echan-sombras-ligeras|V-0009]]): "Apruebo las sombras así, sigamos."
