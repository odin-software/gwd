---
tipo: visual-lamina
demo: 1
fecha: 2026-11-29
estado: para que Kendry diga qué le gusta de cada una
---

# Demo 1 — Lámina de estilos

Cuatro direcciones posibles para la imagen del [[demo-01-tiempo-y-clima|Demo 1]]. Kendry pidió armarlas el 29 de noviembre de 2026. Son referencias: se mira qué tiene cada una de bueno y de malo para nuestra escena, la azotea mirando al norte ([[v-0002-el-encuadre-del-demo-1|V-0002]]). Ninguna se copia.

Las imágenes están en `recursos/visual/demo-01/lamina-estilos/`.

---

## 1. Pixel art por capas, con la paleta que cambia con la hora

**Referencia:** *Living Worlds*, escenas de **Mark Ferrari** que se pueden ver funcionando en la web, programadas por Joseph Huckaby ([demo en effectgames.com](http://www.effectgames.com/demos/worlds/); [Canvas Cycle](https://experiments.withgoogle.com/canvas-cycle); [80.lv](https://80.lv/articles/color-cycling-from-the-90s-returns-with-html5)). Ferrari pintó fondos de Loom y de The Secret of Monkey Island.

Claude sacó las capturas de la demo en vivo, fijando la hora. Es **el mismo dibujo**: lo único que cambia entre una imagen y otra es la paleta de colores.

| 7:00 | 12:00 | 18:30 | 22:00 |
|---|---|---|---|
| ![[ferrari-cascada-despejado-7.png]] | ![[ferrari-cascada-despejado-12.png]] | ![[ferrari-cascada-despejado-18h30.png]] | ![[ferrari-cascada-despejado-22.png]] |

| Mediodía nublado | Mediodía con lluvia | Otra escena, lluvia a las 17:00 |
|---|---|---|
| ![[ferrari-cascada-nublado-12.png]] | ![[ferrari-cascada-lluvia-12.png]] | ![[ferrari-estanque-lluvia-17.png]] |

**Lo que Claude ve:**

- Es justo nuestro caso: una escena fija que cambia con la hora y con el clima. Con un solo dibujo salen todas las horas.
- La lluvia y el agua se mueven solo rotando colores, sin redibujar nada.
- La noche es preciosa: todo se va al azul y quedan encendidas las ventanas. En nuestra azotea serían las ventanas de los edificios y los postes.
- En contra: es un estilo con aire retro, y el detalle del pixel pide mucho cuidado a mano. A 640 × 480 y ampliado se ve bien en pantalla grande, pero es una decisión de gusto.

---

## 2. Ilustración plana por planos, con color de atmósfera

**Referencia:** **Firewatch** (Campo Santo, 2016), con el estilo de **Olly Moss** ([The Rumpus](https://therumpus.net/2016/02/16/watching-firewatch)). Capturas oficiales de su [página de Steam](https://store.steampowered.com/app/383870/Firewatch/).

| | |
|---|---|
| ![[firewatch-1.jpg]] | ![[firewatch-2.jpg]] |
| ![[firewatch-5.jpg]] | ![[firewatch-7.jpg]] |
| ![[firewatch-4.jpg]] | |

**Lo que Claude ve:**

- Cada plano tiene pocos colores, y la distancia se cuenta con el color: lo lejano se aclara y se tiñe del cielo. Las montañas de la azotea quedarían muy bien así.
- Es limpio y definido, como Kendry pide, y cambiarle el color a cada plano según la hora es directo.
- En contra: tiende a simplificar, y el barrio (rejas, tinacos, toldos) puede quedar genérico, con cara de póster. Firewatch además es 3D y se mueve; aquí sería una vista fija.

---

## 3. Pintado, con el cielo como protagonista

**Referencia:** las películas de **Makoto Shinkai** (CoMix Wave Films). Imágenes de sus sitios oficiales: [Your Name](https://www.kiminona.com/), [The Garden of Words](https://kotonohanoniwa.jp/) y [Weathering With You](https://tenkinoko.com/); esta última es una película sobre la lluvia, con dirección de arte de Hiroshi Takiguchi ([AWN](https://awn.com/news/exclusive-weathering-you-worldbuilding-hiroshi-takiguchi)).

| | |
|---|---|
| ![[shinkai-your-name-cielo.jpg]] | ![[shinkai-garden-of-words-lluvia.jpg]] |
| ![[shinkai-weathering-azotea-atardecer.jpg]] | ![[shinkai-weathering-nubes.jpg]] |

**Lo que Claude ve:**

- Los cielos más bonitos de los cuatro. La lluvia sobre lo verde (Garden of Words) y la azotea al atardecer sobre la ciudad (Weathering With You) se parecen mucho a lo que queremos mostrar.
- En contra, y pesa mucho: cada imagen está pintada a mano para un momento. Nuestro cielo tiene que salir de los datos en cualquier combinación de hora, nubes y lluvia. Imitar esto en vivo es lo más difícil de los cuatro, y si sale a medias se ve barato.

---

## 4. 3D con acabado pixel

**Referencia:** lo que Kendry ya hizo en **Inisherin** (solo se copiaron capturas, sin tocar nada).

| Día | Noche | La capilla |
|---|---|---|
| ![[inisherin-pueblo-dia.png]] | ![[inisherin-pueblo-noche.png]] | ![[inisherin-capilla-dia.png]] |

**Lo que Claude ve:**

- El camino está probado, y el sol de verdad da las sombras correctas a cualquier hora sin pintarlas.
- En contra: la cámara de nuestro demo no se mueve, así que el 3D da poco que no se pueda pintar. Además GWD se vería igual que Inisherin, y eso es una decisión en sí misma.

---

## Recomendación de Claude

La **1, pixel art con la paleta que cambia**, tomando de la **2** el color de atmósfera para los planos lejanos (las montañas y la ciudad del fondo).

- Es la única de las cuatro que ya resolvió nuestro problema exacto: un dibujo fijo, muchas horas y muchos climas.
- Encaja con los datos: la paleta de cada momento se puede calcular a partir del sol y de las nubes del contrato, en vez de dibujarse a mano para unas pocas horas.
- La 3, a pesar de ser la más bonita, es la que peor aguanta que el cielo cambie solo.

Sin decidir: falta que Kendry diga qué le gusta de cada una.
