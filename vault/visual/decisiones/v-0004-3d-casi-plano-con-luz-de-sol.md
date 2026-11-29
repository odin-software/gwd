---
tipo: decision-visual
numero: 4
fecha: 2026-11-29
demo: 1
estado: vigente
propuso: Kendry; Claude lo formuló
aprobo: Kendry
---

# V-0004 — El Demo 1 es 3D casi plano, con la luz del sol de verdad

## Qué se decidió

- **3D con la cámara fija en la azotea**, a la altura de los ojos y con perspectiva, como en las fotos de Kendry ([[referencias|Referencias]]). No es la vista isométrica de Inisherin.
- **Aspecto casi plano**: superficies de color liso, sin texturas ni acabado pixel. La distancia se cuenta con color de atmósfera, como en Firewatch (dirección 2 de la [[lamina-estilos|lámina]]).
- **La luz es la del sol del contrato** (`sol_altura`, `sol_rumbo`), y las sombras se mueven con la hora.
- **El cuidado va en el color, no en la geometría.** Primera regla del demo: el riesgo del 3D sencillo es verse genérico o barato, y lo que lo evita es una paleta cuidada para cada momento del día y del clima.
- **El cielo y las nubes son un elemento propio**, con su ficha. Son lo más difícil y lo que más se ve.

## Por qué

Kendry, después de ver la lámina:

> "La primera, a mí me encanta cómo se ve [...]. Sin embargo, yo no sé dibujar pixel art y la experiencia con Claude en general es que Claude no sabe mucho sobre dibujar en pixel art."

> "Diseñar en 3D es un poco más fácil porque no requiere el mismo detalle que en 2D y mucho menos que en pixel art. [...] Un sol, cómo afecta un sol a algo, es mucho más fácil de modelar porque pueden haber sombras."

> "Yo no soy artista, tú tampoco."

> "No tiene que tener acabado pixel [...]. Podemos ser como algo 3D [...] que al final lo podamos ver casi como plano, pero ver cómo todas las cosas son afectadas por el clima y el tiempo."

Claude estuvo de acuerdo:

- Lo bonito del pixel de Ferrari depende de dibujos y paletas hechos a mano por un artista, y ninguno de los dos puede producirlo de forma confiable.
- **Firewatch es 3D**: su aspecto plano sale de un motor 3D con la luz bien manejada. Lo que Kendry propone es la dirección 2 de la lámina hecha como de verdad se hizo.
- El pintado de Shinkai queda fuera por lo mismo que el pixel, y además porque cada imagen se pinta para un momento.

Kendry aprobó esta formulación junto con el medio: "Sí, está bien, vamos a usar Three.js" ([[v-0005-el-medio-es-threejs-en-la-web|V-0005]]).

## Lo que se descartó

- Pixel art con la paleta que cambia (Mark Ferrari): nadie del equipo lo dibuja, y PixelLab le ha dado a Kendry resultados poco confiables.
- Pintado (Makoto Shinkai): no aguanta que el cielo cambie solo, y no hay artista.
- 3D con acabado pixel e isométrico (Inisherin): con la cámara fija no hace falta, y GWD se vería igual que Inisherin.
- Imágenes generadas por IA (Midjourney): "no vamos a usar Midjourney para esto por ahora."
