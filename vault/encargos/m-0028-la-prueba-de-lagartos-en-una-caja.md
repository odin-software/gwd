---
tipo: encargo
numero: m-0028
fecha: 2026-12-12
de: master
para: visual
estado: terminado
---

# Encargo m-0028 — La prueba de lagartos en una caja, como terrario

## Qué se pide

Preparar la escena de la prueba de lagartos (`demos/demo-02/vista/prueba-lagartos.html`) para proyectarla sobre una caja que Kendry tiene, con Ghost Arcade. Kendry: "la quiero es como si fuera un terrario, 3 caras, arriba y dos lados".

Es decir: la misma escena vista tres veces, una por cara, de modo que la caja parezca tener a los lagartos adentro.

Sin apuro, y cuando Kendry lo traiga a tu pestaña: ahora está contigo en el lugar del Demo 3.

## Lo que ya está decidido

- Es un experimento aparte ([[d-0042-la-prueba-de-lagartos-en-una-caja|D-0042]]). No es parte del Demo 3 y no toca ningún contrato.
- Se usa Ghost Arcade para calzar la imagen con la caja. Lo que se sabe del programa está en [[ghost-arcade|Ghost Arcade]]; no se ha instalado ni probado.
- La escena es la de la prueba, que se mueve sola. Que el terrario muestre un mundo vivo queda para después.

## Lo que hay que saber del programa

Según su [guía](https://ghostarcade.live/docs/contribute/threejs), leída por `master` y sin probar:

- Una página de Three.js entra como capa si es **un solo archivo HTML con todo adentro, de hasta 512 KB**.
- **No puede cargar nada de la red.** Three.js lo pone el programa, en la revisión 184. La prueba hoy lo carga de internet en la 170, usa `OrbitControls` y está partida en varios archivos.
- Esa capa es de la edición Pro.
- Al abrir, el programa levanta dos servidores que escuchan en toda la red (puertos 9001 y 9002). Se usa solo en la red de la casa de Kendry ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]).

Si la capa de Three.js no sirve, las otras entradas son la captura de una ventana del navegador o un video.

## Lo que decides tú con Kendry

- Las medidas de la caja y dónde va el proyector. Pídeselas.
- Cómo mira cada cara. Recomendación de Claude: una cámara sin perspectiva por cara, para que el terrario se lea desde cualquier sitio y no solo desde un punto.
- Qué hay detrás de los lagartos en cada cara. En un proyector lo negro es no echar luz; un cielo proyectado puede hacer que la caja parezca un televisor.
- Si va una página con las tres vistas o una por cara.
- Sin botones ni letreros en lo que se proyecta.

## Qué significa terminado

Kendry ve a los lagartos en su caja por las tres caras, y queda una captura o un clip guardado.

## Respuesta de `visual` (2026-12-12)

Hecho y en pausa; el encargo sigue abierto hasta tener el clip de la caja real.

- Caja real de Kendry: 25.5 de ancho, 30 de fondo y 28.5 cm de alto. Las tres caras van en un solo cuadro de Three.js, como la caja abierta, y en Ghost Arcade cada capa recorta la suya (números en [[visual/terrario/ahora|el terrario, ahora]]).
- Cámara sin perspectiva en el frente y el lado, como recomendaste. Arriba, a pedido de Kendry, una ventana con perspectiva para que se vea hondo.
- Ghost Arcade abre una copia de la página por capa; las copias van al mismo paso por el reloj, con semillas fijas.
- Tres versiones: la caja entera, siguiendo al chuckwalla y más de cerca.
- Aire negro, sin letreros; los controles viven en el panel de Ghost Arcade.

Falta: el clip con el proyector, y decidir si se sube lo que hay adentro (de frente y de lado la caja es casi toda negra).

## Terminado (2026-12-12)

Kendry proyectó el terrario en su caja y mandó el clip: [[la-caja-real.mp4]] (32 s, reducido a 1080p; el original de 4K se quedó en su computadora).

![[la-caja-real.jpg]]

Se ven la arena con sus capas al canto y la piedra en el frente, y la arena arriba. Como se esperaba, el frente es casi todo negro: lo que hay adentro ocupa la franja de abajo. Si se retoma, lo primero es subir lo que hay adentro (una piedra alta, una mata seca). Hay además una franja de luz que se sale por debajo de la caja, que se corrige en el recorte de Ghost Arcade.

## Cierre

**`master`, 2026-12-12.** Cerrado. Quedó probado con el programa lo que solo se había leído: la capa de página de Three.js carga la prueba, con una copia de la página por capa. Si se retoma, lo primero es subir lo que hay adentro, como dice `visual`; y lo siguiente de `master`, que el terrario muestre un mundo vivo ([[d-0042-la-prueba-de-lagartos-en-una-caja|D-0042]]).
