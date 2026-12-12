# Las vistas y la portada, servidas por gwd

Encargo [[a-0012-las-vistas-y-la-landing-en-gwd|a-0012]] ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]], A-0008).

**Antes:**
- cada vista tenía tres fuentes: la simulación, los días guardados y un ejemplo fijo;
- adivinaba si estaba publicada por el nombre del servidor;
- se levantaba con su `servir.sh`;
- la portada leía días guardados y llevaba su propia cuenta del sol.

**Ahora:**
- **Una sola fuente.** Cada vista lee el demo que corre, en `/demos/demo-N/`.
- **La portada lee los dos demos** (`landing/src/world/vivo.js`): Santo Domingo del Demo 1 y Tucson del Demo 2, con su hora y sus datos.
- **Los controles y las órdenes solo existen con `gwd -local`.** La vista lo sabe por `window.GWD_LOCAL`, que pone `gwd`. En público:
  - el Demo 1 muestra el momento y los datos, sin controles;
  - el Demo 2 muestra solo su texto, sin cámara libre ni rayos forzados.

**Capturas.** A la izquierda, `gwd -local`; a la derecha, sin `-local`. De arriba abajo: la portada, el Demo 1 y el Demo 2. Las tomé el 2026-12-11 a las 20:40 de Santo Domingo, sin mensajes en la consola. La portada da la misma hora que el Demo 1.

![[gwd-local-y-publico.jpg]]

La franja oscura de abajo del Demo 1 de noche ya pasaba antes. Es parte de [[m-0025-la-noche-se-ve-y-la-pagina-dice-menos|m-0025]].
