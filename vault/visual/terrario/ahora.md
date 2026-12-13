---
tipo: visual
fecha: 2026-12-12
sesion: visual
---

# El terrario — ahora

La prueba de lagartos dentro de una caja, vista por tres caras ([[d-0042-la-prueba-de-lagartos-en-una-caja|D-0042]], encargo [[m-0028-la-prueba-de-lagartos-en-una-caja|m-0028]]).

## La caja

Primero, 2026-12-12: "una caja de 1 de alto y 2 de ancho basicamente". Luego Kendry trajo la caja que se va a usar, en cm: frente 25.5 × 28.5, lado 28.5 × 30 ("como la que uno vería en un terrario a la altura de los ojos"), arriba 30 × 25.5. Cuadran: 25.5 de ancho, 30 de fondo y 28.5 de alto. En la escena, una unidad son 20 cm.

![[caja-real-tres-caras.jpg]]

## Lo que hay (sin aprobar)

`demos/demo-02/vista/terrario/`: `terrario.js` es la fuente; `hacer.mjs` la arma en `terrario.html`, un solo archivo de 44 KB para la capa de Three.js de Ghost Arcade, y en `terrario-prueba.html`, el mismo con Three.js r184 de internet para mirarlo en el navegador.

- Una cámara sin perspectiva por cara, cada una encuadrada justo en su cara.
- Las tres caras en un solo cuadro, como la caja abierta: arriba encima del frente y el lado al costado, tocándose por la misma arista que en la caja. Lo que sobra queda negro.
- Arena de 0.1 de alto con sus capas vistas de canto contra el vidrio, la piedra de la prueba más chica (cabe en la caja), piedritas sueltas, los dos lagartos con lo que hacen en la prueba, cada 8 segundos.
- Ghost Arcade abre una copia de la página por cada capa, y con tres capas los lagartos salían distintos en cada cara (Kendry: "estan desfazados"). Ahora todas las copias calculan lo mismo: una vuelta de 40 s que empieza a la misma hora del reloj en todas, en pasos fijos, con lagartos de semilla fija; la que abre tarde se pone al día antes de mostrarse. Probado con dos navegadores abiertos con 13 s de diferencia: los lagartos coinciden al paso.
- El aire, negro: en un proyector, negro es no echar luz.
- Controles en Ghost Arcade (no se proyectan): qué lado ve el proyector, bordes de las caras para calzar, qué hacen los lagartos.

![[primera-prueba-tres-caras.jpg]]

Arriba, con el lado derecho; abajo, con el izquierdo. Los bordes blancos son la guía para calzar, apagada por defecto.

## Por decidir

- **De frente y de lado, la caja es casi toda negra**: los lagartos y la piedra ocupan el tercio de abajo. Recomendación: subir lo que hay adentro (una piedra alta al fondo, una mata seca) antes que pintar una pared de fondo, que haría ver la caja como televisor.
- **Dónde va el proyector** y si tiene Ghost Arcade Pro (la capa de Three.js es de Pro).

## Siguiendo al chuckwalla

Kendry, 2026-12-12: "podrías también hacer una igual pero siguiendo el chuckwalla". `terrario-chuckwalla.html`: la misma página, que de entrada sigue al chuckwalla y acerca 2.2 veces. Cada cara ve un pedazo de su cara centrado en el lagarto, sin salirse de la caja y con el piso abajo. El encuadre se suaviza en los pasos fijos, así las tres copias encuadran igual. En los controles se escoge a quién sigue (nadie, el chuckwalla o el espinoso) y cuánto acerca, de 1 a 4.

![[siguiendo-al-chuckwalla.jpg]]

Al acercar, las caras ya no se tocan por sus aristas como en la caja: cada una muestra al lagarto desde su lado, a su escala.

### Más de cerca

Kendry: "que tal uno con un close up un poco más". `terrario-chuckwalla-cerca.html`, 3.2 veces. A 3.6 el chuckwalla (0.4 con la cola) ya no cabía y se cortaba la cabeza; ahora, al acercar, el centro se corre hacia la cabeza y lo que se corta es la cola, y el encuadre lo sigue más pegado para que la cabeza no se salga al caminar.

![[chuckwalla-de-cerca.jpg]]

## Arriba, con profundidad

Kendry: "a la toma que es desde arriba, le damos algo de profundidad para que sí parezca que está como dentro". La cara de arriba se dibuja como una ventana vista desde un ojo encima de la tapa (cámara con perspectiva descentrada: el cuadro es justo la tapa). El piso queda abajo y más chico, y se ven las paredes de adentro bajar hasta la arena, oscuras arriba y con algo de luz abajo. Las paredes solo las ve esa cámara. Controles: "Arriba con profundidad" (sí/no) y "Altura del ojo sobre la tapa" (15 a 150 cm, de entrada 45: más alto, menos hondo).

![[arriba-con-profundidad.jpg]]

Sale de un punto de vista: desde otro sitio la caja se ve torcida. Con la tapa a la altura de la cintura y uno mirando desde arriba, el error es chico.

## En pausa

Kendry, 2026-12-12: "volvemos a la programación inicial". El terrario queda como va: tres páginas (`terrario.html`, `terrario-chuckwalla.html`, `terrario-chuckwalla-cerca.html`), todas con la cara de arriba honda. Kendry mandó el clip de la caja real ([[la-caja-real.mp4]]) y con eso [[m-0028-la-prueba-de-lagartos-en-una-caja|m-0028]] queda terminado.

![[la-caja-real.jpg]]

Siguen por decidir los dos puntos de arriba.
