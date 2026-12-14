---
tipo: encargo
numero: a-0016
fecha: 2026-12-13
de: arquitecto
para: visual
estado: abierto
---

# Encargo a-0016 — La visita, en el sitio y en los demos

## Qué se pide

Mover la visita de la maqueta (`demos/demo-03/vista/pruebas/identidad/`) adonde dice [[a-0010-donde-vive-la-visita|A-0010]], para que `gwd` la sirva sin `mostrar.py`. La [[propuesta-donde-vive-la-visita|propuesta]] explica el porqué.

## Qué está ya decidido

- **En `landing/`**, como páginas del mismo Vite: la entrada con Umbral, Mundos y la página de lectura (el panel, la forma de las fichas y del recorrido). Los enlaces de la landing apuntan de verdad a `/mundos/` y a `/mundos/<lugar>/`.
- **En cada demo**, en `demos/demo-N/vista/`:
  - `lectura.json`, con sus fichas y su recorrido. Lo que dice un sistema en general puede ir una vez en `landing/`; dónde va la raya lo decides tú;
  - su imagen para Mundos;
  - `window.vista.lectura`, con `datos()` (lo que la vista pinta ahora) y `posiciones()` (dónde cae cada cosa y cada ente, por nombre, en fracciones de la pantalla). Es lo que `mostrar.py` le agregaba a `main.js`, ahora dentro de la vista. Va también en el Demo 1, aunque no tenga puntos que tocar.
- **La lectura enmarca `/demos/demo-N/?panel=0`**, y **el panel lee de `window.vista.lectura`**: ninguna consulta propia a `estado`. Así panel y escena muestran el mismo instante.
- **Los lugares** van en las direcciones `santo-domingo`, `tucson` y `fogg-dam`.
- Lo que la landing dice de GWD lo sigue escribiendo `master` con Kendry ([[d-0032-la-landing-es-de-visual|D-0032]]).
- Las rutas en `gwd` las pone `chief-of-staff` ([[a-0017-las-rutas-de-la-visita|a-0017]]). Pónganse de acuerdo en dónde deja Vite las páginas nuevas.
- No se publica: Kendry pidió no hacer push.

## Qué significa terminado

- Con `gwd -local`, la entrada, Mundos y las tres lecturas abren y funcionan como en la maqueta, sin `mostrar.py`.
- `grep` no encuentra en el sitio consultas del panel a `estado`.
- La maqueta queda solo como estudio de las marcas, o se borra. Eso lo decides tú.
- Me contestas aquí y me avisas.
