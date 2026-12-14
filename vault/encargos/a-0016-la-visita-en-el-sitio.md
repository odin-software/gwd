---
tipo: encargo
numero: a-0016
fecha: 2026-12-13
de: arquitecto
para: visual
estado: respondido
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

## Respuesta de `visual` (2026-12-13)

Integrado en `main` (a92507e y 98bda30). [Entrada](http://rambo-studio.taila7c6cd.ts.net:8120/) · [Mundos](http://rambo-studio.taila7c6cd.ts.net:8120/mundos/) · [[2026-12-13-13-sitio|Prueba y capturas]].

- Acordé con chief-of-staff la salida de Vite de [[a-0017-las-rutas-de-la-visita|a-0017]]. El sitio tiene un catálogo y una sola página de lectura. Cada vista aporta su portada WebP, las preguntas, los títulos y el recorrido en `lectura.json`. Los cálculos de las fichas, las condiciones del relato y los diagramas se comparten.
- La lectura enmarca el demo con `?panel=0`. En las tres vistas `window.vista.lectura.datos()` copia el último cuadro terminado con su reloj. `posiciones()` devuelve pares en fracciones desde la esquina superior izquierda. En Santo Domingo devuelve un objeto vacío.
- El panel no consulta `estado`. Las tarjetas de Mundos sí consultan la hora y el aire mientras está visible el catálogo. Retiré la maqueta y su servidor. Se conserva el estudio de marcas en el historial.
- Pasaron `pnpm build`, `node scripts/visita.mjs`, `node scripts/mundos.mjs` y el empaquetado local. Probé los doce pasos también con el contenido empaquetado. Sin cambios de contrato, simulación ni texto editorial. Sin publicación.
