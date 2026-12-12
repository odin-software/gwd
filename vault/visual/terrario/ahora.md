---
tipo: visual
fecha: 2026-12-12
sesion: visual
---

# El terrario — ahora

La prueba de lagartos dentro de una caja, vista por tres caras ([[d-0042-la-prueba-de-lagartos-en-una-caja|D-0042]], encargo [[m-0028-la-prueba-de-lagartos-en-una-caja|m-0028]]).

## La caja

Kendry, 2026-12-12: "una caja de 1 de alto y 2 de ancho basicamente, asi es una cara, la otra es 1,1 y la de arriba es tambien como 1:2". Es decir: 2 de ancho, 1 de fondo, 1 de alto. El proyector ve el frente (2×1), un lado (1×1) y arriba (2×1).

## Lo que hay (sin aprobar)

`demos/demo-02/vista/terrario/`: `terrario.js` es la fuente; `hacer.mjs` la arma en `terrario.html`, un solo archivo de 44 KB para la capa de Three.js de Ghost Arcade, y en `terrario-prueba.html`, el mismo con Three.js r184 de internet para mirarlo en el navegador.

- Una cámara sin perspectiva por cara, cada una encuadrada justo en su cara.
- Las tres caras en un solo cuadro, como la caja abierta: arriba encima del frente y el lado al costado, tocándose por la misma arista que en la caja. Lo que sobra queda negro.
- Arena de 0.1 de alto con sus capas vistas de canto contra el vidrio, la piedra de la prueba más chica (cabe en la caja), piedritas sueltas, los dos lagartos con lo que hacen en la prueba, cada 8 segundos.
- El aire, negro: en un proyector, negro es no echar luz.
- Controles en Ghost Arcade (no se proyectan): qué lado ve el proyector, bordes de las caras para calzar, qué hacen los lagartos.

![[primera-prueba-tres-caras.jpg]]

Arriba, con el lado derecho; abajo, con el izquierdo. Los bordes blancos son la guía para calzar, apagada por defecto.

## Por decidir

- **De frente y de lado, la caja es casi toda negra**: los lagartos y la piedra ocupan el tercio de abajo. Recomendación: subir lo que hay adentro (una piedra alta al fondo, una mata seca) antes que pintar una pared de fondo, que haría ver la caja como televisor.
- **Dónde va el proyector** y si tiene Ghost Arcade Pro (la capa de Three.js es de Pro).
