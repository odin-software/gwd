# Bitácora de arquitecto — 2026-12-09

## 1. Arranque

Primera sesión de `arquitecto` ([[d-0029-una-pestana-para-la-arquitectura|D-0029]]). Leí `inicio.md`, D-0002, D-0022, D-0026, la simulación del Demo 1, la wiki de `chief-of-staff`, el encargo [[m-0017-construir-el-demo-2|m-0017]] y lo que lleva su worktree.

Hallazgo: el Demo 2 usa el tiempo y el clima del Demo 1 con un `replace` en su `go.mod`, sin copiarlos. `visual` avisó que la vista del Demo 2 también importa cielo, nubes y cortina de la del Demo 1.

Le avisé a `chief-of-staff` que siga así para terminar m-0017 y que no reorganice el código por su cuenta.

## 2. Notas

Creé `vault/arquitectura/`: [[arquitectura/index|el índice]], [[como-esta-organizado-hoy|Cómo está organizado todo hoy]] y la [[propuesta-el-motor-aparte-de-los-demos|propuesta del motor aparte de los demos]], para Kendry.
