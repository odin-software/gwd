---
tipo: decision-visual
numero: 16
fecha: 2026-12-11
demo: 2
elemento: encuadre
estado: vigente
propuso: Kendry (con la cámara libre de la vista)
aprobo: Kendry
reemplaza: la cámara de V-0015
---

# V-0016 — La cámara que escogió Kendry

## Qué se decidió

La cámara del Demo 2:
- en `ojo = (0.54, 1.21, 3.08)` (E 0.54, a 1.21 m del suelo, N −3.08);
- mirando al rumbo 12.45° (norte-noreste) y 15.4° hacia abajo;
- con 60° de ancho de cuadro.

Enlace: `?ojo=0.54,1.21,3.08&mirada=12.45&cabeceo=-15.41&ancho=60`. Está en `escena.js` como `CAMARA`, `MIRADA_CAMARA` y `CABECEO`.

## Por qué

Kendry: "la escena a veces no te enseña dónde está el chiquito". Con la cámara libre buscó un ángulo más cerca del rincón. Desde ahí se ven de frente la piedra buena, la grieta y la sombra. La peor queda fuera del cuadro, a la izquierda.

Sigue baja (1.2 m). Visual le advirtió que, si la cámara mira desde arriba dentro del abrigo o de la grieta, el espectador ve lugares a los que, según la simulación, no les llega el sol.

## Qué cambió con ella

- El lado de perfil de los lagartos pasó a 102° y 282°, antes 115° y 295°.
- El lugar donde van a comer se movió fuera del cuadro, a la derecha (3.4, 1.6; primero en 4.8, 2.4, pero ahí había una mata). Antes quedaba a la vista y el lagarto desaparecía en medio del cuadro.
- Los caminos prefieren lo que esta cámara ve (`caminos.js`).

![[aprobado-camara-kendry-10h00.jpg]]
