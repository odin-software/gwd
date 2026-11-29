---
tipo: decision-visual
numero: 5
fecha: 2026-11-29
demo: 1
estado: vigente; toca a dos sesiones, así que `master` la anota como decisión del proyecto
propuso: Claude (sesión `visual`)
aprobo: Kendry
---

# V-0005 — El medio del Demo 1 es Three.js, en una página web

## Qué se decidió

La vista del Demo 1 es una **página web con Three.js**. Vive en `demos/demo-01/vista/` y la construye `visual` ([[d-0014-como-cooperan-las-sesiones|D-0014]]).

## Por qué

- **Corre en el navegador sin exportar nada.** Se cambia y se recarga. En Inisherin, con Godot en la web, había que volver a exportar en cada cambio, y olvidarlo dejaba el visor viejo.
- **Sirve igual para el taller en la Mac que para una pantalla en la casa**, que es donde se van a mirar las piezas.
- **Recibir los datos de la simulación es directo** en una página.
- **Para una escena fija, un motor completo sobra.** Lo que Godot da de más (física, escenas, editor) aquí no se usa.

Kendry: "Sí, está bien, vamos a usar Three.js, please."

## Lo que toca a otras sesiones

El medio decide cómo le llegan los datos a la vista ([[demo-01-contrato|contrato]]). Cómo viajan, si como archivo, por WebSocket u otra cosa, lo resuelve `chief-of-staff` respetando el contrato. Mientras tanto, la vista pinta con el día de ejemplo (`demos/demo-01/contrato/dia-de-ejemplo.csv`).

Se le avisó a `master` el mismo día para que lo anote como decisión del proyecto.
