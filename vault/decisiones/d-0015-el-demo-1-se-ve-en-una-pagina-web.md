---
tipo: decision
numero: 15
fecha: 2026-11-29
estado: vigente
propuso: la sesión `visual`
aprobo: Kendry, en la sesión `visual`
---

# D-0015 — El Demo 1 se ve en una página web, hecha con Three.js

## Qué se decidió

La vista del [[demo-01-tiempo-y-clima|Demo 1]] es una página web hecha con Three.js, una biblioteca para dibujar en tres dimensiones dentro del navegador.

La decisión la tomó Kendry con la sesión `visual` ([[v-0005-el-medio-es-threejs-en-la-web|V-0005]]): "Sí, está bien, vamos a usar Three.js, please." Se anota aquí como decisión del proyecto porque toca a dos sesiones: condiciona cómo le llegan los datos desde la simulación, que construye `chief-of-staff` ([[d-0014-como-cooperan-las-sesiones|D-0014]]).

Va junto con el estilo que Kendry escogió: tres dimensiones casi planas, con la luz del sol de verdad ([[v-0004-3d-casi-plano-con-luz-de-sol|V-0004]]).

## Por qué

Las razones son de `visual`, y están completas en V-0005:

- Corre en el navegador sin exportar nada: se cambia y se recarga.
- Sirve igual para el taller que para una pantalla en una casa.
- Recibir los datos de la simulación es directo en una página.
- Para una escena fija, un motor de juegos completo sobra.

## Lo que trae para el proyecto

Lectura de Claude.

- **La luz sale del contrato.** La vista usa `sol_altura` y `sol_rumbo` para alumbrar y dar sombra. Es "lo que ves es lo que simulas" cumplido en la parte más visible.
- **La simulación tiene que poder alimentar una página web.** Cómo viajan los datos lo resuelve `chief-of-staff`, respetando el contrato.
- **El taller necesita poder mandar órdenes.** La definición del demo dice que se puede adelantar el tiempo y saltar a una fecha. Eso va de la página hacia la simulación, y el contrato solo tenía lo que va en el otro sentido. Se agregó al [[demo-01-contrato|contrato]].
- **Vale para el Demo 1.** No decide el medio de todo GWD.

## Lo que no resuelve

- **Dónde corre la simulación.** Dentro de la misma página, o aparte y mandándole datos, como hace Inisherin. Para este demo cualquiera sirve. Para un mundo va a importar: uno que corre aparte sigue vivo cuando nadie lo mira y lo pueden mirar varias pantallas a la vez. Es de `chief-of-staff` proponerlo y de Kendry decidirlo.
- **En qué se escribe la simulación.**
