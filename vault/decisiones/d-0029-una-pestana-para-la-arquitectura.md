---
tipo: decision
numero: 29
fecha: 2026-12-09
estado: vigente
propuso: Kendry (el agente); Claude (separar el "qué" del "cómo", y que no escriba código)
aprobo: Kendry, en la sesión `master`
---

# D-0029 — Una pestaña para la arquitectura

## Qué se decidió

Hay un cuarto agente permanente, **`arquitecto`**, en la sesión `GWD` de Rex, en Opus.

- **Decide cómo se organiza el software de GWD por dentro:** los repositorios, dónde vive el motor y dónde cada mundo, cómo el mismo código sirve a varios demos, dónde caen piezas como la landing.
- **No escribe código.** Lo que decide lo construye `chief-of-staff`.
- **Qué piezas tiene GWD es visión**, y lo define `master` con Kendry. `arquitecto` lo recibe decidido.
- Es dueña de `vault/arquitectura/`; sus decisiones son `a-NNNN`.

## Por qué

Lo pidió Kendry:

> "Podemos lanzar otro agente permanente que sea el arquitecto de software? Porque por ejemplo, en el futuro vamos a tener más cosas del ecosistema GWD, y cosas como el landing page, etc. Entonces, cómo van a estar organizado todo eso, hay que ver. Hay cosas como lo es microcontroland.org que tienen elementos narrativos, y elementos literalmente físicos que en algún momento quisiera para GWD."

Claude estuvo de acuerdo y separó dos cosas. Qué piezas existen (landing, narrativa, piezas físicas) es decidir qué es GWD: visión. Cómo se organizan por dentro no tenía dueña: en el encargo [[m-0017-construir-el-demo-2|m-0017]] `master` le había dejado a `chief-of-staff` decidir cómo se comparte el código entre dos demos, y esa clase de decisión cuesta deshacerla después. Con dos demos ya se ve qué se repite de verdad.

Que no escriba código es para que cada cosa siga teniendo una sola dueña ([[d-0014-como-cooperan-las-sesiones|D-0014]]). La cautela de Claude: es una pestaña más con la que Kendry habla, así que trae pocas preguntas, grandes.

## Qué sigue

- Primer trabajo de `arquitecto`: leer la simulación del Demo 1 y lo que se construye del Demo 2, y proponerle a Kendry cómo se organiza el motor para servir a muchos mundos.
- `master` y Kendry escriben la nota de qué piezas tiene el ecosistema GWD. Microcontroland, que Kendry trae como referencia, está por estudiar.
